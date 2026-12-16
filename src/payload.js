import { ALL_THINKING_LEVELS_FOR_PAYLOAD } from './payload-constants.js'

const SYNTHETIC_REASONING_FIELDS = [
  'reasoning_effort',
  'reasoning',
  'thinking',
  'enable_thinking',
  'chat_template_kwargs',
]
const KIMI_FIXED_SAMPLING_FIELDS = ['temperature', 'top_p', 'n', 'presence_penalty', 'frequency_penalty']

/** 请求未显式给出档位时用模型默认强度；`off` 是合法选择，不能被当成缺省。 */
export function resolveRequestedEffort(model, requested) {
  const levels = Array.isArray(model?.thinkingLevels) ? model.thinkingLevels : []
  if (levels.length === 0) return undefined
  const wanted = typeof requested === 'string' ? requested.trim().toLowerCase() : ''
  if (wanted && levels.includes(wanted)) return wanted
  if (wanted) {
    const alias = ALL_THINKING_LEVELS_FOR_PAYLOAD.find(level => levels.includes(level) && level === wanted)
    if (alias) return alias
  }
  if (typeof model.defaultLevel === 'string' && levels.includes(model.defaultLevel)) return model.defaultLevel
  return levels.find(level => level !== 'off') ?? levels[0]
}

/**
 * LobsterAI 网关接受标准 OpenAI 字段，同时用 `lobsterai_options.thinking.level`
 * 表达产品层的推理档位。这里移除 pi-ai 自动注入的思考字段，改为产品协议，
 * 避免两种推理表达同时出现。`off` 仍会显式发送，交给上游关闭思考。
 */
export function transformGatewayPayload(payload, model, requestedEffort) {
  if (!payload || typeof payload !== 'object') return payload
  for (const field of SYNTHETIC_REASONING_FIELDS) delete payload[field]

  if (model?.runtimeProfile === 'moonshot-kimi-k3') {
    // Kimi K3 的网关契约要求始终开启思考，并使用固定的最大档位。
    for (const field of KIMI_FIXED_SAMPLING_FIELDS) delete payload[field]
    delete payload.lobsterai_options
    payload.reasoning_effort = 'max'
    return payload
  }

  const level = resolveRequestedEffort(model, requestedEffort)
  if (level !== undefined) {
    payload.lobsterai_options = { version: 1, thinking: { level } }
  } else {
    delete payload.lobsterai_options
  }
  return payload
}
