import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { en, formatTemplate as fmt, zh } from './i18n.js'
import {
  apiRequest,
  creditItemLabel,
  formatCredits,
  formatDateTime,
  formatExpiry,
  formatMultiplier,
  isEnglishUi,
  thinkingLevelLabel,
} from './helpers.js'
import { LOBSTER_CSS } from './styles.js'

export const name = 'dsh-connect-lobsterai-client'
export const inject = ['slots', 'locale']

function CoinIcon({ className = 'lb-icon' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 5.8v8.4M7.3 8.1h5.4M7.3 11.9h5.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function RefreshIcon({ className = 'lb-icon' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M16.2 8.1A6.5 6.5 0 1 0 16.4 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16.6 4.2v4h-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ImportIcon({ className = 'lb-icon' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 3.5v8.4M6.7 8.8 10 12.1l3.3-3.3M4 13.5v1.8c0 .7.5 1.2 1.2 1.2h9.6c.7 0 1.2-.5 1.2-1.2v-1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function GiftIcon({ className = 'lb-icon' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.6 8.2h12.8v3H3.6zM5 11.2v5.1h10v-5.1M10 8.2v8.1M10 8.2C8.8 5 4.6 5 5.1 7.4c.2 1 2.4.8 4.9.8Zm0 0c1.2-3.2 5.4-3.2 4.9-.8-.2 1-2.4.8-4.9.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CloseIcon({ className = 'lb-icon' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m5.5 5.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function NavIcon({ size = 16, active = true }) {
  // Q 版大尾龙虾：主体沿用原坐标，小尺寸下略放大并加粗触角，保证 16px 导航行也能读清。
  const compact = size <= 18
  const scaleX = compact ? 0.33 : 0.32
  const scaleY = compact ? 0.25 : 0.24
  const centerY = compact ? 64 : 64.5
  const antennaWidth = compact ? 17 : 13
  const nodeRadius = compact ? 12 : 9.2
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', flex: 'none', opacity: active === false ? 0.75 : 1 }}
    >
      <defs>
        <linearGradient id="dsh-lb-tile" x1="14" y1="0" x2="116" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ff8a62" />
          <stop offset="0.3" stopColor="#ff5f38" />
          <stop offset="0.68" stopColor="#ff4621" />
          <stop offset="1" stopColor="#ed3417" />
        </linearGradient>
        <radialGradient id="dsh-lb-sheen" cx="32" cy="10" r="102" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd5bf" stopOpacity="0.48" />
          <stop offset="0.42" stopColor="#ffb99e" stopOpacity="0.13" />
          <stop offset="0.76" stopColor="#ff9a78" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dsh-lb-ink" x1="256" y1="120" x2="256" y2="430" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffbf8" />
          <stop offset="0.5" stopColor="#fff3ed" />
          <stop offset="1" stopColor="#ffe5dc" />
        </linearGradient>
        <linearGradient id="dsh-lb-rim" x1="14" y1="1" x2="114" y2="127" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff2e8" stopOpacity="0.42" />
          <stop offset="0.42" stopColor="#ffd4c0" stopOpacity="0.08" />
          <stop offset="1" stopColor="#b62d12" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="dsh-lb-tail-ink" x1="64" y1="84" x2="64" y2="123" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff4ef" />
          <stop offset="0.55" stopColor="#ffefe8" />
          <stop offset="1" stopColor="#ffeae2" />
        </linearGradient>
        <path id="dsh-lb-claw" d="M166.5 136.5C158 137 146 150 133 165C116 184 101 203 96 224C91.5 241 93 261 101 279C109 296 122 307 139 309C156 310.5 173 299 185 282C194 268 197 252 195.5 236C194.5 218 192 196 187 180C185 173.5 183 170 180.5 170.5C176.5 171.5 173.5 183 172.5 196C171.5 210 172 222 166 227C163 229.5 158.5 228.5 156 225C152.5 220 151.5 210 152.5 200C154 182 158.5 162 165 144C167 139 168.5 136.5 166.5 136.5Z" />
        <path id="dsh-lb-fin" d="M134.5 323C134 320.5 136.5 318.5 139 317.5C149 312.5 160 307.5 172 305.5C183 304 191.5 311 194.5 322C196 335 195 350 191 364C189.5 368.5 186 370 182 368.5C163 360 146 343 134.5 323Z" />
        <path id="dsh-lb-body" d="M261.5 230C246 230 234 245 226 266C218 287 210 316 206 343C204.8 351 204 359 204 367C204 376 210.5 382 220 382L303 382C312.5 382 319 376 319 367C319 359 318.2 351 317 343C313 316 305 287 297 266C289 245 277 230 261.5 230Z" />
      </defs>
      <rect width="128" height="128" rx="29" fill="url(#dsh-lb-tile)" />
      <rect width="128" height="128" rx="29" fill="url(#dsh-lb-sheen)" />
      <rect x="0.75" y="0.75" width="126.5" height="126.5" rx="28.25" fill="none" stroke="url(#dsh-lb-rim)" strokeWidth="1.5" />
      <g fill="url(#dsh-lb-tail-ink)">
        <path d="M 63 85 C 53 85 42 89 33 97 C 26 104 26 111 31 115 C 37 119 45 117 51 112 C 58 106 63 96 63 85 Z" />
        <path d="M 65 85 C 75 85 86 89 95 97 C 102 104 102 111 97 115 C 91 119 83 117 77 112 C 70 106 65 96 65 85 Z" />
      </g>
      <g fill="url(#dsh-lb-tail-ink)" stroke="url(#dsh-lb-tile)" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M 64 84 C 73 84 78 94 78 104 C 78 114 72 122 64 123 C 56 122 50 114 50 104 C 50 94 55 84 64 84 Z" />
      </g>
      <g transform={`translate(64 ${centerY}) scale(${scaleX} ${scaleY}) translate(-261.5 -277.5)`}>
        <g fill="url(#dsh-lb-ink)">
          <use href="#dsh-lb-claw" transform="translate(-6.5 0) rotate(9 142 224)" />
          <use href="#dsh-lb-claw" transform="translate(529.5 0) scale(-1 1) rotate(9 142 224)" />
          <use href="#dsh-lb-fin" transform="translate(-6 0)" />
          <use href="#dsh-lb-fin" transform="translate(529 0) scale(-1 1)" />
          <use href="#dsh-lb-body" />
        </g>
        <g fill="none" stroke="url(#dsh-lb-ink)" strokeWidth={antennaWidth} strokeLinecap="round">
          <path d="M251 233C248 218 241 204 231 195C227 192 223 190 218 189" />
          <path d="M272 233C275 218 282 204 292 195C296 192 300 190 305 189" />
        </g>
        <g fill="url(#dsh-lb-ink)">
          <circle cx="216.5" cy="188.5" r={nodeRadius} />
          <circle cx="306.5" cy="188.5" r={nodeRadius} />
        </g>
      </g>
    </svg>
  )
}

function displayAccountLabel(account, english) {
  let label = account?.label || ''
  if (english) {
    if (label.startsWith('本机登录')) label = `Local${label.slice(4)}`
    else if (label.startsWith('账号')) label = `Account${label.slice(2)}`
  }
  return label || (english ? 'LobsterAI account' : 'LobsterAI 账号')
}

function sourceLabel(source, t) {
  if (source === 'pricing+available') return t('sourcePricingAvailable')
  if (source === 'pricing') return t('sourcePricing')
  if (source === 'available') return t('sourceAvailable')
  return '—'
}

function accountStateText(account, t, english) {
  const parts = []
  parts.push(account.source === 'local' ? t('accountsLocalFollow') : t('accountsImported'))
  if (account.available === false) parts.push(t('accountsUnavailable'))
  if (account.reauthNeeded) parts.push(t('accountsExpired'))
  if (account.cooldownUntil && account.cooldownUntil > Date.now()) parts.push(t('accountsCooldown'))
  return parts.join(' · ')
}

function NoticeBanner({ notice, onClose }) {
  if (!notice) return null
  return (
    <div className="lb-notice" data-kind={notice.kind} role={notice.kind === 'error' ? 'alert' : 'status'}>
      <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{notice.text}</span>
      {onClose ? <button type="button" className="lb-notice-close" onClick={onClose} aria-label="close">×</button> : null}
    </div>
  )
}

function CreditItems({ items, english, t }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <div className="lb-hint">{t('creditsEmpty')}</div>
  }
  return (
    <div className="lb-credits-items">
      {items.map((item, index) => (
        <div className="lb-credit-item" key={`${item.type}-${item.label}-${index}`}>
          <span className="lb-credit-item-label">
            <span className="lb-credit-item-name">{creditItemLabel(item, english)}</span>
            {item.expiresAt ? (
              <span className="lb-credit-item-exp">{t('creditsExpires')} {formatExpiry(item.expiresAt, english)}</span>
            ) : null}
          </span>
          <span className="lb-credit-item-value">{formatCredits(item.remaining)}</span>
        </div>
      ))}
    </div>
  )
}

export function LobsterSettingsCard(props) {
  const t = props.t ?? (key => key)
  const english = isEnglishUi()
  const [state, setState] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const timerRef = useRef(null)
  const aliveRef = useRef(true)

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const showNotice = (kind, text) => {
    if (!aliveRef.current) return
    if (timerRef.current) clearTimeout(timerRef.current)
    setNotice({ kind, text })
    timerRef.current = setTimeout(() => {
      if (aliveRef.current) setNotice(null)
    }, 6000)
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    apiRequest('/state').then((result) => {
      if (!active) return
      setState(result.state)
    }).catch((error) => {
      if (!active) return
      setLoadError(error?.message || String(error))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [reloadKey])

  const runAction = async ({ path, body, busyKey, okText, method }) => {
    if (!aliveRef.current) return null
    setBusy(busyKey)
    try {
      const result = await apiRequest(path, {
        method: method ?? (body === undefined ? 'GET' : 'POST'),
        ...(body === undefined ? {} : { body }),
      })
      if (!aliveRef.current) return result
      if (result.state) setState(result.state)
      if (result.warning) showNotice('warn', `${okText ?? ''}${okText ? '：' : ''}${result.warning}`)
      else if (okText) showNotice('ok', okText)
      return result
    } catch (error) {
      showNotice('error', `${t('errorPrefix')}：${error?.message || String(error)}`)
      return null
    } finally {
      if (aliveRef.current) setBusy('')
    }
  }

  const refreshAll = () => runAction({ path: '/refresh', body: {}, busyKey: 'refresh', okText: t('noticeRefreshed') })
  const importLocal = () => runAction({ path: '/accounts/import', body: {}, busyKey: 'import', okText: t('noticeImported') })
  const refreshCredits = async () => {
    if (busy) return
    setBusy('credits')
    try {
      const result = await apiRequest('/overview?fresh=1')
      if (!aliveRef.current) return
      if (result.overview) setState(previous => previous ? { ...previous, overview: result.overview } : previous)
    } catch (error) {
      showNotice('error', `${t('creditsError')}：${error?.message || String(error)}`)
    } finally {
      if (aliveRef.current) setBusy('')
    }
  }
  const selectAccount = id => runAction({ path: '/accounts/select', body: { accountId: id }, busyKey: `select:${id}`, okText: t('noticeSelected') })
  const removeAccount = (account) => {
    const ok = typeof window !== 'undefined' && typeof window.confirm === 'function' ? window.confirm(t('accountsRemoveConfirm')) : true
    if (!ok) return
    return runAction({ path: '/accounts/remove', body: { accountId: account.id }, busyKey: `remove:${account.id}`, okText: t('noticeRemoved') })
  }
  const togglePool = (enabled) => runAction({ path: '/pool', body: { enabled }, busyKey: 'pool', okText: enabled ? t('noticePoolOn') : t('noticePoolOff') })
  const toggleAccountPool = (account, inPool) => runAction({ path: '/accounts/pool', body: { accountId: account.id, inPool }, busyKey: `member:${account.id}`, okText: null })
  const updateModel = (model, patch) => runAction({ path: '/models/update', body: { modelId: model.id, ...patch }, busyKey: `model:${model.id}`, okText: null })
  const runCheckin = async () => {
    setBusy('checkin')
    try {
      const result = await apiRequest('/checkin', { method: 'POST', body: {} })
      if (!aliveRef.current) return
      if (result.state) setState(result.state)
      if (result.alreadyCheckedIn) showNotice('ok', t('noticeCheckinAlready'))
      else showNotice('ok', fmt(t('checkinSuccess'), { reward: result.creditsGranted ?? 0 }))
    } catch (error) {
      showNotice('error', `${t('checkinFailed')}：${error?.message || String(error)}`)
    } finally {
      if (aliveRef.current) setBusy('')
    }
  }

  const shell = (content) => (
    <div className="lb-scope">
      <style>{LOBSTER_CSS}</style>
      {content}
    </div>
  )

  if (loading) {
    return shell(
      <div className="lb-card">
        <div className="lb-loading"><span className="lb-spinner" aria-hidden="true" />{t('loading')}</div>
      </div>,
    )
  }
  if (!state) {
    return shell(
      <div className="lb-card">
        <div className="lb-notice" data-kind="error" role="alert">
          <span>{t('loadError')}：{loadError || 'unknown error'}</span>
        </div>
        <div style={{ marginTop: 12 }}>
          <button type="button" className="lb-btn lb-btn-primary" onClick={() => setReloadKey(value => value + 1)}>{t('retry')}</button>
        </div>
      </div>,
    )
  }

  const accounts = Array.isArray(state.accounts) ? state.accounts : []
  const active = accounts.find(account => account.id === state.activeAccountId) ?? null
  const catalog = state.catalog ?? { models: [], fetchedAt: 0, error: null, source: null }
  const models = Array.isArray(catalog.models) ? catalog.models : []
  const overview = state.overview ?? null
  const credits = overview?.credits ?? null
  const checkin = overview?.checkin ?? null
  const busyAny = busy !== ''
  const creditsTotalText = credits?.ok && typeof credits.total === 'number' ? formatCredits(credits.total) : (credits?.ok ? '--' : t('creditsUnavailable'))
  const showCatalogError = catalog.error && catalog.error !== notice?.text
  const enabledModelCount = models.filter(model => model.settings?.enabled !== false).length
  const allModelsEnabled = models.length > 0 && enabledModelCount === models.length
  const allModelsDisabled = models.length > 0 && enabledModelCount === 0
  const setAllModelsEnabled = enabled => runAction({
    path: '/models/enabled-all',
    body: { enabled },
    busyKey: enabled ? 'models:enable-all' : 'models:disable-all',
    okText: fmt(enabled ? t('noticeAllEnabled') : t('noticeAllDisabled'), { count: models.length }),
  })

  const header = (
    <div className="lb-header">
      <div className="lb-header-main">
        <div className="lb-title-row">
          <h2 className="lb-title">{t('navTitle')}</h2>
          <span className="lb-status">
            <span className="lb-status-dot" data-on={Boolean(active)} aria-hidden="true" />
            {active ? t('statusConnected') : t('statusNoAccount')}
          </span>
        </div>
        <div className="lb-subtitle">{t('subtitle')}</div>
        <div className="lb-meta-line">
          <span>{t('lastRefresh')}：{catalog.fetchedAt ? formatDateTime(catalog.fetchedAt, english) : t('never')}</span>
          <span>{t('source')}：{sourceLabel(catalog.source, t)}</span>
        </div>
      </div>
      <div className="lb-header-actions">
        <button type="button" className="lb-btn" onClick={refreshAll} disabled={busyAny}>
          <RefreshIcon />
          {busy === 'refresh' ? t('refreshing') : t('refresh')}
        </button>
        <button type="button" className="lb-btn lb-btn-primary" onClick={importLocal} disabled={busyAny || !accounts.some(account => account.source === 'local' && account.available)}>
          <ImportIcon />
          {busy === 'import' ? t('importing') : t('importLocal')}
        </button>
        <SidebarToggle t={t} />
      </div>
    </div>
  )

  const hero = active ? (
    <div className="lb-card">
      <div className="lb-hero">
        <div className="lb-credits-panel">
          <div className="lb-card-head" style={{ marginBottom: 0 }}>
            <h3 className="lb-card-title"><CoinIcon />{t('creditsTitle')}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {credits?.planName ? <span className="lb-credits-plan">{t('creditsPlan')} <strong>{credits.planName}</strong></span> : null}
              <button type="button" className="lb-btn lb-btn-ghost lb-btn-sm" onClick={refreshCredits} disabled={busyAny} title={t('creditsRefresh')}>
                <RefreshIcon />
                {busy === 'credits' ? t('creditsLoading') : t('creditsRefreshShort')}
              </button>
            </div>
          </div>
          <div className="lb-credits-top">
            <div className="lb-credits-number">
              <span className="lb-credits-value" aria-live="polite">{creditsTotalText}</span>
              <span className="lb-credits-unit">{t('unitCredits')}</span>
            </div>
            <span className="lb-hint" style={{ overflowWrap: 'anywhere' }}>{displayAccountLabel(active, english)}</span>
          </div>
          {credits?.ok === false ? (
            <div className="lb-hint" style={{ color: 'var(--dsw-alias-state-error-primary)' }}>{credits.error || t('creditsError')}</div>
          ) : null}
          {credits?.ok ? <CreditItems items={credits.items} english={english} t={t} /> : null}
          {overview?.fetchedAt ? <div className="lb-hint">{t('creditsUpdatedAt')} {formatDateTime(overview.fetchedAt, english)}</div> : null}
        </div>

        <div className="lb-checkin-panel">
          <div className="lb-checkin-head">
            <span className="lb-checkin-title"><GiftIcon />{t('checkinTitle')}</span>
            {checkin?.ok && checkin.claimedToday ? <span className="lb-chip" data-tone="success">{t('checkinClaimed')}</span> : null}
          </div>
          {!checkin ? <div className="lb-hint">{t('checkinLoading')}</div> : null}
          {checkin && !checkin.ok ? (
            <div className="lb-hint" style={{ color: 'var(--dsw-alias-state-error-primary)' }}>{checkin.error || t('checkinError')}</div>
          ) : null}
          {checkin?.ok && !checkin.available ? <div className="lb-hint">{t('checkinUnavailable')}</div> : null}
          {checkin?.ok && checkin.available ? (
            <>
              <div className="lb-checkin-state">
                <span className="lb-checkin-message">
                  {checkin.claimedToday
                    ? t('checkinClaimed')
                    : (checkin.canClaim ? fmt(t('checkinAvailable'), { reward: checkin.rewardCredits }) : t('checkinUnavailable'))}
                </span>
              </div>
              {typeof checkin.claimedDays === 'number' && checkin.claimedDays > 0 ? (
                <div className="lb-checkin-sub">{fmt(t('checkinDays'), { days: checkin.claimedDays })}</div>
              ) : null}
              {checkin.canClaim ? (
                <div className="lb-checkin-actions">
                  <button type="button" className="lb-btn lb-btn-primary lb-btn-sm" onClick={runCheckin} disabled={busyAny}>
                    <GiftIcon />
                    {busy === 'checkin' ? t('checkinClaiming') : t('checkinButton')}
                  </button>
                  <span className="lb-hint">{fmt(t('checkinRewardHint'), { reward: checkin.rewardCredits })}</span>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  ) : null

  const accountsCard = (
    <div className="lb-card">
      <div className="lb-card-head">
        <h3 className="lb-card-title">{t('accountsTitle')}</h3>
        <span className="lb-hint">{accounts.length > 0 ? fmt(t('accountsCount'), { count: accounts.length }) : ''}</span>
      </div>
      <label className="lb-pool-toggle">
        <input
          type="checkbox"
          className="lb-switch"
          checked={state.poolEnabled === true}
          disabled={busyAny}
          onChange={event => togglePool(event.target.checked)}
          aria-label={t('accountsPoolTitle')}
        />
        <span className="lb-pool-toggle-main">
          <span style={{ fontWeight: 600 }}>{t('accountsPoolTitle')}</span>
          <span className="lb-hint">{t('accountsPoolHint')}</span>
        </span>
      </label>
      {accounts.length === 0 ? (
        <div className="lb-empty">{t('accountsEmpty')}</div>
      ) : (
        <div className="lb-accounts">
          {accounts.map((account) => {
            const isActive = account.id === state.activeAccountId
            const unusable = account.available === false || account.tokensMissing
            return (
              <div className="lb-account" data-active={isActive} key={account.id}>
                <div className="lb-account-main">
                  <div className="lb-account-name-row">
                    <span className="lb-account-name">{displayAccountLabel(account, english)}</span>
                    {isActive ? <span className="lb-chip" data-tone="success">{t('accountsCurrentBadge')}</span> : null}
                    {account.source === 'local' ? <span className="lb-chip" data-tone="brand">{t('accountsLocalBadge')}</span> : null}
                    {account.reauthNeeded ? <span className="lb-chip" data-tone="warn">{t('accountsExpired')}</span> : null}
                  </div>
                  <div className="lb-account-sub">{accountStateText(account, t, english)}</div>
                </div>
                <div className="lb-account-actions">
                  <label className="lb-check" data-disabled={unusable || busyAny} title={account.inPool ? t('accountsPoolMember') : t('accountsPoolMember')}>
                    <input
                      type="checkbox"
                      checked={account.inPool !== false}
                      disabled={busyAny || unusable}
                      onChange={event => toggleAccountPool(account, event.target.checked)}
                    />
                    <span>{t('accountsPoolMember')}</span>
                  </label>
                  {!isActive ? (
                    <button
                      type="button"
                      className="lb-btn lb-btn-sm"
                      onClick={() => selectAccount(account.id)}
                      disabled={busyAny || unusable || account.reauthNeeded}
                    >
                      {busy === `select:${account.id}` ? t('accountsSwitching') : t('accountsUse')}
                    </button>
                  ) : null}
                  {account.source !== 'local' ? (
                    <button
                      type="button"
                      className="lb-btn lb-btn-sm lb-btn-danger"
                      onClick={() => removeAccount(account)}
                      disabled={busyAny}
                    >
                      {t('accountsRemove')}
                    </button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}
      <p className="lb-hint" style={{ marginTop: 10 }}>{t('accountsImportHint')}</p>
    </div>
  )

  const modelsCard = (
    <div className="lb-card">
      <div className="lb-card-head">
        <div>
          <h3 className="lb-card-title">{t('modelsTitle')}</h3>
          <p className="lb-hint" style={{ marginTop: 4 }}>{t('modelsHint')}</p>
        </div>
        <span className="lb-chip">{fmt(t('modelsCount'), { count: models.length })}</span>
      </div>
      {models.length === 0 ? (
        <div className="lb-empty">{t('modelsEmpty')}</div>
      ) : (
        <>
          <div className="lb-models-toolbar">
            <span className="lb-hint">{t('modelsBulkHint')}</span>
            <div
              className="lb-models-bulk"
              role="group"
              aria-label={t('modelsBulkAria')}
              aria-busy={busy === 'models:enable-all' || busy === 'models:disable-all'}
            >
              <button
                type="button"
                className="lb-btn lb-btn-sm"
                onClick={() => setAllModelsEnabled(true)}
                disabled={busyAny || allModelsEnabled}
              >
                {busy === 'models:enable-all' ? t('busy') : t('modelsEnableAll')}
              </button>
              <button
                type="button"
                className="lb-btn lb-btn-sm"
                onClick={() => setAllModelsEnabled(false)}
                disabled={busyAny || allModelsDisabled}
              >
                {busy === 'models:disable-all' ? t('busy') : t('modelsDisableAll')}
              </button>
            </div>
          </div>
          <div className="lb-models">
          {models.map((model) => {
            const settings = model.settings ?? { enabled: true, imageInput: model.supportsImage, defaultEffort: null }
            const modelBusy = busy === `model:${model.id}`
            const enabled = settings.enabled !== false
            const imageOn = model.supportsImage && settings.imageInput !== false
            return (
              <div
                className="lb-model"
                key={model.id}
                data-enabled={enabled}
                data-accessible={model.accessible !== false}
              >
                <label className="lb-check lb-model-enable" title={t('modelsEnable')}>
                  <input
                    type="checkbox"
                    checked={enabled}
                    disabled={busyAny || model.accessible === false}
                    onChange={event => updateModel(model, { enabled: event.target.checked })}
                    aria-label={`${t('modelsEnable')}: ${model.name}`}
                  />
                </label>
                <div className="lb-model-info">
                  <div className="lb-model-name-row">
                    <span className="lb-model-name">{model.name}</span>
                    {model.accessible === false ? <span className="lb-chip" data-tone="warn">{t('modelsUnavailable')}</span> : null}
                    {model.limitedFreeActive ? <span className="lb-chip" data-tone="success">{t('modelsFree')}</span> : null}
                    {model.busy ? <span className="lb-chip" data-tone="warn">{t('modelsBusy')}</span> : null}
                  </div>
                  <span className="lb-model-id">{model.id}</span>
                </div>
                <div className="lb-model-side">
                  <span className="lb-mult" title={t('modelsMultiplierAria')}>{formatMultiplier(model.multiplier)}</span>
                  {model.supportsImage ? (
                    <span className="lb-model-control">
                      <label className="lb-check" data-disabled={busyAny || modelBusy} title={imageOn ? t('modelsImageOn') : t('modelsImageOff')}>
                        <input
                          type="checkbox"
                          checked={imageOn}
                          disabled={busyAny || modelBusy}
                          onChange={event => updateModel(model, { imageInput: event.target.checked })}
                          aria-label={fmt(t('modelsImageAria'), { name: model.name })}
                        />
                        <span>{t('modelsImage')}</span>
                      </label>
                    </span>
                  ) : (
                    <span className="lb-model-control-label">{t('modelsNoImage')}</span>
                  )}
                  <span className="lb-model-control">
                    {model.thinkingLevels?.length > 0 ? (
                      <select
                        className="lb-select"
                        value={settings.defaultEffort ?? ''}
                        disabled={busyAny || modelBusy}
                        onChange={event => updateModel(model, { defaultEffort: event.target.value === '' ? null : event.target.value })}
                        aria-label={fmt(t('modelsEffortAria'), { name: model.name })}
                        title={t('modelsEffort')}
                      >
                        <option value="">
                          {model.defaultLevel
                            ? fmt(t('modelsEffortDefault'), { level: thinkingLevelLabel(model.defaultLevel, t) })
                            : t('modelsEffortDefaultAuto')}
                        </option>
                        {model.thinkingLevels.map(level => (
                          <option value={level} key={level}>{thinkingLevelLabel(level, t)}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="lb-model-control-label">{t('modelsNoEffort')}</span>
                    )}
                  </span>
                </div>
              </div>
            )
          })}
          </div>
        </>
      )}
    </div>
  )

  return shell(
    <>
      {header}
      <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
      {showCatalogError ? (
        <div className="lb-notice" data-kind="warn" role="status">
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{catalog.error}</span>
        </div>
      ) : null}
      {hero}
      {accountsCard}
      {modelsCard}
      <div className="lb-footer">
        <p>{t('footer')}</p>
        <p>{t('dataNote')}</p>
      </div>
    </>,
  )
}

function ComposerCreditsInner({ t }) {
  const english = isEnglishUi()
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [popoverStyle, setPopoverStyle] = useState(null)
  const buttonRef = useRef(null)
  const popoverRef = useRef(null)
  const aliveRef = useRef(true)

  const load = async (fresh = false) => {
    try {
      const result = await apiRequest(`/overview${fresh ? '?fresh=1' : ''}`)
      if (!aliveRef.current) return
      setOverview(result.overview)
      setError('')
    } catch (err) {
      if (!aliveRef.current) return
      setError(err?.message || String(err))
    } finally {
      if (aliveRef.current) setLoading(false)
    }
  }

  useEffect(() => {
    aliveRef.current = true
    load(false)
    const timer = setInterval(() => { load(false) }, 300_000)
    return () => {
      aliveRef.current = false
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      const target = event.target
      if (popoverRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const close = () => setOpen(false)
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [open])

  const toggle = () => {
    if (open) {
      setOpen(false)
      return
    }
    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect && typeof window !== 'undefined') {
      const width = Math.min(330, window.innerWidth - 24)
      const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))
      const bottom = Math.max(12, window.innerHeight - rect.top + 8)
      setPopoverStyle({ left: `${left}px`, bottom: `${bottom}px` })
    }
    setOpen(true)
  }

  const credits = overview?.credits ?? null
  const checkin = overview?.checkin ?? null
  const total = credits?.ok && typeof credits.total === 'number' ? formatCredits(credits.total) : null
  const account = overview?.account ?? null

  let pillValue
  if (total !== null) pillValue = <span className="lb-pill-value">{total}</span>
  else if (loading && !overview) pillValue = <span className="lb-pill-loading">{t('creditsPillLoading')}</span>
  else pillValue = <span className="lb-pill-loading">{t('creditsPillUnavailable')}</span>

  const popover = open && typeof document !== 'undefined' ? createPortal(
    <div className="lb-popover" ref={popoverRef} role="dialog" aria-label={t('creditsPopoverTitle')} style={popoverStyle ?? undefined}>
      <div className="lb-popover-head">
        <div>
          <h4 className="lb-popover-title">{t('creditsPopoverTitle')}</h4>
          {account ? <p className="lb-popover-account">{displayAccountLabel(account, english)}</p> : null}
        </div>
        <button type="button" className="lb-icon-btn" onClick={() => setOpen(false)} aria-label={t('close')}><CloseIcon /></button>
      </div>
      {credits?.ok ? (
        <>
          <div className="lb-popover-total">
            <strong>{total ?? '--'}</strong>
            <span className="lb-hint">{t('unitCredits')}</span>
            {credits.planName ? <span className="lb-credits-plan" style={{ marginLeft: 'auto' }}>{credits.planName}</span> : null}
          </div>
          <div className="lb-popover-items">
            {Array.isArray(credits.items) && credits.items.length > 0 ? credits.items.map((item, index) => (
              <div className="lb-credit-item" key={`${item.type}-${item.label}-${index}`}>
                <span className="lb-credit-item-label">
                  <span className="lb-credit-item-name">{creditItemLabel(item, english)}</span>
                  {item.expiresAt ? <span className="lb-credit-item-exp">{t('creditsExpires')} {formatExpiry(item.expiresAt, english)}</span> : null}
                </span>
                <span className="lb-credit-item-value">{formatCredits(item.remaining)}</span>
              </div>
            )) : <div className="lb-hint">{t('creditsEmpty')}</div>}
          </div>
          <div className="lb-credit-item" style={{ marginBottom: 8 }}>
            <span className="lb-credit-item-label"><span className="lb-credit-item-name">{t('checkinTitle')}</span></span>
            <span className="lb-credit-item-value">
              {checkin?.ok
                ? (checkin.claimedToday
                  ? t('checkinClaimed')
                  : (checkin.canClaim ? fmt(t('checkinAvailable'), { reward: checkin.rewardCredits }) : t('checkinUnavailable')))
                : (checkin?.error || t('checkinError'))}
            </span>
          </div>
        </>
      ) : (
        <div className="lb-notice" data-kind={overview ? 'warn' : 'ok'} style={{ margin: '8px 0' }}>
          <span>{overview ? (credits?.error || t('creditsUnavailable')) : (loading ? t('creditsLoading') : t('creditsLoginRequired'))}</span>
        </div>
      )}
      {error ? <div className="lb-hint" style={{ color: 'var(--dsw-alias-state-error-primary)' }}>{error}</div> : null}
      <div className="lb-popover-footer">
        <span className="lb-hint">{overview?.fetchedAt ? `${t('creditsUpdatedAt')} ${formatDateTime(overview.fetchedAt, english)}` : ''}</span>
        <button
          type="button"
          className="lb-btn lb-btn-sm lb-btn-ghost"
          onClick={async () => {
            if (busy) return
            setBusy(true)
            await load(true)
            if (aliveRef.current) setBusy(false)
          }}
          disabled={busy}
        >
          <RefreshIcon />
          {busy ? t('creditsLoading') : t('creditsRefreshShort')}
        </button>
      </div>
      <p className="lb-popover-note">{t('creditsPopoverHint')}</p>
    </div>,
    document.body,
  ) : null

  return (
    <span className="lb-pill-wrap" ref={buttonRef}>
      <style>{LOBSTER_CSS}</style>
      <button
        type="button"
        className="lb-pill"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={t('creditsPillTitle')}
      >
        <CoinIcon className="lb-pill-coin" />
        <span className="lb-pill-brand">{t('creditsPill')}</span>
        {pillValue}
      </button>
      {popover}
    </span>
  )
}

/** 只在当前会话选中的供应商是 LobsterAI 时挂载积分胶囊。 */
export function ComposerCreditsPill(props) {
  const t = props.t ?? (key => key)
  const useProjection = props.useProjection
  const projection = typeof useProjection === 'function' ? useProjection('modelSelection') : undefined
  const provider = projection?.next?.provider ?? projection?.lastUsed?.provider
  if (provider !== 'lobsterai') return null
  return <ComposerCreditsInner t={t} />
}

function SettingsNavIcon(props) {
  const size = typeof props?.size === 'number' && Number.isFinite(props.size) ? props.size : 16
  return <NavIcon size={size} active={props?.active !== false} />
}

/* ------------------------------------------------------------------
 * 侧边栏插件入口（与 dsh-connect-workbuddy 的 sidebar.panellist + main 同一套做法）
 *
 * `main` 是 keyed 槽位，键必须与 `sidebar.panellist` 里的 id 一致：
 * 侧边栏按 id 派发中央面板。
 * ------------------------------------------------------------------ */
const PANEL_ID = 'dsh-connect-lobsterai'
const SIDEBAR_PREF_KEY = 'dsh-connect-lobsterai:sidebarRow'
let sidebarRowState = null
const sidebarRowListeners = []

/** 未显式关掉过就是显示：这是新功能，默认给它一个入口。 */
function sidebarRowWanted() {
  if (sidebarRowState !== null) return sidebarRowState
  try {
    return localStorage.getItem(SIDEBAR_PREF_KEY) !== '0'
  } catch {
    return true
  }
}

function setSidebarRowWanted(next) {
  sidebarRowState = next === true
  try {
    localStorage.setItem(SIDEBAR_PREF_KEY, sidebarRowState ? '1' : '0')
  } catch {
    /* 隐私模式等场景写不进去也没关系，本会话内仍然生效 */
  }
  for (const listener of [...sidebarRowListeners]) {
    try {
      listener(sidebarRowState)
    } catch (error) {
      console.error('[dsh-connect-lobsterai] 侧边栏开关监听器执行失败：', error)
    }
  }
}

function subscribeSidebarRowWanted(listener) {
  sidebarRowListeners.push(listener)
  return () => {
    const index = sidebarRowListeners.indexOf(listener)
    if (index >= 0) sidebarRowListeners.splice(index, 1)
  }
}

/** 整页版外面套一层自己滚动的容器；设置页那节由面板自己滚，不加这层。 */
function SidebarPageScroll(props) {
  return (
    <div className="lb-page-scroller">
      <LobsterSettingsCard {...props} />
    </div>
  )
}

/**
 * 开关单独包一层。状态存在模块级变量里而不是 React state，
 * 点一下不会让外层卡片重渲染，checkbox 的勾选态就会停在旧值上。
 * 这里自己订阅变更、自己 re-render，和状态存放的位置解耦。
 */
function SidebarToggle({ t }) {
  const [, force] = useState(0)
  useEffect(() => subscribeSidebarRowWanted(() => force(value => value + 1)), [])
  return (
    <label className="lb-check lb-sidebar-toggle" title={t('sidebarToggleHint')}>
      <input
        type="checkbox"
        checked={sidebarRowWanted()}
        onChange={event => setSidebarRowWanted(event.target.checked)}
      />
      {t('sidebarToggleLabel')}
    </label>
  )
}

function PanelNavIcon(props) {
  const size = typeof props?.size === 'number' && Number.isFinite(props.size) ? props.size : 16
  return <NavIcon size={size} active={props?.active !== false} />
}

/** 整页面板：不管侧边栏那一行开着没有都存在，整页和设置页共用同一张卡片。 */
function registerMainPage(ctx, t, namespace) {
  try {
    return ctx.slots.inject('main', () => ctx.slots.register({
      name: 'main',
      key: PANEL_ID,
      locale: namespace,
      inject: () => ({ t, surface: 'page' }),
    }, (props) => props.surface === 'page'
      ? <SidebarPageScroll {...props} />
      : <LobsterSettingsCard {...props} />))
  } catch (error) {
    console.error('[dsh-connect-lobsterai] 整页面板注册失败（不影响其余功能）：', error)
  }
}

let panelRowDisposers = []

/** 侧边栏那一行；先撤再注册，因为同一个 id 不能重复注册。 */
function syncPanelRow(ctx, t, namespace) {
  for (const dispose of panelRowDisposers.splice(0)) {
    try { dispose() } catch { /* ignore */ }
  }
  if (!sidebarRowWanted()) return
  try {
    panelRowDisposers.push(ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
      name: 'sidebar.panellist',
      id: PANEL_ID,
      order: 40,
      label: () => t('navTitle'),
      locale: namespace,
    }, PanelNavIcon)))
  } catch (error) {
    console.error('[dsh-connect-lobsterai] 侧边栏入口注册失败（不影响其余功能）：', error)
  }
}

export function apply(ctx) {
  try {
    const namespace = 'dsh-connect-lobsterai'
    ctx.effect(() => ctx.locale.register(namespace, { zh, en }), 'dsh-connect-lobsterai: client copy')
    const t = ctx.locale.bind(namespace)

    registerMainPage(ctx, t, namespace)
    ctx.effect(() => subscribeSidebarRowWanted(() => syncPanelRow(ctx, t, namespace)), 'dsh-connect-lobsterai: sidebar row toggle')
    syncPanelRow(ctx, t, namespace)

    ctx.slots.inject('settings.section', () => {
      const disposers = []
      try {
        disposers.push(ctx.slots.register({
          name: 'settings.section',
          id: 'dsh-connect-lobsterai',
          order: 35,
          label: () => t('navTitle'),
          locale: namespace,
          inject: () => ({ t }),
        }, LobsterSettingsCard))
        try {
          disposers.push(ctx.slots.register({
            name: 'settings.section.icon',
            id: 'dsh-connect-lobsterai',
            locale: namespace,
          }, SettingsNavIcon))
        } catch (iconError) {
          console.warn('[dsh-connect-lobsterai] 设置导航图标注册失败（页面不受影响）：', iconError)
        }
      } catch (error) {
        for (const dispose of disposers.splice(0).reverse()) {
          try { dispose() } catch { /* ignore */ }
        }
        throw error
      }
      return () => {
        for (const dispose of disposers.splice(0).reverse()) {
          try { dispose() } catch { /* ignore */ }
        }
      }
    })

    ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
      name: 'conversation.input.right',
      id: 'dsh-connect-lobsterai-composer-credits',
      order: 4,
      locale: namespace,
      inject: () => ({ t }),
    }, ComposerCreditsPill))
  } catch (error) {
    console.error('[dsh-connect-lobsterai] 客户端页面注册失败：', error)
  }
}
