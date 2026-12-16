import { ROUTE_PREFIX } from './constants.js'

const MAX_BODY_BYTES = 64 * 1024

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) {
      const error = new Error('请求体过大')
      error.statusCode = 413
      throw error
    }
    chunks.push(chunk)
  }
  if (chunks.length === 0) return {}
  const text = Buffer.concat(chunks).toString('utf8').trim()
  if (!text) return {}
  try {
    const value = JSON.parse(text)
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('not object')
    return value
  } catch {
    const error = new Error('请求体不是有效的 JSON 对象')
    error.statusCode = 400
    throw error
  }
}

function messageOf(error) {
  const message = error instanceof Error ? error.message : String(error ?? '未知错误')
  return message.replace(/\s+/g, ' ').trim().slice(0, 300) || '未知错误'
}

function withMethod(method, handler) {
  return async (req, res) => {
    if (req.method !== method) {
      res.setHeader?.('Allow', method)
      sendJson(res, 405, { ok: false, error: 'method not allowed' })
      return
    }
    try {
      await handler(req, res)
    } catch (error) {
      const status = Number.isInteger(error?.statusCode) && error.statusCode >= 400 && error.statusCode < 600
        ? error.statusCode
        : 400
      sendJson(res, status, { ok: false, error: messageOf(error) })
    }
  }
}

/**
 * 注册同源 HTTP 路由。全部使用 WebServer 默认的 required 准入：
 * 只有已认证的 DSH 页面可以读取状态或触发签到/账号动作。
 */
export function registerLobsterRoutes(ctx, runtime, logger = console) {
  const routeDefinitions = [
    {
      path: `${ROUTE_PREFIX}/state`,
      method: 'GET',
      handler: async (req, res) => {
        const url = new URL(req.url ?? '/', 'http://127.0.0.1')
        const state = await runtime.getPublicState({ freshOverview: url.searchParams.get('fresh') === '1' })
        sendJson(res, 200, { ok: true, state })
      },
    },
    {
      path: `${ROUTE_PREFIX}/overview`,
      method: 'GET',
      handler: async (req, res) => {
        const url = new URL(req.url ?? '/', 'http://127.0.0.1')
        const overview = await runtime.getOverview({ fresh: url.searchParams.get('fresh') === '1' })
        sendJson(res, 200, { ok: true, overview })
      },
    },
    {
      path: `${ROUTE_PREFIX}/refresh`,
      method: 'POST',
      handler: async (_req, res) => {
        const result = await runtime.actionRefresh()
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/accounts/import`,
      method: 'POST',
      handler: async (_req, res) => {
        const result = await runtime.actionImportLocal()
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/accounts/select`,
      method: 'POST',
      handler: async (req, res) => {
        const body = await readJsonBody(req)
        const result = await runtime.actionSelectAccount(body.accountId)
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/accounts/remove`,
      method: 'POST',
      handler: async (req, res) => {
        const body = await readJsonBody(req)
        const result = await runtime.actionRemoveAccount(body.accountId)
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/accounts/pool`,
      method: 'POST',
      handler: async (req, res) => {
        const body = await readJsonBody(req)
        const result = await runtime.actionSetAccountInPool(body.accountId, body.inPool === true)
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/pool`,
      method: 'POST',
      handler: async (req, res) => {
        const body = await readJsonBody(req)
        const result = await runtime.actionSetPoolEnabled(body.enabled === true)
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/models/update`,
      method: 'POST',
      handler: async (req, res) => {
        const body = await readJsonBody(req)
        const result = await runtime.actionUpdateModel(body.modelId, {
          ...(Object.prototype.hasOwnProperty.call(body, 'enabled') ? { enabled: body.enabled === true } : {}),
          ...(Object.prototype.hasOwnProperty.call(body, 'imageInput') ? { imageInput: body.imageInput === true } : {}),
          ...(Object.prototype.hasOwnProperty.call(body, 'defaultEffort') ? { defaultEffort: body.defaultEffort } : {}),
        })
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/models/enabled-all`,
      method: 'POST',
      handler: async (req, res) => {
        const body = await readJsonBody(req)
        if (typeof body.enabled !== 'boolean') {
          const error = new Error('enabled 参数必须是布尔值')
          error.statusCode = 400
          throw error
        }
        const result = await runtime.actionSetAllModelsEnabled(body.enabled)
        sendJson(res, 200, { ok: true, ...result })
      },
    },
    {
      path: `${ROUTE_PREFIX}/checkin`,
      method: 'POST',
      handler: async (_req, res) => {
        const result = await runtime.actionCheckin()
        sendJson(res, 200, { ok: true, ...result })
      },
    },
  ]

  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => {
      const disposers = []
      try {
        for (const definition of routeDefinitions) {
          const handler = withMethod(definition.method, definition.handler)
          const dispose = webCtx.webServer.register({
            kind: 'exact',
            path: definition.path,
            handler: async (req, res) => {
              try {
                await handler(req, res)
              } catch (error) {
                logger.error(`[dsh-connect-lobsterai] 路由 ${definition.path} 失败：${messageOf(error)}`)
                if (!res.headersSent) sendJson(res, 500, { ok: false, error: '服务器内部错误' })
                else if (!res.writableEnded) res.end()
              }
            },
          })
          disposers.push(dispose)
        }
      } catch (error) {
        for (const dispose of disposers.reverse()) {
          try { dispose() } catch { /* 清理已注册路由 */ }
        }
        throw error
      }
      return () => {
        for (const dispose of disposers.reverse()) {
          try { dispose() } catch { /* ignore */ }
        }
      }
    }, 'dsh-connect-lobsterai: HTTP routes')
  })
}

export const routePaths = Object.freeze({
  state: `${ROUTE_PREFIX}/state`,
  overview: `${ROUTE_PREFIX}/overview`,
  refresh: `${ROUTE_PREFIX}/refresh`,
  importLocal: `${ROUTE_PREFIX}/accounts/import`,
  selectAccount: `${ROUTE_PREFIX}/accounts/select`,
  removeAccount: `${ROUTE_PREFIX}/accounts/remove`,
  accountPool: `${ROUTE_PREFIX}/accounts/pool`,
  pool: `${ROUTE_PREFIX}/pool`,
  updateModel: `${ROUTE_PREFIX}/models/update`,
  setAllModelsEnabled: `${ROUTE_PREFIX}/models/enabled-all`,
  checkin: `${ROUTE_PREFIX}/checkin`,
})
