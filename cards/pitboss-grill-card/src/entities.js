import { toNumber } from './util.js';

// The Pit Boss cloud re-authenticates every so often and its entities flip to "unavailable"
// for a few seconds. Within this window we keep showing the last good value instead.
const STALE_GRACE_MS = 3 * 60 * 1000;

const isUsable = (state) => state.state !== 'unavailable' && state.state !== 'unknown';

export class EntityReader {
  constructor() {
    this.hass = null;
    this.lastGood = new Map();
  }

  update(hass) {
    this.hass = hass;
  }

  exists(id) {
    return Boolean(this.hass?.states[id]);
  }

  // The entity's state, or its last good state while it is briefly unavailable.
  get(id) {
    const state = this.hass?.states[id];
    if (!state) return undefined;
    if (isUsable(state)) {
      this.lastGood.set(id, { state, at: Date.now() });
      return state;
    }
    const good = this.lastGood.get(id);
    if (good && Date.now() - good.at < STALE_GRACE_MS) return { ...good.state, stale: true };
    return state;
  }

  // True when the entity is missing or unavailable right now, ignoring the grace window.
  isDown(id) {
    const state = this.hass?.states[id];
    return !state || state.state === 'unavailable';
  }

  isOn(id) {
    return this.get(id)?.state === 'on';
  }

  number(id) {
    const state = this.get(id);
    return state ? toNumber(state.state) : null;
  }

  attributes(id) {
    return this.get(id)?.attributes ?? {};
  }
}
