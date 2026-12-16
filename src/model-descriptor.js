import { NON_OFF_THINKING_LEVELS, PROVIDER_ID } from './constants.js'

const NO_COST = Object.freeze({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 })

/**
 * 把上游目录行转换成 pi-ai 的 openai-completions 模型描述。
 * 图片输入与否直接进入 `input`：关掉后 pi-ai 会把附件降级为文本占位符；
 * 推理档位只声明上游给出明确档位表的模型。
 */
export function toPiModel(model, baseUrl) {
  const levels = Array.isArray(model.thinkingLevels) ? model.thinkingLevels : []
  const reasoning = levels.length > 0
  const thinkingLevelMap = {}
  if (reasoning) {
    if (!levels.includes('off')) thinkingLevelMap.off = null
    for (const level of NON_OFF_THINKING_LEVELS) {
      thinkingLevelMap[level] = levels.includes(level) ? level : null
    }
  }
  const acceptsImages = Boolean(model.supportsImage && model.imageInput)
  return {
    id: model.id,
    name: model.displayName,
    api: 'openai-completions',
    provider: PROVIDER_ID,
    baseUrl,
    input: acceptsImages ? ['text', 'image'] : ['text'],
    cost: NO_COST,
    contextWindow: model.contextWindow,
    maxTokens: model.maxTokens,
    reasoning,
    ...reasoning ? { thinkingLevelMap } : {},
    // 推理字段在请求体里改写为 lobsterai_options，标准 reasoning_effort 不直接发给网关。
    ...reasoning ? { compat: { supportsReasoningEffort: true } } : {},
  }
}
