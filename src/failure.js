const AUTH_CODES = new Set(['AUTH', 'ACCOUNT_SIGN_IN_REQUIRED', 'ACCOUNT_TOKEN_INVALID', 'INVALID_CREDENTIAL', 'MISSING_CREDENTIAL'])
const QUOTA_CODES = new Set(['QUOTA', 'ACCOUNT_QUOTA'])
const RATE_CODES = new Set(['RATE_LIMIT'])

function statusOf(value) {
  const status = value?.status ?? value?.statusCode
  return typeof status === 'number' && Number.isFinite(status) ? status : null
}

export function failureMessage(failure) {
  const raw = typeof failure === 'string'
    ? failure
    : (typeof failure?.message === 'string' ? failure.message : String(failure ?? '未知错误'))
  return raw.replace(/\s+/g, ' ').trim().slice(0, 240) || '未知错误'
}

export function isAuthFailure(failure) {
  const code = String(failure?.code ?? '').toUpperCase()
  const status = statusOf(failure)
  if (AUTH_CODES.has(code)) return true
  if (code === 'HTTP_401' || code === 'HTTP_403' || status === 401 || status === 403) return true
  return /unauthoriz|invalid.*token|token.*(expired|invalid)|登录.*(失效|过期)|未登录|no auth tokens/i.test(failureMessage(failure))
}

export function isQuotaFailure(failure) {
  const code = String(failure?.code ?? '').toUpperCase()
  const status = statusOf(failure)
  if (QUOTA_CODES.has(code)) return true
  if (code === 'HTTP_402' || status === 402) return true
  return /insufficient[_\s-]*credits?|quota|积分不足|余额不足|额度不足|额度已用完|credit.*(exhausted|insufficient)/i.test(failureMessage(failure))
}

export function isRateLimitFailure(failure) {
  const code = String(failure?.code ?? '').toUpperCase()
  const status = statusOf(failure)
  if (RATE_CODES.has(code)) return true
  if (code === 'HTTP_429' || status === 429) return true
  return /rate[_\s-]*limit|too many requests|请求过于频繁|限流/i.test(failureMessage(failure))
}

export function isPoolRetryableFailure(failure) {
  return isAuthFailure(failure) || isQuotaFailure(failure) || isRateLimitFailure(failure)
}

export function classifyFailure(failure) {
  if (isAuthFailure(failure)) return 'auth'
  if (isQuotaFailure(failure)) return 'quota'
  if (isRateLimitFailure(failure)) return 'rate_limit'
  return 'other'
}

export function cooldownMsFor(kind) {
  if (kind === 'quota') return 10 * 60 * 1000
  if (kind === 'rate_limit') return 60 * 1000
  if (kind === 'auth') return 5 * 60 * 1000
  return 0
}
