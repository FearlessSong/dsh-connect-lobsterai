import { ROUTE_PREFIX } from '../constants.js'

/** 子路径部署时也把插件请求解析到页面的 baseURI 下。 */
export function resolveRequestUrl(logical, base = typeof document !== 'undefined' ? document.baseURI : undefined) {
  if (!base) return logical
  try {
    const url = new URL(logical.replace(/^\/+/u, ''), base)
    return `${url.pathname}${url.search}`
  } catch {
    return logical
  }
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(resolveRequestUrl(`${ROUTE_PREFIX}${path}`), {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })
  let json = null
  try { json = await response.json() } catch { /* 非 JSON 错误由状态码兜底 */ }
  if (!response.ok || !json || json.ok === false) {
    throw new Error(json?.error || `HTTP ${response.status}`)
  }
  return json
}

export function formatCredits(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '--'
  return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format(value)
}

export function formatMultiplier(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `×${value.toFixed(2)}` : '—'
}

export function isEnglishUi() {
  try {
    const lang = (typeof document !== 'undefined' && (document.documentElement.lang || ''))
      || (typeof navigator !== 'undefined' && (navigator.language || ''))
      || ''
    return lang.toLowerCase().startsWith('en')
  } catch {
    return false
  }
}

export function formatDateTime(ms, english = false) {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return ''
  try {
    return new Date(ms).toLocaleString(english ? 'en-US' : 'zh-CN', {
      month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return new Date(ms).toISOString().slice(5, 16).replace('T', ' ')
  }
}

export function formatExpiry(iso, english = false) {
  if (typeof iso !== 'string' || !iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  try {
    return date.toLocaleDateString(english ? 'en-US' : 'zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  } catch {
    return iso.slice(0, 10)
  }
}

export function thinkingLevelLabel(level, t) {
  const key = `thinking${String(level).charAt(0).toUpperCase()}${String(level).slice(1)}`
  const label = t(key)
  return label === key ? String(level) : label
}

export function creditItemLabel(item, english = false) {
  if (english && item?.labelEn) return item.labelEn
  return item?.label || item?.labelEn || item?.type || ''
}
