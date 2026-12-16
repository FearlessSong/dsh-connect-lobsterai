import fs from 'node:fs'
import path from 'node:path'

export function createDefaultState() {
  return {
    version: 1,
    accounts: [],
    activeAccountId: null,
    poolEnabled: true,
    catalog: { fetchedAt: 0, models: [], error: null, source: null },
    modelSettings: {},
  }
}

function normalizeAccount(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id) return null
  const tokens = raw.tokens && typeof raw.tokens === 'object'
    && typeof raw.tokens.accessToken === 'string' && typeof raw.tokens.refreshToken === 'string'
    ? { accessToken: raw.tokens.accessToken, refreshToken: raw.tokens.refreshToken }
    : null
  return {
    id: raw.id,
    source: raw.source === 'local' ? 'local' : 'imported',
    label: typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : 'LobsterAI 账号',
    subjectHash: typeof raw.subjectHash === 'string' ? raw.subjectHash : null,
    tokens,
    inPool: raw.inPool !== false,
    available: raw.available !== false,
    reauthNeeded: raw.reauthNeeded === true,
    cooldownUntil: typeof raw.cooldownUntil === 'number' && Number.isFinite(raw.cooldownUntil) ? raw.cooldownUntil : 0,
    lastError: typeof raw.lastError === 'string' ? raw.lastError : null,
    dbFingerprint: typeof raw.dbFingerprint === 'string' ? raw.dbFingerprint : null,
    importedAt: typeof raw.importedAt === 'number' ? raw.importedAt : 0,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  }
}

export function normalizeLoadedState(raw) {
  const base = createDefaultState()
  if (!raw || typeof raw !== 'object') return base
  const accounts = Array.isArray(raw.accounts) ? raw.accounts.map(normalizeAccount).filter(Boolean) : []
  const catalog = raw.catalog && typeof raw.catalog === 'object'
    ? {
        fetchedAt: typeof raw.catalog.fetchedAt === 'number' ? raw.catalog.fetchedAt : 0,
        models: Array.isArray(raw.catalog.models) ? raw.catalog.models.filter(row => row && typeof row.id === 'string') : [],
        error: typeof raw.catalog.error === 'string' ? raw.catalog.error : null,
        source: typeof raw.catalog.source === 'string' ? raw.catalog.source : null,
      }
    : base.catalog
  const modelSettings = raw.modelSettings && typeof raw.modelSettings === 'object' && !Array.isArray(raw.modelSettings)
    ? raw.modelSettings
    : {}
  return {
    ...base,
    accounts,
    activeAccountId: accounts.some(account => account.id === raw.activeAccountId) ? raw.activeAccountId : null,
    poolEnabled: raw.poolEnabled !== false,
    catalog,
    modelSettings,
  }
}

/** 插件自己的小状态文件；同一进程内同步写入，避免并发写坏。 */
export class PluginStore {
  constructor(filePath) {
    this.filePath = filePath
    this.state = createDefaultState()
  }

  load() {
    try {
      const raw = fs.readFileSync(this.filePath, 'utf8')
      this.state = normalizeLoadedState(JSON.parse(raw))
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        try {
          const backup = `${this.filePath}.corrupt-${Date.now()}`
          fs.copyFileSync(this.filePath, backup)
          console.warn(`[dsh-connect-lobsterai] 状态文件损坏，已另存为 ${path.basename(backup)} 并重置：${error instanceof Error ? error.message : String(error)}`)
        } catch { /* 备份失败不阻止插件启动 */ }
      }
      this.state = createDefaultState()
    }
    return this.state
  }

  save() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true })
    const temp = `${this.filePath}.${process.pid}.tmp`
    fs.writeFileSync(temp, `${JSON.stringify(this.state, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
    try {
      fs.renameSync(temp, this.filePath)
    } catch {
      try { fs.rmSync(this.filePath, { force: true }) } catch { /* ignore */ }
      fs.renameSync(temp, this.filePath)
    }
  }
}

export function publicAccount(account) {
  return {
    id: account.id,
    source: account.source,
    label: account.label,
    inPool: account.inPool !== false,
    available: account.available !== false,
    reauthNeeded: account.reauthNeeded === true,
    cooldownUntil: account.cooldownUntil || 0,
    lastError: account.lastError || null,
    isLocal: account.source === 'local',
  }
}
