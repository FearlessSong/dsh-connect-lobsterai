import { AsyncLocalStorage } from 'node:async_hooks'
import { createProvider } from '@earendil-works/pi-ai'
import { openAICompletionsApi } from '@earendil-works/pi-ai/api/openai-completions.lazy'
import { PiAiAdapter } from '@deepseek-ai/dsh-llm-pi-ai'
import { LlmError } from '@deepseek-ai/dsh-llm'
import {
  CLIENT_CAPABILITIES,
  DEFAULT_CLIENT_VERSION,
  PROVIDER_ID,
  PROVIDER_NAME,
} from './constants.js'
import {
  classifyFailure,
  failureMessage,
  isPoolRetryableFailure,
} from './failure.js'
import { transformGatewayPayload } from './payload.js'
import { toPiModel } from './model-descriptor.js'

const STREAM_IDLE_TIMEOUT_MS = 300_000
const REQUEST_IMAGE_BUDGETS = {
  maxRequestImages: 1_000_000,
  imageOffloadCountQuantum: 1_000_000,
  maxRequestImageBytes: 20_971_520,
  requestImagePixelBudget: 4_194_304,
  requestImageMaxBytes: 1_048_576,
  maxImageBytes: 1_048_576,
  requestImageBudgetCount: 14,
}
const INERT_AUTH = {
  credentials: {
    async read() { return undefined },
    async list() { return [] },
    async modify() { throw new Error('dsh-connect-lobsterai does not use the pi-ai credential store') },
    async delete() {},
  },
  authContext: {
    async env() { return undefined },
    async fileExists() { return false },
  },
}

function failureFromError(error) {
  const status = typeof error?.status === 'number' ? error.status : undefined
  const code = typeof error?.code === 'string' && error.code ? error.code : 'PI_AI_ERROR'
  return {
    message: failureMessage(error),
    code,
    ...status === undefined ? {} : { status },
  }
}

function errorFinish(failure) {
  return {
    type: 'finish',
    reason: {
      kind: 'error',
      failure: {
        message: failureMessage(failure),
        code: typeof failure?.code === 'string' && failure.code ? failure.code : 'PI_AI_ERROR',
        ...(typeof failure?.status === 'number' ? { status: failure.status } : {}),
      },
    },
  }
}

/**
 * pi-ai 的 openai-completions 客户端；在序列化请求体时把推理字段改写为
 * LobsterAI 网关的 `lobsterai_options` 契约，并把账号选中的档位传进去。
 */
function createGatewayApi(runtime) {
  const base = openAICompletionsApi()
  const wrapOptions = (model, options, requestedEffort) => {
    const original = options?.onPayload
    return {
      ...options,
      onPayload: async (payload, payloadModel) => {
        const next = typeof original === 'function' ? await original(payload, payloadModel) : payload
        const target = next === undefined ? payload : next
        transformGatewayPayload(target, runtime.getModelPolicy(model.id), requestedEffort)
        return next
      },
    }
  }
  return {
    stream(model, context, options) {
      return base.stream(model, context, wrapOptions(model, options, options?.reasoningEffort))
    },
    streamSimple(model, context, options) {
      return base.streamSimple(model, context, wrapOptions(model, options, options?.reasoning))
    },
  }
}

/**
 * PiAiAdapter 之上只加三件事：
 * 1. 按模型发布默认推理强度（用户设置优先于上游目录默认）；
 * 2. 每次调用固定使用调用开始时的账号，并在失败时尝试刷新 / 账号池换号；
 * 3. 只列出已启用且当前账号可用的模型。
 */
class LobsterAiAdapter extends PiAiAdapter {
  constructor(config, runtime) {
    super(config)
    this.runtime = runtime
  }

  async listModels(provider) {
    const active = this.runtime.activeAccount()
    if (!this.runtime.isAccountUsable(active)) return []
    return this.runtime.getAdapterModels()
      .filter(model => model.enabled)
      .map(model => ({
        provider,
        id: model.id,
        name: model.displayName,
        inputModalities: model.supportsImage && model.imageInput ? ['text', 'image'] : ['text'],
      }))
  }

  async resolveModel(provider, model, signal) {
    return this.advertiseDefaultEffort(await super.resolveModel(provider, model, signal))
  }

  async prepareCall(provider, model, signal) {
    const call = await super.prepareCall(provider, model, signal)
    return {
      model: this.advertiseDefaultEffort(call.model),
      stream: options => this.runStream(this.pinEffort(options), pinned => call.stream(pinned)),
    }
  }

  stream(options) {
    return this.runStream(this.pinEffort(options), pinned => super.stream(pinned))
  }

  advertiseDefaultEffort(info) {
    if (!info?.reasoning || !Array.isArray(info.reasoning.efforts)) return info
    const effort = this.runtime.effectiveDefaultEffort(info.id)
    if (!effort || !info.reasoning.efforts.some(level => level.id === effort)) return info
    if (info.reasoning.defaultEffort === effort) return info
    return { ...info, reasoning: { ...info.reasoning, defaultEffort: effort } }
  }

  pinEffort(options) {
    if (options.reasoningEffort !== undefined) return options
    const effort = this.runtime.effectiveDefaultEffort(options.model)
    return effort ? { ...options, reasoningEffort: effort } : options
  }

  async * runStream(options, streamFactory) {
    const runtime = this.runtime
    const initial = runtime.activeAccount()
    if (!initial || !runtime.isAccountUsable(initial)) {
      throw new LlmError('LobsterAI 未登录：请先在 LobsterAI 桌面端登录，或导入可用账号', 'AUTH')
    }
    let accountId = initial.id
    const triedIds = []
    const triedSubjects = new Set()
    const refreshedAccounts = new Set()
    let lastFailure = null
    let attempts = 0

    while (attempts < 10) {
      attempts += 1
      triedIds.push(accountId)
      const subject = runtime.accountSubjectKey(accountId)
      if (subject) triedSubjects.add(subject)
      let emitted = false
      let failure = null
      let thrown = null
      try {
        // 每个账号用独立的 ALS 上下文，让 resolveApiKey 在并发请求中取到本次账号。
        const iterator = streamFactory(options)[Symbol.asyncIterator]()
        while (true) {
          const step = await accountContext.run({ accountId }, () => iterator.next())
          if (step.done) break
          const chunk = step.value
          if (chunk?.type === 'finish') {
            if (chunk.reason?.kind === 'error') {
              failure = chunk.reason.failure ?? { message: '上游返回未知错误', code: 'PI_AI_ERROR' }
              break
            }
            runtime.recordAccountSuccess(accountId)
            yield chunk
            return
          }
          if (chunk?.type !== 'finish') emitted = true
          yield chunk
        }
        if (!failure) return
      } catch (error) {
        thrown = error
        failure = failureFromError(error)
      }

      lastFailure = failure
      if (emitted) {
        // 已经向下游送出内容后再换号会拼接两个回答；保留原始终止原因。
        if (thrown) throw thrown
        yield errorFinish(failure)
        return
      }

      const kind = classifyFailure(failure)
      if (!isPoolRetryableFailure(failure)) {
        runtime.recordAccountFailure(accountId, failure)
        if (thrown) throw thrown
        yield errorFinish(failure)
        return
      }

      if (kind === 'auth' && !refreshedAccounts.has(accountId)) {
        refreshedAccounts.add(accountId)
        try {
          await runtime.ensureAccessToken(accountId, { forceRefresh: true })
          runtime.recordAccountSuccess(accountId)
          // 同一个账号用新令牌重试一次，不消耗账号池候选。
          continue
        } catch (refreshError) {
          failure = failureFromError(refreshError)
          lastFailure = failure
        }
      }

      runtime.recordAccountFailure(accountId, failure)
      if (!runtime.isPoolEnabled()) {
        if (thrown) throw thrown
        yield errorFinish(failure)
        return
      }
      const next = runtime.nextPoolAccount({ triedIds, triedSubjects: [...triedSubjects] })
      if (!next) {
        if (thrown) throw thrown
        yield errorFinish(failure)
        return
      }
      runtime.autoActivateAccount(next.id)
      runtime.logger.info(`[dsh-connect-lobsterai] 账号请求失败（${kind}），正在自动切换到池内下一个账号重试`)
      accountId = next.id
    }

    if (lastFailure && lastFailure.code !== 'PI_AI_ERROR') yield errorFinish(lastFailure)
    else throw new LlmError('LobsterAI 账号池已尝试完毕，请求未成功', 'QUOTA')
  }
}

const accountContext = new AsyncLocalStorage()

export function createLobsterAdapter(runtime) {
  const providerId = PROVIDER_ID
  const providerName = PROVIDER_NAME
  const gatewayBaseUrl = () => `${String(runtime.baseUrl || '').replace(/\/+$/, '')}/api/proxy/v1`
  const buildModels = () => runtime.getAdapterModels().map(model => toPiModel(model, gatewayBaseUrl()))

  const base = createProvider({
    id: providerId,
    name: providerName,
    auth: {
      apiKey: {
        name: 'LobsterAI login token',
        async resolve({ credential }) {
          const key = credential?.key
          return typeof key === 'string' && key.length > 0 ? { auth: { apiKey: key }, source: 'LobsterAI' } : undefined
        },
      },
    },
    models: buildModels(),
    api: createGatewayApi(runtime),
  })
  const provider = { ...base, getModels: () => buildModels() }
  const buildProfiles = () => new Map([[
    providerId,
    {
      provider: providerId,
      displayName: providerName,
      streamIdleTimeoutMs: STREAM_IDLE_TIMEOUT_MS,
      configuredMaxTokens: new Map(),
      modelErrors: new Map(),
      ...REQUEST_IMAGE_BUDGETS,
      piProvider: provider,
    },
  ]])
  let profiles = buildProfiles()
  const adapter = new LobsterAiAdapter({
    profiles: () => profiles,
    auth: INERT_AUTH,
    resolveApiKey: async () => {
      const accountId = accountContext.getStore()?.accountId ?? runtime.state.activeAccountId
      if (!accountId) throw new LlmError('LobsterAI 未登录：请先在 LobsterAI 桌面端登录，或导入可用账号', 'AUTH')
      return runtime.getAccessTokenForRequest(accountId)
    },
    prepareHeaders: (_request, headers) => {
      headers.set('X-LobsterAI-Client-Version', runtime.clientVersion || DEFAULT_CLIENT_VERSION)
      headers.set('X-LobsterAI-Client-Capabilities', CLIENT_CAPABILITIES)
      headers.set('Accept', 'text/event-stream, application/json')
      return headers
    },
    resolveAttachments: () => runtime.getAttachments(),
  }, runtime)
  return {
    adapter,
    provider,
    invalidate: () => { profiles = buildProfiles() },
  }
}
