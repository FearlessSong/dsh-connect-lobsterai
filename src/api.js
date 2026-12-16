import { randomUUID } from 'node:crypto'
import {
  CHECKIN_CONTAINER_API_VERSION,
  CHECKIN_PLACEMENT,
  CLIENT_CAPABILITIES,
  DEFAULT_CLIENT_VERSION,
  DEFAULT_SERVER_BASE,
  TOKEN_REFRESH_SKEW_MS,
} from './constants.js'

export class LobsterApiError extends Error {
  constructor(message, { status = null, code = null, body = null } = {}) {
    super(message)
    this.name = 'LobsterApiError'
    this.status = status
    this.code = code
    this.body = body
  }
}

function authHeaders({ token, clientVersion, json = false, accept = 'application/json' }) {
  const headers = {
    Accept: accept,
    'Cache-Control': 'no-store',
    'X-LobsterAI-Client-Version': clientVersion || DEFAULT_CLIENT_VERSION,
    'X-LobsterAI-Client-Capabilities': CLIENT_CAPABILITIES,
  }
  if (token) headers.Authorization = `Bearer ${token}`
  if (json) headers['Content-Type'] = 'application/json'
  return headers
}

function errorMessageOf(body, fallback) {
  if (body && typeof body === 'object') {
    if (typeof body.message === 'string' && body.message.trim()) return body.message.trim()
    if (typeof body.error === 'string' && body.error.trim()) return body.error.trim()
    if (body.error && typeof body.error === 'object' && typeof body.error.message === 'string') return body.error.message.trim()
  }
  return fallback
}

async function readBody(response) {
  const text = await response.text().catch(() => '')
  if (!text) return null
  try { return JSON.parse(text) } catch { return text }
}

async function requestOnce(url, init = {}, { fetchImpl = fetch, timeoutMs = 30_000 } = {}) {
  const controller = new AbortController()
  const outerSignal = init.signal
  const timeout = setTimeout(() => controller.abort(new Error('请求超时')), timeoutMs)
  const onAbort = () => controller.abort(outerSignal?.reason)
  if (outerSignal) {
    if (outerSignal.aborted) controller.abort(outerSignal.reason)
    else outerSignal.addEventListener('abort', onAbort, { once: true })
  }
  try {
    let response
    try {
      response = await fetchImpl(url, { ...init, signal: controller.signal })
    } catch (error) {
      const cause = error?.cause
      const detail = cause?.code === 'UND_ERR_CONNECT_TIMEOUT'
        ? '连接超时'
        : (cause?.code === 'ECONNRESET' ? '连接被重置' : (cause?.code || cause?.message || error?.message || '网络错误'))
      throw new LobsterApiError(`无法连接 LobsterAI 上游（${detail}）`, { status: null })
    }
    const body = await readBody(response)
    return { response, body }
  } finally {
    clearTimeout(timeout)
    outerSignal?.removeEventListener?.('abort', onAbort)
  }
}

async function requestJson(url, init = {}, opts = {}) {
  // 只对幂等的读取请求自动重试；签到/刷新令牌等 POST 不自动重放。
  const method = String(init.method || 'GET').toUpperCase()
  const retries = method === 'GET' || method === 'HEAD' ? 1 : 0
  let lastError
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await requestOnce(url, init, opts)
    } catch (error) {
      lastError = error
      if (attempt >= retries) break
      await new Promise(resolve => setTimeout(resolve, 250))
    }
  }
  throw lastError
}

function ensureEnvelope(url, { response, body }) {
  const code = body && typeof body === 'object' ? body.code : undefined
  if (!response.ok || code !== 0 || (body && typeof body === 'object' && body.data === undefined)) {
    const message = errorMessageOf(body, `上游返回 HTTP ${response.status}`)
    throw new LobsterApiError(message, { status: response.status, code: typeof code === 'number' ? code : null, body })
  }
  return body.data
}

export function tokenExpiryMs(token) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length < 2) return null
  try {
    const payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'))
    return typeof payload.exp === 'number' && Number.isFinite(payload.exp) ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

export function tokenNeedsRefresh(token, now = Date.now(), skewMs = TOKEN_REFRESH_SKEW_MS) {
  const expiry = tokenExpiryMs(token)
  return expiry !== null && expiry - now <= skewMs
}

function versionOf(opts) {
  return opts.clientVersion || DEFAULT_CLIENT_VERSION
}

function baseOf(opts) {
  return (opts.baseUrl || DEFAULT_SERVER_BASE).replace(/\/+$/, '')
}

export async function fetchPricingCatalog(opts = {}) {
  const url = `${baseOf(opts)}/api/models/pricing-catalog`
  const result = await requestJson(url, { method: 'GET', headers: authHeaders({ clientVersion: versionOf(opts) }) }, opts)
  const data = ensureEnvelope(url, result)
  if (!data || !Array.isArray(data.textModels)) throw new LobsterApiError('定价目录缺少 textModels', { status: 200 })
  return data.textModels
}

export async function fetchAvailableModels(token, opts = {}) {
  const url = `${baseOf(opts)}/api/models/available`
  const result = await requestJson(url, { method: 'GET', headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts)
  const data = ensureEnvelope(url, result)
  if (!Array.isArray(data)) throw new LobsterApiError('可用模型目录格式无效', { status: 200 })
  return data
}

export async function fetchProfile(token, opts = {}) {
  const url = `${baseOf(opts)}/api/user/profile`
  const result = await requestJson(url, { method: 'GET', headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts)
  return ensureEnvelope(url, result)
}

export async function fetchQuota(token, opts = {}) {
  const url = `${baseOf(opts)}/api/user/quota`
  const result = await requestJson(url, { method: 'GET', headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts)
  return ensureEnvelope(url, result)
}

export async function fetchProfileSummary(token, opts = {}) {
  const url = `${baseOf(opts)}/api/user/profile-summary`
  const result = await requestJson(url, { method: 'GET', headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts)
  return ensureEnvelope(url, result)
}

export async function refreshAuthTokens(refreshToken, opts = {}) {
  if (!refreshToken) throw new LobsterApiError('没有可用的刷新令牌', { status: 401 })
  const url = `${baseOf(opts)}/api/auth/refresh`
  const result = await requestJson(url, {
    method: 'POST',
    headers: authHeaders({ clientVersion: versionOf(opts), json: true }),
    body: JSON.stringify({ refreshToken }),
  }, opts)
  let data
  try {
    data = ensureEnvelope(url, result)
  } catch (error) {
    if (error instanceof LobsterApiError) error.refreshRejected = true
    throw error
  }
  if (!data || typeof data.accessToken !== 'string' || !data.accessToken.trim()) {
    throw new LobsterApiError('刷新登录态返回无效令牌', { status: result.response.status, code: result.body?.code ?? null })
  }
  return {
    accessToken: data.accessToken.trim(),
    refreshToken: typeof data.refreshToken === 'string' && data.refreshToken.trim() ? data.refreshToken.trim() : refreshToken,
  }
}

function checkinQuery(opts) {
  const params = new URLSearchParams({
    placement: CHECKIN_PLACEMENT,
    clientVersion: versionOf(opts),
    containerApiVersion: String(CHECKIN_CONTAINER_API_VERSION),
    platform: opts.platform || process.platform,
  })
  return params.toString()
}

export async function fetchCheckinSlot(token, opts = {}) {
  const url = `${baseOf(opts)}/api/client-activities/slot?${checkinQuery(opts)}`
  const result = await requestJson(url, { method: 'GET', headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts)
  return ensureEnvelope(url, result)
}

export async function fetchCheckinContext(token, activityCode, configRevision, opts = {}) {
  const url = `${baseOf(opts)}/api/client-activities/${encodeURIComponent(activityCode)}/context?configRevision=${encodeURIComponent(String(configRevision))}`
  const result = await requestJson(url, { method: 'GET', headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts)
  return ensureEnvelope(url, result)
}

/** 只读读取每日签到活动与今日状态，供卡片与胶囊展示。 */
export async function fetchCheckinInfo(token, opts = {}) {
  const slot = await fetchCheckinSlot(token, opts)
  const activity = slot?.activity
  if (slot?.slotState !== 'available' || !activity || activity.activityType !== 'daily_check_in') {
    return {
      available: false,
      claimedToday: false,
      canClaim: false,
      rewardCredits: 0,
      claimedDays: 0,
      totalDays: 0,
      claimedCredits: 0,
      activityCode: null,
      configRevision: null,
      title: null,
      serverTime: slot?.serverTime ?? null,
    }
  }
  const context = await fetchCheckinContext(token, activity.activityCode, activity.configRevision, opts)
  const state = context?.state ?? {}
  const actions = Array.isArray(context?.actions) ? context.actions : []
  const active = context?.lifecycleState === 'active'
  const claimedToday = state.claimedToday === true
  return {
    available: active,
    claimedToday,
    canClaim: active && !claimedToday && actions.includes('check_in'),
    rewardCredits: typeof state.rewardCredits === 'number' ? state.rewardCredits : 0,
    claimedDays: typeof state.claimedDays === 'number' ? state.claimedDays : 0,
    totalDays: typeof state.totalDays === 'number' ? state.totalDays : 0,
    claimedCredits: typeof state.claimedCredits === 'number' ? state.claimedCredits : 0,
    timezone: state.timezone ?? activity.timezone ?? null,
    activityCode: activity.activityCode,
    configRevision: activity.configRevision,
    title: activity.cardTitle ?? null,
    lifecycleState: context?.lifecycleState ?? null,
    serverTime: context?.serverTime ?? slot.serverTime ?? null,
  }
}

export async function claimDailyCheckin(token, info, opts = {}) {
  if (!info?.activityCode || !Number.isInteger(info.configRevision)) {
    throw new LobsterApiError('当前没有可签到的活动', { status: 400 })
  }
  const url = `${baseOf(opts)}/api/client-activities/${encodeURIComponent(info.activityCode)}/actions/check_in`
  const idempotencyKey = `lb-connect-${randomUUID()}`.slice(0, 64)
  const result = await requestJson(url, {
    method: 'POST',
    headers: authHeaders({ token, clientVersion: versionOf(opts), json: true }),
    body: JSON.stringify({ configRevision: info.configRevision, idempotencyKey, payload: {} }),
  }, opts)
  const code = result.body && typeof result.body === 'object' ? result.body.code : undefined
  if (code === 51104) return { alreadyCheckedIn: true, creditsGranted: 0 }
  const data = ensureEnvelope(url, result)
  return {
    alreadyCheckedIn: false,
    creditsGranted: typeof data?.result?.creditsGranted === 'number' ? data.result.creditsGranted : 0,
    claimedAt: data?.result?.claimedAt ?? null,
    expiresAt: data?.result?.expiresAt ?? null,
    replayed: data?.replayed === true,
  }
}
