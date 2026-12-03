import { renderChart } from './chart.js';
import { ACTIVITY_TILES, buildConfig } from './config.js';
import { updateDial } from './dial.js';
import { EntityReader } from './entities.js';
import { attachGestures } from './gestures.js';
import { PendingSetpoints } from './pending.js';
import { deriveStatus, describeAction } from './status.js';
import { CARD_CSS } from './styles.js';
import { fullTemplate } from './templates.js';
import { clamp, escapeHtml, formatAge, formatDegrees, toNumber } from './util.js';

const HISTORY_REFRESH_MS = 60_000;
const POLL_MS = 30_000;
const ARM_MS = 3_000;
const STEPPER_DEBOUNCE_MS = 700;

// Used when the grill's climate entity does not report its own limits.
const FALLBACK_GRILL = { min: 180, max: 500, step: 5 };
const PROBE_STEP = 5;

export class PitbossGrillCard extends HTMLElement {
  // ---- Home Assistant card API ----

  setConfig(userConfig) {
    this.config = buildConfig(userConfig);
    this.hours = this.config.hours;
    this.history = null;
    this.armed = null;

    this.pending?.dispose();
    this.reader = new EntityReader();
    this.pending = new PendingSetpoints({
      reader: this.reader,
      readActual: (key) => this.readActual(key),
      callService: (domain, name, data) => this.hass.callService(domain, name, data),
      refresh: (initial) => this.refreshGrill(initial),
      rerender: () => this.render(),
    });

    if (!this.root) {
      this.root = this.attachShadow({ mode: 'open' });
      attachGestures(this.root, {
        onAction: (action, value) => this.onAction(action, value),
        onMoreInfo: (entityId) => this.openMoreInfo(entityId),
      });
    }
    this.root.innerHTML = `<style>${this.styles()}</style>${this.template()}`;
    if (this.hass) this.reader.update(this.hass);
  }

  get hass() {
    return this._hass;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    this.reader?.update(hass);
    if (!this.root) return;
    this.render();
    if (first) this.onFirstHass();
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' };
  }

  connectedCallback() {
    this.historyTimer = setInterval(() => this.loadHistory(), HISTORY_REFRESH_MS);
    this.pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') this.refreshGrill(false);
    }, POLL_MS);
    if (this.hass) this.onFirstHass();
  }

  disconnectedCallback() {
    clearInterval(this.historyTimer);
    clearInterval(this.pollTimer);
    clearTimeout(this.armTimer);
    this.pending?.dispose();
  }

  // ---- Hooks for the mini card ----

  styles() {
    return CARD_CSS;
  }

  template() {
    return fullTemplate(this.config);
  }

  // ---- Small DOM helpers. All tolerate elements the current layout does not have. ----

  $(id) {
    return this.root.getElementById(id);
  }

  setText(id, text) {
    const el = this.$(id);
    if (el) el.textContent = text;
  }

  setClass(id, className) {
    const el = this.$(id);
    if (el) el.className = className;
  }

  toggleClass(id, className, on) {
    this.$(id)?.classList.toggle(className, on);
  }

  openMoreInfo(entityId) {
    this.dispatchEvent(
      new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId } }),
    );
  }

  // ---- Talking to the grill ----

  onFirstHass() {
    this.loadHistory();
    this.refreshGrill(true);
  }

  // Ask the integration to poll the grill now. On first load also press "request fast updates".
  refreshGrill(initial) {
    const { config, reader } = this;
    if (!this.hass || reader.isDown(config.grill)) return;

    const entities = [config.grill, config.probe_target].filter((id) => reader.get(id));
    if (entities.length > 0) {
      this.hass.callService('homeassistant', 'update_entity', { entity_id: entities }).catch(() => {});
    }
    const fastUpdates = reader.get(config.fast_updates);
    if (initial && fastUpdates && fastUpdates.state !== 'unavailable') {
      this.hass.callService('button', 'press', { entity_id: config.fast_updates }).catch(() => {});
    }
  }

  // What the grill currently reports for a setpoint key ('grill' | 'probe').
  readActual(key) {
    const { config, reader } = this;
    return key === 'grill'
      ? toNumber(reader.attributes(config.grill).temperature)
      : reader.number(config.probe_target);
  }

  // ---- User actions ----

  onAction(action, value) {
    switch (action) {
      case 'grill-down':
      case 'grill-up':
      case 'preset':
        return this.changeGrillTarget(action, value);
      case 'probe-down':
      case 'probe-up':
        return this.changeProbeTarget(action);
      case 'power':
      case 'prime':
        return this.toggleSwitch(action);
      case 'range':
        return this.setHistoryRange(Number(value));
      default:
        return undefined;
    }
  }

  changeGrillTarget(action, value) {
    const { config, reader, pending } = this;
    const attrs = reader.attributes(config.grill);
    const min = attrs.min_temp || FALLBACK_GRILL.min;
    const max = attrs.max_temp || FALLBACK_GRILL.max;
    const step = attrs.target_temp_step || FALLBACK_GRILL.step;

    const current = pending.shown('grill', this.readActual('grill')).value ?? min;
    const isPreset = action === 'preset';
    const next = isPreset ? Number(value) : clamp(current + (action === 'grill-up' ? step : -step), min, max);

    pending.request('grill', {
      value: next,
      entityId: config.grill,
      service: ['climate', 'set_temperature', { entity_id: config.grill, temperature: next }],
      delayMs: isPreset ? 0 : STEPPER_DEBOUNCE_MS,
    });
  }

  changeProbeTarget(action) {
    const { config, reader, pending } = this;
    const attrs = reader.attributes(config.probe_target);
    const min = attrs.min ?? 0;
    const max = attrs.max ?? 250;

    const current = pending.shown('probe', this.readActual('probe')).value ?? 0;
    const next = clamp(current + (action === 'probe-up' ? PROBE_STEP : -PROBE_STEP), min, max);

    pending.request('probe', {
      value: next,
      entityId: config.probe_target,
      service: ['number', 'set_value', { entity_id: config.probe_target, value: next }],
      delayMs: STEPPER_DEBOUNCE_MS,
    });
  }

  // Power and prime need a second tap within ARM_MS, so a stray touch cannot light the grill.
  toggleSwitch(which) {
    const entityId = this.config[which];
    const confirmed = this.armed?.which === which && Date.now() < this.armed.until;

    if (confirmed) {
      this.armed = null;
      if (!this.reader.isDown(entityId)) {
        const service = this.reader.get(entityId)?.state === 'on' ? 'turn_off' : 'turn_on';
        this.hass
          .callService('switch', service, { entity_id: entityId })
          .then(() => this.pending.afterChange())
          .catch(() => {});
      }
    } else {
      this.armed = { which, until: Date.now() + ARM_MS };
      clearTimeout(this.armTimer);
      this.armTimer = setTimeout(() => {
        this.armed = null;
        this.render();
      }, ARM_MS + 100);
    }
    this.render();
  }

  setHistoryRange(hours) {
    this.hours = hours;
    this.loadHistory();
    this.render();
  }

  // ---- Cook history ----

  async loadHistory() {
    if (!this.hass) return;
    if (this.loadingHistory) {
      this.historyOutdated = true;
      return;
    }
    this.loadingHistory = true;

    const { config } = this;
    try {
      const end = new Date();
      const start = new Date(end - this.hours * 3_600_000);
      const entityIds = [config.temp, config.probe, config.target];
      const response = await this.hass.callWS({
        type: 'history/history_during_period',
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        entity_ids: entityIds,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });

      const series = (id) =>
        (response?.[id] ?? [])
          // Minimal responses use `lu` (seconds) and `s`; fall back to the long field names.
          .map((p) => [
            p.lu != null ? p.lu * 1000 : Date.parse(p.last_updated || p.last_changed),
            toNumber(p.s != null ? p.s : p.state),
          ])
          .filter(([t, v]) => v != null && Number.isFinite(t));

      this.history = {
        temp: series(config.temp),
        probe: series(config.probe),
        target: series(config.target),
        start: start.getTime(),
        end: end.getTime(),
      };
      this.drawChart();
      this.render();
    } catch {
      const chart = this.$('chart');
      if (chart) chart.innerHTML = '<div class="empty">History unavailable</div>';
    } finally {
      this.loadingHistory = false;
      if (this.historyOutdated) {
        this.historyOutdated = false;
        this.loadHistory();
      }
    }
  }

  drawChart() {
    const chart = this.$('chart');
    if (!chart || !this.history) return;
    const rendered = renderChart(this.history);
    if (!rendered) {
      chart.innerHTML = '<div class="empty">No data for this range</div>';
      this.$('chart-times').innerHTML = '';
      return;
    }
    chart.innerHTML = rendered.plot + rendered.axisY;
    this.$('chart-times').innerHTML = rendered.axisX;
  }

  // ---- Painting ----

  render() {
    if (!this.hass || !this.root) return;
    const { config, reader, pending } = this;

    const online = reader.isOn(config.online);
    const powerOn = reader.isOn(config.power);
    const primeOn = reader.isOn(config.prime);
    const grillState = reader.get(config.grill);
    const grillAttrs = grillState?.attributes ?? {};

    const temp = reader.number(config.temp);
    const probeTemp = reader.number(config.probe);
    const grillTarget = pending.shown('grill', reader.number(config.target) ?? toNumber(grillAttrs.temperature));
    const probeTarget = pending.shown('probe', reader.number(config.probe_target));
    const errorIds = Object.keys(config.errors).filter((id) => reader.isOn(id));

    this.toggleClass('wrap', 'offline', !online);
    this.paintStatus({ online, powerOn, temp, grillTarget, probeTarget, errorIds });
    this.paintDials({ temp, probeTemp, grillTarget, probeTarget });
    this.paintControls({ powerOn, primeOn, errorIds });
    this.paintActivity();
    this.paintInfo({ online, grillState, grillAttrs });
    this.paintHistoryControls({ temp, probeTemp });
  }

  paintStatus({ online, powerOn, temp, grillTarget, probeTarget, errorIds }) {
    const { config, reader } = this;
    const { label, tone } = deriveStatus({
      online,
      errorLabels: errorIds.map((id) => config.errors[id]),
      powerOn,
      temp,
      target: grillTarget.value,
      reconnecting: online && (reader.isDown(config.grill) || reader.isDown(config.power)),
      syncing: grillTarget.pending || probeTarget.pending,
    });
    this.setClass('status', `pill ${tone}`.trim());
    this.setText('status-text', label);
  }

  paintDials({ temp, probeTemp, grillTarget, probeTarget }) {
    const { config } = this;

    updateDial(this.root, 'g', { value: temp, setpoint: grillTarget.value, min: config.grill_min, max: config.grill_max });
    this.setText('gv', formatDegrees(temp));
    this.setText('gs', grillTarget.value == null ? '' : `SET ${formatDegrees(grillTarget.value)}`);
    this.setText('gt', formatDegrees(grillTarget.value));
    this.toggleClass('gt', 'pend', grillTarget.pending);
    this.root.querySelectorAll('[data-action=preset]').forEach((chip) => {
      chip.classList.toggle('on', grillTarget.value === Number(chip.dataset.value));
    });

    updateDial(this.root, 'p', { value: probeTemp, setpoint: probeTarget.value, min: 0, max: config.probe_max });
    this.setText('pv', formatDegrees(probeTemp));
    this.setText('ps', probeTarget.value ? `DONE AT ${formatDegrees(probeTarget.value)}` : 'NO TARGET');
    this.setText('pt', formatDegrees(probeTarget.value));
    this.toggleClass('pt', 'pend', probeTarget.pending);
  }

  paintControls({ powerOn, primeOn, errorIds }) {
    const { config } = this;
    const isArmed = (which) => this.armed?.which === which && Date.now() < this.armed.until;
    const buttonState = (which, on) => (isArmed(which) ? ' arm' : on ? ' on' : '');

    this.setClass('btn-power', `btn${buttonState('power', powerOn)}`);
    this.setButtonLabel('btn-power', isArmed('power') ? 'Tap to confirm' : powerOn ? 'Turn off' : 'Turn on');

    this.setClass('btn-prime', `btn${buttonState('prime', primeOn)}`);
    this.setButtonLabel('btn-prime', isArmed('prime') ? 'Tap to confirm' : primeOn ? 'Stop priming' : 'Prime auger');

    const errors = this.$('errs');
    if (errors) {
      errors.innerHTML = errorIds
        .map((id) => `<span class="err" data-entity="${escapeHtml(id)}">${escapeHtml(config.errors[id])}</span>`)
        .join('');
    }
  }

  // Buttons are an icon followed by a label span; only the label changes.
  setButtonLabel(id, label) {
    const span = this.$(id)?.lastElementChild;
    if (span) span.textContent = label;
  }

  // Auger, fan and igniter tiles: lit while running, dim while idle, hidden if the entity is absent.
  paintActivity() {
    const { config, reader } = this;
    for (const tile of ACTIVITY_TILES) {
      const el = this.$(`act-${tile.key}`);
      if (!el) continue;
      const state = reader.get(config[tile.entity]);
      el.hidden = !state;
      if (!state) continue;

      const running = state.state === 'on';
      const known = state.state === 'on' || state.state === 'off';
      el.classList.toggle('on', running);
      this.setText(`act-${tile.key}-state`, running ? 'On' : known ? 'Off' : '--');
    }
  }

  paintInfo({ online, grillState, grillAttrs }) {
    const { config, reader } = this;

    this.setText('action', describeAction(online, grillAttrs.hvac_action, grillState?.state));

    const weather = reader.get(config.weather);
    if (weather) {
      const { temperature, wind_speed: wind, wind_speed_unit: windUnit } = weather.attributes;
      const sky = String(weather.state).replace(/-/g, ' ');
      const windText = wind != null ? ` · ${Math.round(wind)}${windUnit ?? 'mph'}` : '';
      this.setText('weather', `${Math.round(toNumber(temperature) ?? 0)}° ${sky}${windText}`);
    } else {
      this.setText('weather', '--');
    }

    const updatedAt = grillState?.last_updated;
    this.setText(
      'updated',
      updatedAt ? formatAge(Math.max(0, Math.round((Date.now() - Date.parse(updatedAt)) / 1000))) : '--',
    );
  }

  paintHistoryControls({ temp, probeTemp }) {
    this.root.querySelectorAll('[data-action=range]').forEach((chip) => {
      chip.classList.toggle('on', Number(chip.dataset.value) === this.hours);
    });
    this.setText('legend-grill', temp == null ? '' : formatDegrees(temp));
    this.setText('legend-probe', probeTemp == null ? '' : formatDegrees(probeTemp));
  }
}
