import { NON_OFF_THINKING_LEVELS, THINKING_LEVELS } from './constants.js'

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function booleanOr(value, fallback) {
  return typeof value === 'boolean' ? value : fallback
}

/** 把上游 `thinkingConfig` 归一化成可渲染、可校验的档位表。 */
export function normalizeThinkingConfig(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.options)) {
    return { levels: [], defaultLevel: null }
  }
  const levels = []
  for (const option of raw.options) {
    const level = typeof option === 'string' ? option : option?.level
    if (typeof level === 'string' && THINKING_LEVELS.includes(level) && !levels.includes(level)) {
      levels.push(level)
    }
  }
  levels.sort((left, right) => THINKING_LEVELS.indexOf(left) - THINKING_LEVELS.indexOf(right))
  if (levels.length === 0) return { levels: [], defaultLevel: null }
  const requestedDefault = typeof raw.defaultLevel === 'string' ? raw.defaultLevel : null
  const defaultLevel = requestedDefault && levels.includes(requestedDefault)
    ? requestedDefault
    : (levels.includes('high') ? 'high' : (levels.find(level => level !== 'off') ?? levels[0]))
  return { levels, defaultLevel }
}

function isVirtualAvailableModel(row) {
  return row?.presetId != null || /^yd-(fast|ultra)$/.test(String(row?.modelId ?? ''))
}

/**
 * 合并两份上游目录：
 * - `/api/models/pricing-catalog`：公共定价目录，提供每个模型的积分倍率与元数据；
 * - `/api/models/available`：当前账号的可用目录，决定账号可用性，并补充定价目录未覆盖的模型。
 * 每次刷新都重新计算倍率，不沿用旧值；只有模型可用性缺失时才回退到公共目录。
 */
export function mergeCatalog({ pricingModels = [], availableModels = null } = {}) {
  const pricing = Array.isArray(pricingModels) ? pricingModels.filter(row => row && typeof row.modelId === 'string') : []
  const available = Array.isArray(availableModels)
    ? availableModels.filter(row => row && typeof row.modelId === 'string' && !isVirtualAvailableModel(row))
    : null
  const pricingById = new Map(pricing.map(row => [row.modelId, row]))
  const availableById = new Map((available ?? []).map(row => [row.modelId, row]))
  const orderedIds = [...new Set([...pricing.map(row => row.modelId), ...(available ?? []).map(row => row.modelId)])]

  return orderedIds.map((id) => {
    const priced = pricingById.get(id)
    const avail = availableById.get(id)
    // 选择上游提供的核心元数据：可用目录最了解当前账号，公共定价目录作兜底。
    const meta = avail ?? priced ?? {}
    const thinking = normalizeThinkingConfig(avail?.thinkingConfig ?? priced?.thinkingConfig)
    return {
      id,
      name: typeof meta.modelName === 'string' && meta.modelName.trim() ? meta.modelName.trim() : id,
      multiplier: finiteNumber(priced?.costMultiplier) ?? finiteNumber(avail?.costMultiplier),
      supportsImage: booleanOr(avail?.supportsImage, booleanOr(priced?.supportsImage, false)),
      supportsThinking: booleanOr(avail?.supportsThinking, booleanOr(priced?.supportsThinking, thinking.levels.length > 0)),
      thinkingLevels: thinking.levels,
      defaultLevel: thinking.defaultLevel,
      contextWindow: finiteNumber(avail?.contextWindow) ?? finiteNumber(priced?.contextWindow) ?? 200_000,
      accessible: available === null ? true : (avail ? avail.accessible !== false : false),
      limitedFreeActive: booleanOr(avail?.limitedFreeActive, booleanOr(priced?.limitedFreeActive, false)),
      busy: booleanOr(avail?.busy, booleanOr(priced?.busy, false)),
      runtimeProfile: typeof meta.runtimeProfile === 'string' ? meta.runtimeProfile : null,
    }
  })
}

/** 目录变化后合并用户设置：已存在模型的开关与默认强度保留，新模型使用上游默认。 */
export function reconcileModelSettings(models, existing = {}) {
  const next = {}
  for (const model of models) {
    const previous = existing?.[model.id] ?? {}
    const hasLevels = model.thinkingLevels.length > 0
    next[model.id] = {
      enabled: previous.enabled !== false,
      imageInput: model.supportsImage ? previous.imageInput !== false : false,
      defaultEffort: hasLevels && typeof previous.defaultEffort === 'string' && model.thinkingLevels.includes(previous.defaultEffort)
        ? previous.defaultEffort
        : null,
    }
  }
  return next
}

export function effectiveModelSettings(model, settings = {}) {
  const hasLevels = model.thinkingLevels.length > 0
  const chosen = hasLevels && typeof settings.defaultEffort === 'string' && model.thinkingLevels.includes(settings.defaultEffort)
    ? settings.defaultEffort
    : null
  return {
    enabled: settings.enabled !== false,
    imageInput: model.supportsImage ? settings.imageInput !== false : false,
    defaultEffort: chosen,
    effectiveDefaultEffort: hasLevels ? (chosen ?? model.defaultLevel) : null,
  }
}

export function displayModelName(model) {
  return typeof model.multiplier === 'number' && Number.isFinite(model.multiplier)
    ? `${model.name} · x${model.multiplier.toFixed(2)}`
    : model.name
}

export function clampedMaxTokens(model) {
  return Math.min(16_384, Math.max(4_096, Number.isFinite(model.contextWindow) ? model.contextWindow : 16_384))
}

export function levelsForRequest(model) {
  return model.thinkingLevels.length > 0 ? model.thinkingLevels : NON_OFF_THINKING_LEVELS.slice(0, 0)
}
