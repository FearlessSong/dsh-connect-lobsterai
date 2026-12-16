import { createHash, randomUUID } from 'node:crypto'
import dns from 'node:dns'
import {
  AUTO_REFRESH_INTERVAL_MS,
  DEFAULT_CLIENT_VERSION,
  DEFAULT_SERVER_BASE,
  LOCAL_ACCOUNT_ID,
  OVERVIEW_TTL_MS,
} from './constants.js'
import * as api from './api.js'
import {
  displayModelName,
  effectiveModelSettings,
  mergeCatalog,
  reconcileModelSettings,
} from './catalog.js'
import {
  classifyFailure,
  cooldownMsFor,
  failureMessage,
  isAuthFailure,
  isPoolRetryableFailure,
} from './failure.js'
import {
  accountIdForSubject,
  labelForUser,
  subjectHash as hashSubject,
  subjectOfUser,
} from './identity.js'
import { publicAccount } from './store.js'

export class AccountError extends Error {
  constructor(message, code = 'AUTH', status = null) {
    super(message)
    this.name = 'AccountError'
    this.code = code
    this.status = status
  }
}

function fingerprintTokens(tokens) {
  if (!tokens?.accessToken && !tokens?.refreshToken) return ''
  return createHash('sha256').update(`${tokens.accessToken ?? ''}\n${tokens.refreshToken ?? ''}`).digest('hex')
}

function numberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function errorText(error) {
  const message = error instanceof Error ? error.message : String(error ?? '未知错误')
  return message.replace(/\s+/g, ' ').trim().slice(0, 240) || '未知错误'
}

function emptyOverview(now) {
  return {
    account: null,
    credits: { ok: false, total: null, items: [], planName: null, subscriptionStatus: null, error: '未登录', fetchedAt: now },
    checkin: {
      ok: false,
      available: false,
      claimedToday: false,
      canClaim: false,
      rewardCredits: 0,
      claimedDays: 0,
      totalDays: 0,
      claimedCredits: 0,
      error: '未登录',
      fetchedAt: now,
    },
    fetchedAt: now,
  }
}

/**
 * 插件运行态：账号池、目录刷新、积分/签到只读概览和模型设置持久化都在这里，
 * HTTP 路由与 PiAiAdapter 共用同一份状态。
 */
export class LobsterRuntime {
  constructor({
    store,
    ctx = null,
    baseUrl = process.env.LOBSTERAI_SERVER_BASE_URL || DEFAULT_SERVER_BASE,
    clientVersion = DEFAULT_CLIENT_VERSION,
    fetchImpl = fetch,
    localLoginReader = null,
    now = () => Date.now(),
    logger = null,
  }) {
    this.store = store
    this.ctx = ctx
    this.baseUrl = baseUrl
    this.clientVersion = clientVersion
    this.fetchImpl = fetchImpl
    this.localLoginReader = localLoginReader
    this.now = now
    this.logger = logger ?? {
      info: (...args) => console.info(...args),
      warn: (...args) => console.warn(...args),
      error: (...args) => console.error(...args),
    }
    this.overviewCache = null
    this.onCatalogChanged = null
    this.refreshInFlight = null
    this.autoRefreshTimer = null
    // 部分网络环境会优先解析到不可达的 IPv6 地址，导致全局 fetch 10 秒超时。
    // 只调整本进程的地址排序；如需恢复可设 DSH_CONNECT_LOBSTERAI_IPV4_FIRST=0。
    if (process.env.DSH_CONNECT_LOBSTERAI_IPV4_FIRST !== '0') {
      try { dns.setDefaultResultOrder('ipv4first') } catch { /* 旧 Node 不支持时保持默认 */ }
    }
  }

  apiOptions() {
    return { baseUrl: this.baseUrl, clientVersion: this.clientVersion, fetchImpl: this.fetchImpl, platform: process.platform }
  }

  get state() {
    return this.store.state
  }

  save() {
    this.store.save()
  }

  findAccount(accountId) {
    return this.state.accounts.find(account => account.id === accountId)
  }

  activeAccount() {
    return this.findAccount(this.state.activeAccountId)
  }

  isAccountUsable(account) {
    return Boolean(account && account.available !== false && account.tokens?.accessToken && account.tokens?.refreshToken)
  }

  /**
   * 把本机 LobsterAI 当前登录同步为内置 `local` 账号。
   * 只有当 LobsterAI 数据库里的令牌指纹变化时才覆盖，避免抹掉插件刚刷新过的令牌。
   */
  syncLocalAccount() {
    const now = this.now()
    let local = this.findAccount(LOCAL_ACCOUNT_ID)
    let login
    try {
      login = this.localLoginReader()
    } catch (error) {
      this.logger.warn(`[dsh-connect-lobsterai] ${errorText(error)}`)
      return { ok: false, error: errorText(error), local }
    }
    if (!login.found || !login.tokens) {
      let changed = false
      if (local) {
        if (local.available !== false || local.tokens !== null || !local.lastError) {
          local.available = false
          local.tokens = null
          local.reauthNeeded = false
          local.lastError = login.reason === 'missing' ? '未找到本机 LobsterAI 数据，请确认已安装并登录 LobsterAI' : '本机 LobsterAI 尚未登录'
          local.updatedAt = now
          changed = true
        }
      }
      if (changed) this.save()
      this.ensureActiveAccount()
      return { ok: false, error: '未检测到本机 LobsterAI 登录', local }
    }

    const fingerprint = fingerprintTokens(login.tokens)
    const subject = subjectOfUser(login.user)
    const subjectHash = hashSubject(subject)
    let changed = false
    if (!local) {
      local = {
        id: LOCAL_ACCOUNT_ID,
        source: 'local',
        label: '本机登录',
        subjectHash,
        tokens: login.tokens,
        inPool: true,
        available: true,
        reauthNeeded: false,
        cooldownUntil: 0,
        lastError: null,
        dbFingerprint: fingerprint,
        importedAt: now,
        updatedAt: now,
      }
      this.state.accounts.unshift(local)
      changed = true
    } else {
      if (local.dbFingerprint !== fingerprint || !local.tokens) {
        local.tokens = login.tokens
        local.dbFingerprint = fingerprint
        local.reauthNeeded = false
        local.cooldownUntil = 0
        local.lastError = null
        changed = true
      }
      if (local.subjectHash !== subjectHash) {
        local.subjectHash = subjectHash
        changed = true
      }
      if (local.available !== true) {
        local.available = true
        changed = true
      }
      if (local.reauthNeeded) {
        local.reauthNeeded = false
        changed = true
      }
    }
    const label = labelForUser(login.user, '本机登录')
    if (local.label !== label) {
      local.label = label
      changed = true
    }
    if (changed) {
      local.updatedAt = now
      this.save()
    }
    this.ensureActiveAccount()
    return { ok: true, local }
  }

  ensureActiveAccount() {
    const current = this.activeAccount()
    if (this.isAccountUsable(current)) return current
    const fallback = this.state.accounts.find(account => account.source === 'local' && this.isAccountUsable(account))
      ?? this.state.accounts.find(account => this.isAccountUsable(account))
      ?? null
    const nextId = fallback?.id ?? null
    if (this.state.activeAccountId !== nextId) {
      this.state.activeAccountId = nextId
      this.save()
    }
    return fallback
  }

  async ensureAccessToken(accountId, { forceRefresh = false } = {}) {
    if (accountId === LOCAL_ACCOUNT_ID) this.syncLocalAccount()
    let account = this.findAccount(accountId)
    if (!account || !account.tokens?.accessToken) {
      throw new AccountError('LobsterAI 未登录：请先在 LobsterAI 桌面端登录，或导入可用账号', 'AUTH')
    }
    const tokens = account.tokens
    const expiry = api.tokenExpiryMs(tokens.accessToken)
    const now = this.now()
    const shouldRefresh = forceRefresh || api.tokenNeedsRefresh(tokens.accessToken, now)
    if (!shouldRefresh) return tokens.accessToken
    // 本机登录（以及同一账号的已保存快照）的续期归 LobsterAI 桌面端所有：
    // 插件只重新读取桌面端刷新后的令牌，绝不拿它的刷新令牌去轮换，避免把
    // 桌面端自己的登录态挤掉。令牌真的过期时提示用户打开 LobsterAI 刷新。
    if (this.isLocalSessionSubject(account)) {
      this.syncLocalAccount()
      const current = this.findAccount(accountId)
      const local = this.findAccount(LOCAL_ACCOUNT_ID)
      if (current && local?.tokens) {
        current.tokens = { ...local.tokens }
        current.updatedAt = this.now()
        this.save()
      }
      const freshToken = current?.tokens?.accessToken
      if (freshToken && !api.tokenNeedsRefresh(freshToken, this.now())) return freshToken
      if (!forceRefresh && expiry !== null && expiry > now + 5_000) return tokens.accessToken
      if (current) {
        current.lastError = '本机 LobsterAI 登录态已过期，请在 LobsterAI 桌面端重新登录或刷新后重试'
        current.updatedAt = this.now()
        this.save()
      }
      throw new AccountError(current?.lastError ?? '本机 LobsterAI 登录态已过期，请打开 LobsterAI 桌面端刷新登录', 'AUTH')
    }
    if (!tokens.refreshToken) {
      account.reauthNeeded = true
      account.lastError = '缺少刷新令牌，请在 LobsterAI 重新登录后导入'
      account.updatedAt = now
      this.save()
      throw new AccountError(account.lastError, 'AUTH')
    }
    try {
      const refreshed = await api.refreshAuthTokens(tokens.refreshToken, this.apiOptions())
      // 刷新期间账号可能已被移除或切换；仍只更新同一账号记录。
      account = this.findAccount(accountId)
      if (!account) throw new AccountError('账号已被移除', 'AUTH')
      account.tokens = refreshed
      account.reauthNeeded = false
      account.lastError = null
      account.cooldownUntil = 0
      account.available = true
      account.updatedAt = this.now()
      this.save()
      return refreshed.accessToken
    } catch (error) {
      account = this.findAccount(accountId)
      const rejected = error instanceof api.LobsterApiError && (error.status === 401 || error.refreshRejected || error.code === 401)
      if (account) {
        if (rejected) {
          account.reauthNeeded = true
          account.lastError = '登录态已失效，请在 LobsterAI 重新登录后再导入'
        } else if (!account.lastError) {
          account.lastError = `令牌刷新失败：${errorText(error)}`
        }
        account.updatedAt = now
        this.save()
      }
      if (!forceRefresh && !rejected && expiry !== null && expiry > now + 5_000 && account?.tokens?.accessToken) {
        return account.tokens.accessToken
      }
      throw new AccountError(account?.lastError ?? `LobsterAI 登录态刷新失败：${errorText(error)}`, 'AUTH', error?.status ?? null)
    }
  }

  async getAccessTokenForRequest(accountId) {
    return this.ensureAccessToken(accountId)
  }

  isLocalSessionSubject(account) {
    if (!account) return false
    if (account.source === 'local' || account.id === LOCAL_ACCOUNT_ID) return true
    const local = this.findAccount(LOCAL_ACCOUNT_ID)
    return Boolean(local?.subjectHash && account.subjectHash && local.subjectHash === account.subjectHash)
  }

  recordAccountSuccess(accountId) {
    const account = this.findAccount(accountId)
    if (!account) return
    const changed = Boolean(account.cooldownUntil) || Boolean(account.lastError) || account.reauthNeeded === true
    if (!changed) return
    account.cooldownUntil = 0
    account.lastError = null
    account.reauthNeeded = false
    account.updatedAt = this.now()
    this.save()
  }

  recordAccountFailure(accountId, failure) {
    const account = this.findAccount(accountId)
    if (!account) return 'other'
    const kind = classifyFailure(failure)
    account.lastError = failureMessage(failure)
    account.cooldownUntil = this.now() + cooldownMsFor(kind)
    account.updatedAt = this.now()
    if (kind === 'auth') account.reauthNeeded = true
    this.save()
    return kind
  }

  nextPoolAccount({ triedIds = [], triedSubjects = [] } = {}) {
    if (!this.state.poolEnabled) return null
    const accounts = this.state.accounts
    const triedIdSet = new Set(triedIds)
    const triedSubjectSet = new Set(triedSubjects.filter(Boolean))
    const lastTriedId = triedIds[triedIds.length - 1]
    const lastIndex = accounts.findIndex(account => account.id === lastTriedId)
    const start = lastIndex >= 0 ? lastIndex + 1 : 0
    const now = this.now()
    for (let offset = 0; offset < accounts.length; offset++) {
      const account = accounts[(start + offset) % accounts.length]
      if (triedIdSet.has(account.id)) continue
      if (account.inPool === false) continue
      if (!this.isAccountUsable(account)) continue
      if (account.reauthNeeded) continue
      if (account.cooldownUntil > now) continue
      if (account.subjectHash && triedSubjectSet.has(account.subjectHash)) continue
      return account
    }
    return null
  }

  autoActivateAccount(accountId) {
    const account = this.findAccount(accountId)
    if (!account || !this.isAccountUsable(account)) return false
    if (this.state.activeAccountId === accountId) return true
    this.state.activeAccountId = accountId
    this.save()
    this.logger.info(`[dsh-connect-lobsterai] 账号池已自动切换到 ${account.label}`)
    return true
  }

  accountSubjectKey(accountId) {
    const account = this.findAccount(accountId)
    if (!account) return null
    return account.subjectHash ?? account.id
  }

  // ── 模型目录 ─────────────────────────────────────────────────────────────

  catalogModel(modelId) {
    return this.state.catalog.models.find(model => model.id === modelId) ?? null
  }

  getAdapterModels() {
    return this.state.catalog.models
      .filter(model => model.accessible !== false)
      .map((model) => {
        const settings = effectiveModelSettings(model, this.state.modelSettings[model.id])
        return {
          ...model,
          displayName: displayModelName(model),
          maxTokens: 16_384,
          imageInput: settings.imageInput,
          enabled: settings.enabled,
        }
      })
  }

  isModelEnabled(modelId) {
    const model = this.catalogModel(modelId)
    if (!model || model.accessible === false) return false
    return effectiveModelSettings(model, this.state.modelSettings[modelId]).enabled
  }

  getModelPolicy(modelId) {
    const model = this.catalogModel(modelId)
    if (!model) return null
    const settings = effectiveModelSettings(model, this.state.modelSettings[modelId])
    return {
      thinkingLevels: [...model.thinkingLevels],
      defaultLevel: settings.effectiveDefaultEffort,
      runtimeProfile: model.runtimeProfile ?? null,
      supportsImage: model.supportsImage,
      imageInput: settings.imageInput,
    }
  }

  effectiveDefaultEffort(modelId) {
    const model = this.catalogModel(modelId)
    if (!model) return null
    return effectiveModelSettings(model, this.state.modelSettings[modelId]).effectiveDefaultEffort
  }

  getAttachments() {
    try { return this.ctx?.get?.('attachments') } catch { return undefined }
  }

  invalidateModels() {
    try { this.onCatalogChanged?.() } catch (error) {
      this.logger.warn(`[dsh-connect-lobsterai] 模型目录刷新通知失败：${errorText(error)}`)
    }
  }

  async refreshCatalog({ reason = 'manual' } = {}) {
    if (this.refreshInFlight) return this.refreshInFlight
    const run = this._refreshCatalog(reason).finally(() => { this.refreshInFlight = null })
    this.refreshInFlight = run
    return run
  }

  async _refreshCatalog(reason) {
    this.syncLocalAccount()
    const account = this.ensureActiveAccount()
    const now = this.now()
    let availablePromise = Promise.resolve(account ? null : [])
    let tokenError = null
    if (account) {
      try {
        const token = await this.ensureAccessToken(account.id)
        availablePromise = api.fetchAvailableModels(token, this.apiOptions())
      } catch (error) {
        tokenError = error
        availablePromise = Promise.reject(error)
      }
    }
    const [pricingResult, availableResult] = await Promise.allSettled([
      api.fetchPricingCatalog(this.apiOptions()),
      availablePromise,
    ])
    const pricingModels = pricingResult.status === 'fulfilled' ? pricingResult.value : null
    const availableModels = !account
      ? (pricingModels !== null ? [] : null)
      : (availableResult.status === 'fulfilled' ? availableResult.value : null)
    const pricingError = pricingResult.status === 'rejected' ? errorText(pricingResult.reason) : null
    const availableError = availableResult.status === 'rejected' ? errorText(availableResult.reason) : tokenError ? errorText(tokenError) : null

    if (pricingModels === null && availableModels === null) {
      const message = `模型目录刷新失败：${availableError ?? pricingError ?? '上游目录不可用'}`
      this.state.catalog.error = message
      this.save()
      this.logger.warn(`[dsh-connect-lobsterai] ${message}`)
      return { ok: false, error: message, state: await this.getPublicState({ freshOverview: false, skipCatalogBootstrap: true }) }
    }

    const models = mergeCatalog({ pricingModels: pricingModels ?? [], availableModels })
    this.state.catalog = {
      fetchedAt: now,
      models,
      error: pricingError ? `定价目录读取失败，倍率可能不完整：${pricingError}` : (availableError && account ? `账号模型目录读取失败，已使用公共定价目录：${availableError}` : null),
      source: pricingModels !== null && availableModels !== null && account ? 'pricing+available' : (pricingModels !== null ? 'pricing' : 'available'),
    }
    this.state.modelSettings = reconcileModelSettings(models, this.state.modelSettings)
    this.save()
    this.invalidateModels()
    this.logger.info(`[dsh-connect-lobsterai] 已刷新模型目录（${reason}）：${models.length} 个模型，来源 ${this.state.catalog.source}`)
    return { ok: true, error: this.state.catalog.error, state: await this.getPublicState({ freshOverview: false }) }
  }

  // ── 积分与签到概览 ───────────────────────────────────────────────────────

  overviewKey(account) {
    return `${account.id}:${fingerprintTokens(account.tokens)}`
  }

  async getOverview({ fresh = false } = {}) {
    this.syncLocalAccount()
    const active = this.ensureActiveAccount()
    if (!active) return { ...emptyOverview(this.now()), accounts: this.state.accounts.map(publicAccount), activeAccountId: null, poolEnabled: this.state.poolEnabled }
    const key = this.overviewKey(active)
    const now = this.now()
    if (!fresh && this.overviewCache && this.overviewCache.key === key && now - this.overviewCache.at < OVERVIEW_TTL_MS) {
      return this.decorateOverview(this.overviewCache.value)
    }
    let token
    try {
      token = await this.ensureAccessToken(active.id)
    } catch (error) {
      const account = this.findAccount(active.id) ?? active
      const message = errorText(error)
      const value = {
        account: publicAccount(account),
        credits: { ok: false, total: null, items: [], planName: null, subscriptionStatus: null, error: message, fetchedAt: now },
        checkin: { ok: false, available: false, claimedToday: false, canClaim: false, rewardCredits: 0, claimedDays: 0, totalDays: 0, claimedCredits: 0, error: message, fetchedAt: now },
        fetchedAt: now,
      }
      this.overviewCache = { key: this.overviewKey(account), at: now, value }
      return this.decorateOverview(value)
    }
    const opts = this.apiOptions()
    const [summaryResult, quotaResult, checkinResult] = await Promise.allSettled([
      api.fetchProfileSummary(token, opts),
      api.fetchQuota(token, opts),
      api.fetchCheckinInfo(token, opts),
      // 仅读取；写操作只发生在用户显式点击签到时。
    ])
    const account = this.findAccount(active.id) ?? active
    const summary = summaryResult.status === 'fulfilled' ? summaryResult.value : null
    const quota = quotaResult.status === 'fulfilled' ? quotaResult.value : null
    let credits
    if (!summary || typeof summary !== 'object') {
      credits = {
        ok: false, total: null, items: [], planName: quota?.planName ?? null, subscriptionStatus: quota?.subscriptionStatus ?? null,
        error: summaryResult.status === 'rejected' ? `积分读取失败：${errorText(summaryResult.reason)}` : '积分返回格式无效',
        fetchedAt: this.now(),
      }
    } else {
      const items = Array.isArray(summary.creditItems) ? summary.creditItems.map(item => ({
        type: typeof item?.type === 'string' ? item.type : '',
        label: typeof item?.label === 'string' ? item.label : '',
        labelEn: typeof item?.labelEn === 'string' ? item.labelEn : '',
        remaining: numberOrNull(item?.creditsRemaining),
        expiresAt: typeof item?.expiresAt === 'string' ? item.expiresAt : null,
      })) : []
      credits = {
        ok: true,
        total: numberOrNull(summary.totalCreditsRemaining),
        items,
        planName: quota?.planName ?? summary.planName ?? null,
        subscriptionStatus: quota?.subscriptionStatus ?? null,
        error: null,
        fetchedAt: this.now(),
      }
    }
    let checkin
    if (checkinResult.status === 'fulfilled') {
      checkin = { ok: true, ...checkinResult.value, error: null, fetchedAt: this.now() }
    } else {
      checkin = {
        ok: false, available: false, claimedToday: false, canClaim: false, rewardCredits: 0, claimedDays: 0, totalDays: 0, claimedCredits: 0,
        error: `签到状态读取失败：${errorText(checkinResult.reason)}`, fetchedAt: this.now(),
      }
    }
    const value = { account: publicAccount(account), credits, checkin, fetchedAt: this.now() }
    this.overviewCache = { key: this.overviewKey(account), at: this.now(), value }
    return this.decorateOverview(value)
  }

  decorateOverview(overview) {
    return {
      ...overview,
      accounts: this.state.accounts.map(publicAccount),
      activeAccountId: this.state.activeAccountId,
      poolEnabled: this.state.poolEnabled,
    }
  }

  // ── 对外快照与动作 ───────────────────────────────────────────────────────

  buildCatalogView() {
    return {
      fetchedAt: this.state.catalog.fetchedAt,
      error: this.state.catalog.error,
      source: this.state.catalog.source,
      models: this.state.catalog.models.map((model) => {
        const settings = effectiveModelSettings(model, this.state.modelSettings[model.id])
        return {
          ...model,
          displayName: displayModelName(model),
          settings: { enabled: settings.enabled, imageInput: settings.imageInput, defaultEffort: settings.defaultEffort },
          defaultEffort: settings.effectiveDefaultEffort,
        }
      }),
    }
  }

  async getPublicState({ freshOverview = false, skipCatalogBootstrap = false } = {}) {
    this.syncLocalAccount()
    this.ensureActiveAccount()
    if (!skipCatalogBootstrap && this.state.catalog.models.length === 0 && !this.refreshInFlight) {
      await this.refreshCatalog({ reason: 'initial' })
    }
    const overview = await this.getOverview({ fresh: freshOverview })
    return {
      provider: 'lobsterai',
      accounts: this.state.accounts.map(publicAccount),
      activeAccountId: this.state.activeAccountId,
      poolEnabled: this.state.poolEnabled,
      catalog: this.buildCatalogView(),
      overview,
    }
  }

  async actionRefresh() {
    const refresh = await this.refreshCatalog({ reason: 'manual' })
    const state = await this.getPublicState({ freshOverview: true, skipCatalogBootstrap: true })
    const warning = refresh.error || refresh.state?.catalog?.error || null
    return { message: warning ? '目录已刷新，但上游返回了部分错误' : '模型目录与积分已刷新', warning, state }
  }

  async actionImportLocal() {
    this.syncLocalAccount()
    const local = this.findAccount(LOCAL_ACCOUNT_ID)
    if (!this.isAccountUsable(local)) throw new Error('未检测到本机 LobsterAI 登录，请先在 LobsterAI 桌面端登录')
    let token
    try {
      token = await this.ensureAccessToken(LOCAL_ACCOUNT_ID)
    } catch (error) {
      throw new Error(`导入失败：${errorText(error)}`)
    }
    let profile = null
    try {
      profile = await api.fetchProfile(token, this.apiOptions())
    } catch { /* 读取资料失败时仍按本机缓存的身份导入 */ }
    const subject = subjectOfUser(profile)
    const hash = hashSubject(subject) ?? local.subjectHash ?? fingerprintTokens(local.tokens).slice(0, 32)
    const accountId = hash ? `acct_${hash.slice(0, 12)}` : `acct_${randomUUID().replace(/-/g, '').slice(0, 12)}`
    const now = this.now()
    let record = this.findAccount(accountId)
    const label = profile ? labelForUser(profile, '账号') : local.label.replace(/^本机登录/, '账号')
    if (!record) {
      record = {
        id: accountId,
        source: 'imported',
        label,
        subjectHash: hash,
        tokens: { ...local.tokens },
        inPool: true,
        available: true,
        reauthNeeded: false,
        cooldownUntil: 0,
        lastError: null,
        dbFingerprint: null,
        importedAt: now,
        updatedAt: now,
      }
      this.state.accounts.push(record)
    } else {
      record.label = label
      record.subjectHash = hash
      record.tokens = { ...local.tokens }
      record.available = true
      record.reauthNeeded = false
      record.cooldownUntil = 0
      record.lastError = null
      record.updatedAt = now
    }
    this.save()
    return { message: `已导入本机账号：${label}`, state: await this.getPublicState({ freshOverview: false, skipCatalogBootstrap: true }) }
  }

  async actionSelectAccount(accountId) {
    if (typeof accountId !== 'string' || !accountId) throw new Error('缺少账号')
    this.syncLocalAccount()
    const account = this.findAccount(accountId)
    if (!account) throw new Error('账号不存在')
    if (!this.isAccountUsable(account)) throw new Error('该账号当前不可用，请重新登录并导入')
    if (account.reauthNeeded) throw new Error('该账号登录已失效，请在 LobsterAI 重新登录后再次导入')
    if (this.state.activeAccountId !== accountId) {
      this.state.activeAccountId = accountId
      this.save()
      this.overviewCache = null
    }
    await this.refreshCatalog({ reason: 'account-switch' })
    const state = await this.getPublicState({ freshOverview: true, skipCatalogBootstrap: true })
    return { message: `已切换到 ${account.label}`, state }
  }

  async actionRemoveAccount(accountId) {
    const account = this.findAccount(accountId)
    if (account?.source === 'local') throw new Error('本机登录账号会随 LobsterAI 自动同步，不能移除')
    if (!account) throw new Error('账号不存在')
    this.state.accounts = this.state.accounts.filter(item => item.id !== accountId)
    if (this.state.activeAccountId === accountId) {
      this.state.activeAccountId = null
      this.ensureActiveAccount()
    }
    this.overviewCache = null
    this.save()
    await this.refreshCatalog({ reason: 'account-remove' })
    return { message: `已移除已保存账号：${account.label}`, state: await this.getPublicState({ freshOverview: true, skipCatalogBootstrap: true }) }
  }

  async actionSetPoolEnabled(enabled) {
    this.state.poolEnabled = enabled === true
    this.save()
    return { message: this.state.poolEnabled ? '已开启账号池自动换号' : '已关闭账号池自动换号', state: await this.getPublicState({ freshOverview: false }) }
  }

  async actionSetAccountInPool(accountId, inPool) {
    const account = this.findAccount(accountId)
    if (!account) throw new Error('账号不存在')
    account.inPool = inPool === true
    account.updatedAt = this.now()
    this.save()
    return { message: account.inPool ? `${account.label} 已加入账号池` : `${account.label} 已移出账号池`, state: await this.getPublicState({ freshOverview: false }) }
  }

  async actionUpdateModel(modelId, patch = {}) {
    const model = this.catalogModel(modelId)
    if (!model) throw new Error('模型不存在，请先刷新目录')
    const current = effectiveModelSettings(model, this.state.modelSettings[modelId])
    const next = {
      enabled: current.enabled,
      imageInput: current.imageInput,
      defaultEffort: current.defaultEffort,
    }
    if (typeof patch.enabled === 'boolean') next.enabled = patch.enabled
    if (typeof patch.imageInput === 'boolean') {
      if (patch.imageInput && !model.supportsImage) throw new Error('该模型不支持图片输入')
      next.imageInput = model.supportsImage ? patch.imageInput : false
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'defaultEffort')) {
      if (patch.defaultEffort === null || patch.defaultEffort === '') {
        next.defaultEffort = null
      } else if (typeof patch.defaultEffort === 'string' && model.thinkingLevels.includes(patch.defaultEffort)) {
        next.defaultEffort = patch.defaultEffort
      } else {
        throw new Error('该模型不支持所选的推理强度')
      }
    }
    this.state.modelSettings[modelId] = next
    this.save()
    this.invalidateModels()
    return { message: '模型设置已保存', state: await this.getPublicState({ freshOverview: false }) }
  }

  async actionSetAllModelsEnabled(enabled) {
    if (typeof enabled !== 'boolean') throw new Error('enabled 参数必须是布尔值')
    const models = this.state.catalog.models
    if (models.length === 0) throw new Error('模型目录为空，请先刷新目录')
    let changed = 0
    for (const model of models) {
      const current = effectiveModelSettings(model, this.state.modelSettings[model.id])
      if (current.enabled === enabled) continue
      this.state.modelSettings[model.id] = {
        enabled,
        imageInput: current.imageInput,
        defaultEffort: current.defaultEffort,
      }
      changed += 1
    }
    if (changed > 0) {
      this.save()
      this.invalidateModels()
    }
    const label = enabled ? '已全部启用' : '已全部禁用'
    return {
      message: `${label}（共 ${models.length} 个模型，更新 ${changed} 个）`,
      enabled,
      changed,
      total: models.length,
      state: await this.getPublicState({ freshOverview: false }),
    }
  }

  async actionCheckin() {
    this.syncLocalAccount()
    const active = this.ensureActiveAccount()
    if (!active) throw new Error('LobsterAI 未登录，无法签到')
    const token = await this.getAccessTokenForRequest(active.id)
    const opts = this.apiOptions()
    const info = await api.fetchCheckinInfo(token, opts)
    if (!info.available) throw new Error('当前账号没有可用的每日签到活动')
    if (info.claimedToday) {
      this.overviewCache = null
      return { message: '今日已签到', alreadyCheckedIn: true, creditsGranted: 0, state: await this.getPublicState({ freshOverview: true }) }
    }
    if (!info.canClaim) throw new Error('今天暂时无法签到')
    let result
    try {
      result = await api.claimDailyCheckin(token, info, opts)
    } catch (error) {
      if (error instanceof api.LobsterApiError && error.code === 51104) {
        result = { alreadyCheckedIn: true, creditsGranted: 0 }
      } else {
        throw new Error(`签到失败：${errorText(error)}`)
      }
    }
    this.overviewCache = null
    const message = result.alreadyCheckedIn ? '今日已签到' : `签到成功，获得 ${result.creditsGranted} 积分`
    return { message, alreadyCheckedIn: result.alreadyCheckedIn, creditsGranted: result.creditsGranted, state: await this.getPublicState({ freshOverview: true }) }
  }

  // ── 自动刷新 ─────────────────────────────────────────────────────────────

  startAutoRefresh(intervalMs = AUTO_REFRESH_INTERVAL_MS) {
    this.stopAutoRefresh()
    this.autoRefreshTimer = setInterval(() => {
      this.refreshCatalog({ reason: 'auto' }).catch(error => {
        this.logger.warn(`[dsh-connect-lobsterai] 自动刷新模型目录失败：${errorText(error)}`)
      })
    }, intervalMs)
    this.autoRefreshTimer.unref?.()
  }

  stopAutoRefresh() {
    if (this.autoRefreshTimer) {
      clearInterval(this.autoRefreshTimer)
      this.autoRefreshTimer = null
    }
  }
}
