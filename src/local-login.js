import { existsSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

/**
 * LobsterAI 桌面端把当前登录态明文保存在 userData 目录的 `lobsterai.sqlite`
 * 的 kv 表中（`auth_tokens` / `auth_user`）。插件只读这个库，不写入、不切换
 * 桌面端账号，也不改动它的登录状态。
 */
export function resolveLocalDatabasePath({ env = process.env, platform = process.platform, homedir = os.homedir() } = {}) {
  if (typeof env.LOBSTERAI_DB_PATH === 'string' && env.LOBSTERAI_DB_PATH.trim()) {
    return env.LOBSTERAI_DB_PATH.trim()
  }
  const dataDirs = []
  if (typeof env.LOBSTERAI_USER_DATA_DIR === 'string' && env.LOBSTERAI_USER_DATA_DIR.trim()) {
    dataDirs.push(env.LOBSTERAI_USER_DATA_DIR.trim())
  }
  if (platform === 'win32') {
    if (env.APPDATA) dataDirs.push(path.join(env.APPDATA, 'LobsterAI'))
    if (env.LOCALAPPDATA) dataDirs.push(path.join(env.LOCALAPPDATA, 'LobsterAI'))
  } else if (platform === 'darwin') {
    dataDirs.push(path.join(homedir, 'Library', 'Application Support', 'LobsterAI'))
  } else {
    const configHome = env.XDG_CONFIG_HOME || path.join(homedir, '.config')
    dataDirs.push(path.join(configHome, 'LobsterAI'))
  }
  for (const dir of dataDirs) {
    const candidate = path.join(dir, 'lobsterai.sqlite')
    if (existsSync(candidate)) return candidate
  }
  return dataDirs.length > 0 ? path.join(dataDirs[0], 'lobsterai.sqlite') : null
}

function parseKvJson(raw) {
  if (typeof raw !== 'string') return undefined
  try { return JSON.parse(raw) } catch { return undefined }
}

export function readLocalLogin({ dbPath, env = process.env, platform = process.platform, homedir = os.homedir() } = {}) {
  const resolved = dbPath ?? resolveLocalDatabasePath({ env, platform, homedir })
  if (!resolved || !existsSync(resolved)) {
    return { found: false, dbPath: resolved ?? null, tokens: null, user: null, reason: 'missing' }
  }
  let db
  try {
    db = new DatabaseSync(resolved, { readOnly: true })
    db.exec('PRAGMA busy_timeout = 2500')
    const tokenRow = db.prepare('SELECT value FROM kv WHERE key = ?').get('auth_tokens')
    const userRow = db.prepare('SELECT value FROM kv WHERE key = ?').get('auth_user')
    const parsedTokens = parseKvJson(tokenRow?.value)
    const parsedUser = parseKvJson(userRow?.value)
    const tokens = parsedTokens && typeof parsedTokens.accessToken === 'string' && parsedTokens.accessToken.trim()
      && typeof parsedTokens.refreshToken === 'string' && parsedTokens.refreshToken.trim()
      ? { accessToken: parsedTokens.accessToken.trim(), refreshToken: parsedTokens.refreshToken.trim() }
      : null
    const user = parsedUser && typeof parsedUser === 'object' && !Array.isArray(parsedUser) ? parsedUser : null
    return { found: true, dbPath: resolved, tokens, user, reason: tokens ? null : 'logged-out' }
  } catch (error) {
    const err = new Error(`读取本机 LobsterAI 登录失败：${error instanceof Error ? error.message : String(error)}`)
    err.code = 'LOCAL_LOGIN_READ_FAILED'
    throw err
  } finally {
    try { db?.close() } catch { /* 只读连接关闭失败不影响结果 */ }
  }
}
