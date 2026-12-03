// Setpoint changes go through the Pit Boss cloud and take seconds to come back. This keeps the
// value the user asked for on screen (marked pending) and resends it until the grill agrees.
const EXPIRE_MS = 60_000;
const RETRY_MS = 3_000;
const MAX_TRIES = 5;
const VERIFY_AT_MS = [2_000, 4_500, 8_000, 13_000, 20_000, 30_000, 45_000];
const VERIFY_MIN_AGE_MS = 7_000;

export class PendingSetpoints {
  // reader:      EntityReader, used to avoid sending to an entity that is down.
  // readActual:  (key) => the value the grill currently reports for that setpoint.
  // callService: (domain, service, data) => Promise.
  // refresh:     (initial?) => ask the integration to poll the grill now.
  // rerender:    () => repaint the card.
  constructor({ reader, readActual, callService, refresh, rerender }) {
    this.reader = reader;
    this.readActual = readActual;
    this.callService = callService;
    this.refresh = refresh;
    this.rerender = rerender;
    this.items = new Map();
    this.verifyTimers = [];
    this.expireTimer = null;
  }

  // The value to display for `key`, given what the grill currently reports.
  shown(key, actual) {
    const item = this.items.get(key);
    if (!item) return { value: actual, pending: false };
    if (actual === item.value || Date.now() - item.at > EXPIRE_MS) {
      this.discard(key);
      return { value: actual, pending: false };
    }
    return { value: item.value, pending: true };
  }

  // Ask for `value` on `entityId`. `service` is [domain, name, data]. The call is debounced by
  // `delayMs` so rapid stepper taps collapse into one request.
  request(key, { value, entityId, service, delayMs }) {
    this.discard(key);
    const item = { value, at: Date.now(), entityId, service, tries: 0, retry: null, debounce: null };
    this.items.set(key, item);
    item.debounce = setTimeout(() => this.send(key), delayMs);

    clearTimeout(this.expireTimer);
    this.expireTimer = setTimeout(this.rerender, EXPIRE_MS + 500);
    this.rerender();
  }

  // Call once a command succeeds (also for switches): poll the grill and verify the pending values.
  afterChange() {
    this.verifyTimers.forEach(clearTimeout);
    this.verifyTimers = VERIFY_AT_MS.map((ms) => setTimeout(() => this.verify(), ms));
    this.refresh(true);
  }

  send(key) {
    const item = this.items.get(key);
    if (!item) return;
    clearTimeout(item.retry);

    if (this.reader.isDown(item.entityId)) {
      item.retry = setTimeout(() => this.send(key), RETRY_MS);
      return;
    }

    item.tries += 1;
    const [domain, name, data] = item.service;
    this.callService(domain, name, data)
      .then(() => this.afterChange())
      .catch(() => {
        if (item.tries < MAX_TRIES) {
          item.retry = setTimeout(() => this.send(key), RETRY_MS);
        } else if (this.items.get(key) === item) {
          this.discard(key);
          this.rerender();
        }
      });
  }

  // Resend any setpoint the grill still has not taken.
  verify() {
    for (const [key, item] of this.items) {
      const old = Date.now() - item.at > VERIFY_MIN_AGE_MS;
      const unmet = this.readActual(key) !== item.value;
      if (old && unmet && item.tries < MAX_TRIES && !this.reader.isDown(item.entityId)) this.send(key);
    }
    if (this.items.size > 0) this.refresh(false);
  }

  discard(key) {
    const item = this.items.get(key);
    if (!item) return;
    clearTimeout(item.retry);
    clearTimeout(item.debounce);
    this.items.delete(key);
  }

  dispose() {
    for (const key of [...this.items.keys()]) this.discard(key);
    this.verifyTimers.forEach(clearTimeout);
    clearTimeout(this.expireTimer);
  }
}
