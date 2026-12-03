const ESC = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = s => { const v = parseFloat(s); return Number.isFinite(v) ? v : null; };
const arc = (cx, cy, r, a0, a1) => {
  const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${(a1 - a0) > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
const fmtDur = m => { m = Math.round(m); if (m < 1) return '<1m'; const h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : `${m}m`; };
const fmtClock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const PEND_MS = 60000;

// Ring gauge with fine tick marks, a gradient value arc and a set-point tick on the ring.
const dialSVG = (p, min, max, major, minor, g0, g1) => {
  const ang = v => 135 + 270 * Math.min(1, Math.max(0, (v - min) / (max - min)));
  const pt = (r, a) => [100 + r * Math.cos(a * Math.PI / 180), 100 + r * Math.sin(a * Math.PI / 180)];
  let s = `<defs><linearGradient id="${p}grad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${g0}"/><stop offset="1" stop-color="${g1}"/></linearGradient></defs>` +
    `<path d="${arc(100, 100, 72, 135, 405)}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="12" stroke-linecap="round"/>` +
    `<path id="${p}arc" fill="none" stroke="url(#${p}grad)" stroke-width="12" stroke-linecap="round"/>`;
  for (let v = min; v <= max + 0.001; v += minor) {
    const isMaj = Math.abs(((v - min) / major) - Math.round((v - min) / major)) < 0.001, a = ang(v), [x0, y0] = pt(86, a), [x1, y1] = pt(isMaj ? 93 : 90, a);
    s += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#F4E7C5" stroke-opacity="${isMaj ? .55 : .25}" stroke-width="${isMaj ? 1.6 : 1}"/>`;
  }
  s += `<g id="${p}mark" class="rot"><line x1="160" y1="100" x2="186" y2="100" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>` +
    `<text id="${p}v" x="100" y="108" class="dv" text-anchor="middle">--</text><text id="${p}s" x="100" y="128" class="ds" text-anchor="middle"></text>`;
  return `<svg viewBox="0 0 200 200">${s}</svg>`;
};

const CSS = `
:host { display:block; }
ha-card { background:transparent; box-shadow:none; border:none; }
.wrap { container-type:inline-size; --ember:#FF6B3D; --flame:#FF8A5B; --mustard:#FFD666; --cream:#F4E7C5; --ok:#7CFFCB; --bad:#FF6B6B; color:var(--cream); padding:clamp(8px,2.2vw,36px) clamp(8px,2.6vw,48px) clamp(16px,3vw,48px); box-sizing:border-box; }
header { display:flex; align-items:center; justify-content:space-between; gap:10px; margin:0 4px 10px; }
.title { display:flex; align-items:center; gap:10px; font-size:1.25rem; font-weight:700; color:var(--primary-text-color); }
.title ha-icon { color:var(--flame); --mdc-icon-size:28px; }
.pill { padding:6px 14px; border-radius:999px; background:#1c1410cc; border:1px solid #ff8a5b55; color:var(--cream); font-weight:600; font-size:.85rem; display:flex; align-items:center; gap:8px; }
.dot { width:9px; height:9px; border-radius:50%; background:#8a8079; }
.pill.ok .dot { background:var(--ok); } .pill.heat .dot { background:var(--flame); animation:pulse 1.4s infinite; } .pill.bad { border-color:var(--bad); } .pill.bad .dot { background:var(--bad); }
@keyframes pulse { 50% { opacity:.3; } }
.grid { display:grid; grid-template-columns:1fr; gap:clamp(10px,1.4vw,20px); }
.side { display:contents; }
[data-e] { cursor:pointer; -webkit-touch-callout:none; -webkit-user-select:none; user-select:none; }
@container (min-width:760px) { .grid { grid-template-columns:1.7fr 1fr; } .full { grid-column:1 / -1; } }
@container (min-width:900px) {
  .grid { grid-template-columns:1.25fr 1fr; align-items:stretch; }
  .side { display:flex; flex-direction:column; gap:clamp(10px,1.4vw,20px); min-width:0; }
  .full { grid-column:auto; }
  .side .chartpanel { flex:1; }
  .side .chart { flex:1; min-height:180px; height:auto; }
  .dials { justify-content:center; }
  .dial { max-width:320px; }
  .dv { font-size:36px; }
  .stepper button { width:52px; height:52px; }
  .stepper .tv { font-size:1.4rem; }
  .chip { padding:8px 16px; }
  .btn { padding:16px 8px; font-size:1rem; }
}
.panel { border-radius:20px; padding:14px; display:flex; flex-direction:column; gap:12px; min-width:0; border:1px solid #ff8a5b3d;
  background:linear-gradient(160deg, #3b2418d9, #1c1410d9); box-shadow:0 8px 24px #0004; backdrop-filter:blur(6px); }
.panel h3 { margin:0; font-size:.78rem; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:var(--mustard); }
.two { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.col { display:flex; flex-direction:column; align-items:center; gap:8px; min-width:0; }
.col .cap { font-size:.72rem; letter-spacing:.14em; color:var(--mustard); font-weight:600; display:flex; align-items:center; gap:6px; }
.col .cap ha-icon { --mdc-icon-size:16px; color:var(--flame); }
.dial { width:100%; max-width:230px; }
.dial svg { width:100%; height:auto; display:block; }
.rot { transform-origin:100px 100px; transition:transform .7s cubic-bezier(.3,1.2,.5,1); }
.dv { font-size:34px; font-weight:700; fill:var(--cream); font-family:inherit; }
.ds { font-size:10px; letter-spacing:.1em; fill:#F4E7C5; fill-opacity:.65; font-family:inherit; }
.stepper { width:100%; display:flex; align-items:center; justify-content:space-between; gap:6px; background:#ffffff0d; border:1px solid #ffffff1a; border-radius:14px; padding:4px; }
.stepper button { width:44px; height:44px; flex:none; border-radius:11px; border:none; background:linear-gradient(160deg, #ff7a4a, #d9482a); color:#fff; font-size:1.5rem; line-height:1; cursor:pointer; touch-action:manipulation; }
.stepper button:active { filter:brightness(.85); }
.stepper .mid { text-align:center; min-width:0; } .stepper .lbl { font-size:.62rem; letter-spacing:.14em; opacity:.65; }
.stepper .tv { font-size:1.2rem; font-weight:700; } .stepper .tv.pend { color:var(--flame); }
.presets { display:flex; gap:6px; overflow-x:auto; padding-bottom:2px; scrollbar-width:none; justify-content:center; }
.presets::-webkit-scrollbar { display:none; }
.chip { flex:none; padding:7px 13px; border-radius:999px; border:1px solid #ffffff22; background:#ffffff0d; color:var(--cream); font-size:.85rem; font-weight:600; cursor:pointer; touch-action:manipulation; }
.chip.on { background:var(--flame); border-color:var(--flame); color:#1c1410; }
.btns { display:flex; gap:8px; }
.btn { flex:1; padding:12px 8px; border-radius:14px; border:1px solid #ffffff22; background:#ffffff0d; color:var(--cream); font-weight:600; font-size:.9rem; cursor:pointer; touch-action:manipulation; display:flex; align-items:center; justify-content:center; gap:6px; }
.btn.on ha-icon { color:var(--ok); } .btn.arm { background:var(--bad); border-color:var(--bad); color:#1c1410; }
.info { display:flex; flex-wrap:wrap; gap:6px 14px; font-size:.8rem; }
.info span { display:flex; align-items:center; gap:5px; } .info ha-icon { --mdc-icon-size:16px; color:var(--flame); }
.errs { display:flex; flex-wrap:wrap; gap:6px; } .errs:empty { display:none; }
.err { padding:4px 10px; border-radius:999px; background:#ff6b6b33; color:var(--bad); font-weight:600; font-size:.78rem; }
.hd { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.ranges { display:flex; gap:4px; } .ranges .chip { padding:3px 9px; font-size:.72rem; }
.legend { display:flex; flex-wrap:wrap; gap:14px; font-size:.78rem; } .legend span::before { content:''; display:inline-block; width:9px; height:9px; border-radius:50%; margin-right:5px; background:var(--c); }
.chart { position:relative; height:140px; margin-left:34px; }
.chartpanel { display:flex; flex-direction:column; }
.chartpanel .chartbox { flex:1; display:flex; flex-direction:column; }
.chart svg { position:absolute; inset:0; width:100%; height:100%; }
.yl { position:absolute; left:-34px; font-size:.68rem; opacity:.6; }
.xl { display:flex; justify-content:space-between; margin:4px 0 0 34px; font-size:.68rem; opacity:.6; }
.offline .dial { opacity:.45; }
.empty { opacity:.6; text-align:center; padding:48px 0; }
`;

class PitbossGrillCard extends HTMLElement {
  setConfig(c) {
    this._c = Object.assign({
      grill: 'climate.backyard_smokey_grill_temperature', temp: 'sensor.smokey_grill_temp_steady', probe: 'sensor.smokey_probe_1_steady',
      target: 'sensor.smokey_target_steady', probe_target: 'number.backyard_smokey_probe_1_target', online: 'binary_sensor.smokey_online',
      power: 'switch.backyard_smokey_module_power', prime: 'switch.backyard_smokey_prime', weather: 'weather.forecast_home',
      fast_updates: 'button.backyard_smokey_request_fast_updates',
      presets: [225, 250, 275, 300, 350, 400], hours: 6, grill_min: 100, grill_max: 500, probe_max: 250,
      errors: { 'binary_sensor.backyard_smokey_no_pellets': 'No pellets', 'binary_sensor.backyard_smokey_auger_error': 'Auger', 'binary_sensor.backyard_smokey_fan_error': 'Fan',
        'binary_sensor.backyard_smokey_high_temperature_error': 'High temp', 'binary_sensor.backyard_smokey_igniter_error': 'Igniter',
        'binary_sensor.backyard_smokey_probe_1_error': 'Probe 1', 'binary_sensor.backyard_smokey_probe_2_error': 'Probe 2', 'binary_sensor.backyard_smokey_startup_error': 'Startup' }
    }, c || {});
    this._good = {}; this._hours = this._c.hours; this._pend = {}; this._armed = null; this._hist = null; this._syncTimers = [];
    if (!this._built) this._build();
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }
  connectedCallback() {
    this._timer = setInterval(() => this._loadHistory(), 60000);
    this._poll = setInterval(() => { if (document.visibilityState === 'visible') this._refreshGrill(); }, 30000);
    if (this._hass) { this._loadHistory(); this._refreshGrill(true); }
  }
  disconnectedCallback() { clearInterval(this._timer); clearInterval(this._poll); this._syncTimers.forEach(clearTimeout); clearTimeout(this._pt); clearTimeout(this._lp); clearTimeout(this._gd); clearTimeout(this._pd); Object.keys(this._pend).forEach(k => clearTimeout(this._pend[k].retry)); }

  _more(entityId) { this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId } })); }
  // Tap runs the action (or opens the entity dialog when there is none); a long press always opens the dialog.
  _wire(r) {
    const stop = () => clearTimeout(this._lp);
    r.addEventListener('pointerdown', e => {
      const m = e.target.closest('[data-e]'); this._held = false; stop();
      if (m) this._lp = setTimeout(() => { this._held = true; this._more(m.dataset.e); }, 500);
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'scroll'].forEach(t => r.addEventListener(t, stop, true));
    r.addEventListener('contextmenu', e => { if (e.target.closest('[data-e]')) e.preventDefault(); });
    r.addEventListener('click', e => {
      if (this._held) { this._held = false; return; }
      const b = e.target.closest('[data-a]');
      if (b) { this._act(b.dataset.a, b.dataset.v); return; }
      const m = e.target.closest('[data-e]'); if (m) this._more(m.dataset.e);
    });
  }

  _build() {
    this._built = true;
    const c = this._c, r = this.attachShadow({ mode: 'open' });
    const gd = dialSVG('g', c.grill_min, c.grill_max, 100, 25, '#FFD666', '#FF5A36');
    const pd = dialSVG('p', 0, c.probe_max, 50, 10, '#FFE29A', '#FFB020');
    r.innerHTML = `<style>${CSS}</style><ha-card><div class="wrap" id="w">
      <header><div class="title"><ha-icon icon="mdi:grill"></ha-icon><span>Pit Boss</span></div><div class="pill" id="status" data-e="${c.online}"><span class="dot"></span><span id="st"></span></div></header>
      <div class="grid">
        <section class="panel dials">
          <div class="two">
            <div class="col"><div class="cap"><ha-icon icon="mdi:fire"></ha-icon>GRILL</div><div class="dial" data-e="${c.grill}">${gd}</div>
              <div class="stepper"><button data-a="g-" data-e="${c.grill}" aria-label="Lower target">&minus;</button><div class="mid" data-e="${c.grill}"><div class="lbl">SET</div><div class="tv" id="gt">--</div></div><button data-a="g+" data-e="${c.grill}" aria-label="Raise target">+</button></div></div>
            <div class="col"><div class="cap"><ha-icon icon="mdi:thermometer-probe"></ha-icon>PROBE</div><div class="dial" data-e="${c.probe}">${pd}</div>
              <div class="stepper"><button data-a="p-" data-e="${c.probe_target}" aria-label="Lower probe target">&minus;</button><div class="mid" data-e="${c.probe_target}"><div class="lbl">DONE AT</div><div class="tv" id="pt">--</div></div><button data-a="p+" data-e="${c.probe_target}" aria-label="Raise probe target">+</button></div></div>
          </div>
          <div class="presets" id="presets"></div>
        </section>
        <div class="side">
        <section class="panel">
          <div class="btns"><button class="btn" data-a="power" data-e="${c.power}" id="bpower"><ha-icon icon="mdi:power"></ha-icon><span>Power</span></button><button class="btn" data-a="prime" data-e="${c.prime}" id="bprime"><ha-icon icon="mdi:screw-lag"></ha-icon><span>Prime</span></button></div>
          <div class="errs" id="errs"></div>
          <div class="info"><span data-e="${c.grill}"><ha-icon icon="mdi:fan"></ha-icon><b id="act">--</b></span><span data-e="${c.weather}"><ha-icon icon="mdi:weather-partly-cloudy"></ha-icon><b id="wx">--</b></span><span data-e="${c.grill}"><ha-icon icon="mdi:update"></ha-icon><b id="upd">--</b></span></div>
        </section>
        <section class="panel full chartpanel">
          <div class="hd"><h3>Cook history</h3><div class="ranges" id="ranges"></div></div>
          <div class="chart" id="chart"></div><div class="xl" id="xl"></div>
          <div class="legend"><span style="--c:#FF8A5B" data-e="${c.temp}">GRILL <b id="lg"></b></span><span style="--c:#FFD666" data-e="${c.probe}">PROBE <b id="lp"></b></span><span style="--c:#9aa0a6" data-e="${c.target}">TARGET</span></div>
        </section>
        </div>
      </div></div></ha-card>`;
    this._q = id => r.getElementById(id);
    this._q('presets').innerHTML = c.presets.map(p => `<button class="chip" data-a="preset" data-v="${p}">${p}&deg;</button>`).join('');
    this._q('ranges').innerHTML = [1, 3, 6, 12, 24].map(h => `<button class="chip" data-a="range" data-v="${h}">${h}h</button>`).join('');
    this._wire(r);
  }

  // The cloud integration drops every entity to 'unavailable' for ~10-30s each time its login is refreshed.
  // Keep showing the last good value for up to 3 minutes so those blips do not blank or flip the UI.
  _st(id) {
    const s = this._hass && this._hass.states[id]; if (!s) return s;
    if (s.state !== 'unavailable' && s.state !== 'unknown') { this._good[id] = { s, t: Date.now() }; return s; }
    const g = this._good[id];
    return g && Date.now() - g.t < 180000 ? Object.assign({}, g.s, { _stale: true }) : s;
  }
  _down(id) { const s = this._hass && this._hass.states[id]; return !s || s.state === 'unavailable'; }
  _val(id) { const s = this._st(id); return s ? num(s.state) : null; }
  _shown(key, actual) {
    const p = this._pend[key];
    if (!p) return { v: actual, pending: false };
    if (actual === p.v || Date.now() - p.t > PEND_MS) { delete this._pend[key]; return { v: actual, pending: false }; }
    return { v: p.v, pending: true };
  }
  _setPend(key, v, ent, cmd) { const o = this._pend[key]; if (o) clearTimeout(o.retry); this._pend[key] = { v, t: Date.now(), ent, cmd, tries: 0 }; clearTimeout(this._pt); this._pt = setTimeout(() => this._render(), PEND_MS + 500); }
  _actual(key) {
    const c = this._c;
    if (key === 'g') { const g = this._st(c.grill); return g ? num(g.attributes.temperature) : null; }
    const ps = this._st(c.probe_target); return ps ? num(ps.state) : null;
  }
  // Send a pending command; wait out a reconnect, and retry if it was lost to one.
  _send(key) {
    const p = this._pend[key]; if (!p) return; clearTimeout(p.retry);
    if (this._down(p.ent)) { p.retry = setTimeout(() => this._send(key), 3000); return; }
    p.tries++;
    this._hass.callService(p.cmd[0], p.cmd[1], p.cmd[2]).then(() => this._syncAfterChange())
      .catch(() => { if (p.tries < 5) p.retry = setTimeout(() => this._send(key), 3000); else { delete this._pend[key]; this._render(); } });
  }

  // Ask HA to re-poll the grill right away; the cloud integration otherwise waits for its normal interval.
  _refreshGrill(fast) {
    const h = this._hass, c = this._c; if (!h || this._down(c.grill)) return;
    const ids = [c.grill, c.probe_target].filter(id => this._st(id));
    if (ids.length) h.callService('homeassistant', 'update_entity', { entity_id: ids }).catch(() => {});
    const fb = this._st(c.fast_updates);
    if (fast && fb && fb.state !== 'unavailable') h.callService('button', 'press', { entity_id: c.fast_updates }).catch(() => {});
  }
  _syncAfterChange() {
    this._syncTimers.forEach(clearTimeout);
    this._syncTimers = [2000, 4500, 8000, 13000, 20000, 30000, 45000].map(ms => setTimeout(() => { Object.keys(this._pend).forEach(k => { const p = this._pend[k]; if (p && !this._down(p.ent) && Date.now() - p.t > 7000 && this._actual(k) !== p.v && p.tries < 5) this._send(k); }); if (Object.keys(this._pend).length) this._refreshGrill(); }, ms));
    this._refreshGrill(true);
  }
  _act(a, v) {
    const c = this._c, h = this._hass; if (!h) return;
    const g = this._st(c.grill), gattr = (g && g.attributes) || {};
    if (a === 'g-' || a === 'g+' || a === 'preset') {
      const step = gattr.target_temp_step || 5, lo = gattr.min_temp || 180, hi = gattr.max_temp || 500;
      const base = this._shown('g', this._actual('g')).v ?? lo;
      const nv = a === 'preset' ? Number(v) : Math.min(hi, Math.max(lo, base + (a === 'g+' ? step : -step)));
      this._setPend('g', nv, c.grill, ['climate', 'set_temperature', { entity_id: c.grill, temperature: nv }]); this._render();
      clearTimeout(this._gd); this._gd = setTimeout(() => this._send('g'), a === 'preset' ? 0 : 700);
    } else if (a === 'p-' || a === 'p+') {
      const ps = this._st(c.probe_target), pa = (ps && ps.attributes) || {};
      const step = 5, lo = pa.min ?? 0, hi = pa.max ?? 250;
      const base = this._shown('p', num(ps && ps.state)).v ?? 0;
      const nv = Math.min(hi, Math.max(lo, base + (a === 'p+' ? step : -step)));
      this._setPend('p', nv, c.probe_target, ['number', 'set_value', { entity_id: c.probe_target, value: nv }]); this._render();
      clearTimeout(this._pd); this._pd = setTimeout(() => this._send('p'), 700);
    } else if (a === 'power' || a === 'prime') {
      const ent = a === 'power' ? c.power : c.prime;
      if (this._armed && this._armed.key === a && Date.now() < this._armed.until) {
        if (this._down(ent)) { this._armed = null; this._render(); return; }
        this._armed = null; const on = this._st(ent) && this._st(ent).state === 'on';
        h.callService('switch', on ? 'turn_off' : 'turn_on', { entity_id: ent }).then(() => this._syncAfterChange()).catch(() => {});
      } else { this._armed = { key: a, until: Date.now() + 3000 }; clearTimeout(this._at); this._at = setTimeout(() => { this._armed = null; this._render(); }, 3100); }
      this._render();
    } else if (a === 'range') { this._hours = Number(v); this._loadHistory(); this._render(); }
  }

  set hass(h) { const first = !this._hass; this._hass = h; if (!this._built) return; this._render(); if (first) { this._loadHistory(); this._refreshGrill(true); } }

  _needle(p, v, min, max) {
    const f = v == null ? 0 : Math.min(1, Math.max(0, (v - min) / (max - min)));
    this._q(p + 'arc').setAttribute('d', f > 0.005 ? arc(100, 100, 72, 135, 135 + 270 * f) : '');
  }
  _mark(p, v, min, max) {
    const el = this._q(p + 'mark'); if (v == null || !v) { el.style.opacity = 0; return; }
    el.style.opacity = 1; el.style.transform = `rotate(${(135 + 270 * Math.min(1, Math.max(0, (v - min) / (max - min)))).toFixed(1)}deg)`;
  }

  _render() {
    if (!this._hass || !this._built) return;
    const c = this._c, q = this._q;
    const online = this._st(c.online) ? this._st(c.online).state === 'on' : false;
    const g = this._st(c.grill), gattr = (g && g.attributes) || {};
    const temp = this._val(c.temp), probe = this._val(c.probe);
    const tgt = this._shown('g', this._val(c.target) ?? num(gattr.temperature));
    const ps = this._st(c.probe_target), ptgt = this._shown('p', num(ps && ps.state));
    const powerOn = this._st(c.power) ? this._st(c.power).state === 'on' : false;
    const errs = Object.keys(c.errors).filter(e => this._st(e) && this._st(e).state === 'on');
    q('w').classList.toggle('offline', !online);

    let label = 'Online', cls = 'ok';
    if (!online) { label = 'Offline'; cls = ''; }
    else if (errs.length) { label = errs.length === 1 ? c.errors[errs[0]] + ' error' : errs.length + ' errors'; cls = 'bad'; }
    else if (!powerOn) { label = 'Module off'; cls = ''; }
    else if (temp != null && tgt.v != null) {
      if (temp < tgt.v - 10) { label = 'Heating up'; cls = 'heat'; } else if (temp > tgt.v + 10) { label = 'Cooling down'; cls = 'ok'; } else { label = 'At temp'; cls = 'ok'; }
    }
    const recon = online && (this._down(c.grill) || this._down(c.power));
    if (recon) cls = '';
    q('status').className = 'pill ' + cls; q('st').textContent = recon ? 'Reconnecting…' : tgt.pending || ptgt.pending ? 'Syncing…' : label;

    this._needle('g', temp, c.grill_min, c.grill_max); this._mark('g', tgt.v, c.grill_min, c.grill_max);
    q('gv').textContent = temp == null ? '--' : Math.round(temp) + '°';
    q('gs').textContent = tgt.v == null ? '' : `SET ${Math.round(tgt.v)}°`;
    q('gt').textContent = tgt.v == null ? '--' : Math.round(tgt.v) + '°'; q('gt').classList.toggle('pend', tgt.pending);
    this.shadowRoot.querySelectorAll('[data-a=preset]').forEach(b => b.classList.toggle('on', tgt.v === Number(b.dataset.v)));

    this._needle('p', probe, 0, c.probe_max); this._mark('p', ptgt.v, 0, c.probe_max);
    q('pv').textContent = probe == null ? '--' : Math.round(probe) + '°';
    q('ps').textContent = ptgt.v ? `DONE AT ${Math.round(ptgt.v)}°` : 'NO TARGET';
    q('pt').textContent = ptgt.v == null ? '--' : Math.round(ptgt.v) + '°'; q('pt').classList.toggle('pend', ptgt.pending);

    const arm = k => this._armed && this._armed.key === k && Date.now() < this._armed.until;
    const pr = this._st(c.prime) && this._st(c.prime).state === 'on';
    const bp = q('bpower'), bq = q('bprime');
    bp.className = 'btn' + (arm('power') ? ' arm' : powerOn ? ' on' : ''); bp.lastElementChild.textContent = arm('power') ? 'Tap to confirm' : powerOn ? 'Turn off' : 'Turn on';
    bq.className = 'btn' + (arm('prime') ? ' arm' : pr ? ' on' : ''); bq.lastElementChild.textContent = arm('prime') ? 'Tap to confirm' : pr ? 'Stop priming' : 'Prime auger';
    q('errs').innerHTML = errs.map(e => `<span class="err" data-e="${e}">${ESC(c.errors[e])}</span>`).join('');
    const act = gattr.hvac_action; q('act').textContent = !online ? '--' : act === 'heating' ? 'Heating' : act === 'fan' ? 'Fan' : act ? act[0].toUpperCase() + act.slice(1) : (g ? g.state : '--');
    const w = this._st(c.weather); q('wx').textContent = w ? `${Math.round(num(w.attributes.temperature) ?? 0)}° ${String(w.state).replace(/-/g, ' ')}${w.attributes.wind_speed != null ? ' · ' + Math.round(w.attributes.wind_speed) + 'mph' : ''}` : '--';
    const lu = g && g.last_updated ? Math.max(0, Math.round((Date.now() - Date.parse(g.last_updated)) / 1000)) : null;
    q('upd').textContent = lu == null ? '--' : lu < 90 ? `${lu}s ago` : `${Math.round(lu / 60)}m ago`;
    this.shadowRoot.querySelectorAll('[data-a=range]').forEach(b => b.classList.toggle('on', Number(b.dataset.v) === this._hours));
    q('lg').textContent = temp == null ? '' : Math.round(temp) + '°'; q('lp').textContent = probe == null ? '' : Math.round(probe) + '°';
  }

  async _loadHistory() {
    const h = this._hass, c = this._c; if (!h || this._loading) return; this._loading = true;
    try {
      const end = new Date(), start = new Date(end - this._hours * 3600000);
      const ids = [c.temp, c.probe, c.target];
      const res = await h.callWS({ type: 'history/history_during_period', start_time: start.toISOString(), end_time: end.toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      const conv = id => ((res && res[id]) || []).map(p => { const t = p.lu != null ? p.lu * 1000 : Date.parse(p.last_updated || p.last_changed); return [t, num(p.s != null ? p.s : p.state)]; }).filter(p => p[1] != null && Number.isFinite(p[0]));
      this._hist = { temp: conv(c.temp), probe: conv(c.probe), target: conv(c.target), start: start.getTime(), end: end.getTime() };
      this._chart(); this._render();
    } catch (e) { this._q('chart').innerHTML = '<div class="empty">History unavailable</div>'; }
    this._loading = false;
  }

  _chart() {
    const d = this._hist, box = this._q('chart'); if (!d) return;
    const all = [...d.temp, ...d.probe].map(p => p[1]);
    if (all.length < 2) { box.innerHTML = '<div class="empty">No data for this range</div>'; this._q('xl').innerHTML = ''; return; }
    const tg = d.target.map(p => p[1]);
    const lo = Math.floor((Math.min(...all, ...(tg.length ? [Math.min(...tg)] : [])) - 10) / 10) * 10, hi = Math.ceil((Math.max(...all, ...(tg.length ? [Math.max(...tg)] : [])) + 10) / 10) * 10;
    const X = t => ((t - d.start) / (d.end - d.start)) * 600, Y = v => 200 - ((v - lo) / (hi - lo)) * 200;
    // Average into buckets (about 10 min at 6h, scaled with the range) so a reading every few seconds does not draw as noise.
    const span = d.end - d.start, bucket = Math.max(60000, span / 34);
    const avg = a => { const m = new Map(); a.forEach(([t, v]) => { const k = Math.floor((t - d.start) / bucket), b = m.get(k) || [0, 0, 0]; b[0] += t; b[1] += v; b[2]++; m.set(k, b); });
      const o = [...m.keys()].sort((x, y) => x - y).map(k => { const b = m.get(k); return [b[0] / b[2], b[1] / b[2]]; });
      if (a.length) o.push(a[a.length - 1]); return o; };
    const smooth = pts => { let p = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c2 = pts[i + 1], e = pts[i + 2] || c2;
        const y1 = Math.min(200, Math.max(0, b[1] + (c2[1] - a[1]) / 6)), y2 = Math.min(200, Math.max(0, c2[1] - (e[1] - b[1]) / 6));
        p += `C${(b[0] + (c2[0] - a[0]) / 6).toFixed(1)} ${y1.toFixed(1)} ${(c2[0] - (e[0] - b[0]) / 6).toFixed(1)} ${y2.toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}`; }
      return p; };
    const line = (a, col, w, dash, step) => {
      if (step) { if (a.length < 2) return ''; let p = ''; a.forEach((q2, i) => { const x = X(q2[0]).toFixed(1), y = Y(q2[1]).toFixed(1); p += i ? `L${x} ${Y(a[i - 1][1]).toFixed(1)}L${x} ${y}` : `M${x} ${y}`; });
        return `<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="6 5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`; }
      const pts = avg(a).map(q2 => [X(q2[0]), Y(q2[1])]); if (pts.length < 2) return '';
      return `<path d="${smooth(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; };
    const grid = [0, .5, 1].map(f => `<line x1="0" x2="600" y1="${(f * 200).toFixed(0)}" y2="${(f * 200).toFixed(0)}" stroke="#F4E7C5" stroke-opacity=".12" vector-effect="non-scaling-stroke"/>`).join('');
    box.innerHTML = `<svg viewBox="0 0 600 200" preserveAspectRatio="none">${grid}${line(d.target, '#9aa0a6', 2, true, true)}${line(d.probe, '#FFD666', 3)}${line(d.temp, '#FF8A5B', 3)}</svg>` +
      [[0, hi], [50, Math.round((hi + lo) / 2)], [100, lo]].map(([pc, v]) => `<span class="yl" style="top:calc(${pc}% - ${pc === 100 ? 12 : pc === 0 ? 0 : 6}px)">${v}°</span>`).join('');
    this._q('xl').innerHTML = `<span>${fmtClock(d.start)}</span><span>${fmtClock((d.start + d.end) / 2)}</span><span>now</span>`;
  }
}
const MINI_CSS = `
.wrap { padding:0; }
.mini { padding:12px; gap:10px; }
.mini .top { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.mini .title { font-size:1.05rem; color:var(--cream); } .mini .title ha-icon { --mdc-icon-size:22px; }
.mini .pill { padding:4px 10px; font-size:.75rem; }
.mini .dial { max-width:132px; }
.mini .dv { font-size:32px; } .mini .ds { font-size:11px; }
.mini .col { gap:6px; } .mini .col .cap { font-size:.65rem; }
.mini .stepper button { width:38px; height:38px; font-size:1.3rem; }
.mini .stepper .tv { font-size:1.05rem; }
.mini .btn { padding:9px 6px; font-size:.82rem; }
.mini .two { gap:6px; }
`;

// Compact version for the tablet dashboard: both dials, both steppers, power, and a link to the full page.
class PitbossGrillMiniCard extends PitbossGrillCard {
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, rows: 'auto' }; }
  _loadHistory() {}
  _build() {
    this._built = true;
    const c = this._c, r = this.attachShadow({ mode: 'open' });
    const gd = dialSVG('g', c.grill_min, c.grill_max, 100, 50, '#FFD666', '#FF5A36');
    const pd = dialSVG('p', 0, c.probe_max, 50, 25, '#FFE29A', '#FFB020');
    r.innerHTML = `<style>${CSS}${MINI_CSS}</style><ha-card><div class="wrap" id="w"><div class="panel mini">
      <div class="top"><div class="title"><ha-icon icon="mdi:grill"></ha-icon><span>Pit Boss</span></div><div class="pill" id="status"><span class="dot"></span><span id="st"></span></div></div>
      <div class="two">
        <div class="col"><div class="dial" data-e="${c.grill}">${gd}</div>
          <div class="stepper"><button data-a="g-" aria-label="Lower target">&minus;</button><div class="mid"><div class="lbl">SET</div><div class="tv" id="gt">--</div></div><button data-a="g+" aria-label="Raise target">+</button></div></div>
        <div class="col"><div class="dial" data-e="${c.probe}">${pd}</div>
          <div class="stepper"><button data-a="p-" aria-label="Lower probe target">&minus;</button><div class="mid"><div class="lbl">DONE AT</div><div class="tv" id="pt">--</div></div><button data-a="p+" aria-label="Raise probe target">+</button></div></div>
      </div>
      <div class="errs" id="errs"></div>
      <div class="btns"><button class="btn" data-a="power" data-e="${c.power}" id="bpower"><ha-icon icon="mdi:power"></ha-icon><span>Power</span></button><button class="btn" data-a="open"><ha-icon icon="mdi:open-in-new"></ha-icon><span>Full page</span></button></div>
    </div></div></ha-card>`;
    const nul = () => ({ style: {}, dataset: {}, classList: { toggle() {} }, lastElementChild: {}, setAttribute() {} });
    this._q = id => r.getElementById(id) || nul();
    this._wire(r);
  }
  _act(a, v) {
    if (a === 'open') { history.pushState(null, '', this._c.path || '/pitboss-grill'); window.dispatchEvent(new CustomEvent('location-changed')); return; }
    super._act(a, v);
  }
}

if (!customElements.get('pitboss-grill-card')) {
  customElements.define('pitboss-grill-card', PitbossGrillCard);
  customElements.define('pitboss-grill-mini-card', PitbossGrillMiniCard);
  (window.customCards = window.customCards || []).push({ type: 'pitboss-grill-card', name: 'Pit Boss Grill', description: 'Full-page pellet grill control' });
  window.customCards.push({ type: 'pitboss-grill-mini-card', name: 'Pit Boss Grill (mini)', description: 'Compact pellet grill control' });
}
