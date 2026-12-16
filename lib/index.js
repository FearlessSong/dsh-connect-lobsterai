// src/index.js
import path3 from "node:path";
import { dshPath } from "@deepseek-ai/dsh-home-paths";

// src/adapter.js
import { AsyncLocalStorage } from "node:async_hooks";
import { createProvider } from "@earendil-works/pi-ai";
import { openAICompletionsApi } from "@earendil-works/pi-ai/api/openai-completions.lazy";
import { PiAiAdapter } from "@deepseek-ai/dsh-llm-pi-ai";
import { LlmError } from "@deepseek-ai/dsh-llm";

// src/constants.js
var PROVIDER_ID = "lobsterai";
var PROVIDER_NAME = "LobsterAI";
var SETTINGS_NAMESPACE = "dsh-connect-lobsterai";
var ROUTE_PREFIX = "/plugins/dsh-connect-lobsterai";
var DEFAULT_SERVER_BASE = "https://lobsterai-server.youdao.com";
var DEFAULT_CLIENT_VERSION = "2026.12.11";
var CLIENT_CAPABILITIES = [
  "virtual-models-v1",
  "kimi-k3-agentic-v1",
  "thinking-level-control-v1",
  "upstream-error-details-v1",
  "context-window-selection-v1"
].join(",");
var NON_OFF_THINKING_LEVELS = ["minimal", "low", "medium", "high", "xhigh", "max"];
var THINKING_LEVELS = ["off", ...NON_OFF_THINKING_LEVELS];
var LOCAL_ACCOUNT_ID = "local";
var AUTO_REFRESH_INTERVAL_MS = 15 * 60 * 1e3;
var OVERVIEW_TTL_MS = 10 * 1e3;
var TOKEN_REFRESH_SKEW_MS = 5 * 60 * 1e3;
var CHECKIN_PLACEMENT = "desktop_sidebar";
var CHECKIN_CONTAINER_API_VERSION = 2;

// src/failure.js
var AUTH_CODES = /* @__PURE__ */ new Set(["AUTH", "ACCOUNT_SIGN_IN_REQUIRED", "ACCOUNT_TOKEN_INVALID", "INVALID_CREDENTIAL", "MISSING_CREDENTIAL"]);
var QUOTA_CODES = /* @__PURE__ */ new Set(["QUOTA", "ACCOUNT_QUOTA"]);
var RATE_CODES = /* @__PURE__ */ new Set(["RATE_LIMIT"]);
function statusOf(value) {
  const status = value?.status ?? value?.statusCode;
  return typeof status === "number" && Number.isFinite(status) ? status : null;
}
function failureMessage(failure) {
  const raw = typeof failure === "string" ? failure : typeof failure?.message === "string" ? failure.message : String(failure ?? "\u672A\u77E5\u9519\u8BEF");
  return raw.replace(/\s+/g, " ").trim().slice(0, 240) || "\u672A\u77E5\u9519\u8BEF";
}
function isAuthFailure(failure) {
  const code = String(failure?.code ?? "").toUpperCase();
  const status = statusOf(failure);
  if (AUTH_CODES.has(code)) return true;
  if (code === "HTTP_401" || code === "HTTP_403" || status === 401 || status === 403) return true;
  return /unauthoriz|invalid.*token|token.*(expired|invalid)|登录.*(失效|过期)|未登录|no auth tokens/i.test(failureMessage(failure));
}
function isQuotaFailure(failure) {
  const code = String(failure?.code ?? "").toUpperCase();
  const status = statusOf(failure);
  if (QUOTA_CODES.has(code)) return true;
  if (code === "HTTP_402" || status === 402) return true;
  return /insufficient[_\s-]*credits?|quota|积分不足|余额不足|额度不足|额度已用完|credit.*(exhausted|insufficient)/i.test(failureMessage(failure));
}
function isRateLimitFailure(failure) {
  const code = String(failure?.code ?? "").toUpperCase();
  const status = statusOf(failure);
  if (RATE_CODES.has(code)) return true;
  if (code === "HTTP_429" || status === 429) return true;
  return /rate[_\s-]*limit|too many requests|请求过于频繁|限流/i.test(failureMessage(failure));
}
function isPoolRetryableFailure(failure) {
  return isAuthFailure(failure) || isQuotaFailure(failure) || isRateLimitFailure(failure);
}
function classifyFailure(failure) {
  if (isAuthFailure(failure)) return "auth";
  if (isQuotaFailure(failure)) return "quota";
  if (isRateLimitFailure(failure)) return "rate_limit";
  return "other";
}
function cooldownMsFor(kind) {
  if (kind === "quota") return 10 * 60 * 1e3;
  if (kind === "rate_limit") return 60 * 1e3;
  if (kind === "auth") return 5 * 60 * 1e3;
  return 0;
}

// src/payload-constants.js
var ALL_THINKING_LEVELS_FOR_PAYLOAD = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];

// src/payload.js
var SYNTHETIC_REASONING_FIELDS = [
  "reasoning_effort",
  "reasoning",
  "thinking",
  "enable_thinking",
  "chat_template_kwargs"
];
var KIMI_FIXED_SAMPLING_FIELDS = ["temperature", "top_p", "n", "presence_penalty", "frequency_penalty"];
function resolveRequestedEffort(model, requested) {
  const levels = Array.isArray(model?.thinkingLevels) ? model.thinkingLevels : [];
  if (levels.length === 0) return void 0;
  const wanted = typeof requested === "string" ? requested.trim().toLowerCase() : "";
  if (wanted && levels.includes(wanted)) return wanted;
  if (wanted) {
    const alias = ALL_THINKING_LEVELS_FOR_PAYLOAD.find((level) => levels.includes(level) && level === wanted);
    if (alias) return alias;
  }
  if (typeof model.defaultLevel === "string" && levels.includes(model.defaultLevel)) return model.defaultLevel;
  return levels.find((level) => level !== "off") ?? levels[0];
}
function transformGatewayPayload(payload, model, requestedEffort) {
  if (!payload || typeof payload !== "object") return payload;
  for (const field of SYNTHETIC_REASONING_FIELDS) delete payload[field];
  if (model?.runtimeProfile === "moonshot-kimi-k3") {
    for (const field of KIMI_FIXED_SAMPLING_FIELDS) delete payload[field];
    delete payload.lobsterai_options;
    payload.reasoning_effort = "max";
    return payload;
  }
  const level = resolveRequestedEffort(model, requestedEffort);
  if (level !== void 0) {
    payload.lobsterai_options = { version: 1, thinking: { level } };
  } else {
    delete payload.lobsterai_options;
  }
  return payload;
}

// src/model-descriptor.js
var NO_COST = Object.freeze({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
function toPiModel(model, baseUrl) {
  const levels = Array.isArray(model.thinkingLevels) ? model.thinkingLevels : [];
  const reasoning = levels.length > 0;
  const thinkingLevelMap = {};
  if (reasoning) {
    if (!levels.includes("off")) thinkingLevelMap.off = null;
    for (const level of NON_OFF_THINKING_LEVELS) {
      thinkingLevelMap[level] = levels.includes(level) ? level : null;
    }
  }
  const acceptsImages = Boolean(model.supportsImage && model.imageInput);
  return {
    id: model.id,
    name: model.displayName,
    api: "openai-completions",
    provider: PROVIDER_ID,
    baseUrl,
    input: acceptsImages ? ["text", "image"] : ["text"],
    cost: NO_COST,
    contextWindow: model.contextWindow,
    maxTokens: model.maxTokens,
    reasoning,
    ...reasoning ? { thinkingLevelMap } : {},
    // 推理字段在请求体里改写为 lobsterai_options，标准 reasoning_effort 不直接发给网关。
    ...reasoning ? { compat: { supportsReasoningEffort: true } } : {}
  };
}

// src/adapter.js
var STREAM_IDLE_TIMEOUT_MS = 3e5;
var REQUEST_IMAGE_BUDGETS = {
  maxRequestImages: 1e6,
  imageOffloadCountQuantum: 1e6,
  maxRequestImageBytes: 20971520,
  requestImagePixelBudget: 4194304,
  requestImageMaxBytes: 1048576,
  maxImageBytes: 1048576,
  requestImageBudgetCount: 14
};
var INERT_AUTH = {
  credentials: {
    async read() {
      return void 0;
    },
    async list() {
      return [];
    },
    async modify() {
      throw new Error("dsh-connect-lobsterai does not use the pi-ai credential store");
    },
    async delete() {
    }
  },
  authContext: {
    async env() {
      return void 0;
    },
    async fileExists() {
      return false;
    }
  }
};
function failureFromError(error) {
  const status = typeof error?.status === "number" ? error.status : void 0;
  const code = typeof error?.code === "string" && error.code ? error.code : "PI_AI_ERROR";
  return {
    message: failureMessage(error),
    code,
    ...status === void 0 ? {} : { status }
  };
}
function errorFinish(failure) {
  return {
    type: "finish",
    reason: {
      kind: "error",
      failure: {
        message: failureMessage(failure),
        code: typeof failure?.code === "string" && failure.code ? failure.code : "PI_AI_ERROR",
        ...typeof failure?.status === "number" ? { status: failure.status } : {}
      }
    }
  };
}
function createGatewayApi(runtime) {
  const base = openAICompletionsApi();
  const wrapOptions = (model, options, requestedEffort) => {
    const original = options?.onPayload;
    return {
      ...options,
      onPayload: async (payload, payloadModel) => {
        const next = typeof original === "function" ? await original(payload, payloadModel) : payload;
        const target = next === void 0 ? payload : next;
        transformGatewayPayload(target, runtime.getModelPolicy(model.id), requestedEffort);
        return next;
      }
    };
  };
  return {
    stream(model, context, options) {
      return base.stream(model, context, wrapOptions(model, options, options?.reasoningEffort));
    },
    streamSimple(model, context, options) {
      return base.streamSimple(model, context, wrapOptions(model, options, options?.reasoning));
    }
  };
}
var LobsterAiAdapter = class extends PiAiAdapter {
  constructor(config, runtime) {
    super(config);
    this.runtime = runtime;
  }
  async listModels(provider) {
    const active = this.runtime.activeAccount();
    if (!this.runtime.isAccountUsable(active)) return [];
    return this.runtime.getAdapterModels().filter((model) => model.enabled).map((model) => ({
      provider,
      id: model.id,
      name: model.displayName,
      inputModalities: model.supportsImage && model.imageInput ? ["text", "image"] : ["text"]
    }));
  }
  async resolveModel(provider, model, signal) {
    return this.advertiseDefaultEffort(await super.resolveModel(provider, model, signal));
  }
  async prepareCall(provider, model, signal) {
    const call = await super.prepareCall(provider, model, signal);
    return {
      model: this.advertiseDefaultEffort(call.model),
      stream: (options) => this.runStream(this.pinEffort(options), (pinned) => call.stream(pinned))
    };
  }
  stream(options) {
    return this.runStream(this.pinEffort(options), (pinned) => super.stream(pinned));
  }
  advertiseDefaultEffort(info) {
    if (!info?.reasoning || !Array.isArray(info.reasoning.efforts)) return info;
    const effort = this.runtime.effectiveDefaultEffort(info.id);
    if (!effort || !info.reasoning.efforts.some((level) => level.id === effort)) return info;
    if (info.reasoning.defaultEffort === effort) return info;
    return { ...info, reasoning: { ...info.reasoning, defaultEffort: effort } };
  }
  pinEffort(options) {
    if (options.reasoningEffort !== void 0) return options;
    const effort = this.runtime.effectiveDefaultEffort(options.model);
    return effort ? { ...options, reasoningEffort: effort } : options;
  }
  async *runStream(options, streamFactory) {
    const runtime = this.runtime;
    const initial = runtime.activeAccount();
    if (!initial || !runtime.isAccountUsable(initial)) {
      throw new LlmError("LobsterAI \u672A\u767B\u5F55\uFF1A\u8BF7\u5148\u5728 LobsterAI \u684C\u9762\u7AEF\u767B\u5F55\uFF0C\u6216\u5BFC\u5165\u53EF\u7528\u8D26\u53F7", "AUTH");
    }
    let accountId = initial.id;
    const triedIds = [];
    const triedSubjects = /* @__PURE__ */ new Set();
    const refreshedAccounts = /* @__PURE__ */ new Set();
    let lastFailure = null;
    let attempts = 0;
    while (attempts < 10) {
      attempts += 1;
      triedIds.push(accountId);
      const subject = runtime.accountSubjectKey(accountId);
      if (subject) triedSubjects.add(subject);
      let emitted = false;
      let failure = null;
      let thrown = null;
      try {
        const iterator = streamFactory(options)[Symbol.asyncIterator]();
        while (true) {
          const step = await accountContext.run({ accountId }, () => iterator.next());
          if (step.done) break;
          const chunk = step.value;
          if (chunk?.type === "finish") {
            if (chunk.reason?.kind === "error") {
              failure = chunk.reason.failure ?? { message: "\u4E0A\u6E38\u8FD4\u56DE\u672A\u77E5\u9519\u8BEF", code: "PI_AI_ERROR" };
              break;
            }
            runtime.recordAccountSuccess(accountId);
            yield chunk;
            return;
          }
          if (chunk?.type !== "finish") emitted = true;
          yield chunk;
        }
        if (!failure) return;
      } catch (error) {
        thrown = error;
        failure = failureFromError(error);
      }
      lastFailure = failure;
      if (emitted) {
        if (thrown) throw thrown;
        yield errorFinish(failure);
        return;
      }
      const kind = classifyFailure(failure);
      if (!isPoolRetryableFailure(failure)) {
        runtime.recordAccountFailure(accountId, failure);
        if (thrown) throw thrown;
        yield errorFinish(failure);
        return;
      }
      if (kind === "auth" && !refreshedAccounts.has(accountId)) {
        refreshedAccounts.add(accountId);
        try {
          await runtime.ensureAccessToken(accountId, { forceRefresh: true });
          runtime.recordAccountSuccess(accountId);
          continue;
        } catch (refreshError) {
          failure = failureFromError(refreshError);
          lastFailure = failure;
        }
      }
      runtime.recordAccountFailure(accountId, failure);
      if (!runtime.isPoolEnabled()) {
        if (thrown) throw thrown;
        yield errorFinish(failure);
        return;
      }
      const next = runtime.nextPoolAccount({ triedIds, triedSubjects: [...triedSubjects] });
      if (!next) {
        if (thrown) throw thrown;
        yield errorFinish(failure);
        return;
      }
      runtime.autoActivateAccount(next.id);
      runtime.logger.info(`[dsh-connect-lobsterai] \u8D26\u53F7\u8BF7\u6C42\u5931\u8D25\uFF08${kind}\uFF09\uFF0C\u6B63\u5728\u81EA\u52A8\u5207\u6362\u5230\u6C60\u5185\u4E0B\u4E00\u4E2A\u8D26\u53F7\u91CD\u8BD5`);
      accountId = next.id;
    }
    if (lastFailure && lastFailure.code !== "PI_AI_ERROR") yield errorFinish(lastFailure);
    else throw new LlmError("LobsterAI \u8D26\u53F7\u6C60\u5DF2\u5C1D\u8BD5\u5B8C\u6BD5\uFF0C\u8BF7\u6C42\u672A\u6210\u529F", "QUOTA");
  }
};
var accountContext = new AsyncLocalStorage();
function createLobsterAdapter(runtime) {
  const providerId = PROVIDER_ID;
  const providerName = PROVIDER_NAME;
  const gatewayBaseUrl = () => `${String(runtime.baseUrl || "").replace(/\/+$/, "")}/api/proxy/v1`;
  const buildModels = () => runtime.getAdapterModels().map((model) => toPiModel(model, gatewayBaseUrl()));
  const base = createProvider({
    id: providerId,
    name: providerName,
    auth: {
      apiKey: {
        name: "LobsterAI login token",
        async resolve({ credential }) {
          const key = credential?.key;
          return typeof key === "string" && key.length > 0 ? { auth: { apiKey: key }, source: "LobsterAI" } : void 0;
        }
      }
    },
    models: buildModels(),
    api: createGatewayApi(runtime)
  });
  const provider = { ...base, getModels: () => buildModels() };
  const buildProfiles = () => /* @__PURE__ */ new Map([[
    providerId,
    {
      provider: providerId,
      displayName: providerName,
      streamIdleTimeoutMs: STREAM_IDLE_TIMEOUT_MS,
      configuredMaxTokens: /* @__PURE__ */ new Map(),
      modelErrors: /* @__PURE__ */ new Map(),
      ...REQUEST_IMAGE_BUDGETS,
      piProvider: provider
    }
  ]]);
  let profiles = buildProfiles();
  const adapter = new LobsterAiAdapter({
    profiles: () => profiles,
    auth: INERT_AUTH,
    resolveApiKey: async () => {
      const accountId = accountContext.getStore()?.accountId ?? runtime.state.activeAccountId;
      if (!accountId) throw new LlmError("LobsterAI \u672A\u767B\u5F55\uFF1A\u8BF7\u5148\u5728 LobsterAI \u684C\u9762\u7AEF\u767B\u5F55\uFF0C\u6216\u5BFC\u5165\u53EF\u7528\u8D26\u53F7", "AUTH");
      return runtime.getAccessTokenForRequest(accountId);
    },
    prepareHeaders: (_request, headers) => {
      headers.set("X-LobsterAI-Client-Version", runtime.clientVersion || DEFAULT_CLIENT_VERSION);
      headers.set("X-LobsterAI-Client-Capabilities", CLIENT_CAPABILITIES);
      headers.set("Accept", "text/event-stream, application/json");
      return headers;
    },
    resolveAttachments: () => runtime.getAttachments()
  }, runtime);
  return {
    adapter,
    provider,
    invalidate: () => {
      profiles = buildProfiles();
    }
  };
}

// src/local-login.js
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
function resolveLocalDatabasePath({ env = process.env, platform = process.platform, homedir = os.homedir() } = {}) {
  if (typeof env.LOBSTERAI_DB_PATH === "string" && env.LOBSTERAI_DB_PATH.trim()) {
    return env.LOBSTERAI_DB_PATH.trim();
  }
  const dataDirs = [];
  if (typeof env.LOBSTERAI_USER_DATA_DIR === "string" && env.LOBSTERAI_USER_DATA_DIR.trim()) {
    dataDirs.push(env.LOBSTERAI_USER_DATA_DIR.trim());
  }
  if (platform === "win32") {
    if (env.APPDATA) dataDirs.push(path.join(env.APPDATA, "LobsterAI"));
    if (env.LOCALAPPDATA) dataDirs.push(path.join(env.LOCALAPPDATA, "LobsterAI"));
  } else if (platform === "darwin") {
    dataDirs.push(path.join(homedir, "Library", "Application Support", "LobsterAI"));
  } else {
    const configHome = env.XDG_CONFIG_HOME || path.join(homedir, ".config");
    dataDirs.push(path.join(configHome, "LobsterAI"));
  }
  for (const dir of dataDirs) {
    const candidate = path.join(dir, "lobsterai.sqlite");
    if (existsSync(candidate)) return candidate;
  }
  return dataDirs.length > 0 ? path.join(dataDirs[0], "lobsterai.sqlite") : null;
}
function parseKvJson(raw) {
  if (typeof raw !== "string") return void 0;
  try {
    return JSON.parse(raw);
  } catch {
    return void 0;
  }
}
function readLocalLogin({ dbPath, env = process.env, platform = process.platform, homedir = os.homedir() } = {}) {
  const resolved = dbPath ?? resolveLocalDatabasePath({ env, platform, homedir });
  if (!resolved || !existsSync(resolved)) {
    return { found: false, dbPath: resolved ?? null, tokens: null, user: null, reason: "missing" };
  }
  let db;
  try {
    db = new DatabaseSync(resolved, { readOnly: true });
    db.exec("PRAGMA busy_timeout = 2500");
    const tokenRow = db.prepare("SELECT value FROM kv WHERE key = ?").get("auth_tokens");
    const userRow = db.prepare("SELECT value FROM kv WHERE key = ?").get("auth_user");
    const parsedTokens = parseKvJson(tokenRow?.value);
    const parsedUser = parseKvJson(userRow?.value);
    const tokens = parsedTokens && typeof parsedTokens.accessToken === "string" && parsedTokens.accessToken.trim() && typeof parsedTokens.refreshToken === "string" && parsedTokens.refreshToken.trim() ? { accessToken: parsedTokens.accessToken.trim(), refreshToken: parsedTokens.refreshToken.trim() } : null;
    const user = parsedUser && typeof parsedUser === "object" && !Array.isArray(parsedUser) ? parsedUser : null;
    return { found: true, dbPath: resolved, tokens, user, reason: tokens ? null : "logged-out" };
  } catch (error) {
    const err = new Error(`\u8BFB\u53D6\u672C\u673A LobsterAI \u767B\u5F55\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
    err.code = "LOCAL_LOGIN_READ_FAILED";
    throw err;
  } finally {
    try {
      db?.close();
    } catch {
    }
  }
}

// src/routes.js
var MAX_BODY_BYTES = 64 * 1024;
function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}
async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error("\u8BF7\u6C42\u4F53\u8FC7\u5927");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString("utf8").trim();
  if (!text) return {};
  try {
    const value = JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("not object");
    return value;
  } catch {
    const error = new Error("\u8BF7\u6C42\u4F53\u4E0D\u662F\u6709\u6548\u7684 JSON \u5BF9\u8C61");
    error.statusCode = 400;
    throw error;
  }
}
function messageOf(error) {
  const message = error instanceof Error ? error.message : String(error ?? "\u672A\u77E5\u9519\u8BEF");
  return message.replace(/\s+/g, " ").trim().slice(0, 300) || "\u672A\u77E5\u9519\u8BEF";
}
function withMethod(method, handler) {
  return async (req, res) => {
    if (req.method !== method) {
      res.setHeader?.("Allow", method);
      sendJson(res, 405, { ok: false, error: "method not allowed" });
      return;
    }
    try {
      await handler(req, res);
    } catch (error) {
      const status = Number.isInteger(error?.statusCode) && error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode : 400;
      sendJson(res, status, { ok: false, error: messageOf(error) });
    }
  };
}
function registerLobsterRoutes(ctx, runtime, logger = console) {
  const routeDefinitions = [
    {
      path: `${ROUTE_PREFIX}/state`,
      method: "GET",
      handler: async (req, res) => {
        const url = new URL(req.url ?? "/", "http://127.0.0.1");
        const state = await runtime.getPublicState({ freshOverview: url.searchParams.get("fresh") === "1" });
        sendJson(res, 200, { ok: true, state });
      }
    },
    {
      path: `${ROUTE_PREFIX}/overview`,
      method: "GET",
      handler: async (req, res) => {
        const url = new URL(req.url ?? "/", "http://127.0.0.1");
        const overview = await runtime.getOverview({ fresh: url.searchParams.get("fresh") === "1" });
        sendJson(res, 200, { ok: true, overview });
      }
    },
    {
      path: `${ROUTE_PREFIX}/refresh`,
      method: "POST",
      handler: async (_req, res) => {
        const result = await runtime.actionRefresh();
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/accounts/import`,
      method: "POST",
      handler: async (_req, res) => {
        const result = await runtime.actionImportLocal();
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/accounts/select`,
      method: "POST",
      handler: async (req, res) => {
        const body = await readJsonBody(req);
        const result = await runtime.actionSelectAccount(body.accountId);
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/accounts/remove`,
      method: "POST",
      handler: async (req, res) => {
        const body = await readJsonBody(req);
        const result = await runtime.actionRemoveAccount(body.accountId);
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/accounts/pool`,
      method: "POST",
      handler: async (req, res) => {
        const body = await readJsonBody(req);
        const result = await runtime.actionSetAccountInPool(body.accountId, body.inPool === true);
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/pool`,
      method: "POST",
      handler: async (req, res) => {
        const body = await readJsonBody(req);
        const result = await runtime.actionSetPoolEnabled(body.enabled === true);
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/models/update`,
      method: "POST",
      handler: async (req, res) => {
        const body = await readJsonBody(req);
        const result = await runtime.actionUpdateModel(body.modelId, {
          ...Object.prototype.hasOwnProperty.call(body, "enabled") ? { enabled: body.enabled === true } : {},
          ...Object.prototype.hasOwnProperty.call(body, "imageInput") ? { imageInput: body.imageInput === true } : {},
          ...Object.prototype.hasOwnProperty.call(body, "defaultEffort") ? { defaultEffort: body.defaultEffort } : {}
        });
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/models/enabled-all`,
      method: "POST",
      handler: async (req, res) => {
        const body = await readJsonBody(req);
        if (typeof body.enabled !== "boolean") {
          const error = new Error("enabled \u53C2\u6570\u5FC5\u987B\u662F\u5E03\u5C14\u503C");
          error.statusCode = 400;
          throw error;
        }
        const result = await runtime.actionSetAllModelsEnabled(body.enabled);
        sendJson(res, 200, { ok: true, ...result });
      }
    },
    {
      path: `${ROUTE_PREFIX}/checkin`,
      method: "POST",
      handler: async (_req, res) => {
        const result = await runtime.actionCheckin();
        sendJson(res, 200, { ok: true, ...result });
      }
    }
  ];
  ctx.inject(["webServer"], (webCtx) => {
    webCtx.effect(() => {
      const disposers = [];
      try {
        for (const definition of routeDefinitions) {
          const handler = withMethod(definition.method, definition.handler);
          const dispose = webCtx.webServer.register({
            kind: "exact",
            path: definition.path,
            handler: async (req, res) => {
              try {
                await handler(req, res);
              } catch (error) {
                logger.error(`[dsh-connect-lobsterai] \u8DEF\u7531 ${definition.path} \u5931\u8D25\uFF1A${messageOf(error)}`);
                if (!res.headersSent) sendJson(res, 500, { ok: false, error: "\u670D\u52A1\u5668\u5185\u90E8\u9519\u8BEF" });
                else if (!res.writableEnded) res.end();
              }
            }
          });
          disposers.push(dispose);
        }
      } catch (error) {
        for (const dispose of disposers.reverse()) {
          try {
            dispose();
          } catch {
          }
        }
        throw error;
      }
      return () => {
        for (const dispose of disposers.reverse()) {
          try {
            dispose();
          } catch {
          }
        }
      };
    }, "dsh-connect-lobsterai: HTTP routes");
  });
}
var routePaths = Object.freeze({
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
  checkin: `${ROUTE_PREFIX}/checkin`
});

// src/runtime.js
import { createHash as createHash2, randomUUID as randomUUID2 } from "node:crypto";
import dns from "node:dns";

// src/api.js
import { randomUUID } from "node:crypto";
var LobsterApiError = class extends Error {
  constructor(message, { status = null, code = null, body = null } = {}) {
    super(message);
    this.name = "LobsterApiError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
};
function authHeaders({ token, clientVersion, json = false, accept = "application/json" }) {
  const headers = {
    Accept: accept,
    "Cache-Control": "no-store",
    "X-LobsterAI-Client-Version": clientVersion || DEFAULT_CLIENT_VERSION,
    "X-LobsterAI-Client-Capabilities": CLIENT_CAPABILITIES
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  return headers;
}
function errorMessageOf(body, fallback) {
  if (body && typeof body === "object") {
    if (typeof body.message === "string" && body.message.trim()) return body.message.trim();
    if (typeof body.error === "string" && body.error.trim()) return body.error.trim();
    if (body.error && typeof body.error === "object" && typeof body.error.message === "string") return body.error.message.trim();
  }
  return fallback;
}
async function readBody(response) {
  const text = await response.text().catch(() => "");
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
async function requestOnce(url, init = {}, { fetchImpl = fetch, timeoutMs = 3e4 } = {}) {
  const controller = new AbortController();
  const outerSignal = init.signal;
  const timeout = setTimeout(() => controller.abort(new Error("\u8BF7\u6C42\u8D85\u65F6")), timeoutMs);
  const onAbort = () => controller.abort(outerSignal?.reason);
  if (outerSignal) {
    if (outerSignal.aborted) controller.abort(outerSignal.reason);
    else outerSignal.addEventListener("abort", onAbort, { once: true });
  }
  try {
    let response;
    try {
      response = await fetchImpl(url, { ...init, signal: controller.signal });
    } catch (error) {
      const cause = error?.cause;
      const detail = cause?.code === "UND_ERR_CONNECT_TIMEOUT" ? "\u8FDE\u63A5\u8D85\u65F6" : cause?.code === "ECONNRESET" ? "\u8FDE\u63A5\u88AB\u91CD\u7F6E" : cause?.code || cause?.message || error?.message || "\u7F51\u7EDC\u9519\u8BEF";
      throw new LobsterApiError(`\u65E0\u6CD5\u8FDE\u63A5 LobsterAI \u4E0A\u6E38\uFF08${detail}\uFF09`, { status: null });
    }
    const body = await readBody(response);
    return { response, body };
  } finally {
    clearTimeout(timeout);
    outerSignal?.removeEventListener?.("abort", onAbort);
  }
}
async function requestJson(url, init = {}, opts = {}) {
  const method = String(init.method || "GET").toUpperCase();
  const retries = method === "GET" || method === "HEAD" ? 1 : 0;
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await requestOnce(url, init, opts);
    } catch (error) {
      lastError = error;
      if (attempt >= retries) break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw lastError;
}
function ensureEnvelope(url, { response, body }) {
  const code = body && typeof body === "object" ? body.code : void 0;
  if (!response.ok || code !== 0 || body && typeof body === "object" && body.data === void 0) {
    const message = errorMessageOf(body, `\u4E0A\u6E38\u8FD4\u56DE HTTP ${response.status}`);
    throw new LobsterApiError(message, { status: response.status, code: typeof code === "number" ? code : null, body });
  }
  return body.data;
}
function tokenExpiryMs(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    return typeof payload.exp === "number" && Number.isFinite(payload.exp) ? payload.exp * 1e3 : null;
  } catch {
    return null;
  }
}
function tokenNeedsRefresh(token, now = Date.now(), skewMs = TOKEN_REFRESH_SKEW_MS) {
  const expiry = tokenExpiryMs(token);
  return expiry !== null && expiry - now <= skewMs;
}
function versionOf(opts) {
  return opts.clientVersion || DEFAULT_CLIENT_VERSION;
}
function baseOf(opts) {
  return (opts.baseUrl || DEFAULT_SERVER_BASE).replace(/\/+$/, "");
}
async function fetchPricingCatalog(opts = {}) {
  const url = `${baseOf(opts)}/api/models/pricing-catalog`;
  const result = await requestJson(url, { method: "GET", headers: authHeaders({ clientVersion: versionOf(opts) }) }, opts);
  const data = ensureEnvelope(url, result);
  if (!data || !Array.isArray(data.textModels)) throw new LobsterApiError("\u5B9A\u4EF7\u76EE\u5F55\u7F3A\u5C11 textModels", { status: 200 });
  return data.textModels;
}
async function fetchAvailableModels(token, opts = {}) {
  const url = `${baseOf(opts)}/api/models/available`;
  const result = await requestJson(url, { method: "GET", headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts);
  const data = ensureEnvelope(url, result);
  if (!Array.isArray(data)) throw new LobsterApiError("\u53EF\u7528\u6A21\u578B\u76EE\u5F55\u683C\u5F0F\u65E0\u6548", { status: 200 });
  return data;
}
async function fetchProfile(token, opts = {}) {
  const url = `${baseOf(opts)}/api/user/profile`;
  const result = await requestJson(url, { method: "GET", headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts);
  return ensureEnvelope(url, result);
}
async function fetchQuota(token, opts = {}) {
  const url = `${baseOf(opts)}/api/user/quota`;
  const result = await requestJson(url, { method: "GET", headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts);
  return ensureEnvelope(url, result);
}
async function fetchProfileSummary(token, opts = {}) {
  const url = `${baseOf(opts)}/api/user/profile-summary`;
  const result = await requestJson(url, { method: "GET", headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts);
  return ensureEnvelope(url, result);
}
async function refreshAuthTokens(refreshToken, opts = {}) {
  if (!refreshToken) throw new LobsterApiError("\u6CA1\u6709\u53EF\u7528\u7684\u5237\u65B0\u4EE4\u724C", { status: 401 });
  const url = `${baseOf(opts)}/api/auth/refresh`;
  const result = await requestJson(url, {
    method: "POST",
    headers: authHeaders({ clientVersion: versionOf(opts), json: true }),
    body: JSON.stringify({ refreshToken })
  }, opts);
  let data;
  try {
    data = ensureEnvelope(url, result);
  } catch (error) {
    if (error instanceof LobsterApiError) error.refreshRejected = true;
    throw error;
  }
  if (!data || typeof data.accessToken !== "string" || !data.accessToken.trim()) {
    throw new LobsterApiError("\u5237\u65B0\u767B\u5F55\u6001\u8FD4\u56DE\u65E0\u6548\u4EE4\u724C", { status: result.response.status, code: result.body?.code ?? null });
  }
  return {
    accessToken: data.accessToken.trim(),
    refreshToken: typeof data.refreshToken === "string" && data.refreshToken.trim() ? data.refreshToken.trim() : refreshToken
  };
}
function checkinQuery(opts) {
  const params = new URLSearchParams({
    placement: CHECKIN_PLACEMENT,
    clientVersion: versionOf(opts),
    containerApiVersion: String(CHECKIN_CONTAINER_API_VERSION),
    platform: opts.platform || process.platform
  });
  return params.toString();
}
async function fetchCheckinSlot(token, opts = {}) {
  const url = `${baseOf(opts)}/api/client-activities/slot?${checkinQuery(opts)}`;
  const result = await requestJson(url, { method: "GET", headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts);
  return ensureEnvelope(url, result);
}
async function fetchCheckinContext(token, activityCode, configRevision, opts = {}) {
  const url = `${baseOf(opts)}/api/client-activities/${encodeURIComponent(activityCode)}/context?configRevision=${encodeURIComponent(String(configRevision))}`;
  const result = await requestJson(url, { method: "GET", headers: authHeaders({ token, clientVersion: versionOf(opts) }) }, opts);
  return ensureEnvelope(url, result);
}
async function fetchCheckinInfo(token, opts = {}) {
  const slot = await fetchCheckinSlot(token, opts);
  const activity = slot?.activity;
  if (slot?.slotState !== "available" || !activity || activity.activityType !== "daily_check_in") {
    return {
      available: false,
      claimedToday: false,
      canClaim: false,
      rewardCredits: 0,
      claimedDays: 0,
      totalDays: 0,
      claimedCredits: 0,
      activityCode: null,
      configRevision: null,
      title: null,
      serverTime: slot?.serverTime ?? null
    };
  }
  const context = await fetchCheckinContext(token, activity.activityCode, activity.configRevision, opts);
  const state = context?.state ?? {};
  const actions = Array.isArray(context?.actions) ? context.actions : [];
  const active = context?.lifecycleState === "active";
  const claimedToday = state.claimedToday === true;
  return {
    available: active,
    claimedToday,
    canClaim: active && !claimedToday && actions.includes("check_in"),
    rewardCredits: typeof state.rewardCredits === "number" ? state.rewardCredits : 0,
    claimedDays: typeof state.claimedDays === "number" ? state.claimedDays : 0,
    totalDays: typeof state.totalDays === "number" ? state.totalDays : 0,
    claimedCredits: typeof state.claimedCredits === "number" ? state.claimedCredits : 0,
    timezone: state.timezone ?? activity.timezone ?? null,
    activityCode: activity.activityCode,
    configRevision: activity.configRevision,
    title: activity.cardTitle ?? null,
    lifecycleState: context?.lifecycleState ?? null,
    serverTime: context?.serverTime ?? slot.serverTime ?? null
  };
}
async function claimDailyCheckin(token, info, opts = {}) {
  if (!info?.activityCode || !Number.isInteger(info.configRevision)) {
    throw new LobsterApiError("\u5F53\u524D\u6CA1\u6709\u53EF\u7B7E\u5230\u7684\u6D3B\u52A8", { status: 400 });
  }
  const url = `${baseOf(opts)}/api/client-activities/${encodeURIComponent(info.activityCode)}/actions/check_in`;
  const idempotencyKey = `lb-connect-${randomUUID()}`.slice(0, 64);
  const result = await requestJson(url, {
    method: "POST",
    headers: authHeaders({ token, clientVersion: versionOf(opts), json: true }),
    body: JSON.stringify({ configRevision: info.configRevision, idempotencyKey, payload: {} })
  }, opts);
  const code = result.body && typeof result.body === "object" ? result.body.code : void 0;
  if (code === 51104) return { alreadyCheckedIn: true, creditsGranted: 0 };
  const data = ensureEnvelope(url, result);
  return {
    alreadyCheckedIn: false,
    creditsGranted: typeof data?.result?.creditsGranted === "number" ? data.result.creditsGranted : 0,
    claimedAt: data?.result?.claimedAt ?? null,
    expiresAt: data?.result?.expiresAt ?? null,
    replayed: data?.replayed === true
  };
}

// src/catalog.js
function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function booleanOr(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}
function normalizeThinkingConfig(raw) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.options)) {
    return { levels: [], defaultLevel: null };
  }
  const levels = [];
  for (const option of raw.options) {
    const level = typeof option === "string" ? option : option?.level;
    if (typeof level === "string" && THINKING_LEVELS.includes(level) && !levels.includes(level)) {
      levels.push(level);
    }
  }
  levels.sort((left, right) => THINKING_LEVELS.indexOf(left) - THINKING_LEVELS.indexOf(right));
  if (levels.length === 0) return { levels: [], defaultLevel: null };
  const requestedDefault = typeof raw.defaultLevel === "string" ? raw.defaultLevel : null;
  const defaultLevel = requestedDefault && levels.includes(requestedDefault) ? requestedDefault : levels.includes("high") ? "high" : levels.find((level) => level !== "off") ?? levels[0];
  return { levels, defaultLevel };
}
function isVirtualAvailableModel(row) {
  return row?.presetId != null || /^yd-(fast|ultra)$/.test(String(row?.modelId ?? ""));
}
function mergeCatalog({ pricingModels = [], availableModels = null } = {}) {
  const pricing = Array.isArray(pricingModels) ? pricingModels.filter((row) => row && typeof row.modelId === "string") : [];
  const available = Array.isArray(availableModels) ? availableModels.filter((row) => row && typeof row.modelId === "string" && !isVirtualAvailableModel(row)) : null;
  const pricingById = new Map(pricing.map((row) => [row.modelId, row]));
  const availableById = new Map((available ?? []).map((row) => [row.modelId, row]));
  const orderedIds = [.../* @__PURE__ */ new Set([...pricing.map((row) => row.modelId), ...(available ?? []).map((row) => row.modelId)])];
  return orderedIds.map((id) => {
    const priced = pricingById.get(id);
    const avail = availableById.get(id);
    const meta = avail ?? priced ?? {};
    const thinking = normalizeThinkingConfig(avail?.thinkingConfig ?? priced?.thinkingConfig);
    return {
      id,
      name: typeof meta.modelName === "string" && meta.modelName.trim() ? meta.modelName.trim() : id,
      multiplier: finiteNumber(priced?.costMultiplier) ?? finiteNumber(avail?.costMultiplier),
      supportsImage: booleanOr(avail?.supportsImage, booleanOr(priced?.supportsImage, false)),
      supportsThinking: booleanOr(avail?.supportsThinking, booleanOr(priced?.supportsThinking, thinking.levels.length > 0)),
      thinkingLevels: thinking.levels,
      defaultLevel: thinking.defaultLevel,
      contextWindow: finiteNumber(avail?.contextWindow) ?? finiteNumber(priced?.contextWindow) ?? 2e5,
      accessible: available === null ? true : avail ? avail.accessible !== false : false,
      limitedFreeActive: booleanOr(avail?.limitedFreeActive, booleanOr(priced?.limitedFreeActive, false)),
      busy: booleanOr(avail?.busy, booleanOr(priced?.busy, false)),
      runtimeProfile: typeof meta.runtimeProfile === "string" ? meta.runtimeProfile : null
    };
  });
}
function reconcileModelSettings(models, existing = {}) {
  const next = {};
  for (const model of models) {
    const previous = existing?.[model.id] ?? {};
    const hasLevels = model.thinkingLevels.length > 0;
    next[model.id] = {
      enabled: previous.enabled !== false,
      imageInput: model.supportsImage ? previous.imageInput !== false : false,
      defaultEffort: hasLevels && typeof previous.defaultEffort === "string" && model.thinkingLevels.includes(previous.defaultEffort) ? previous.defaultEffort : null
    };
  }
  return next;
}
function effectiveModelSettings(model, settings = {}) {
  const hasLevels = model.thinkingLevels.length > 0;
  const chosen = hasLevels && typeof settings.defaultEffort === "string" && model.thinkingLevels.includes(settings.defaultEffort) ? settings.defaultEffort : null;
  return {
    enabled: settings.enabled !== false,
    imageInput: model.supportsImage ? settings.imageInput !== false : false,
    defaultEffort: chosen,
    effectiveDefaultEffort: hasLevels ? chosen ?? model.defaultLevel : null
  };
}
function displayModelName(model) {
  return typeof model.multiplier === "number" && Number.isFinite(model.multiplier) ? `${model.name} \xB7 x${model.multiplier.toFixed(2)}` : model.name;
}

// src/identity.js
import { createHash } from "node:crypto";
function maskIdentifier(value) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return "";
  if (text.includes("*")) return text;
  if (text.includes("@")) {
    const [local, domain] = text.split("@");
    return `${local.slice(0, 1)}***@${domain}`;
  }
  if (/^\+?\d[\d -]{5,}$/.test(text)) {
    const digits = text.replace(/[^\d]/g, "");
    return digits.length >= 7 ? `${digits.slice(0, 3)}****${digits.slice(-4)}` : "***";
  }
  if (text.length <= 2) return "***";
  return `${text.slice(0, 1)}***${text.slice(-1)}`;
}
function subjectOfUser(user) {
  if (!user || typeof user !== "object") return null;
  for (const key of ["yid", "userId", "id"]) {
    const value = user[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return null;
}
function subjectHash(subject) {
  return subject ? createHash("sha256").update(String(subject)).digest("hex") : null;
}
function labelForUser(user, prefix) {
  const nickname = typeof user?.nickname === "string" ? user.nickname.trim() : "";
  const yid = typeof user?.yid === "string" ? user.yid.trim() : "";
  const masked = maskIdentifier(nickname || yid || subjectOfUser(user) || "");
  return masked ? `${prefix} \xB7 ${masked}` : prefix;
}

// src/store.js
import fs from "node:fs";
import path2 from "node:path";
function createDefaultState() {
  return {
    version: 1,
    accounts: [],
    activeAccountId: null,
    poolEnabled: true,
    catalog: { fetchedAt: 0, models: [], error: null, source: null },
    modelSettings: {}
  };
}
function normalizeAccount(raw) {
  if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !raw.id) return null;
  const tokens = raw.tokens && typeof raw.tokens === "object" && typeof raw.tokens.accessToken === "string" && typeof raw.tokens.refreshToken === "string" ? { accessToken: raw.tokens.accessToken, refreshToken: raw.tokens.refreshToken } : null;
  return {
    id: raw.id,
    source: raw.source === "local" ? "local" : "imported",
    label: typeof raw.label === "string" && raw.label.trim() ? raw.label.trim() : "LobsterAI \u8D26\u53F7",
    subjectHash: typeof raw.subjectHash === "string" ? raw.subjectHash : null,
    tokens,
    inPool: raw.inPool !== false,
    available: raw.available !== false,
    reauthNeeded: raw.reauthNeeded === true,
    cooldownUntil: typeof raw.cooldownUntil === "number" && Number.isFinite(raw.cooldownUntil) ? raw.cooldownUntil : 0,
    lastError: typeof raw.lastError === "string" ? raw.lastError : null,
    dbFingerprint: typeof raw.dbFingerprint === "string" ? raw.dbFingerprint : null,
    importedAt: typeof raw.importedAt === "number" ? raw.importedAt : 0,
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : 0
  };
}
function normalizeLoadedState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== "object") return base;
  const accounts = Array.isArray(raw.accounts) ? raw.accounts.map(normalizeAccount).filter(Boolean) : [];
  const catalog = raw.catalog && typeof raw.catalog === "object" ? {
    fetchedAt: typeof raw.catalog.fetchedAt === "number" ? raw.catalog.fetchedAt : 0,
    models: Array.isArray(raw.catalog.models) ? raw.catalog.models.filter((row) => row && typeof row.id === "string") : [],
    error: typeof raw.catalog.error === "string" ? raw.catalog.error : null,
    source: typeof raw.catalog.source === "string" ? raw.catalog.source : null
  } : base.catalog;
  const modelSettings = raw.modelSettings && typeof raw.modelSettings === "object" && !Array.isArray(raw.modelSettings) ? raw.modelSettings : {};
  return {
    ...base,
    accounts,
    activeAccountId: accounts.some((account) => account.id === raw.activeAccountId) ? raw.activeAccountId : null,
    poolEnabled: raw.poolEnabled !== false,
    catalog,
    modelSettings
  };
}
var PluginStore = class {
  constructor(filePath) {
    this.filePath = filePath;
    this.state = createDefaultState();
  }
  load() {
    try {
      const raw = fs.readFileSync(this.filePath, "utf8");
      this.state = normalizeLoadedState(JSON.parse(raw));
    } catch (error) {
      if (error?.code !== "ENOENT") {
        try {
          const backup = `${this.filePath}.corrupt-${Date.now()}`;
          fs.copyFileSync(this.filePath, backup);
          console.warn(`[dsh-connect-lobsterai] \u72B6\u6001\u6587\u4EF6\u635F\u574F\uFF0C\u5DF2\u53E6\u5B58\u4E3A ${path2.basename(backup)} \u5E76\u91CD\u7F6E\uFF1A${error instanceof Error ? error.message : String(error)}`);
        } catch {
        }
      }
      this.state = createDefaultState();
    }
    return this.state;
  }
  save() {
    fs.mkdirSync(path2.dirname(this.filePath), { recursive: true });
    const temp = `${this.filePath}.${process.pid}.tmp`;
    fs.writeFileSync(temp, `${JSON.stringify(this.state, null, 2)}
`, { encoding: "utf8", mode: 384 });
    try {
      fs.renameSync(temp, this.filePath);
    } catch {
      try {
        fs.rmSync(this.filePath, { force: true });
      } catch {
      }
      fs.renameSync(temp, this.filePath);
    }
  }
};
function publicAccount(account) {
  return {
    id: account.id,
    source: account.source,
    label: account.label,
    inPool: account.inPool !== false,
    available: account.available !== false,
    reauthNeeded: account.reauthNeeded === true,
    cooldownUntil: account.cooldownUntil || 0,
    lastError: account.lastError || null,
    isLocal: account.source === "local"
  };
}

// src/runtime.js
var AccountError = class extends Error {
  constructor(message, code = "AUTH", status = null) {
    super(message);
    this.name = "AccountError";
    this.code = code;
    this.status = status;
  }
};
function fingerprintTokens(tokens) {
  if (!tokens?.accessToken && !tokens?.refreshToken) return "";
  return createHash2("sha256").update(`${tokens.accessToken ?? ""}
${tokens.refreshToken ?? ""}`).digest("hex");
}
function numberOrNull(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function errorText(error) {
  const message = error instanceof Error ? error.message : String(error ?? "\u672A\u77E5\u9519\u8BEF");
  return message.replace(/\s+/g, " ").trim().slice(0, 240) || "\u672A\u77E5\u9519\u8BEF";
}
function emptyOverview(now) {
  return {
    account: null,
    credits: { ok: false, total: null, items: [], planName: null, subscriptionStatus: null, error: "\u672A\u767B\u5F55", fetchedAt: now },
    checkin: {
      ok: false,
      available: false,
      claimedToday: false,
      canClaim: false,
      rewardCredits: 0,
      claimedDays: 0,
      totalDays: 0,
      claimedCredits: 0,
      error: "\u672A\u767B\u5F55",
      fetchedAt: now
    },
    fetchedAt: now
  };
}
var LobsterRuntime = class {
  constructor({
    store,
    ctx = null,
    baseUrl = process.env.LOBSTERAI_SERVER_BASE_URL || DEFAULT_SERVER_BASE,
    clientVersion = DEFAULT_CLIENT_VERSION,
    fetchImpl = fetch,
    localLoginReader = null,
    now = () => Date.now(),
    logger = null
  }) {
    this.store = store;
    this.ctx = ctx;
    this.baseUrl = baseUrl;
    this.clientVersion = clientVersion;
    this.fetchImpl = fetchImpl;
    this.localLoginReader = localLoginReader;
    this.now = now;
    this.logger = logger ?? {
      info: (...args) => console.info(...args),
      warn: (...args) => console.warn(...args),
      error: (...args) => console.error(...args)
    };
    this.overviewCache = null;
    this.onCatalogChanged = null;
    this.refreshInFlight = null;
    this.autoRefreshTimer = null;
    if (process.env.DSH_CONNECT_LOBSTERAI_IPV4_FIRST !== "0") {
      try {
        dns.setDefaultResultOrder("ipv4first");
      } catch {
      }
    }
  }
  apiOptions() {
    return { baseUrl: this.baseUrl, clientVersion: this.clientVersion, fetchImpl: this.fetchImpl, platform: process.platform };
  }
  get state() {
    return this.store.state;
  }
  save() {
    this.store.save();
  }
  findAccount(accountId) {
    return this.state.accounts.find((account) => account.id === accountId);
  }
  activeAccount() {
    return this.findAccount(this.state.activeAccountId);
  }
  isAccountUsable(account) {
    return Boolean(account && account.available !== false && account.tokens?.accessToken && account.tokens?.refreshToken);
  }
  /**
   * 把本机 LobsterAI 当前登录同步为内置 `local` 账号。
   * 只有当 LobsterAI 数据库里的令牌指纹变化时才覆盖，避免抹掉插件刚刷新过的令牌。
   */
  syncLocalAccount() {
    const now = this.now();
    let local = this.findAccount(LOCAL_ACCOUNT_ID);
    let login;
    try {
      login = this.localLoginReader();
    } catch (error) {
      this.logger.warn(`[dsh-connect-lobsterai] ${errorText(error)}`);
      return { ok: false, error: errorText(error), local };
    }
    if (!login.found || !login.tokens) {
      let changed2 = false;
      if (local) {
        if (local.available !== false || local.tokens !== null || !local.lastError) {
          local.available = false;
          local.tokens = null;
          local.reauthNeeded = false;
          local.lastError = login.reason === "missing" ? "\u672A\u627E\u5230\u672C\u673A LobsterAI \u6570\u636E\uFF0C\u8BF7\u786E\u8BA4\u5DF2\u5B89\u88C5\u5E76\u767B\u5F55 LobsterAI" : "\u672C\u673A LobsterAI \u5C1A\u672A\u767B\u5F55";
          local.updatedAt = now;
          changed2 = true;
        }
      }
      if (changed2) this.save();
      this.ensureActiveAccount();
      return { ok: false, error: "\u672A\u68C0\u6D4B\u5230\u672C\u673A LobsterAI \u767B\u5F55", local };
    }
    const fingerprint = fingerprintTokens(login.tokens);
    const subject = subjectOfUser(login.user);
    const subjectHash2 = subjectHash(subject);
    let changed = false;
    if (!local) {
      local = {
        id: LOCAL_ACCOUNT_ID,
        source: "local",
        label: "\u672C\u673A\u767B\u5F55",
        subjectHash: subjectHash2,
        tokens: login.tokens,
        inPool: true,
        available: true,
        reauthNeeded: false,
        cooldownUntil: 0,
        lastError: null,
        dbFingerprint: fingerprint,
        importedAt: now,
        updatedAt: now
      };
      this.state.accounts.unshift(local);
      changed = true;
    } else {
      if (local.dbFingerprint !== fingerprint || !local.tokens) {
        local.tokens = login.tokens;
        local.dbFingerprint = fingerprint;
        local.reauthNeeded = false;
        local.cooldownUntil = 0;
        local.lastError = null;
        changed = true;
      }
      if (local.subjectHash !== subjectHash2) {
        local.subjectHash = subjectHash2;
        changed = true;
      }
      if (local.available !== true) {
        local.available = true;
        changed = true;
      }
      if (local.reauthNeeded) {
        local.reauthNeeded = false;
        changed = true;
      }
    }
    const label = labelForUser(login.user, "\u672C\u673A\u767B\u5F55");
    if (local.label !== label) {
      local.label = label;
      changed = true;
    }
    if (changed) {
      local.updatedAt = now;
      this.save();
    }
    this.ensureActiveAccount();
    return { ok: true, local };
  }
  ensureActiveAccount() {
    const current = this.activeAccount();
    if (this.isAccountUsable(current)) return current;
    const fallback = this.state.accounts.find((account) => account.source === "local" && this.isAccountUsable(account)) ?? this.state.accounts.find((account) => this.isAccountUsable(account)) ?? null;
    const nextId = fallback?.id ?? null;
    if (this.state.activeAccountId !== nextId) {
      this.state.activeAccountId = nextId;
      this.save();
    }
    return fallback;
  }
  async ensureAccessToken(accountId, { forceRefresh = false } = {}) {
    if (accountId === LOCAL_ACCOUNT_ID) this.syncLocalAccount();
    let account = this.findAccount(accountId);
    if (!account || !account.tokens?.accessToken) {
      throw new AccountError("LobsterAI \u672A\u767B\u5F55\uFF1A\u8BF7\u5148\u5728 LobsterAI \u684C\u9762\u7AEF\u767B\u5F55\uFF0C\u6216\u5BFC\u5165\u53EF\u7528\u8D26\u53F7", "AUTH");
    }
    const tokens = account.tokens;
    const expiry = tokenExpiryMs(tokens.accessToken);
    const now = this.now();
    const shouldRefresh = forceRefresh || tokenNeedsRefresh(tokens.accessToken, now);
    if (!shouldRefresh) return tokens.accessToken;
    if (this.isLocalSessionSubject(account)) {
      this.syncLocalAccount();
      const current = this.findAccount(accountId);
      const local = this.findAccount(LOCAL_ACCOUNT_ID);
      if (current && local?.tokens) {
        current.tokens = { ...local.tokens };
        current.updatedAt = this.now();
        this.save();
      }
      const freshToken = current?.tokens?.accessToken;
      if (freshToken && !tokenNeedsRefresh(freshToken, this.now())) return freshToken;
      if (!forceRefresh && expiry !== null && expiry > now + 5e3) return tokens.accessToken;
      if (current) {
        current.lastError = "\u672C\u673A LobsterAI \u767B\u5F55\u6001\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u5728 LobsterAI \u684C\u9762\u7AEF\u91CD\u65B0\u767B\u5F55\u6216\u5237\u65B0\u540E\u91CD\u8BD5";
        current.updatedAt = this.now();
        this.save();
      }
      throw new AccountError(current?.lastError ?? "\u672C\u673A LobsterAI \u767B\u5F55\u6001\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u6253\u5F00 LobsterAI \u684C\u9762\u7AEF\u5237\u65B0\u767B\u5F55", "AUTH");
    }
    if (!tokens.refreshToken) {
      account.reauthNeeded = true;
      account.lastError = "\u7F3A\u5C11\u5237\u65B0\u4EE4\u724C\uFF0C\u8BF7\u5728 LobsterAI \u91CD\u65B0\u767B\u5F55\u540E\u5BFC\u5165";
      account.updatedAt = now;
      this.save();
      throw new AccountError(account.lastError, "AUTH");
    }
    try {
      const refreshed = await refreshAuthTokens(tokens.refreshToken, this.apiOptions());
      account = this.findAccount(accountId);
      if (!account) throw new AccountError("\u8D26\u53F7\u5DF2\u88AB\u79FB\u9664", "AUTH");
      account.tokens = refreshed;
      account.reauthNeeded = false;
      account.lastError = null;
      account.cooldownUntil = 0;
      account.available = true;
      account.updatedAt = this.now();
      this.save();
      return refreshed.accessToken;
    } catch (error) {
      account = this.findAccount(accountId);
      const rejected = error instanceof LobsterApiError && (error.status === 401 || error.refreshRejected || error.code === 401);
      if (account) {
        if (rejected) {
          account.reauthNeeded = true;
          account.lastError = "\u767B\u5F55\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u5728 LobsterAI \u91CD\u65B0\u767B\u5F55\u540E\u518D\u5BFC\u5165";
        } else if (!account.lastError) {
          account.lastError = `\u4EE4\u724C\u5237\u65B0\u5931\u8D25\uFF1A${errorText(error)}`;
        }
        account.updatedAt = now;
        this.save();
      }
      if (!forceRefresh && !rejected && expiry !== null && expiry > now + 5e3 && account?.tokens?.accessToken) {
        return account.tokens.accessToken;
      }
      throw new AccountError(account?.lastError ?? `LobsterAI \u767B\u5F55\u6001\u5237\u65B0\u5931\u8D25\uFF1A${errorText(error)}`, "AUTH", error?.status ?? null);
    }
  }
  async getAccessTokenForRequest(accountId) {
    return this.ensureAccessToken(accountId);
  }
  isLocalSessionSubject(account) {
    if (!account) return false;
    if (account.source === "local" || account.id === LOCAL_ACCOUNT_ID) return true;
    const local = this.findAccount(LOCAL_ACCOUNT_ID);
    return Boolean(local?.subjectHash && account.subjectHash && local.subjectHash === account.subjectHash);
  }
  recordAccountSuccess(accountId) {
    const account = this.findAccount(accountId);
    if (!account) return;
    const changed = Boolean(account.cooldownUntil) || Boolean(account.lastError) || account.reauthNeeded === true;
    if (!changed) return;
    account.cooldownUntil = 0;
    account.lastError = null;
    account.reauthNeeded = false;
    account.updatedAt = this.now();
    this.save();
  }
  recordAccountFailure(accountId, failure) {
    const account = this.findAccount(accountId);
    if (!account) return "other";
    const kind = classifyFailure(failure);
    account.lastError = failureMessage(failure);
    account.cooldownUntil = this.now() + cooldownMsFor(kind);
    account.updatedAt = this.now();
    if (kind === "auth") account.reauthNeeded = true;
    this.save();
    return kind;
  }
  nextPoolAccount({ triedIds = [], triedSubjects = [] } = {}) {
    if (!this.state.poolEnabled) return null;
    const accounts = this.state.accounts;
    const triedIdSet = new Set(triedIds);
    const triedSubjectSet = new Set(triedSubjects.filter(Boolean));
    const lastTriedId = triedIds[triedIds.length - 1];
    const lastIndex = accounts.findIndex((account) => account.id === lastTriedId);
    const start = lastIndex >= 0 ? lastIndex + 1 : 0;
    const now = this.now();
    for (let offset = 0; offset < accounts.length; offset++) {
      const account = accounts[(start + offset) % accounts.length];
      if (triedIdSet.has(account.id)) continue;
      if (account.inPool === false) continue;
      if (!this.isAccountUsable(account)) continue;
      if (account.reauthNeeded) continue;
      if (account.cooldownUntil > now) continue;
      if (account.subjectHash && triedSubjectSet.has(account.subjectHash)) continue;
      return account;
    }
    return null;
  }
  autoActivateAccount(accountId) {
    const account = this.findAccount(accountId);
    if (!account || !this.isAccountUsable(account)) return false;
    if (this.state.activeAccountId === accountId) return true;
    this.state.activeAccountId = accountId;
    this.save();
    this.logger.info(`[dsh-connect-lobsterai] \u8D26\u53F7\u6C60\u5DF2\u81EA\u52A8\u5207\u6362\u5230 ${account.label}`);
    return true;
  }
  accountSubjectKey(accountId) {
    const account = this.findAccount(accountId);
    if (!account) return null;
    return account.subjectHash ?? account.id;
  }
  // ── 模型目录 ─────────────────────────────────────────────────────────────
  catalogModel(modelId) {
    return this.state.catalog.models.find((model) => model.id === modelId) ?? null;
  }
  getAdapterModels() {
    return this.state.catalog.models.filter((model) => model.accessible !== false).map((model) => {
      const settings = effectiveModelSettings(model, this.state.modelSettings[model.id]);
      return {
        ...model,
        displayName: displayModelName(model),
        maxTokens: 16384,
        imageInput: settings.imageInput,
        enabled: settings.enabled
      };
    });
  }
  isModelEnabled(modelId) {
    const model = this.catalogModel(modelId);
    if (!model || model.accessible === false) return false;
    return effectiveModelSettings(model, this.state.modelSettings[modelId]).enabled;
  }
  getModelPolicy(modelId) {
    const model = this.catalogModel(modelId);
    if (!model) return null;
    const settings = effectiveModelSettings(model, this.state.modelSettings[modelId]);
    return {
      thinkingLevels: [...model.thinkingLevels],
      defaultLevel: settings.effectiveDefaultEffort,
      runtimeProfile: model.runtimeProfile ?? null,
      supportsImage: model.supportsImage,
      imageInput: settings.imageInput
    };
  }
  effectiveDefaultEffort(modelId) {
    const model = this.catalogModel(modelId);
    if (!model) return null;
    return effectiveModelSettings(model, this.state.modelSettings[modelId]).effectiveDefaultEffort;
  }
  getAttachments() {
    try {
      return this.ctx?.get?.("attachments");
    } catch {
      return void 0;
    }
  }
  invalidateModels() {
    try {
      this.onCatalogChanged?.();
    } catch (error) {
      this.logger.warn(`[dsh-connect-lobsterai] \u6A21\u578B\u76EE\u5F55\u5237\u65B0\u901A\u77E5\u5931\u8D25\uFF1A${errorText(error)}`);
    }
  }
  async refreshCatalog({ reason = "manual" } = {}) {
    if (this.refreshInFlight) return this.refreshInFlight;
    const run = this._refreshCatalog(reason).finally(() => {
      this.refreshInFlight = null;
    });
    this.refreshInFlight = run;
    return run;
  }
  async _refreshCatalog(reason) {
    this.syncLocalAccount();
    const account = this.ensureActiveAccount();
    const now = this.now();
    let availablePromise = Promise.resolve(account ? null : []);
    let tokenError = null;
    if (account) {
      try {
        const token = await this.ensureAccessToken(account.id);
        availablePromise = fetchAvailableModels(token, this.apiOptions());
      } catch (error) {
        tokenError = error;
        availablePromise = Promise.reject(error);
      }
    }
    const [pricingResult, availableResult] = await Promise.allSettled([
      fetchPricingCatalog(this.apiOptions()),
      availablePromise
    ]);
    const pricingModels = pricingResult.status === "fulfilled" ? pricingResult.value : null;
    const availableModels = !account ? pricingModels !== null ? [] : null : availableResult.status === "fulfilled" ? availableResult.value : null;
    const pricingError = pricingResult.status === "rejected" ? errorText(pricingResult.reason) : null;
    const availableError = availableResult.status === "rejected" ? errorText(availableResult.reason) : tokenError ? errorText(tokenError) : null;
    if (pricingModels === null && availableModels === null) {
      const message = `\u6A21\u578B\u76EE\u5F55\u5237\u65B0\u5931\u8D25\uFF1A${availableError ?? pricingError ?? "\u4E0A\u6E38\u76EE\u5F55\u4E0D\u53EF\u7528"}`;
      this.state.catalog.error = message;
      this.save();
      this.logger.warn(`[dsh-connect-lobsterai] ${message}`);
      return { ok: false, error: message, state: await this.getPublicState({ freshOverview: false, skipCatalogBootstrap: true }) };
    }
    const models = mergeCatalog({ pricingModels: pricingModels ?? [], availableModels });
    this.state.catalog = {
      fetchedAt: now,
      models,
      error: pricingError ? `\u5B9A\u4EF7\u76EE\u5F55\u8BFB\u53D6\u5931\u8D25\uFF0C\u500D\u7387\u53EF\u80FD\u4E0D\u5B8C\u6574\uFF1A${pricingError}` : availableError && account ? `\u8D26\u53F7\u6A21\u578B\u76EE\u5F55\u8BFB\u53D6\u5931\u8D25\uFF0C\u5DF2\u4F7F\u7528\u516C\u5171\u5B9A\u4EF7\u76EE\u5F55\uFF1A${availableError}` : null,
      source: pricingModels !== null && availableModels !== null && account ? "pricing+available" : pricingModels !== null ? "pricing" : "available"
    };
    this.state.modelSettings = reconcileModelSettings(models, this.state.modelSettings);
    this.save();
    this.invalidateModels();
    this.logger.info(`[dsh-connect-lobsterai] \u5DF2\u5237\u65B0\u6A21\u578B\u76EE\u5F55\uFF08${reason}\uFF09\uFF1A${models.length} \u4E2A\u6A21\u578B\uFF0C\u6765\u6E90 ${this.state.catalog.source}`);
    return { ok: true, error: this.state.catalog.error, state: await this.getPublicState({ freshOverview: false }) };
  }
  // ── 积分与签到概览 ───────────────────────────────────────────────────────
  overviewKey(account) {
    return `${account.id}:${fingerprintTokens(account.tokens)}`;
  }
  async getOverview({ fresh = false } = {}) {
    this.syncLocalAccount();
    const active = this.ensureActiveAccount();
    if (!active) return { ...emptyOverview(this.now()), accounts: this.state.accounts.map(publicAccount), activeAccountId: null, poolEnabled: this.state.poolEnabled };
    const key = this.overviewKey(active);
    const now = this.now();
    if (!fresh && this.overviewCache && this.overviewCache.key === key && now - this.overviewCache.at < OVERVIEW_TTL_MS) {
      return this.decorateOverview(this.overviewCache.value);
    }
    let token;
    try {
      token = await this.ensureAccessToken(active.id);
    } catch (error) {
      const account2 = this.findAccount(active.id) ?? active;
      const message = errorText(error);
      const value2 = {
        account: publicAccount(account2),
        credits: { ok: false, total: null, items: [], planName: null, subscriptionStatus: null, error: message, fetchedAt: now },
        checkin: { ok: false, available: false, claimedToday: false, canClaim: false, rewardCredits: 0, claimedDays: 0, totalDays: 0, claimedCredits: 0, error: message, fetchedAt: now },
        fetchedAt: now
      };
      this.overviewCache = { key: this.overviewKey(account2), at: now, value: value2 };
      return this.decorateOverview(value2);
    }
    const opts = this.apiOptions();
    const [summaryResult, quotaResult, checkinResult] = await Promise.allSettled([
      fetchProfileSummary(token, opts),
      fetchQuota(token, opts),
      fetchCheckinInfo(token, opts)
      // 仅读取；写操作只发生在用户显式点击签到时。
    ]);
    const account = this.findAccount(active.id) ?? active;
    const summary = summaryResult.status === "fulfilled" ? summaryResult.value : null;
    const quota = quotaResult.status === "fulfilled" ? quotaResult.value : null;
    let credits;
    if (!summary || typeof summary !== "object") {
      credits = {
        ok: false,
        total: null,
        items: [],
        planName: quota?.planName ?? null,
        subscriptionStatus: quota?.subscriptionStatus ?? null,
        error: summaryResult.status === "rejected" ? `\u79EF\u5206\u8BFB\u53D6\u5931\u8D25\uFF1A${errorText(summaryResult.reason)}` : "\u79EF\u5206\u8FD4\u56DE\u683C\u5F0F\u65E0\u6548",
        fetchedAt: this.now()
      };
    } else {
      const items = Array.isArray(summary.creditItems) ? summary.creditItems.map((item) => ({
        type: typeof item?.type === "string" ? item.type : "",
        label: typeof item?.label === "string" ? item.label : "",
        labelEn: typeof item?.labelEn === "string" ? item.labelEn : "",
        remaining: numberOrNull(item?.creditsRemaining),
        expiresAt: typeof item?.expiresAt === "string" ? item.expiresAt : null
      })) : [];
      credits = {
        ok: true,
        total: numberOrNull(summary.totalCreditsRemaining),
        items,
        planName: quota?.planName ?? summary.planName ?? null,
        subscriptionStatus: quota?.subscriptionStatus ?? null,
        error: null,
        fetchedAt: this.now()
      };
    }
    let checkin;
    if (checkinResult.status === "fulfilled") {
      checkin = { ok: true, ...checkinResult.value, error: null, fetchedAt: this.now() };
    } else {
      checkin = {
        ok: false,
        available: false,
        claimedToday: false,
        canClaim: false,
        rewardCredits: 0,
        claimedDays: 0,
        totalDays: 0,
        claimedCredits: 0,
        error: `\u7B7E\u5230\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF1A${errorText(checkinResult.reason)}`,
        fetchedAt: this.now()
      };
    }
    const value = { account: publicAccount(account), credits, checkin, fetchedAt: this.now() };
    this.overviewCache = { key: this.overviewKey(account), at: this.now(), value };
    return this.decorateOverview(value);
  }
  decorateOverview(overview) {
    return {
      ...overview,
      accounts: this.state.accounts.map(publicAccount),
      activeAccountId: this.state.activeAccountId,
      poolEnabled: this.state.poolEnabled
    };
  }
  // ── 对外快照与动作 ───────────────────────────────────────────────────────
  buildCatalogView() {
    return {
      fetchedAt: this.state.catalog.fetchedAt,
      error: this.state.catalog.error,
      source: this.state.catalog.source,
      models: this.state.catalog.models.map((model) => {
        const settings = effectiveModelSettings(model, this.state.modelSettings[model.id]);
        return {
          ...model,
          displayName: displayModelName(model),
          settings: { enabled: settings.enabled, imageInput: settings.imageInput, defaultEffort: settings.defaultEffort },
          defaultEffort: settings.effectiveDefaultEffort
        };
      })
    };
  }
  async getPublicState({ freshOverview = false, skipCatalogBootstrap = false } = {}) {
    this.syncLocalAccount();
    this.ensureActiveAccount();
    if (!skipCatalogBootstrap && this.state.catalog.models.length === 0 && !this.refreshInFlight) {
      await this.refreshCatalog({ reason: "initial" });
    }
    const overview = await this.getOverview({ fresh: freshOverview });
    return {
      provider: "lobsterai",
      accounts: this.state.accounts.map(publicAccount),
      activeAccountId: this.state.activeAccountId,
      poolEnabled: this.state.poolEnabled,
      catalog: this.buildCatalogView(),
      overview
    };
  }
  async actionRefresh() {
    const refresh = await this.refreshCatalog({ reason: "manual" });
    const state = await this.getPublicState({ freshOverview: true, skipCatalogBootstrap: true });
    const warning = refresh.error || refresh.state?.catalog?.error || null;
    return { message: warning ? "\u76EE\u5F55\u5DF2\u5237\u65B0\uFF0C\u4F46\u4E0A\u6E38\u8FD4\u56DE\u4E86\u90E8\u5206\u9519\u8BEF" : "\u6A21\u578B\u76EE\u5F55\u4E0E\u79EF\u5206\u5DF2\u5237\u65B0", warning, state };
  }
  async actionImportLocal() {
    this.syncLocalAccount();
    const local = this.findAccount(LOCAL_ACCOUNT_ID);
    if (!this.isAccountUsable(local)) throw new Error("\u672A\u68C0\u6D4B\u5230\u672C\u673A LobsterAI \u767B\u5F55\uFF0C\u8BF7\u5148\u5728 LobsterAI \u684C\u9762\u7AEF\u767B\u5F55");
    let token;
    try {
      token = await this.ensureAccessToken(LOCAL_ACCOUNT_ID);
    } catch (error) {
      throw new Error(`\u5BFC\u5165\u5931\u8D25\uFF1A${errorText(error)}`);
    }
    let profile = null;
    try {
      profile = await fetchProfile(token, this.apiOptions());
    } catch {
    }
    const subject = subjectOfUser(profile);
    const hash = subjectHash(subject) ?? local.subjectHash ?? fingerprintTokens(local.tokens).slice(0, 32);
    const accountId = hash ? `acct_${hash.slice(0, 12)}` : `acct_${randomUUID2().replace(/-/g, "").slice(0, 12)}`;
    const now = this.now();
    let record = this.findAccount(accountId);
    const label = profile ? labelForUser(profile, "\u8D26\u53F7") : local.label.replace(/^本机登录/, "\u8D26\u53F7");
    if (!record) {
      record = {
        id: accountId,
        source: "imported",
        label,
        subjectHash: hash,
        tokens: { ...local.tokens },
        inPool: true,
        available: true,
        reauthNeeded: false,
        cooldownUntil: 0,
        lastError: null,
        dbFingerprint: null,
        importedAt: now,
        updatedAt: now
      };
      this.state.accounts.push(record);
    } else {
      record.label = label;
      record.subjectHash = hash;
      record.tokens = { ...local.tokens };
      record.available = true;
      record.reauthNeeded = false;
      record.cooldownUntil = 0;
      record.lastError = null;
      record.updatedAt = now;
    }
    this.save();
    return { message: `\u5DF2\u5BFC\u5165\u672C\u673A\u8D26\u53F7\uFF1A${label}`, state: await this.getPublicState({ freshOverview: false, skipCatalogBootstrap: true }) };
  }
  async actionSelectAccount(accountId) {
    if (typeof accountId !== "string" || !accountId) throw new Error("\u7F3A\u5C11\u8D26\u53F7");
    this.syncLocalAccount();
    const account = this.findAccount(accountId);
    if (!account) throw new Error("\u8D26\u53F7\u4E0D\u5B58\u5728");
    if (!this.isAccountUsable(account)) throw new Error("\u8BE5\u8D26\u53F7\u5F53\u524D\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u5E76\u5BFC\u5165");
    if (account.reauthNeeded) throw new Error("\u8BE5\u8D26\u53F7\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u5728 LobsterAI \u91CD\u65B0\u767B\u5F55\u540E\u518D\u6B21\u5BFC\u5165");
    if (this.state.activeAccountId !== accountId) {
      this.state.activeAccountId = accountId;
      this.save();
      this.overviewCache = null;
    }
    await this.refreshCatalog({ reason: "account-switch" });
    const state = await this.getPublicState({ freshOverview: true, skipCatalogBootstrap: true });
    return { message: `\u5DF2\u5207\u6362\u5230 ${account.label}`, state };
  }
  async actionRemoveAccount(accountId) {
    const account = this.findAccount(accountId);
    if (account?.source === "local") throw new Error("\u672C\u673A\u767B\u5F55\u8D26\u53F7\u4F1A\u968F LobsterAI \u81EA\u52A8\u540C\u6B65\uFF0C\u4E0D\u80FD\u79FB\u9664");
    if (!account) throw new Error("\u8D26\u53F7\u4E0D\u5B58\u5728");
    this.state.accounts = this.state.accounts.filter((item) => item.id !== accountId);
    if (this.state.activeAccountId === accountId) {
      this.state.activeAccountId = null;
      this.ensureActiveAccount();
    }
    this.overviewCache = null;
    this.save();
    await this.refreshCatalog({ reason: "account-remove" });
    return { message: `\u5DF2\u79FB\u9664\u5DF2\u4FDD\u5B58\u8D26\u53F7\uFF1A${account.label}`, state: await this.getPublicState({ freshOverview: true, skipCatalogBootstrap: true }) };
  }
  async actionSetPoolEnabled(enabled) {
    this.state.poolEnabled = enabled === true;
    this.save();
    return { message: this.state.poolEnabled ? "\u5DF2\u5F00\u542F\u8D26\u53F7\u6C60\u81EA\u52A8\u6362\u53F7" : "\u5DF2\u5173\u95ED\u8D26\u53F7\u6C60\u81EA\u52A8\u6362\u53F7", state: await this.getPublicState({ freshOverview: false }) };
  }
  async actionSetAccountInPool(accountId, inPool) {
    const account = this.findAccount(accountId);
    if (!account) throw new Error("\u8D26\u53F7\u4E0D\u5B58\u5728");
    account.inPool = inPool === true;
    account.updatedAt = this.now();
    this.save();
    return { message: account.inPool ? `${account.label} \u5DF2\u52A0\u5165\u8D26\u53F7\u6C60` : `${account.label} \u5DF2\u79FB\u51FA\u8D26\u53F7\u6C60`, state: await this.getPublicState({ freshOverview: false }) };
  }
  async actionUpdateModel(modelId, patch = {}) {
    const model = this.catalogModel(modelId);
    if (!model) throw new Error("\u6A21\u578B\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5148\u5237\u65B0\u76EE\u5F55");
    const current = effectiveModelSettings(model, this.state.modelSettings[modelId]);
    const next = {
      enabled: current.enabled,
      imageInput: current.imageInput,
      defaultEffort: current.defaultEffort
    };
    if (typeof patch.enabled === "boolean") next.enabled = patch.enabled;
    if (typeof patch.imageInput === "boolean") {
      if (patch.imageInput && !model.supportsImage) throw new Error("\u8BE5\u6A21\u578B\u4E0D\u652F\u6301\u56FE\u7247\u8F93\u5165");
      next.imageInput = model.supportsImage ? patch.imageInput : false;
    }
    if (Object.prototype.hasOwnProperty.call(patch, "defaultEffort")) {
      if (patch.defaultEffort === null || patch.defaultEffort === "") {
        next.defaultEffort = null;
      } else if (typeof patch.defaultEffort === "string" && model.thinkingLevels.includes(patch.defaultEffort)) {
        next.defaultEffort = patch.defaultEffort;
      } else {
        throw new Error("\u8BE5\u6A21\u578B\u4E0D\u652F\u6301\u6240\u9009\u7684\u63A8\u7406\u5F3A\u5EA6");
      }
    }
    this.state.modelSettings[modelId] = next;
    this.save();
    this.invalidateModels();
    return { message: "\u6A21\u578B\u8BBE\u7F6E\u5DF2\u4FDD\u5B58", state: await this.getPublicState({ freshOverview: false }) };
  }
  async actionSetAllModelsEnabled(enabled) {
    if (typeof enabled !== "boolean") throw new Error("enabled \u53C2\u6570\u5FC5\u987B\u662F\u5E03\u5C14\u503C");
    const models = this.state.catalog.models;
    if (models.length === 0) throw new Error("\u6A21\u578B\u76EE\u5F55\u4E3A\u7A7A\uFF0C\u8BF7\u5148\u5237\u65B0\u76EE\u5F55");
    let changed = 0;
    for (const model of models) {
      const current = effectiveModelSettings(model, this.state.modelSettings[model.id]);
      if (current.enabled === enabled) continue;
      this.state.modelSettings[model.id] = {
        enabled,
        imageInput: current.imageInput,
        defaultEffort: current.defaultEffort
      };
      changed += 1;
    }
    if (changed > 0) {
      this.save();
      this.invalidateModels();
    }
    const label = enabled ? "\u5DF2\u5168\u90E8\u542F\u7528" : "\u5DF2\u5168\u90E8\u7981\u7528";
    return {
      message: `${label}\uFF08\u5171 ${models.length} \u4E2A\u6A21\u578B\uFF0C\u66F4\u65B0 ${changed} \u4E2A\uFF09`,
      enabled,
      changed,
      total: models.length,
      state: await this.getPublicState({ freshOverview: false })
    };
  }
  async actionCheckin() {
    this.syncLocalAccount();
    const active = this.ensureActiveAccount();
    if (!active) throw new Error("LobsterAI \u672A\u767B\u5F55\uFF0C\u65E0\u6CD5\u7B7E\u5230");
    const token = await this.getAccessTokenForRequest(active.id);
    const opts = this.apiOptions();
    const info = await fetchCheckinInfo(token, opts);
    if (!info.available) throw new Error("\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u53EF\u7528\u7684\u6BCF\u65E5\u7B7E\u5230\u6D3B\u52A8");
    if (info.claimedToday) {
      this.overviewCache = null;
      return { message: "\u4ECA\u65E5\u5DF2\u7B7E\u5230", alreadyCheckedIn: true, creditsGranted: 0, state: await this.getPublicState({ freshOverview: true }) };
    }
    if (!info.canClaim) throw new Error("\u4ECA\u5929\u6682\u65F6\u65E0\u6CD5\u7B7E\u5230");
    let result;
    try {
      result = await claimDailyCheckin(token, info, opts);
    } catch (error) {
      if (error instanceof LobsterApiError && error.code === 51104) {
        result = { alreadyCheckedIn: true, creditsGranted: 0 };
      } else {
        throw new Error(`\u7B7E\u5230\u5931\u8D25\uFF1A${errorText(error)}`);
      }
    }
    this.overviewCache = null;
    const message = result.alreadyCheckedIn ? "\u4ECA\u65E5\u5DF2\u7B7E\u5230" : `\u7B7E\u5230\u6210\u529F\uFF0C\u83B7\u5F97 ${result.creditsGranted} \u79EF\u5206`;
    return { message, alreadyCheckedIn: result.alreadyCheckedIn, creditsGranted: result.creditsGranted, state: await this.getPublicState({ freshOverview: true }) };
  }
  // ── 自动刷新 ─────────────────────────────────────────────────────────────
  startAutoRefresh(intervalMs = AUTO_REFRESH_INTERVAL_MS) {
    this.stopAutoRefresh();
    this.autoRefreshTimer = setInterval(() => {
      this.refreshCatalog({ reason: "auto" }).catch((error) => {
        this.logger.warn(`[dsh-connect-lobsterai] \u81EA\u52A8\u5237\u65B0\u6A21\u578B\u76EE\u5F55\u5931\u8D25\uFF1A${errorText(error)}`);
      });
    }, intervalMs);
    this.autoRefreshTimer.unref?.();
  }
  stopAutoRefresh() {
    if (this.autoRefreshTimer) {
      clearInterval(this.autoRefreshTimer);
      this.autoRefreshTimer = null;
    }
  }
};

// src/index.js
var name = "dsh-connect-lobsterai";
var inject = ["llm"];
function errorText2(error) {
  const message = error instanceof Error ? error.message : String(error ?? "\u672A\u77E5\u9519\u8BEF");
  return message.replace(/\s+/g, " ").trim().slice(0, 240);
}
function apply(ctx, _config = {}) {
  const logger = ctx.logger ?? console;
  const dataDir = process.env.DSH_CONNECT_LOBSTERAI_DATA_DIR || dshPath("data", "dsh-connect-lobsterai");
  const store = new PluginStore(path3.join(dataDir, "state.json"));
  store.load();
  const runtime = new LobsterRuntime({
    store,
    ctx,
    logger,
    localLoginReader: () => readLocalLogin({})
  });
  runtime.syncLocalAccount();
  runtime.ensureActiveAccount();
  const registration = createLobsterAdapter(runtime);
  ctx.effect(() => {
    const releaseAdapter = ctx.llm.registerAdapter([PROVIDER_ID], registration.adapter);
    let releaseDirectory = null;
    try {
      releaseDirectory = ctx.llm.registerConfigurableProviders?.([
        {
          provider: PROVIDER_ID,
          displayName: PROVIDER_NAME,
          settingsNs: SETTINGS_NAMESPACE,
          settingsPath: [],
          declared: false
        }
      ]) ?? null;
    } catch (error) {
      logger.warn(`[dsh-connect-lobsterai] \u53EF\u914D\u7F6E\u4F9B\u5E94\u5546\u76EE\u5F55\u6CE8\u518C\u5931\u8D25\uFF1A${errorText2(error)}`);
    }
    return () => {
      runtime.stopAutoRefresh();
      try {
        releaseDirectory?.();
      } catch {
      }
      try {
        releaseAdapter?.();
      } catch {
      }
    };
  }, "dsh-connect-lobsterai: LLM provider");
  runtime.onCatalogChanged = () => {
    try {
      registration.invalidate();
    } catch (error) {
      logger.warn(`[dsh-connect-lobsterai] \u91CD\u5EFA\u6A21\u578B\u5FEB\u7167\u5931\u8D25\uFF1A${errorText2(error)}`);
    }
    try {
      ctx.emit("llm/models-updated", PROVIDER_ID);
    } catch (error) {
      logger.warn(`[dsh-connect-lobsterai] \u53D1\u5E03\u6A21\u578B\u76EE\u5F55\u66F4\u65B0\u4E8B\u4EF6\u5931\u8D25\uFF1A${errorText2(error)}`);
    }
  };
  registerLobsterRoutes(ctx, runtime, logger);
  runtime.startAutoRefresh();
  runtime.refreshCatalog({ reason: "startup" }).catch((error) => {
    logger.warn(`[dsh-connect-lobsterai] \u542F\u52A8\u5237\u65B0\u6A21\u578B\u76EE\u5F55\u5931\u8D25\uFF1A${errorText2(error)}`);
  });
}
export {
  apply,
  inject,
  name
};
