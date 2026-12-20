window.__ModuleLoader__.load({
	id: "dsh-connect-lobsterai",
	factory: (require) => {
var module = { exports: {} };
var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.jsx
var index_exports = {};
__export(index_exports, {
  ComposerCreditsPill: () => ComposerCreditsPill,
  LobsterSettingsCard: () => LobsterSettingsCard,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");
var import_react_dom = require("react-dom");

// src/client/i18n.js
var zh = {
  brand: "LobsterAI",
  navTitle: "LobsterAI",
  subtitle: "\u672C\u673A\u767B\u5F55\u7684 LobsterAI \u6A21\u578B\u4E0E\u53EA\u8BFB\u79EF\u5206\u6982\u89C8",
  loading: "\u6B63\u5728\u8BFB\u53D6 LobsterAI \u72B6\u6001\u2026",
  loadError: "\u8BFB\u53D6 LobsterAI \u72B6\u6001\u5931\u8D25",
  retry: "\u91CD\u8BD5",
  refresh: "\u5237\u65B0\u76EE\u5F55",
  refreshing: "\u6B63\u5728\u5237\u65B0\u2026",
  importLocal: "\u5BFC\u5165\u5F53\u524D\u672C\u673A\u8D26\u53F7",
  importing: "\u6B63\u5728\u5BFC\u5165\u2026",
  lastRefresh: "\u76EE\u5F55\u66F4\u65B0\u4E8E",
  never: "\u5C1A\u672A\u5237\u65B0",
  source: "\u76EE\u5F55\u6765\u6E90",
  sourcePricingAvailable: "\u4E0A\u6E38\u5B9A\u4EF7\u76EE\u5F55 + \u8D26\u53F7\u53EF\u7528\u76EE\u5F55",
  sourcePricing: "\u4E0A\u6E38\u516C\u5171\u5B9A\u4EF7\u76EE\u5F55\uFF08\u8D26\u53F7\u76EE\u5F55\u672A\u8BFB\u53D6\uFF09",
  sourceAvailable: "\u8D26\u53F7\u53EF\u7528\u76EE\u5F55\uFF08\u516C\u5171\u5B9A\u4EF7\u76EE\u5F55\u672A\u8BFB\u53D6\uFF09",
  statusConnected: "\u672C\u673A LobsterAI \u5DF2\u767B\u5F55",
  statusNoAccount: "\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u8D26\u53F7",
  creditsTitle: "\u53EF\u7528\u79EF\u5206",
  unitCredits: "\u79EF\u5206",
  creditsUnavailable: "\u6682\u4E0D\u53EF\u8BFB",
  creditsLoading: "\u8BFB\u53D6\u4E2D\u2026",
  creditsPlan: "\u5957\u9910",
  creditsBreakdown: "\u79EF\u5206\u6784\u6210",
  creditsEmpty: "\u6CA1\u6709\u53EF\u663E\u793A\u7684\u79EF\u5206\u660E\u7EC6",
  creditsExpires: "\u5230\u671F",
  creditsRefresh: "\u5237\u65B0\u79EF\u5206",
  creditsRefreshShort: "\u5237\u65B0",
  creditsError: "\u79EF\u5206\u8BFB\u53D6\u5931\u8D25",
  creditsPill: "LobsterAI \u79EF\u5206",
  creditsPillLoading: "\u8BFB\u53D6\u4E2D",
  creditsPillUnavailable: "--",
  creditsPillTitle: "\u70B9\u51FB\u67E5\u770B LobsterAI \u53EA\u8BFB\u79EF\u5206\u6982\u89C8",
  creditsPopoverTitle: "LobsterAI \u79EF\u5206\u6982\u89C8\uFF08\u53EA\u8BFB\uFF09",
  creditsPopoverHint: "\u5728 \u8BBE\u7F6E \u2192 LobsterAI \u4E2D\u7BA1\u7406\u8D26\u53F7\u4E0E\u6BCF\u65E5\u7B7E\u5230\u3002",
  creditsUpdatedAt: "\u66F4\u65B0\u4E8E",
  creditsLoginRequired: "\u672A\u767B\u5F55\uFF0C\u6682\u65E0\u79EF\u5206\u53EF\u8BFB",
  creditsTotal: "\u5408\u8BA1",
  checkinTitle: "\u6BCF\u65E5\u7B7E\u5230",
  checkinLoading: "\u6B63\u5728\u8BFB\u53D6\u7B7E\u5230\u72B6\u6001\u2026",
  checkinClaimed: "\u4ECA\u65E5\u5DF2\u7B7E\u5230",
  checkinDays: "\u5DF2\u7D2F\u8BA1\u7B7E\u5230 {days} \u5929",
  checkinAvailable: "\u4ECA\u65E5\u53EF\u7B7E\u5230\uFF0C\u5956\u52B1 {reward} \u79EF\u5206",
  checkinRewardHint: "\u6BCF\u65E5\u53EF\u9886\u53D6 {reward} \u79EF\u5206",
  checkinButton: "\u7ACB\u5373\u7B7E\u5230",
  checkinClaiming: "\u7B7E\u5230\u4E2D\u2026",
  checkinUnavailable: "\u5F53\u524D\u6CA1\u6709\u6BCF\u65E5\u7B7E\u5230\u6D3B\u52A8",
  checkinError: "\u7B7E\u5230\u72B6\u6001\u8BFB\u53D6\u5931\u8D25",
  checkinSuccess: "\u7B7E\u5230\u6210\u529F\uFF0C\u83B7\u5F97 {reward} \u79EF\u5206",
  checkinFailed: "\u7B7E\u5230\u5931\u8D25",
  accountsTitle: "\u8D26\u53F7\u4E0E\u81EA\u52A8\u6362\u53F7",
  accountsCount: "{count} \u4E2A\u8D26\u53F7",
  accountsLocalFollow: "\u8DDF\u968F LobsterAI \u5F53\u524D\u767B\u5F55",
  accountsLocalBadge: "\u672C\u673A",
  accountsCurrentBadge: "\u5F53\u524D\u4F7F\u7528",
  accountsUse: "\u8BBE\u4E3A\u5F53\u524D",
  accountsSwitching: "\u5207\u6362\u4E2D\u2026",
  accountsRemove: "\u79FB\u9664\u5FEB\u7167",
  accountsRemoveConfirm: "\u79FB\u9664\u8FD9\u4E2A\u5DF2\u4FDD\u5B58\u8D26\u53F7\u5FEB\u7167\uFF1F\u672C\u673A LobsterAI \u767B\u5F55\u4E0D\u53D7\u5F71\u54CD\u3002",
  accountsPoolMember: "\u52A0\u5165\u8D26\u53F7\u6C60",
  accountsPoolTitle: "\u542F\u7528\u8D26\u53F7\u6C60\u81EA\u52A8\u6362\u53F7",
  accountsPoolHint: "\u5F53\u524D\u8D26\u53F7\u989D\u5EA6\u4E0D\u8DB3\u3001\u9650\u6D41\u6216\u767B\u5F55\u6001\u5931\u6548\u65F6\uFF0C\u81EA\u52A8\u5207\u6362\u5230\u6C60\u5185\u4E0B\u4E00\u4E2A\u53EF\u7528\u8D26\u53F7\u5E76\u91CD\u8BD5\u672C\u6B21\u8BF7\u6C42\u3002",
  accountsImportHint: "\u5728 LobsterAI \u684C\u9762\u7AEF\u5207\u6362\u8D26\u53F7\u540E\uFF0C\u518D\u70B9\u300C\u5BFC\u5165\u5F53\u524D\u672C\u673A\u8D26\u53F7\u300D\uFF0C\u5373\u53EF\u628A\u53E6\u4E00\u4E2A\u8D26\u53F7\u4FDD\u5B58\u4E3A\u72EC\u7ACB\u5FEB\u7167\uFF0C\u7528\u4E8E\u672C\u63D2\u4EF6\u5185\u5207\u6362\u4E0E\u81EA\u52A8\u6362\u53F7\u3002\u672C\u673A\u767B\u5F55\u9879\u59CB\u7EC8\u8DDF\u968F LobsterAI \u5F53\u524D\u8D26\u53F7\u3002",
  accountsEmpty: "\u672A\u68C0\u6D4B\u5230 LobsterAI \u767B\u5F55\u3002\u8BF7\u5148\u6253\u5F00\u5E76\u767B\u5F55 LobsterAI \u684C\u9762\u7AEF\uFF0C\u7136\u540E\u70B9\u300C\u5BFC\u5165\u5F53\u524D\u672C\u673A\u8D26\u53F7\u300D\u3002",
  accountsUnavailable: "\u767B\u5F55\u4E0D\u53EF\u7528",
  accountsExpired: "\u767B\u5F55\u6001\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u5165",
  accountsImported: "\u5DF2\u4FDD\u5B58\u5FEB\u7167",
  accountsCooldown: "\u6682\u65F6\u51B7\u5374\uFF0C\u8D26\u53F7\u6C60\u7A0D\u540E\u4F1A\u518D\u6B21\u5C1D\u8BD5",
  accountsPoolOff: "\u81EA\u52A8\u6362\u53F7\u5DF2\u5173\u95ED",
  modelsTitle: "\u6A21\u578B\u76EE\u5F55\u4E0E\u79EF\u5206\u500D\u7387",
  modelsMultiplierAria: "\u4E0A\u6E38\u79EF\u5206\u500D\u7387\uFF08\u53EA\u8BFB\uFF09",
  modelsCount: "{count} \u4E2A\u6A21\u578B",
  modelsHint: "\u6BCF\u6B21\u5237\u65B0\u90FD\u4ECE LobsterAI \u4E0A\u6E38\u76EE\u5F55\u91CD\u65B0\u8BFB\u53D6\u79EF\u5206\u500D\u7387\u3001\u56FE\u7247\u80FD\u529B\u4E0E\u63A8\u7406\u6863\u4F4D\uFF1B\u500D\u7387\u53EA\u8BFB\uFF0C\u4E0D\u652F\u6301\u624B\u52A8\u4FEE\u6539\u3002",
  modelsBulkHint: "\u6279\u91CF\u5F00\u5173\u53EA\u6539\u53D8\u6A21\u578B\u662F\u5426\u51FA\u73B0\u5728\u6A21\u578B\u9009\u62E9\u5668\u4E2D\uFF0C\u4E0D\u6539\u52A8\u56FE\u7247\u8F93\u5165\u4E0E\u9ED8\u8BA4\u63A8\u7406\u5F3A\u5EA6\u3002",
  modelsBulkAria: "\u6279\u91CF\u542F\u7528\u6216\u7981\u7528\u5168\u90E8\u6A21\u578B",
  modelsEnableAll: "\u5168\u90E8\u542F\u7528",
  modelsDisableAll: "\u5168\u90E8\u7981\u7528",
  modelsEnable: "\u5728\u6A21\u578B\u9009\u62E9\u5668\u4E2D\u663E\u793A",
  modelsImage: "\u56FE\u7247\u8F93\u5165",
  modelsImageOn: "\u63A5\u53D7\u56FE\u7247",
  modelsImageOff: "\u4EC5\u6587\u672C",
  modelsNoImage: "\u4E0A\u6E38\u4E0D\u652F\u6301",
  modelsEffort: "\u9ED8\u8BA4\u63A8\u7406\u5F3A\u5EA6",
  modelsEffortDefault: "\u4E0A\u6E38\u9ED8\u8BA4\uFF08{level}\uFF09",
  modelsEffortDefaultAuto: "\u4E0A\u6E38\u9ED8\u8BA4",
  modelsNoEffort: "\u4E0D\u63D0\u4F9B\u6863\u4F4D",
  modelsFree: "\u9650\u514D",
  modelsBusy: "\u7E41\u5FD9",
  modelsUnavailable: "\u5F53\u524D\u8D26\u53F7\u4E0D\u53EF\u7528",
  modelsEmpty: "\u5C1A\u672A\u8BFB\u53D6\u5230\u6A21\u578B\u76EE\u5F55\uFF0C\u70B9\u51FB\u300C\u5237\u65B0\u76EE\u5F55\u300D\u91CD\u8BD5\u3002",
  modelsSaveFailed: "\u4FDD\u5B58\u6A21\u578B\u8BBE\u7F6E\u5931\u8D25",
  modelsImageAria: "\u4E3A {name} \u5F00\u542F\u6216\u5173\u95ED\u56FE\u7247\u8F93\u5165",
  modelsEffortAria: "{name} \u7684\u9ED8\u8BA4\u63A8\u7406\u5F3A\u5EA6",
  thinkingOff: "\u5173\u95ED",
  thinkingMinimal: "\u6700\u4F4E",
  thinkingLow: "\u4F4E",
  thinkingMedium: "\u4E2D",
  thinkingHigh: "\u9AD8",
  thinkingXhigh: "\u6781\u9AD8",
  thinkingMax: "\u6700\u5927",
  noticeRefreshed: "\u6A21\u578B\u76EE\u5F55\u4E0E\u79EF\u5206\u5DF2\u5237\u65B0",
  noticeImported: "\u5DF2\u5BFC\u5165\u5F53\u524D\u672C\u673A\u8D26\u53F7",
  noticeSelected: "\u5DF2\u5207\u6362\u8D26\u53F7",
  noticeRemoved: "\u5DF2\u79FB\u9664\u8D26\u53F7\u5FEB\u7167",
  noticePoolOn: "\u5DF2\u5F00\u542F\u8D26\u53F7\u6C60\u81EA\u52A8\u6362\u53F7",
  noticePoolOff: "\u5DF2\u5173\u95ED\u8D26\u53F7\u6C60\u81EA\u52A8\u6362\u53F7",
  noticeAllEnabled: "\u5DF2\u5168\u90E8\u542F\u7528 {count} \u4E2A\u6A21\u578B",
  noticeAllDisabled: "\u5DF2\u5168\u90E8\u7981\u7528 {count} \u4E2A\u6A21\u578B",
  noticeSaved: "\u5DF2\u4FDD\u5B58",
  noticeCheckinAlready: "\u4ECA\u65E5\u5DF2\u7B7E\u5230",
  footer: "\u6A21\u578B\u8C03\u7528\u4F1A\u6D88\u8017\u6240\u9009 LobsterAI \u8D26\u53F7\u7684\u79EF\u5206\uFF1B\u79EF\u5206\u4E0E\u7B7E\u5230\u6570\u636E\u53EA\u8BFB\u5C55\u793A\u3002\u672C\u673A\u767B\u5F55\u7531 LobsterAI \u7EF4\u62A4\uFF0C\u672C\u63D2\u4EF6\u4E0D\u4F1A\u4FEE\u6539\u5176\u8D26\u53F7\u72B6\u6001\u3002",
  dataNote: "\u51ED\u636E\u4EC5\u4FDD\u5B58\u5728\u672C\u673A DSH \u6570\u636E\u76EE\u5F55\uFF0C\u5E76\u9650\u5236\u4E3A\u5F53\u524D\u7528\u6237\u53EF\u8BFB\u3002",
  close: "\u5173\u95ED",
  busy: "\u5904\u7406\u4E2D\u2026",
  errorPrefix: "\u64CD\u4F5C\u5931\u8D25",
  sidebarToggleLabel: "\u5728\u4FA7\u8FB9\u680F\u663E\u793A",
  sidebarToggleHint: "\u5728 DSH \u4FA7\u8FB9\u680F\u52A0\u4E00\u4E2A LobsterAI \u56FE\u6807\uFF0C\u70B9\u5F00\u5C31\u662F\u8FD9\u4E00\u9875\u3002\u53EA\u6539\u5BFC\u822A\uFF0C\u4E0D\u6539\u4EFB\u4F55\u6A21\u578B\u8BF7\u6C42\u3002"
};
var en = {
  brand: "LobsterAI",
  navTitle: "LobsterAI",
  subtitle: "Models from your local LobsterAI session and a read-only credit overview",
  loading: "Reading LobsterAI state\u2026",
  loadError: "Could not read LobsterAI state",
  retry: "Retry",
  refresh: "Refresh catalog",
  refreshing: "Refreshing\u2026",
  importLocal: "Import current local account",
  importing: "Importing\u2026",
  lastRefresh: "Catalog updated",
  never: "Never",
  source: "Catalog source",
  sourcePricingAvailable: "Upstream pricing catalog + account catalog",
  sourcePricing: "Public pricing catalog (account catalog unavailable)",
  sourceAvailable: "Account catalog (public pricing catalog unavailable)",
  statusConnected: "Local LobsterAI sign-in connected",
  statusNoAccount: "No usable account detected",
  creditsTitle: "Available credits",
  unitCredits: "credits",
  creditsUnavailable: "Unavailable",
  creditsLoading: "Loading\u2026",
  creditsPlan: "Plan",
  creditsBreakdown: "Credit breakdown",
  creditsEmpty: "No credit items to show",
  creditsExpires: "Expires",
  creditsRefresh: "Refresh credits",
  creditsRefreshShort: "Refresh",
  creditsError: "Could not load credits",
  creditsPill: "LobsterAI credits",
  creditsPillLoading: "Loading",
  creditsPillUnavailable: "--",
  creditsPillTitle: "Open the read-only LobsterAI credit overview",
  creditsPopoverTitle: "LobsterAI credit overview (read-only)",
  creditsPopoverHint: "Manage accounts and daily check-in in Settings \u2192 LobsterAI.",
  creditsUpdatedAt: "Updated",
  creditsLoginRequired: "Not signed in; no credits to read",
  creditsTotal: "Total",
  checkinTitle: "Daily check-in",
  checkinLoading: "Loading check-in status\u2026",
  checkinClaimed: "Checked in today",
  checkinDays: "{days} days checked in",
  checkinAvailable: "Available today: {reward} credits",
  checkinRewardHint: "Daily reward: {reward} credits",
  checkinButton: "Check in now",
  checkinClaiming: "Checking in\u2026",
  checkinUnavailable: "No daily check-in activity is available",
  checkinError: "Could not load check-in status",
  checkinSuccess: "Checked in and received {reward} credits",
  checkinFailed: "Check-in failed",
  accountsTitle: "Accounts and automatic failover",
  accountsCount: "{count} accounts",
  accountsLocalFollow: "Follows the current LobsterAI sign-in",
  accountsLocalBadge: "Local",
  accountsCurrentBadge: "Active",
  accountsUse: "Use this account",
  accountsSwitching: "Switching\u2026",
  accountsRemove: "Remove snapshot",
  accountsRemoveConfirm: "Remove this saved account snapshot? Your local LobsterAI sign-in is not affected.",
  accountsPoolMember: "In account pool",
  accountsPoolTitle: "Enable account pool failover",
  accountsPoolHint: "When the active account runs out of credits, is rate limited, or its sign-in expires, try the next usable account in the pool and retry the request.",
  accountsImportHint: "After switching accounts in the LobsterAI desktop app, choose \u201CImport current local account\u201D again to save another independent snapshot for use here. The local sign-in entry always follows LobsterAI\u2019s current account.",
  accountsEmpty: "No LobsterAI sign-in found. Open and sign in to the LobsterAI desktop app, then choose \u201CImport current local account\u201D.",
  accountsUnavailable: "Sign-in unavailable",
  accountsExpired: "Sign-in expired; import again",
  accountsImported: "Saved snapshot",
  accountsCooldown: "Cooling down; the pool will try again later",
  accountsPoolOff: "Automatic failover is off",
  modelsTitle: "Model catalog and credit multipliers",
  modelsMultiplierAria: "Upstream credit multiplier (read-only)",
  modelsCount: "{count} models",
  modelsHint: "Every refresh re-reads credit multipliers, image support, and reasoning levels from LobsterAI\u2019s upstream catalogs. Multipliers are read-only.",
  modelsBulkHint: "Bulk toggles only change whether models appear in the model picker; image input and default reasoning effort stay unchanged.",
  modelsBulkAria: "Enable or disable all models",
  modelsEnableAll: "Enable all",
  modelsDisableAll: "Disable all",
  modelsEnable: "Show in model picker",
  modelsImage: "Image input",
  modelsImageOn: "Images accepted",
  modelsImageOff: "Text only",
  modelsNoImage: "Not supported upstream",
  modelsEffort: "Default reasoning effort",
  modelsEffortDefault: "Upstream default ({level})",
  modelsEffortDefaultAuto: "Upstream default",
  modelsNoEffort: "No selectable levels",
  modelsFree: "Free",
  modelsBusy: "Busy",
  modelsUnavailable: "Unavailable for this account",
  modelsEmpty: "No model catalog loaded yet. Choose \u201CRefresh catalog\u201D to retry.",
  modelsSaveFailed: "Could not save model settings",
  modelsImageAria: "Turn image input on or off for {name}",
  modelsEffortAria: "Default reasoning effort for {name}",
  thinkingOff: "Off",
  thinkingMinimal: "Minimal",
  thinkingLow: "Low",
  thinkingMedium: "Medium",
  thinkingHigh: "High",
  thinkingXhigh: "Extra high",
  thinkingMax: "Max",
  noticeRefreshed: "Model catalog and credits refreshed",
  noticeImported: "Imported the current local account",
  noticeSelected: "Account switched",
  noticeRemoved: "Account snapshot removed",
  noticePoolOn: "Account pool failover enabled",
  noticePoolOff: "Account pool failover disabled",
  noticeAllEnabled: "Enabled all {count} models",
  noticeAllDisabled: "Disabled all {count} models",
  noticeSaved: "Saved",
  noticeCheckinAlready: "Already checked in today",
  footer: "Model calls spend credits from the selected LobsterAI account. Credits and check-in data are shown read-only. LobsterAI owns the local sign-in; this plugin never changes its account state.",
  dataNote: "Credentials stay in the local DSH data directory and are readable only by the current user.",
  close: "Close",
  busy: "Working\u2026",
  errorPrefix: "Action failed",
  sidebarToggleLabel: "Show in sidebar",
  sidebarToggleHint: "Adds a LobsterAI icon to the DSH sidebar that opens this page. Navigation only: no model request changes."
};
function formatTemplate(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => vars[key] === void 0 || vars[key] === null ? "" : String(vars[key]));
}

// src/constants.js
var ROUTE_PREFIX = "/plugins/dsh-connect-lobsterai";
var CLIENT_CAPABILITIES = [
  "virtual-models-v1",
  "kimi-k3-agentic-v1",
  "thinking-level-control-v1",
  "upstream-error-details-v1",
  "context-window-selection-v1"
].join(",");
var NON_OFF_THINKING_LEVELS = ["minimal", "low", "medium", "high", "xhigh", "max"];
var THINKING_LEVELS = ["off", ...NON_OFF_THINKING_LEVELS];
var AUTO_REFRESH_INTERVAL_MS = 15 * 60 * 1e3;
var OVERVIEW_TTL_MS = 10 * 1e3;
var TOKEN_REFRESH_SKEW_MS = 5 * 60 * 1e3;

// src/client/helpers.js
function resolveRequestUrl(logical, base = typeof document !== "undefined" ? document.baseURI : void 0) {
  if (!base) return logical;
  try {
    const url = new URL(logical.replace(/^\/+/u, ""), base);
    return `${url.pathname}${url.search}`;
  } catch {
    return logical;
  }
}
async function apiRequest(path, { method = "GET", body, signal } = {}) {
  const response = await fetch(resolveRequestUrl(`${ROUTE_PREFIX}${path}`), {
    method,
    credentials: "same-origin",
    headers: body === void 0 ? { Accept: "application/json" } : { Accept: "application/json", "Content-Type": "application/json" },
    body: body === void 0 ? void 0 : JSON.stringify(body),
    signal
  });
  let json = null;
  try {
    json = await response.json();
  } catch {
  }
  if (!response.ok || !json || json.ok === false) {
    throw new Error(json?.error || `HTTP ${response.status}`);
  }
  return json;
}
function formatCredits(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "--";
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }).format(value);
}
function formatMultiplier(value) {
  return typeof value === "number" && Number.isFinite(value) ? `\xD7${value.toFixed(2)}` : "\u2014";
}
function isEnglishUi() {
  try {
    const lang = typeof document !== "undefined" && (document.documentElement.lang || "") || typeof navigator !== "undefined" && (navigator.language || "") || "";
    return lang.toLowerCase().startsWith("en");
  } catch {
    return false;
  }
}
function formatDateTime(ms, english = false) {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) return "";
  try {
    return new Date(ms).toLocaleString(english ? "en-US" : "zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return new Date(ms).toISOString().slice(5, 16).replace("T", " ");
  }
}
function formatExpiry(iso, english = false) {
  if (typeof iso !== "string" || !iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return date.toLocaleDateString(english ? "en-US" : "zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" });
  } catch {
    return iso.slice(0, 10);
  }
}
function thinkingLevelLabel(level, t) {
  const key = `thinking${String(level).charAt(0).toUpperCase()}${String(level).slice(1)}`;
  const label = t(key);
  return label === key ? String(level) : label;
}
function creditItemLabel(item, english = false) {
  if (english && item?.labelEn) return item.labelEn;
  return item?.label || item?.labelEn || item?.type || "";
}

// src/client/styles.js
var LOBSTER_CSS = `
.lb-scope {
  --lb-font: inherit;
  color: var(--dsw-alias-label-primary);
  font-family: var(--lb-font);
  font-size: 13px;
  line-height: 1.5;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 2px 2px 28px;
  box-sizing: border-box;
}
.lb-scope *, .lb-scope *::before, .lb-scope *::after { box-sizing: border-box; }
/* \u6574\u9875\u7248\uFF08sidebar \u70B9\u5F00\u7684 main \u9762\u677F\uFF09\uFF1A\u5BB9\u5668\u81EA\u5DF1\u6EDA\u52A8\uFF0C\u9876\u680F sticky \u59CB\u7EC8\u53EF\u89C1\u3002
   \u8BBE\u7F6E\u9875\u90A3\u4E00\u8282\u7531\u9762\u677F\u81EA\u5DF1\u6EDA\u52A8\uFF0C\u6240\u4EE5\u4E0D\u52A0\u8FD9\u4E00\u5C42\uFF0C\u514D\u5F97\u51FA\u73B0\u4E24\u6839\u6EDA\u52A8\u6761\u3002 */
.lb-page-scroller { height: 100%; overflow-y: auto; overflow-x: hidden; min-height: 0; }
.lb-page-scroller .lb-header { position: sticky; top: 0; z-index: 5; background: var(--dsw-alias-bg-layer-1); padding-top: 10px; }
.lb-header { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; }
.lb-header-main { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.lb-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.lb-title { margin: 0; font-size: 20px; line-height: 1.25; font-weight: 680; letter-spacing: -0.01em; }
.lb-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.lb-status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); flex: none; }
.lb-status-dot[data-on="true"] { background: var(--dsw-alias-state-success-primary); }
.lb-subtitle { font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.lb-header-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.lb-meta-line { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.lb-card {
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  padding: 16px;
  min-width: 0;
}
.lb-card-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.lb-card-title { margin: 0; font-size: 14px; font-weight: 650; display: flex; align-items: center; gap: 7px; }
.lb-hint { font-size: 12px; color: var(--dsw-alias-label-secondary); margin: 0; }
.lb-hero { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(260px, 0.85fr); gap: 14px; }
.lb-credits-panel { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.lb-credits-top { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px 14px; justify-content: space-between; }
.lb-credits-number { display: flex; align-items: baseline; gap: 7px; min-width: 0; }
.lb-credits-value { font-size: 32px; line-height: 1.1; font-weight: 700; letter-spacing: -0.025em; font-variant-numeric: tabular-nums; }
.lb-credits-unit { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.lb-credits-plan { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; padding: 2px 9px; white-space: nowrap; }
.lb-credits-plan strong { color: var(--dsw-alias-label-primary); font-weight: 600; }
.lb-credits-items { display: flex; flex-direction: column; gap: 6px; }
.lb-credit-item { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 6px 9px; border-radius: 9px; background: var(--dsw-alias-bg-layer-2); font-size: 12px; }
.lb-credit-item-label { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.lb-credit-item-name { font-weight: 550; overflow-wrap: anywhere; }
.lb-credit-item-exp { font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.lb-credit-item-value { font-variant-numeric: tabular-nums; font-weight: 650; white-space: nowrap; }
.lb-checkin-panel { border-left: 1px solid var(--dsw-alias-border-l1); padding-left: 14px; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.lb-checkin-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.lb-checkin-title { font-size: 13px; font-weight: 650; display: inline-flex; align-items: center; gap: 6px; }
.lb-checkin-state { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.lb-checkin-message { font-size: 12.5px; color: var(--dsw-alias-label-primary); }
.lb-checkin-sub { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.lb-checkin-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 2px; }
.lb-chip { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px; border-radius: 999px; font-size: 11px; line-height: 1; white-space: nowrap; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.lb-chip[data-tone="success"] { color: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }
.lb-chip[data-tone="brand"] { color: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); }
.lb-chip[data-tone="warn"] { color: var(--dsw-alias-state-warn-primary); border-color: var(--dsw-alias-state-warn-primary); }
.lb-btn {
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 550;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color .12s ease, opacity .12s ease, filter .12s ease;
}
.lb-btn:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); }
.lb-btn:active:not(:disabled) { transform: translateY(0.5px); }
.lb-btn:disabled { opacity: .55; cursor: default; }
.lb-btn:focus-visible, .lb-check input:focus-visible, .lb-select:focus-visible, .lb-pill:focus-visible, .lb-icon-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.lb-btn-primary { background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
.lb-btn-primary:hover:not(:disabled) { filter: brightness(1.06); border-color: var(--dsw-alias-brand-primary); }
.lb-btn-sm { height: 28px; padding: 0 10px; border-radius: 8px; font-size: 12px; }
.lb-btn-ghost { background: transparent; border-color: transparent; color: var(--dsw-alias-label-secondary); }
.lb-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-color: transparent; }
.lb-btn-danger { background: transparent; color: var(--dsw-alias-state-error-primary); border-color: transparent; }
.lb-btn-danger:hover:not(:disabled) { border-color: var(--dsw-alias-state-error-primary); }
.lb-icon { width: 15px; height: 15px; flex: none; display: inline-block; vertical-align: -2px; }
.lb-accounts { display: flex; flex-direction: column; gap: 8px; }
.lb-account { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; background: var(--dsw-alias-bg-layer-2); }
.lb-account[data-active="true"] { border-color: var(--dsw-alias-brand-primary); }
.lb-account-main { min-width: 0; display: flex; flex-direction: column; gap: 4px; flex: 1 1 200px; }
.lb-account-name-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
.lb-account-name { font-weight: 620; overflow-wrap: anywhere; }
.lb-account-sub { font-size: 11.5px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.lb-account-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
.lb-pool-toggle { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; background: var(--dsw-alias-bg-layer-2); margin-bottom: 10px; }
.lb-pool-toggle-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lb-check { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--dsw-alias-label-primary); cursor: pointer; user-select: none; white-space: nowrap; }
.lb-check input { accent-color: var(--dsw-alias-brand-primary); width: 15px; height: 15px; margin: 0; cursor: pointer; }
.lb-check input:disabled { cursor: default; opacity: .55; }
.lb-check[data-disabled="true"] { cursor: default; color: var(--dsw-alias-label-secondary); }
.lb-switch { appearance: none; -webkit-appearance: none; width: 34px; height: 20px; border-radius: 999px; background: var(--dsw-alias-border-l2); position: relative; cursor: pointer; flex: none; margin: 1px 0 0; transition: background .15s ease; border: none; }
.lb-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-bg-base); transition: transform .15s ease; }
.lb-switch:checked { background: var(--dsw-alias-brand-primary); }
.lb-switch:checked::after { transform: translateX(14px); }
.lb-switch:disabled { opacity: .55; cursor: default; }
.lb-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.lb-models { display: flex; flex-direction: column; }
.lb-model { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px 12px; padding: 11px 2px; border-top: 1px solid var(--dsw-alias-border-l1); }
.lb-model:first-child { border-top: none; }
.lb-model-enable { align-self: start; margin-top: 2px; }
.lb-model-info { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.lb-model-name-row { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 7px; min-width: 0; }
.lb-model-name { font-weight: 620; overflow-wrap: anywhere; }
.lb-model[data-enabled="false"] .lb-model-name, .lb-model[data-accessible="false"] .lb-model-name { color: var(--dsw-alias-label-secondary); }
.lb-model-id { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 10.5px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.lb-model-side { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px 12px; min-width: 0; }
.lb-mult { display: inline-flex; align-items: center; justify-content: center; min-width: 58px; height: 26px; padding: 0 9px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-brand-primary); font-weight: 680; font-size: 12.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.lb-models-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; margin: 2px 0 4px; padding: 8px 10px 8px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); }
.lb-models-toolbar .lb-hint { flex: 1 1 220px; min-width: 0; }
.lb-models-bulk { display: inline-flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; margin-left: auto; flex: none; }
.lb-models-bulk .lb-btn { height: 26px; padding: 0 10px; background: var(--dsw-alias-bg-layer-1); }
.lb-model-control { display: inline-flex; align-items: center; gap: 6px; }
.lb-model-control-label { font-size: 11px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.lb-select { height: 30px; max-width: 176px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; padding: 0 6px; cursor: pointer; }
.lb-select:disabled { opacity: .55; cursor: default; }
.lb-empty { padding: 18px 12px; text-align: center; font-size: 12.5px; color: var(--dsw-alias-label-secondary); border: 1px dashed var(--dsw-alias-border-l2); border-radius: 11px; }
.lb-notice { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 11px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); font-size: 12px; }
.lb-notice[data-kind="ok"] { border-color: var(--dsw-alias-state-success-primary); }
.lb-notice[data-kind="error"] { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.lb-notice[data-kind="warn"] { border-color: var(--dsw-alias-state-warn-primary); }
.lb-notice-close { appearance: none; background: transparent; border: none; color: inherit; cursor: pointer; padding: 0 2px; font: inherit; line-height: 1; opacity: .7; }
.lb-notice-close:hover { opacity: 1; }
.lb-loading { display: flex; align-items: center; justify-content: center; gap: 9px; padding: 36px 12px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.lb-spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); animation: lb-spin .8s linear infinite; flex: none; }
@keyframes lb-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lb-spinner { animation-duration: 2.4s; } .lb-btn, .lb-switch, .lb-switch::after { transition: none; } }
.lb-footer { display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); padding: 0 2px; }
.lb-footer p { margin: 0; }
.lb-pill-wrap { display: inline-flex; align-items: center; }
.lb-pill { appearance: none; -webkit-appearance: none; height: 28px; max-width: 190px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); display: inline-flex; align-items: center; gap: 5px; padding: 0 9px; font: inherit; font-size: 12px; line-height: 1; cursor: pointer; white-space: nowrap; overflow: hidden; }
.lb-pill:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); }
.lb-pill-brand { color: var(--dsw-alias-brand-primary); font-weight: 650; }
.lb-pill-value { color: var(--dsw-alias-label-primary); font-weight: 680; font-variant-numeric: tabular-nums; }
.lb-pill-loading { color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.lb-pill-coin { width: 15px; height: 15px; flex: none; color: var(--dsw-alias-brand-primary); }
.lb-popover { position: fixed; z-index: 9999; width: min(330px, calc(100vw - 24px)); max-height: min(460px, calc(100vh - 24px)); overflow: auto; background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; padding: 14px; box-shadow: 0 14px 36px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent); font-size: 12.5px; line-height: 1.5; box-sizing: border-box; }
.lb-popover *, .lb-popover *::before, .lb-popover *::after { box-sizing: border-box; }
.lb-popover-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.lb-popover-title { margin: 0; font-size: 13px; font-weight: 650; }
.lb-popover-account { font-size: 11.5px; color: var(--dsw-alias-label-secondary); margin: 2px 0 0; overflow-wrap: anywhere; }
.lb-popover-total { display: flex; align-items: baseline; gap: 6px; margin: 8px 0 10px; }
.lb-popover-total strong { font-size: 25px; line-height: 1.15; font-weight: 700; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.lb-popover-items { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }
.lb-popover-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-l1); }
.lb-popover-note { font-size: 11px; color: var(--dsw-alias-label-secondary); margin: 8px 0 0; }
.lb-icon-btn { appearance: none; background: transparent; border: none; color: var(--dsw-alias-label-secondary); width: 24px; height: 24px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; flex: none; }
.lb-icon-btn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
@media (max-width: 760px) {
  .lb-hero { grid-template-columns: minmax(0, 1fr); }
  .lb-checkin-panel { border-left: none; border-top: 1px solid var(--dsw-alias-border-l1); padding-left: 0; padding-top: 12px; }
}
@media (max-width: 640px) {
  .lb-card { padding: 12px; border-radius: 12px; }
  .lb-model { grid-template-columns: auto minmax(0, 1fr); align-items: start; }
  .lb-model-side { grid-column: 1 / -1; justify-content: flex-start; padding-left: 25px; }
  .lb-header-actions { width: 100%; }
  .lb-header-actions .lb-btn { flex: 1 1 auto; }
  .lb-credits-value { font-size: 28px; }
  .lb-account-actions { width: 100%; padding-left: 0; }
}
`;

// src/client/index.jsx
var import_jsx_runtime = require("react/jsx-runtime");
var name = "dsh-connect-lobsterai-client";
var inject = ["slots", "locale"];
function CoinIcon({ className = "lb-icon" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "10", cy: "10", r: "7.5", stroke: "currentColor", strokeWidth: "1.6" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 5.8v8.4M7.3 8.1h5.4M7.3 11.9h5.4", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" })
  ] });
}
function RefreshIcon({ className = "lb-icon" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16.2 8.1A6.5 6.5 0 1 0 16.4 12", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16.6 4.2v4h-4", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function ImportIcon({ className = "lb-icon" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { className, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 3.5v8.4M6.7 8.8 10 12.1l3.3-3.3M4 13.5v1.8c0 .7.5 1.2 1.2 1.2h9.6c.7 0 1.2-.5 1.2-1.2v-1.8", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function GiftIcon({ className = "lb-icon" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { className, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.6 8.2h12.8v3H3.6zM5 11.2v5.1h10v-5.1M10 8.2v8.1M10 8.2C8.8 5 4.6 5 5.1 7.4c.2 1 2.4.8 4.9.8Zm0 0c1.2-3.2 5.4-3.2 4.9-.8-.2 1-2.4.8-4.9.8Z", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function CloseIcon({ className = "lb-icon" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { className, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m5.5 5.5 9 9m0-9-9 9", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round" }) });
}
function NavIcon({ size = 16, active = true }) {
  const compact = size <= 18;
  const scaleX = compact ? 0.33 : 0.32;
  const scaleY = compact ? 0.25 : 0.24;
  const centerY = compact ? 64 : 64.5;
  const antennaWidth = compact ? 17 : 13;
  const nodeRadius = compact ? 12 : 9.2;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 128 128",
      fill: "none",
      "aria-hidden": "true",
      focusable: "false",
      style: { display: "block", flex: "none", opacity: active === false ? 0.75 : 1 },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "dsh-lb-tile", x1: "14", y1: "0", x2: "116", y2: "128", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#ff8a62" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.3", stopColor: "#ff5f38" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.68", stopColor: "#ff4621" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#ed3417" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", { id: "dsh-lb-sheen", cx: "32", cy: "10", r: "102", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#ffd5bf", stopOpacity: "0.48" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.42", stopColor: "#ffb99e", stopOpacity: "0.13" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.76", stopColor: "#ff9a78", stopOpacity: "0" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "dsh-lb-ink", x1: "256", y1: "120", x2: "256", y2: "430", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#fffbf8" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.5", stopColor: "#fff3ed" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#ffe5dc" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "dsh-lb-rim", x1: "14", y1: "1", x2: "114", y2: "127", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#fff2e8", stopOpacity: "0.42" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.42", stopColor: "#ffd4c0", stopOpacity: "0.08" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#b62d12", stopOpacity: "0.16" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "dsh-lb-tail-ink", x1: "64", y1: "84", x2: "64", y2: "123", gradientUnits: "userSpaceOnUse", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0", stopColor: "#fff4ef" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0.55", stopColor: "#ffefe8" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#ffeae2" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { id: "dsh-lb-claw", d: "M166.5 136.5C158 137 146 150 133 165C116 184 101 203 96 224C91.5 241 93 261 101 279C109 296 122 307 139 309C156 310.5 173 299 185 282C194 268 197 252 195.5 236C194.5 218 192 196 187 180C185 173.5 183 170 180.5 170.5C176.5 171.5 173.5 183 172.5 196C171.5 210 172 222 166 227C163 229.5 158.5 228.5 156 225C152.5 220 151.5 210 152.5 200C154 182 158.5 162 165 144C167 139 168.5 136.5 166.5 136.5Z" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { id: "dsh-lb-fin", d: "M134.5 323C134 320.5 136.5 318.5 139 317.5C149 312.5 160 307.5 172 305.5C183 304 191.5 311 194.5 322C196 335 195 350 191 364C189.5 368.5 186 370 182 368.5C163 360 146 343 134.5 323Z" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { id: "dsh-lb-body", d: "M261.5 230C246 230 234 245 226 266C218 287 210 316 206 343C204.8 351 204 359 204 367C204 376 210.5 382 220 382L303 382C312.5 382 319 376 319 367C319 359 318.2 351 317 343C313 316 305 287 297 266C289 245 277 230 261.5 230Z" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { width: "128", height: "128", rx: "29", fill: "url(#dsh-lb-tile)" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { width: "128", height: "128", rx: "29", fill: "url(#dsh-lb-sheen)" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "0.75", y: "0.75", width: "126.5", height: "126.5", rx: "28.25", fill: "none", stroke: "url(#dsh-lb-rim)", strokeWidth: "1.5" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { fill: "url(#dsh-lb-tail-ink)", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M 63 85 C 53 85 42 89 33 97 C 26 104 26 111 31 115 C 37 119 45 117 51 112 C 58 106 63 96 63 85 Z" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M 65 85 C 75 85 86 89 95 97 C 102 104 102 111 97 115 C 91 119 83 117 77 112 C 70 106 65 96 65 85 Z" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { fill: "url(#dsh-lb-tail-ink)", stroke: "url(#dsh-lb-tile)", strokeWidth: "2.6", strokeLinejoin: "round", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M 64 84 C 73 84 78 94 78 104 C 78 114 72 122 64 123 C 56 122 50 114 50 104 C 50 94 55 84 64 84 Z" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: `translate(64 ${centerY}) scale(${scaleX} ${scaleY}) translate(-261.5 -277.5)`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { fill: "url(#dsh-lb-ink)", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: "#dsh-lb-claw", transform: "translate(-6.5 0) rotate(9 142 224)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: "#dsh-lb-claw", transform: "translate(529.5 0) scale(-1 1) rotate(9 142 224)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: "#dsh-lb-fin", transform: "translate(-6 0)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: "#dsh-lb-fin", transform: "translate(529 0) scale(-1 1)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: "#dsh-lb-body" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { fill: "none", stroke: "url(#dsh-lb-ink)", strokeWidth: antennaWidth, strokeLinecap: "round", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M251 233C248 218 241 204 231 195C227 192 223 190 218 189" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M272 233C275 218 282 204 292 195C296 192 300 190 305 189" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { fill: "url(#dsh-lb-ink)", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "216.5", cy: "188.5", r: nodeRadius }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "306.5", cy: "188.5", r: nodeRadius })
          ] })
        ] })
      ]
    }
  );
}
function displayAccountLabel(account, english) {
  let label = account?.label || "";
  if (english) {
    if (label.startsWith("\u672C\u673A\u767B\u5F55")) label = `Local${label.slice(4)}`;
    else if (label.startsWith("\u8D26\u53F7")) label = `Account${label.slice(2)}`;
  }
  return label || (english ? "LobsterAI account" : "LobsterAI \u8D26\u53F7");
}
function sourceLabel(source, t) {
  if (source === "pricing+available") return t("sourcePricingAvailable");
  if (source === "pricing") return t("sourcePricing");
  if (source === "available") return t("sourceAvailable");
  return "\u2014";
}
function accountStateText(account, t, english) {
  const parts = [];
  parts.push(account.source === "local" ? t("accountsLocalFollow") : t("accountsImported"));
  if (account.available === false) parts.push(t("accountsUnavailable"));
  if (account.reauthNeeded) parts.push(t("accountsExpired"));
  if (account.cooldownUntil && account.cooldownUntil > Date.now()) parts.push(t("accountsCooldown"));
  return parts.join(" \xB7 ");
}
function NoticeBanner({ notice, onClose }) {
  if (!notice) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-notice", "data-kind": notice.kind, role: notice.kind === "error" ? "alert" : "status", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { minWidth: 0, overflowWrap: "anywhere" }, children: notice.text }),
    onClose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "lb-notice-close", onClick: onClose, "aria-label": "close", children: "\xD7" }) : null
  ] });
}
function CreditItems({ items, english, t }) {
  if (!Array.isArray(items) || items.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-hint", children: t("creditsEmpty") });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-credits-items", children: items.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-credit-item", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-credit-item-label", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credit-item-name", children: creditItemLabel(item, english) }),
      item.expiresAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-credit-item-exp", children: [
        t("creditsExpires"),
        " ",
        formatExpiry(item.expiresAt, english)
      ] }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credit-item-value", children: formatCredits(item.remaining) })
  ] }, `${item.type}-${item.label}-${index}`)) });
}
function LobsterSettingsCard(props) {
  const t = props.t ?? ((key) => key);
  const english = isEnglishUi();
  const [state, setState] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [busy, setBusy] = (0, import_react.useState)("");
  const [notice, setNotice] = (0, import_react.useState)(null);
  const [loadError, setLoadError] = (0, import_react.useState)("");
  const [reloadKey, setReloadKey] = (0, import_react.useState)(0);
  const timerRef = (0, import_react.useRef)(null);
  const aliveRef = (0, import_react.useRef)(true);
  (0, import_react.useEffect)(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
  const showNotice = (kind, text) => {
    if (!aliveRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setNotice({ kind, text });
    timerRef.current = setTimeout(() => {
      if (aliveRef.current) setNotice(null);
    }, 6e3);
  };
  (0, import_react.useEffect)(() => {
    let active2 = true;
    setLoading(true);
    setLoadError("");
    apiRequest("/state").then((result) => {
      if (!active2) return;
      setState(result.state);
    }).catch((error) => {
      if (!active2) return;
      setLoadError(error?.message || String(error));
    }).finally(() => {
      if (active2) setLoading(false);
    });
    return () => {
      active2 = false;
    };
  }, [reloadKey]);
  const runAction = async ({ path, body, busyKey, okText, method }) => {
    if (!aliveRef.current) return null;
    setBusy(busyKey);
    try {
      const result = await apiRequest(path, {
        method: method ?? (body === void 0 ? "GET" : "POST"),
        ...body === void 0 ? {} : { body }
      });
      if (!aliveRef.current) return result;
      if (result.state) setState(result.state);
      if (result.warning) showNotice("warn", `${okText ?? ""}${okText ? "\uFF1A" : ""}${result.warning}`);
      else if (okText) showNotice("ok", okText);
      return result;
    } catch (error) {
      showNotice("error", `${t("errorPrefix")}\uFF1A${error?.message || String(error)}`);
      return null;
    } finally {
      if (aliveRef.current) setBusy("");
    }
  };
  const refreshAll = () => runAction({ path: "/refresh", body: {}, busyKey: "refresh", okText: t("noticeRefreshed") });
  const importLocal = () => runAction({ path: "/accounts/import", body: {}, busyKey: "import", okText: t("noticeImported") });
  const refreshCredits = async () => {
    if (busy) return;
    setBusy("credits");
    try {
      const result = await apiRequest("/overview?fresh=1");
      if (!aliveRef.current) return;
      if (result.overview) setState((previous) => previous ? { ...previous, overview: result.overview } : previous);
    } catch (error) {
      showNotice("error", `${t("creditsError")}\uFF1A${error?.message || String(error)}`);
    } finally {
      if (aliveRef.current) setBusy("");
    }
  };
  const selectAccount = (id) => runAction({ path: "/accounts/select", body: { accountId: id }, busyKey: `select:${id}`, okText: t("noticeSelected") });
  const removeAccount = (account) => {
    const ok = typeof window !== "undefined" && typeof window.confirm === "function" ? window.confirm(t("accountsRemoveConfirm")) : true;
    if (!ok) return;
    return runAction({ path: "/accounts/remove", body: { accountId: account.id }, busyKey: `remove:${account.id}`, okText: t("noticeRemoved") });
  };
  const togglePool = (enabled) => runAction({ path: "/pool", body: { enabled }, busyKey: "pool", okText: enabled ? t("noticePoolOn") : t("noticePoolOff") });
  const toggleAccountPool = (account, inPool) => runAction({ path: "/accounts/pool", body: { accountId: account.id, inPool }, busyKey: `member:${account.id}`, okText: null });
  const updateModel = (model, patch) => runAction({ path: "/models/update", body: { modelId: model.id, ...patch }, busyKey: `model:${model.id}`, okText: null });
  const runCheckin = async () => {
    setBusy("checkin");
    try {
      const result = await apiRequest("/checkin", { method: "POST", body: {} });
      if (!aliveRef.current) return;
      if (result.state) setState(result.state);
      if (result.alreadyCheckedIn) showNotice("ok", t("noticeCheckinAlready"));
      else showNotice("ok", formatTemplate(t("checkinSuccess"), { reward: result.creditsGranted ?? 0 }));
    } catch (error) {
      showNotice("error", `${t("checkinFailed")}\uFF1A${error?.message || String(error)}`);
    } finally {
      if (aliveRef.current) setBusy("");
    }
  };
  const shell = (content) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-scope", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: LOBSTER_CSS }),
    content
  ] });
  if (loading) {
    return shell(
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-card", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-loading", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-spinner", "aria-hidden": "true" }),
        t("loading")
      ] }) })
    );
  }
  if (!state) {
    return shell(
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-notice", "data-kind": "error", role: "alert", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
          t("loadError"),
          "\uFF1A",
          loadError || "unknown error"
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "lb-btn lb-btn-primary", onClick: () => setReloadKey((value) => value + 1), children: t("retry") }) })
      ] })
    );
  }
  const accounts = Array.isArray(state.accounts) ? state.accounts : [];
  const active = accounts.find((account) => account.id === state.activeAccountId) ?? null;
  const catalog = state.catalog ?? { models: [], fetchedAt: 0, error: null, source: null };
  const models = Array.isArray(catalog.models) ? catalog.models : [];
  const overview = state.overview ?? null;
  const credits = overview?.credits ?? null;
  const checkin = overview?.checkin ?? null;
  const busyAny = busy !== "";
  const creditsTotalText = credits?.ok && typeof credits.total === "number" ? formatCredits(credits.total) : credits?.ok ? "--" : t("creditsUnavailable");
  const showCatalogError = catalog.error && catalog.error !== notice?.text;
  const enabledModelCount = models.filter((model) => model.settings?.enabled !== false).length;
  const allModelsEnabled = models.length > 0 && enabledModelCount === models.length;
  const allModelsDisabled = models.length > 0 && enabledModelCount === 0;
  const setAllModelsEnabled = (enabled) => runAction({
    path: "/models/enabled-all",
    body: { enabled },
    busyKey: enabled ? "models:enable-all" : "models:disable-all",
    okText: formatTemplate(enabled ? t("noticeAllEnabled") : t("noticeAllDisabled"), { count: models.length })
  });
  const header = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-header", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-header-main", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-title-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "lb-title", children: t("navTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-status-dot", "data-on": Boolean(active), "aria-hidden": "true" }),
          active ? t("statusConnected") : t("statusNoAccount")
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-subtitle", children: t("subtitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-meta-line", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
          t("lastRefresh"),
          "\uFF1A",
          catalog.fetchedAt ? formatDateTime(catalog.fetchedAt, english) : t("never")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
          t("source"),
          "\uFF1A",
          sourceLabel(catalog.source, t)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-header-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "lb-btn", onClick: refreshAll, disabled: busyAny, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshIcon, {}),
        busy === "refresh" ? t("refreshing") : t("refresh")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "lb-btn lb-btn-primary", onClick: importLocal, disabled: busyAny || !accounts.some((account) => account.source === "local" && account.available), children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportIcon, {}),
        busy === "import" ? t("importing") : t("importLocal")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarToggle, { t })
    ] })
  ] });
  const hero = active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-card", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-hero", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-credits-panel", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-card-head", style: { marginBottom: 0 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { className: "lb-card-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinIcon, {}),
          t("creditsTitle")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
          credits?.planName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-credits-plan", children: [
            t("creditsPlan"),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: credits.planName })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "lb-btn lb-btn-ghost lb-btn-sm", onClick: refreshCredits, disabled: busyAny, title: t("creditsRefresh"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshIcon, {}),
            busy === "credits" ? t("creditsLoading") : t("creditsRefreshShort")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-credits-top", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-credits-number", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credits-value", "aria-live": "polite", children: creditsTotalText }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credits-unit", children: t("unitCredits") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-hint", style: { overflowWrap: "anywhere" }, children: displayAccountLabel(active, english) })
      ] }),
      credits?.ok === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-hint", style: { color: "var(--dsw-alias-state-error-primary)" }, children: credits.error || t("creditsError") }) : null,
      credits?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditItems, { items: credits.items, english, t }) : null,
      overview?.fetchedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-hint", children: [
        t("creditsUpdatedAt"),
        " ",
        formatDateTime(overview.fetchedAt, english)
      ] }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-checkin-panel", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-checkin-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-checkin-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GiftIcon, {}),
          t("checkinTitle")
        ] }),
        checkin?.ok && checkin.claimedToday ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", "data-tone": "success", children: t("checkinClaimed") }) : null
      ] }),
      !checkin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-hint", children: t("checkinLoading") }) : null,
      checkin && !checkin.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-hint", style: { color: "var(--dsw-alias-state-error-primary)" }, children: checkin.error || t("checkinError") }) : null,
      checkin?.ok && !checkin.available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-hint", children: t("checkinUnavailable") }) : null,
      checkin?.ok && checkin.available ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-checkin-state", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-checkin-message", children: checkin.claimedToday ? t("checkinClaimed") : checkin.canClaim ? formatTemplate(t("checkinAvailable"), { reward: checkin.rewardCredits }) : t("checkinUnavailable") }) }),
        typeof checkin.claimedDays === "number" && checkin.claimedDays > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-checkin-sub", children: formatTemplate(t("checkinDays"), { days: checkin.claimedDays }) }) : null,
        checkin.canClaim ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-checkin-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "lb-btn lb-btn-primary lb-btn-sm", onClick: runCheckin, disabled: busyAny, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GiftIcon, {}),
            busy === "checkin" ? t("checkinClaiming") : t("checkinButton")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-hint", children: formatTemplate(t("checkinRewardHint"), { reward: checkin.rewardCredits }) })
        ] }) : null
      ] }) : null
    ] })
  ] }) }) : null;
  const accountsCard = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-card", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { className: "lb-card-title", children: t("accountsTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-hint", children: accounts.length > 0 ? formatTemplate(t("accountsCount"), { count: accounts.length }) : "" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "lb-pool-toggle", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "input",
        {
          type: "checkbox",
          className: "lb-switch",
          checked: state.poolEnabled === true,
          disabled: busyAny,
          onChange: (event) => togglePool(event.target.checked),
          "aria-label": t("accountsPoolTitle")
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-pool-toggle-main", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 600 }, children: t("accountsPoolTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-hint", children: t("accountsPoolHint") })
      ] })
    ] }),
    accounts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-empty", children: t("accountsEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-accounts", children: accounts.map((account) => {
      const isActive = account.id === state.activeAccountId;
      const unusable = account.available === false || account.tokensMissing;
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-account", "data-active": isActive, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-account-main", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-account-name-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-account-name", children: displayAccountLabel(account, english) }),
            isActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", "data-tone": "success", children: t("accountsCurrentBadge") }) : null,
            account.source === "local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", "data-tone": "brand", children: t("accountsLocalBadge") }) : null,
            account.reauthNeeded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", "data-tone": "warn", children: t("accountsExpired") }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-account-sub", children: accountStateText(account, t, english) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-account-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "lb-check", "data-disabled": unusable || busyAny, title: account.inPool ? t("accountsPoolMember") : t("accountsPoolMember"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                type: "checkbox",
                checked: account.inPool !== false,
                disabled: busyAny || unusable,
                onChange: (event) => toggleAccountPool(account, event.target.checked)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("accountsPoolMember") })
          ] }),
          !isActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: "lb-btn lb-btn-sm",
              onClick: () => selectAccount(account.id),
              disabled: busyAny || unusable || account.reauthNeeded,
              children: busy === `select:${account.id}` ? t("accountsSwitching") : t("accountsUse")
            }
          ) : null,
          account.source !== "local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: "lb-btn lb-btn-sm lb-btn-danger",
              onClick: () => removeAccount(account),
              disabled: busyAny,
              children: t("accountsRemove")
            }
          ) : null
        ] })
      ] }, account.id);
    }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "lb-hint", style: { marginTop: 10 }, children: t("accountsImportHint") })
  ] });
  const modelsCard = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-card", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { className: "lb-card-title", children: t("modelsTitle") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "lb-hint", style: { marginTop: 4 }, children: t("modelsHint") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", children: formatTemplate(t("modelsCount"), { count: models.length }) })
    ] }),
    models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-empty", children: t("modelsEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-models-toolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-hint", children: t("modelsBulkHint") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            className: "lb-models-bulk",
            role: "group",
            "aria-label": t("modelsBulkAria"),
            "aria-busy": busy === "models:enable-all" || busy === "models:disable-all",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "lb-btn lb-btn-sm",
                  onClick: () => setAllModelsEnabled(true),
                  disabled: busyAny || allModelsEnabled,
                  children: busy === "models:enable-all" ? t("busy") : t("modelsEnableAll")
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "lb-btn lb-btn-sm",
                  onClick: () => setAllModelsEnabled(false),
                  disabled: busyAny || allModelsDisabled,
                  children: busy === "models:disable-all" ? t("busy") : t("modelsDisableAll")
                }
              )
            ]
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-models", children: models.map((model) => {
        const settings = model.settings ?? { enabled: true, imageInput: model.supportsImage, defaultEffort: null };
        const modelBusy = busy === `model:${model.id}`;
        const enabled = settings.enabled !== false;
        const imageOn = model.supportsImage && settings.imageInput !== false;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            className: "lb-model",
            "data-enabled": enabled,
            "data-accessible": model.accessible !== false,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "lb-check lb-model-enable", title: t("modelsEnable"), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: enabled,
                  disabled: busyAny || model.accessible === false,
                  onChange: (event) => updateModel(model, { enabled: event.target.checked }),
                  "aria-label": `${t("modelsEnable")}: ${model.name}`
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-model-info", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-model-name-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-model-name", children: model.name }),
                  model.accessible === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", "data-tone": "warn", children: t("modelsUnavailable") }) : null,
                  model.limitedFreeActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", "data-tone": "success", children: t("modelsFree") }) : null,
                  model.busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-chip", "data-tone": "warn", children: t("modelsBusy") }) : null
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-model-id", children: model.id })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-model-side", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-mult", title: t("modelsMultiplierAria"), children: formatMultiplier(model.multiplier) }),
                model.supportsImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-model-control", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "lb-check", "data-disabled": busyAny || modelBusy, title: imageOn ? t("modelsImageOn") : t("modelsImageOff"), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "input",
                    {
                      type: "checkbox",
                      checked: imageOn,
                      disabled: busyAny || modelBusy,
                      onChange: (event) => updateModel(model, { imageInput: event.target.checked }),
                      "aria-label": formatTemplate(t("modelsImageAria"), { name: model.name })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("modelsImage") })
                ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-model-control-label", children: t("modelsNoImage") }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-model-control", children: model.thinkingLevels?.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "lb-select",
                    value: settings.defaultEffort ?? "",
                    disabled: busyAny || modelBusy,
                    onChange: (event) => updateModel(model, { defaultEffort: event.target.value === "" ? null : event.target.value }),
                    "aria-label": formatTemplate(t("modelsEffortAria"), { name: model.name }),
                    title: t("modelsEffort"),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "", children: model.defaultLevel ? formatTemplate(t("modelsEffortDefault"), { level: thinkingLevelLabel(model.defaultLevel, t) }) : t("modelsEffortDefaultAuto") }),
                      model.thinkingLevels.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: level, children: thinkingLevelLabel(level, t) }, level))
                    ]
                  }
                ) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-model-control-label", children: t("modelsNoEffort") }) })
              ] })
            ]
          },
          model.id
        );
      }) })
    ] })
  ] });
  return shell(
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      header,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeBanner, { notice, onClose: () => setNotice(null) }),
      showCatalogError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-notice", "data-kind": "warn", role: "status", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { minWidth: 0, overflowWrap: "anywhere" }, children: catalog.error }) }) : null,
      hero,
      accountsCard,
      modelsCard,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-footer", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("footer") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("dataNote") })
      ] })
    ] })
  );
}
function ComposerCreditsInner({ t }) {
  const english = isEnglishUi();
  const [overview, setOverview] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [error, setError] = (0, import_react.useState)("");
  const [open, setOpen] = (0, import_react.useState)(false);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [popoverStyle, setPopoverStyle] = (0, import_react.useState)(null);
  const buttonRef = (0, import_react.useRef)(null);
  const popoverRef = (0, import_react.useRef)(null);
  const aliveRef = (0, import_react.useRef)(true);
  const load = async (fresh = false) => {
    try {
      const result = await apiRequest(`/overview${fresh ? "?fresh=1" : ""}`);
      if (!aliveRef.current) return;
      setOverview(result.overview);
      setError("");
    } catch (err) {
      if (!aliveRef.current) return;
      setError(err?.message || String(err));
    } finally {
      if (aliveRef.current) setLoading(false);
    }
  };
  (0, import_react.useEffect)(() => {
    aliveRef.current = true;
    load(false);
    const timer = setInterval(() => {
      load(false);
    }, 3e5);
    return () => {
      aliveRef.current = false;
      clearInterval(timer);
    };
  }, []);
  (0, import_react.useEffect)(() => {
    if (!open) return void 0;
    const onPointerDown = (event) => {
      const target = event.target;
      if (popoverRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);
  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect && typeof window !== "undefined") {
      const width = Math.min(330, window.innerWidth - 24);
      const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
      const bottom = Math.max(12, window.innerHeight - rect.top + 8);
      setPopoverStyle({ left: `${left}px`, bottom: `${bottom}px` });
    }
    setOpen(true);
  };
  const credits = overview?.credits ?? null;
  const checkin = overview?.checkin ?? null;
  const total = credits?.ok && typeof credits.total === "number" ? formatCredits(credits.total) : null;
  const account = overview?.account ?? null;
  let pillValue;
  if (total !== null) pillValue = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-pill-value", children: total });
  else if (loading && !overview) pillValue = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-pill-loading", children: t("creditsPillLoading") });
  else pillValue = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-pill-loading", children: t("creditsPillUnavailable") });
  const popover = open && typeof document !== "undefined" ? (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-popover", ref: popoverRef, role: "dialog", "aria-label": t("creditsPopoverTitle"), style: popoverStyle ?? void 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-popover-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { className: "lb-popover-title", children: t("creditsPopoverTitle") }),
          account ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "lb-popover-account", children: displayAccountLabel(account, english) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "lb-icon-btn", onClick: () => setOpen(false), "aria-label": t("close"), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloseIcon, {}) })
      ] }),
      credits?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-popover-total", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: total ?? "--" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-hint", children: t("unitCredits") }),
          credits.planName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credits-plan", style: { marginLeft: "auto" }, children: credits.planName }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-popover-items", children: Array.isArray(credits.items) && credits.items.length > 0 ? credits.items.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-credit-item", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-credit-item-label", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credit-item-name", children: creditItemLabel(item, english) }),
            item.expiresAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-credit-item-exp", children: [
              t("creditsExpires"),
              " ",
              formatExpiry(item.expiresAt, english)
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credit-item-value", children: formatCredits(item.remaining) })
        ] }, `${item.type}-${item.label}-${index}`)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-hint", children: t("creditsEmpty") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-credit-item", style: { marginBottom: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credit-item-label", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credit-item-name", children: t("checkinTitle") }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-credit-item-value", children: checkin?.ok ? checkin.claimedToday ? t("checkinClaimed") : checkin.canClaim ? formatTemplate(t("checkinAvailable"), { reward: checkin.rewardCredits }) : t("checkinUnavailable") : checkin?.error || t("checkinError") })
        ] })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-notice", "data-kind": overview ? "warn" : "ok", style: { margin: "8px 0" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: overview ? credits?.error || t("creditsUnavailable") : loading ? t("creditsLoading") : t("creditsLoginRequired") }) }),
      error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-hint", style: { color: "var(--dsw-alias-state-error-primary)" }, children: error }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "lb-popover-footer", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-hint", children: overview?.fetchedAt ? `${t("creditsUpdatedAt")} ${formatDateTime(overview.fetchedAt, english)}` : "" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            className: "lb-btn lb-btn-sm lb-btn-ghost",
            onClick: async () => {
              if (busy) return;
              setBusy(true);
              await load(true);
              if (aliveRef.current) setBusy(false);
            },
            disabled: busy,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshIcon, {}),
              busy ? t("creditsLoading") : t("creditsRefreshShort")
            ]
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "lb-popover-note", children: t("creditsPopoverHint") })
    ] }),
    document.body
  ) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "lb-pill-wrap", ref: buttonRef, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: LOBSTER_CSS }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "button",
      {
        type: "button",
        className: "lb-pill",
        onClick: toggle,
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        title: t("creditsPillTitle"),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinIcon, { className: "lb-pill-coin" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "lb-pill-brand", children: t("creditsPill") }),
          pillValue
        ]
      }
    ),
    popover
  ] });
}
function ComposerCreditsPill(props) {
  const t = props.t ?? ((key) => key);
  const useProjection = props.useProjection;
  const projection = typeof useProjection === "function" ? useProjection("modelSelection") : void 0;
  const provider = projection?.next?.provider ?? projection?.lastUsed?.provider;
  if (provider !== "lobsterai") return null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComposerCreditsInner, { t });
}
function SettingsNavIcon(props) {
  const size = typeof props?.size === "number" && Number.isFinite(props.size) ? props.size : 16;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavIcon, { size, active: props?.active !== false });
}
var PANEL_ID = "dsh-connect-lobsterai";
var SIDEBAR_PREF_KEY = "dsh-connect-lobsterai:sidebarRow";
var sidebarRowState = null;
var sidebarRowListeners = [];
function sidebarRowWanted() {
  if (sidebarRowState !== null) return sidebarRowState;
  try {
    return localStorage.getItem(SIDEBAR_PREF_KEY) !== "0";
  } catch {
    return true;
  }
}
function setSidebarRowWanted(next) {
  sidebarRowState = next === true;
  try {
    localStorage.setItem(SIDEBAR_PREF_KEY, sidebarRowState ? "1" : "0");
  } catch {
  }
  for (const listener of [...sidebarRowListeners]) {
    try {
      listener(sidebarRowState);
    } catch (error) {
      console.error("[dsh-connect-lobsterai] \u4FA7\u8FB9\u680F\u5F00\u5173\u76D1\u542C\u5668\u6267\u884C\u5931\u8D25\uFF1A", error);
    }
  }
}
function subscribeSidebarRowWanted(listener) {
  sidebarRowListeners.push(listener);
  return () => {
    const index = sidebarRowListeners.indexOf(listener);
    if (index >= 0) sidebarRowListeners.splice(index, 1);
  };
}
function SidebarPageScroll(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "lb-page-scroller", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LobsterSettingsCard, { ...props }) });
}
function SidebarToggle({ t }) {
  const [, force] = (0, import_react.useState)(0);
  (0, import_react.useEffect)(() => subscribeSidebarRowWanted(() => force((value) => value + 1)), []);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "lb-check lb-sidebar-toggle", title: t("sidebarToggleHint"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "input",
      {
        type: "checkbox",
        checked: sidebarRowWanted(),
        onChange: (event) => setSidebarRowWanted(event.target.checked)
      }
    ),
    t("sidebarToggleLabel")
  ] });
}
function PanelNavIcon(props) {
  const size = typeof props?.size === "number" && Number.isFinite(props.size) ? props.size : 16;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavIcon, { size, active: props?.active !== false });
}
function registerMainPage(ctx, t, namespace) {
  try {
    return ctx.slots.inject("main", () => ctx.slots.register({
      name: "main",
      key: PANEL_ID,
      locale: namespace,
      inject: () => ({ t, surface: "page" })
    }, (props) => props.surface === "page" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarPageScroll, { ...props }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LobsterSettingsCard, { ...props })));
  } catch (error) {
    console.error("[dsh-connect-lobsterai] \u6574\u9875\u9762\u677F\u6CE8\u518C\u5931\u8D25\uFF08\u4E0D\u5F71\u54CD\u5176\u4F59\u529F\u80FD\uFF09\uFF1A", error);
  }
}
var panelRowDisposers = [];
function syncPanelRow(ctx, t, namespace) {
  for (const dispose of panelRowDisposers.splice(0)) {
    try {
      dispose();
    } catch {
    }
  }
  if (!sidebarRowWanted()) return;
  try {
    panelRowDisposers.push(ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
      name: "sidebar.panellist",
      id: PANEL_ID,
      order: 40,
      label: () => t("navTitle"),
      locale: namespace
    }, PanelNavIcon)));
  } catch (error) {
    console.error("[dsh-connect-lobsterai] \u4FA7\u8FB9\u680F\u5165\u53E3\u6CE8\u518C\u5931\u8D25\uFF08\u4E0D\u5F71\u54CD\u5176\u4F59\u529F\u80FD\uFF09\uFF1A", error);
  }
}
function apply(ctx) {
  try {
    const namespace = "dsh-connect-lobsterai";
    ctx.effect(() => ctx.locale.register(namespace, { zh, en }), "dsh-connect-lobsterai: client copy");
    const t = ctx.locale.bind(namespace);
    registerMainPage(ctx, t, namespace);
    ctx.effect(() => subscribeSidebarRowWanted(() => syncPanelRow(ctx, t, namespace)), "dsh-connect-lobsterai: sidebar row toggle");
    syncPanelRow(ctx, t, namespace);
    ctx.slots.inject("settings.section", () => {
      const disposers = [];
      try {
        disposers.push(ctx.slots.register({
          name: "settings.section",
          id: "dsh-connect-lobsterai",
          order: 35,
          label: () => t("navTitle"),
          locale: namespace,
          inject: () => ({ t })
        }, LobsterSettingsCard));
        try {
          disposers.push(ctx.slots.register({
            name: "settings.section.icon",
            id: "dsh-connect-lobsterai",
            locale: namespace
          }, SettingsNavIcon));
        } catch (iconError) {
          console.warn("[dsh-connect-lobsterai] \u8BBE\u7F6E\u5BFC\u822A\u56FE\u6807\u6CE8\u518C\u5931\u8D25\uFF08\u9875\u9762\u4E0D\u53D7\u5F71\u54CD\uFF09\uFF1A", iconError);
        }
      } catch (error) {
        for (const dispose of disposers.splice(0).reverse()) {
          try {
            dispose();
          } catch {
          }
        }
        throw error;
      }
      return () => {
        for (const dispose of disposers.splice(0).reverse()) {
          try {
            dispose();
          } catch {
          }
        }
      };
    });
    ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
      name: "conversation.input.right",
      id: "dsh-connect-lobsterai-composer-credits",
      order: 4,
      locale: namespace,
      inject: () => ({ t })
    }, ComposerCreditsPill));
  } catch (error) {
    console.error("[dsh-connect-lobsterai] \u5BA2\u6237\u7AEF\u9875\u9762\u6CE8\u518C\u5931\u8D25\uFF1A", error);
  }
}
return module.exports;
	}
});
