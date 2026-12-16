import { createHash } from 'node:crypto'

export function maskIdentifier(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) return ''
  if (text.includes('*')) return text
  if (text.includes('@')) {
    const [local, domain] = text.split('@')
    return `${local.slice(0, 1)}***@${domain}`
  }
  if (/^\+?\d[\d -]{5,}$/.test(text)) {
    const digits = text.replace(/[^\d]/g, '')
    return digits.length >= 7
      ? `${digits.slice(0, 3)}****${digits.slice(-4)}`
      : '***'
  }
  if (text.length <= 2) return '***'
  return `${text.slice(0, 1)}***${text.slice(-1)}`
}

export function subjectOfUser(user) {
  if (!user || typeof user !== 'object') return null
  for (const key of ['yid', 'userId', 'id']) {
    const value = user[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  }
  return null
}

export function subjectHash(subject) {
  return subject ? createHash('sha256').update(String(subject)).digest('hex') : null
}

export function accountIdForSubject(subject) {
  const hash = subjectHash(subject)
  return hash ? `acct_${hash.slice(0, 12)}` : null
}

export function labelForUser(user, prefix) {
  const nickname = typeof user?.nickname === 'string' ? user.nickname.trim() : ''
  const yid = typeof user?.yid === 'string' ? user.yid.trim() : ''
  const masked = maskIdentifier(nickname || yid || subjectOfUser(user) || '')
  return masked ? `${prefix} · ${masked}` : prefix
}

export function subjectKeyOfAccount(account) {
  return account?.subjectHash ?? account?.id ?? null
}
