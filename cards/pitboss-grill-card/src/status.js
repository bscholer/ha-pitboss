// Within this many degrees of the setpoint the grill counts as "at temp".
const AT_TEMP_BAND = 10;

// Returns the status pill's label and tone ('ok' | 'heat' | 'bad' | '' for neutral).
export function deriveStatus({ online, errorLabels, powerOn, temp, target, reconnecting, syncing }) {
  let label = 'Online';
  let tone = 'ok';

  if (!online) {
    label = 'Offline';
    tone = '';
  } else if (errorLabels.length > 0) {
    label = errorLabels.length === 1 ? `${errorLabels[0]} error` : `${errorLabels.length} errors`;
    tone = 'bad';
  } else if (!powerOn) {
    label = 'Module off';
    tone = '';
  } else if (temp != null && target != null) {
    if (temp < target - AT_TEMP_BAND) {
      label = 'Heating up';
      tone = 'heat';
    } else if (temp > target + AT_TEMP_BAND) {
      label = 'Cooling down';
    } else {
      label = 'At temp';
    }
  }

  if (reconnecting) return { label: 'Reconnecting…', tone: '' };
  if (syncing) return { label: 'Syncing…', tone };
  return { label, tone };
}

// What the grill's climate entity says it is doing, as a short label.
export function describeAction(online, hvacAction, climateState) {
  if (!online) return '--';
  if (hvacAction === 'heating') return 'Heating';
  if (hvacAction === 'fan') return 'Fan';
  if (hvacAction) return hvacAction.charAt(0).toUpperCase() + hvacAction.slice(1);
  return climateState ?? '--';
}
