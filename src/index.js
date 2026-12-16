import path from 'node:path'
import { dshPath } from '@deepseek-ai/dsh-home-paths'
import { createLobsterAdapter } from './adapter.js'
import { PROVIDER_ID, PROVIDER_NAME, SETTINGS_NAMESPACE } from './constants.js'
import { readLocalLogin } from './local-login.js'
import { registerLobsterRoutes } from './routes.js'
import { LobsterRuntime } from './runtime.js'
import { PluginStore } from './store.js'

export const name = 'dsh-connect-lobsterai'
export const inject = ['llm']

function errorText(error) {
  const message = error instanceof Error ? error.message : String(error ?? '未知错误')
  return message.replace(/\s+/g, ' ').trim().slice(0, 240)
}

export function apply(ctx, _config = {}) {
  const logger = ctx.logger ?? console
  const dataDir = process.env.DSH_CONNECT_LOBSTERAI_DATA_DIR || dshPath('data', 'dsh-connect-lobsterai')
  const store = new PluginStore(path.join(dataDir, 'state.json'))
  store.load()

  const runtime = new LobsterRuntime({
    store,
    ctx,
    logger,
    localLoginReader: () => readLocalLogin({}),
  })
  runtime.syncLocalAccount()
  runtime.ensureActiveAccount()

  const registration = createLobsterAdapter(runtime)

  ctx.effect(() => {
    const releaseAdapter = ctx.llm.registerAdapter([PROVIDER_ID], registration.adapter)
    let releaseDirectory = null
    try {
      releaseDirectory = ctx.llm.registerConfigurableProviders?.([
        {
          provider: PROVIDER_ID,
          displayName: PROVIDER_NAME,
          settingsNs: SETTINGS_NAMESPACE,
          settingsPath: [],
          declared: false,
        },
      ]) ?? null
    } catch (error) {
      // 目录行只影响 Models 管理页；失败时模型仍可从选择器使用。
      logger.warn(`[dsh-connect-lobsterai] 可配置供应商目录注册失败：${errorText(error)}`)
    }
    return () => {
      runtime.stopAutoRefresh()
      try { releaseDirectory?.() } catch { /* dispose */ }
      try { releaseAdapter?.() } catch { /* dispose */ }
    }
  }, 'dsh-connect-lobsterai: LLM provider')

  runtime.onCatalogChanged = () => {
    try { registration.invalidate() } catch (error) {
      logger.warn(`[dsh-connect-lobsterai] 重建模型快照失败：${errorText(error)}`)
    }
    try { ctx.emit('llm/models-updated', PROVIDER_ID) } catch (error) {
      logger.warn(`[dsh-connect-lobsterai] 发布模型目录更新事件失败：${errorText(error)}`)
    }
  }

  registerLobsterRoutes(ctx, runtime, logger)
  runtime.startAutoRefresh()
  runtime.refreshCatalog({ reason: 'startup' }).catch(error => {
    logger.warn(`[dsh-connect-lobsterai] 启动刷新模型目录失败：${errorText(error)}`)
  })
}
