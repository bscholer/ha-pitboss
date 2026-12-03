export const CARD_CSS = `
:host { display: block; }
ha-card { background: transparent; box-shadow: none; border: none; }

.wrap {
  container-type: inline-size;
  --ember: #FF6B3D; --flame: #FF8A5B; --mustard: #FFD666; --cream: #F4E7C5; --ok: #7CFFCB; --bad: #FF6B6B;
  color: var(--cream);
  padding: clamp(8px, 2.2vw, 36px) clamp(8px, 2.6vw, 48px) clamp(16px, 3vw, 48px);
  box-sizing: border-box;
}

/* Anything with data-entity opens its more-info dialog on tap or long press. */
[data-entity] { cursor: pointer; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }

/* ---- Header ---- */
header { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 4px 10px; }
.title { display: flex; align-items: center; gap: 10px; font-size: 1.25rem; font-weight: 700; color: var(--primary-text-color); }
.title ha-icon { color: var(--flame); --mdc-icon-size: 28px; }

.pill {
  padding: 6px 14px; border-radius: 999px; background: #1c1410cc; border: 1px solid #ff8a5b55;
  color: var(--cream); font-weight: 600; font-size: .85rem; display: flex; align-items: center; gap: 8px;
}
.dot { width: 9px; height: 9px; border-radius: 50%; background: #8a8079; }
.pill.ok .dot { background: var(--ok); }
.pill.heat .dot { background: var(--flame); animation: pulse 1.4s infinite; }
.pill.bad { border-color: var(--bad); }
.pill.bad .dot { background: var(--bad); }

/* ---- Layout ---- */
.grid { display: grid; grid-template-columns: 1fr; gap: clamp(10px, 1.4vw, 20px); }
.side { display: contents; }

@container (min-width: 760px) {
  .grid { grid-template-columns: 1.7fr 1fr; }
  .full { grid-column: 1 / -1; }
}
@container (min-width: 900px) {
  .grid { grid-template-columns: 1.25fr 1fr; align-items: stretch; }
  .side { display: flex; flex-direction: column; gap: clamp(10px, 1.4vw, 20px); min-width: 0; }
  .full { grid-column: auto; }
  .side .chartpanel { flex: 1; }
  .side .chart { flex: 1; min-height: 180px; height: auto; }
  .dials { justify-content: center; }
  .dial { max-width: 320px; }
  .dv { font-size: 36px; }
  .stepper button { width: 52px; height: 52px; }
  .stepper .tv { font-size: 1.4rem; }
  .chip { padding: 8px 16px; }
  .btn { padding: 16px 8px; font-size: 1rem; }
}

/* ---- Panels ---- */
.panel {
  border-radius: 20px; padding: 14px; display: flex; flex-direction: column; gap: 12px; min-width: 0;
  border: 1px solid #ff8a5b3d; background: linear-gradient(160deg, #3b2418d9, #1c1410d9);
  box-shadow: 0 8px 24px #0004; backdrop-filter: blur(6px);
}
.panel h3 { margin: 0; font-size: .78rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--mustard); }

/* ---- Dials ---- */
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.col { display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 0; }
.col .cap { font-size: .72rem; letter-spacing: .14em; color: var(--mustard); font-weight: 600; display: flex; align-items: center; gap: 6px; }
.col .cap ha-icon { --mdc-icon-size: 16px; color: var(--flame); }
.dial { width: 100%; max-width: 230px; }
.dial svg { width: 100%; height: auto; display: block; }
.rot { transform-origin: 100px 100px; transition: transform .7s cubic-bezier(.3, 1.2, .5, 1); }
.dv { font-size: 34px; font-weight: 700; fill: var(--cream); font-family: inherit; }
.ds { font-size: 10px; letter-spacing: .1em; fill: #F4E7C5; fill-opacity: .65; font-family: inherit; }
.offline .dial { opacity: .45; }

/* ---- Steppers and presets ---- */
.stepper {
  width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px;
  background: #ffffff0d; border: 1px solid #ffffff1a; border-radius: 14px; padding: 4px;
}
.stepper button {
  width: 44px; height: 44px; flex: none; border-radius: 11px; border: none;
  background: linear-gradient(160deg, #ff7a4a, #d9482a); color: #fff; font-size: 1.5rem; line-height: 1;
  cursor: pointer; touch-action: manipulation;
}
.stepper button:active { filter: brightness(.85); }
.stepper .mid { text-align: center; min-width: 0; }
.stepper .lbl { font-size: .62rem; letter-spacing: .14em; opacity: .65; }
.stepper .tv { font-size: 1.2rem; font-weight: 700; }
.stepper .tv.pend { color: var(--flame); }

.presets { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; justify-content: center; }
.presets::-webkit-scrollbar { display: none; }
.chip {
  flex: none; padding: 7px 13px; border-radius: 999px; border: 1px solid #ffffff22; background: #ffffff0d;
  color: var(--cream); font-size: .85rem; font-weight: 600; cursor: pointer; touch-action: manipulation;
}
.chip.on { background: var(--flame); border-color: var(--flame); color: #1c1410; }

/* ---- Buttons ---- */
.btns { display: flex; gap: 8px; }
.btn {
  flex: 1; padding: 12px 8px; border-radius: 14px; border: 1px solid #ffffff22; background: #ffffff0d;
  color: var(--cream); font-weight: 600; font-size: .9rem; cursor: pointer; touch-action: manipulation;
  display: flex; align-items: center; justify-content: center; gap: 6px;
}
.btn.on ha-icon { color: var(--ok); }
.btn.arm { background: var(--bad); border-color: var(--bad); color: #1c1410; }

/* ---- Errors ---- */
.errs { display: flex; flex-wrap: wrap; gap: 6px; }
.errs:empty { display: none; }
.err { padding: 4px 10px; border-radius: 999px; background: #ff6b6b33; color: var(--bad); font-weight: 600; font-size: .78rem; }

/* ---- Hardware tiles: auger, fan, igniter ---- */
.acts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.act {
  display: flex; align-items: center; gap: 8px; min-width: 0; padding: 8px 10px; border-radius: 14px;
  border: 1px solid #ffffff1a; background: #ffffff0d; opacity: .55;
}
.act[hidden] { display: none; }
.act ha-icon { --mdc-icon-size: 22px; flex: none; }
.act .k { display: block; font-size: .62rem; letter-spacing: .14em; text-transform: uppercase; opacity: .7; }
.act .v { display: block; font-weight: 700; font-size: .9rem; }
.act.on { opacity: 1; border-color: #ff8a5b66; background: #ff8a5b1f; }
.act.on ha-icon { color: var(--flame); }
.act.fan.on ha-icon { animation: spin 1s linear infinite; }
.act.auger.on ha-icon { animation: pulse 1s infinite; }
.act.igniter.on ha-icon { color: var(--ember); animation: pulse .8s infinite; }

/* ---- Info row ---- */
.info { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: .8rem; }
.info span { display: flex; align-items: center; gap: 5px; }
.info ha-icon { --mdc-icon-size: 16px; color: var(--flame); }

/* ---- Cook history ---- */
.hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ranges { display: flex; gap: 4px; }
.ranges .chip { padding: 3px 9px; font-size: .72rem; }
.chartpanel { display: flex; flex-direction: column; }
.chart { position: relative; height: 140px; margin-left: 34px; }
.chart svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.yl { position: absolute; left: -34px; font-size: .68rem; opacity: .6; }
.xl { display: flex; justify-content: space-between; margin: 4px 0 0 34px; font-size: .68rem; opacity: .6; }
.empty { opacity: .6; text-align: center; padding: 48px 0; }
.legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: .78rem; }
.legend span::before { content: ''; display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 5px; background: var(--c); }

@keyframes pulse { 50% { opacity: .3; } }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .act ha-icon, .pill .dot { animation: none !important; }
  .rot { transition: none; }
}
`;

// Compact layout for the mini card: no padding, no history chart, tighter controls.
export const MINI_CSS = `
.wrap { padding: 0; }
.mini { padding: 12px; gap: 10px; }
.mini .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.mini .title { font-size: 1.05rem; color: var(--cream); }
.mini .title ha-icon { --mdc-icon-size: 22px; }
.mini .pill { padding: 4px 10px; font-size: .75rem; }
.mini .dial { max-width: 132px; }
.mini .dv { font-size: 32px; }
.mini .ds { font-size: 11px; }
.mini .col { gap: 6px; }
.mini .stepper button { width: 38px; height: 38px; font-size: 1.3rem; }
.mini .stepper .tv { font-size: 1.05rem; }
.mini .btn { padding: 9px 6px; font-size: .82rem; }
.mini .two { gap: 6px; }
.mini .acts { gap: 6px; }
.mini .act { padding: 6px 8px; gap: 6px; }
.mini .act .k { display: none; }
.mini .act .v { font-size: .8rem; }
`;
