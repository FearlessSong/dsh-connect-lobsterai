export const LOBSTER_CSS = `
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
/* 整页版（sidebar 点开的 main 面板）：容器自己滚动，顶栏 sticky 始终可见。
   设置页那一节由面板自己滚动，所以不加这一层，免得出现两根滚动条。 */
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
`
