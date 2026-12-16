export const PROVIDER_ID = 'lobsterai'
export const PROVIDER_NAME = 'LobsterAI'
export const SETTINGS_NAMESPACE = 'dsh-connect-lobsterai'
export const ROUTE_PREFIX = '/plugins/dsh-connect-lobsterai'
export const DEFAULT_SERVER_BASE = 'https://lobsterai-server.youdao.com'
export const DEFAULT_CLIENT_VERSION = '2026.12.11'
export const CLIENT_CAPABILITIES = [
  'virtual-models-v1',
  'kimi-k3-agentic-v1',
  'thinking-level-control-v1',
  'upstream-error-details-v1',
  'context-window-selection-v1',
].join(',')
export const NON_OFF_THINKING_LEVELS = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max']
export const THINKING_LEVELS = ['off', ...NON_OFF_THINKING_LEVELS]
export const LOCAL_ACCOUNT_ID = 'local'
export const AUTO_REFRESH_INTERVAL_MS = 15 * 60 * 1000
export const OVERVIEW_TTL_MS = 10 * 1000
export const TOKEN_REFRESH_SKEW_MS = 5 * 60 * 1000
export const CHECKIN_PLACEMENT = 'desktop_sidebar'
export const CHECKIN_CONTAINER_API_VERSION = 2
export const THINKING_LABELS = {
  zh: { off: '关闭', minimal: '最低', low: '低', medium: '中', high: '高', xhigh: '极高', max: '最大' },
  en: { off: 'Off', minimal: 'Minimal', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' },
}
