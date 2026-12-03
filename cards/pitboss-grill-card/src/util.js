const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export const escapeHtml = (value) => String(value).replace(/[&<>"]/g, (ch) => HTML_ESCAPES[ch]);

export const toNumber = (value) => {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));

export const formatClock = (ms) =>
  new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const formatAge = (seconds) =>
  seconds < 90 ? `${seconds}s ago` : `${Math.round(seconds / 60)}m ago`;

export const formatDegrees = (value) => (value == null ? '--' : `${Math.round(value)}°`);

