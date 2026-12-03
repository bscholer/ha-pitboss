import { ACTIVITY_TILES, HISTORY_RANGES_HOURS } from './config.js';
import { dialSvg } from './dial.js';
import { escapeHtml as esc } from './util.js';

const GRILL_COLORS = ['#FFD666', '#FF5A36'];
const PROBE_COLORS = ['#FFE29A', '#FFB020'];

const stepper = ({ entity, action, label, valueId, noun }) => `
  <div class="stepper">
    <button data-action="${action}-down" data-entity="${esc(entity)}" aria-label="Lower ${noun}">&minus;</button>
    <div class="mid" data-entity="${esc(entity)}"><div class="lbl">${label}</div><div class="tv" id="${valueId}">--</div></div>
    <button data-action="${action}-up" data-entity="${esc(entity)}" aria-label="Raise ${noun}">+</button>
  </div>`;

const column = ({ caption, icon, dialEntity, dial, stepperHtml }) => `
  <div class="col">
    ${caption ? `<div class="cap"><ha-icon icon="${icon}"></ha-icon>${caption}</div>` : ''}
    <div class="dial" data-entity="${esc(dialEntity)}">${dial}</div>
    ${stepperHtml}
  </div>`;

// `compact` selects the mini card's denser dial ticks and drops the column captions.
const dialColumns = (config, compact) => {
  const grill = dialSvg({
    id: 'g', min: config.grill_min, max: config.grill_max,
    majorStep: 100, minorStep: compact ? 50 : 25, colors: GRILL_COLORS,
  });
  const probe = dialSvg({
    id: 'p', min: 0, max: config.probe_max,
    majorStep: 50, minorStep: compact ? 25 : 10, colors: PROBE_COLORS,
  });
  return `
    <div class="two">
      ${column({
        caption: compact ? '' : 'GRILL', icon: 'mdi:fire', dialEntity: config.grill, dial: grill,
        stepperHtml: stepper({ entity: config.grill, action: 'grill', label: 'SET', valueId: 'gt', noun: 'target' }),
      })}
      ${column({
        caption: compact ? '' : 'PROBE', icon: 'mdi:thermometer-probe', dialEntity: config.probe, dial: probe,
        stepperHtml: stepper({ entity: config.probe_target, action: 'probe', label: 'DONE AT', valueId: 'pt', noun: 'probe target' }),
      })}
    </div>`;
};

const statusPill = (config) =>
  `<div class="pill" id="status" data-entity="${esc(config.online)}"><span class="dot"></span><span id="status-text"></span></div>`;

const titleBlock = (config) =>
  `<div class="title"><ha-icon icon="mdi:grill"></ha-icon><span>${esc(config.title)}</span></div>`;

const powerButton = (config) =>
  `<button class="btn" id="btn-power" data-action="power" data-entity="${esc(config.power)}"><ha-icon icon="mdi:power"></ha-icon><span>Power</span></button>`;

const primeButton = (config) =>
  `<button class="btn" id="btn-prime" data-action="prime" data-entity="${esc(config.prime)}"><ha-icon icon="mdi:download"></ha-icon><span>Prime</span></button>`;

// One tile each for auger, fan and igniter. The card hides tiles whose entity does not exist.
const activityTiles = (config) => `
  <div class="acts">
    ${ACTIVITY_TILES.map(
      (tile) => `
      <div class="act ${tile.key}" id="act-${tile.key}" data-entity="${esc(config[tile.entity])}" hidden>
        <ha-icon icon="${tile.icon}"></ha-icon>
        <div><span class="k">${tile.label}</span><span class="v" id="act-${tile.key}-state">--</span></div>
      </div>`,
    ).join('')}
  </div>`;

export const fullTemplate = (config) => `
  <ha-card><div class="wrap" id="wrap">
    <header>${titleBlock(config)}${statusPill(config)}</header>
    <div class="grid">
      <section class="panel dials">
        ${dialColumns(config, false)}
        <div class="presets">
          ${config.presets.map((deg) => `<button class="chip" data-action="preset" data-value="${deg}">${deg}&deg;</button>`).join('')}
        </div>
      </section>
      <div class="side">
        <section class="panel">
          <div class="btns">${powerButton(config)}${primeButton(config)}</div>
          <div class="errs" id="errs"></div>
          ${activityTiles(config)}
          <div class="info">
            <span data-entity="${esc(config.grill)}"><ha-icon icon="mdi:fan"></ha-icon><b id="action">--</b></span>
            <span data-entity="${esc(config.weather)}"><ha-icon icon="mdi:weather-partly-cloudy"></ha-icon><b id="weather">--</b></span>
            <span data-entity="${esc(config.grill)}"><ha-icon icon="mdi:update"></ha-icon><b id="updated">--</b></span>
          </div>
        </section>
        <section class="panel full chartpanel">
          <div class="hd">
            <h3>Cook history</h3>
            <div class="ranges">
              ${HISTORY_RANGES_HOURS.map((h) => `<button class="chip" data-action="range" data-value="${h}">${h}h</button>`).join('')}
            </div>
          </div>
          <div class="chart" id="chart"></div><div class="xl" id="chart-times"></div>
          <div class="legend">
            <span style="--c:#FF8A5B" data-entity="${esc(config.temp)}">GRILL <b id="legend-grill"></b></span>
            <span style="--c:#FFD666" data-entity="${esc(config.probe)}">PROBE <b id="legend-probe"></b></span>
            <span style="--c:#9aa0a6" data-entity="${esc(config.target)}">TARGET</span>
          </div>
        </section>
      </div>
    </div>
  </div></ha-card>`;

export const miniTemplate = (config) => `
  <ha-card><div class="wrap" id="wrap"><div class="panel mini">
    <div class="top">${titleBlock(config)}${statusPill(config)}</div>
    ${dialColumns(config, true)}
    <div class="errs" id="errs"></div>
    ${activityTiles(config)}
    <div class="btns">
      ${powerButton(config)}
      <button class="btn" data-action="open"><ha-icon icon="mdi:open-in-new"></ha-icon><span>Full page</span></button>
    </div>
  </div></div></ha-card>`;
