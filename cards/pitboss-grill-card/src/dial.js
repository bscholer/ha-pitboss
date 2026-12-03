import { clamp } from './util.js';

// The gauge is a 270 degree ring in a 200x200 viewBox, opening at the bottom.
const CENTER = 100;
const ARC_RADIUS = 72;
const START_DEG = 135;
const SWEEP_DEG = 270;
const TICK_INNER = 86;
const TICK_MINOR = 90;
const TICK_MAJOR = 93;

const polar = (radius, deg) => {
  const rad = (deg * Math.PI) / 180;
  return [CENTER + radius * Math.cos(rad), CENTER + radius * Math.sin(rad)];
};

const fraction = (value, min, max) => clamp((value - min) / (max - min), 0, 1);
const angleFor = (value, min, max) => START_DEG + SWEEP_DEG * fraction(value, min, max);

export function arcPath(radius, fromDeg, toDeg) {
  const [x0, y0] = polar(radius, fromDeg);
  const [x1, y1] = polar(radius, toDeg);
  const largeArc = toDeg - fromDeg > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${radius} ${radius} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

const tickMarks = ({ min, max, majorStep, minorStep }) => {
  let marks = '';
  for (let value = min; value <= max + 0.001; value += minorStep) {
    const steps = (value - min) / majorStep;
    const isMajor = Math.abs(steps - Math.round(steps)) < 0.001;
    const deg = angleFor(value, min, max);
    const [x0, y0] = polar(TICK_INNER, deg);
    const [x1, y1] = polar(isMajor ? TICK_MAJOR : TICK_MINOR, deg);
    marks +=
      `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" ` +
      `stroke="#F4E7C5" stroke-opacity="${isMajor ? 0.55 : 0.25}" stroke-width="${isMajor ? 1.6 : 1}"/>`;
  }
  return marks;
};

// Markup for one gauge. `id` prefixes the element IDs that `updateDial` and the card address:
// `${id}arc`, `${id}mark`, `${id}v` (big value) and `${id}s` (caption under it).
export function dialSvg({ id, min, max, majorStep, minorStep, colors: [from, to] }) {
  return `<svg viewBox="0 0 200 200">
    <defs>
      <linearGradient id="${id}grad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <path d="${arcPath(ARC_RADIUS, START_DEG, START_DEG + SWEEP_DEG)}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="12" stroke-linecap="round"/>
    <path id="${id}arc" fill="none" stroke="url(#${id}grad)" stroke-width="12" stroke-linecap="round"/>
    ${tickMarks({ min, max, majorStep, minorStep })}
    <g id="${id}mark" class="rot"><line x1="160" y1="100" x2="186" y2="100" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
    <text id="${id}v" x="100" y="108" class="dv" text-anchor="middle">--</text>
    <text id="${id}s" x="100" y="128" class="ds" text-anchor="middle"></text>
  </svg>`;
}

// Move the value arc and the setpoint marker. Missing values clear them.
export function updateDial(root, id, { value, setpoint, min, max }) {
  const arc = root.getElementById(`${id}arc`);
  const mark = root.getElementById(`${id}mark`);

  if (arc) {
    const filled = value == null ? 0 : fraction(value, min, max);
    arc.setAttribute('d', filled > 0.005 ? arcPath(ARC_RADIUS, START_DEG, START_DEG + SWEEP_DEG * filled) : '');
  }
  if (mark) {
    const hasSetpoint = Boolean(setpoint);
    mark.style.opacity = hasSetpoint ? 1 : 0;
    if (hasSetpoint) mark.style.transform = `rotate(${angleFor(setpoint, min, max).toFixed(1)}deg)`;
  }
}
