// Entity IDs default to the ones on the author's grill. Override any of them in the card YAML.
export const DEFAULT_CONFIG = {
  title: 'Pit Boss',
  // Where the mini card's "Full page" button navigates.
  path: '/pitboss-grill',

  // Core controls and readings.
  grill: 'climate.backyard_smokey_grill_temperature',
  probe_target: 'number.backyard_smokey_probe_1_target',
  online: 'binary_sensor.smokey_online',
  power: 'switch.backyard_smokey_module_power',
  prime: 'switch.backyard_smokey_prime',
  fast_updates: 'button.backyard_smokey_request_fast_updates',
  weather: 'weather.forecast_home',

  // Sensors the dials and history chart read. These smooth over the grill's jumpy raw readings.
  temp: 'sensor.smokey_grill_temp_steady',
  probe: 'sensor.smokey_probe_1_steady',
  target: 'sensor.smokey_target_steady',

  // Live hardware state. A tile is hidden when its entity does not exist.
  auger: 'binary_sensor.backyard_smokey_auger',
  fan: 'binary_sensor.backyard_smokey_fan',
  igniter: 'binary_sensor.backyard_smokey_igniter',

  // Error binary sensors and the label shown for each when on.
  errors: {
    'binary_sensor.backyard_smokey_no_pellets': 'No pellets',
    'binary_sensor.backyard_smokey_auger_error': 'Auger',
    'binary_sensor.backyard_smokey_fan_error': 'Fan',
    'binary_sensor.backyard_smokey_high_temperature_error': 'High temp',
    'binary_sensor.backyard_smokey_igniter_error': 'Igniter',
    'binary_sensor.backyard_smokey_probe_1_error': 'Probe 1',
    'binary_sensor.backyard_smokey_probe_2_error': 'Probe 2',
    'binary_sensor.backyard_smokey_startup_error': 'Startup',
  },

  presets: [225, 250, 275, 300, 350, 400],
  hours: 6,
  grill_min: 100,
  grill_max: 500,
  probe_max: 250,
};

// The hardware tiles, in display order. `entity` names the config key holding the entity ID.
export const ACTIVITY_TILES = [
  { key: 'auger', entity: 'auger', label: 'Auger', icon: 'mdi:screw-lag' },
  { key: 'fan', entity: 'fan', label: 'Fan', icon: 'mdi:fan' },
  { key: 'igniter', entity: 'igniter', label: 'Igniter', icon: 'mdi:flash' },
];

export const HISTORY_RANGES_HOURS = [1, 3, 6, 12, 24];

export const buildConfig = (userConfig) => ({ ...DEFAULT_CONFIG, ...userConfig });
