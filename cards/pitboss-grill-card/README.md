# Pit Boss grill cards

Two Lovelace cards for the PitBoss integration.

- `custom:pitboss-grill-card` is the full-page card: grill and probe dials with steppers and presets, power and prime buttons, auger / fan / igniter status, error chips, weather, and a cook history chart.
- `custom:pitboss-grill-mini-card` is the compact tablet version, with no chart and a button through to the full page.

Tap any value to open its more-info dialog. Power and prime take two taps within three seconds, so a stray touch cannot start the grill.

## Install

Copy `pitboss-grill-card.js` to `/config/www/` on the Home Assistant host, then add a dashboard resource: URL `/local/pitboss-grill-card.js`, type `JavaScript module`.

## Configuration

Every option is optional. The entity defaults match the author's grill, so **set the ones that differ on yours**.

```yaml
type: custom:pitboss-grill-card
title: Pit Boss
grill: climate.my_grill_temperature
power: switch.my_grill_module_power
auger: binary_sensor.my_grill_auger
fan: binary_sensor.my_grill_fan
igniter: binary_sensor.my_grill_igniter
```

| Option | Default | What it is |
| --- | --- | --- |
| `title` | `Pit Boss` | Heading text. |
| `path` | `/pitboss-grill` | Dashboard path the mini card's "Full page" button opens. |
| `grill` | `climate.backyard_smokey_grill_temperature` | The grill's climate entity; sets the target. |
| `probe_target` | `number.backyard_smokey_probe_1_target` | Probe target number. |
| `online` | `binary_sensor.smokey_online` | On when the grill is reachable. |
| `power`, `prime` | `switch.backyard_smokey_module_power`, `switch.backyard_smokey_prime` | Power and primer switches. |
| `fast_updates` | `button.backyard_smokey_request_fast_updates` | Pressed once when the card loads. |
| `weather` | `weather.forecast_home` | Shown in the info row. |
| `temp`, `probe`, `target` | `sensor.smokey_*_steady` | Readings for the dials and history chart. |
| `auger`, `fan`, `igniter` | `binary_sensor.backyard_smokey_auger`, `..._fan`, `..._igniter` | Hardware status tiles. A tile is hidden when its entity does not exist. |
| `errors` | the grill's error binary sensors | Map of entity ID to the label shown when it is on. Replaces the default map. |
| `presets` | `[225, 250, 275, 300, 350, 400]` | Target temperature chips. |
| `hours` | `6` | Initial history range (1, 3, 6, 12 or 24). |
| `grill_min`, `grill_max`, `probe_max` | `100`, `500`, `250` | Dial scales. |

## Developing

The source is in `src/`; `pitboss-grill-card.js` is the bundled, minified output and is committed so it can be copied straight to `/config/www/`.

```sh
npm install
npm test        # unit tests for the status, chart and layout logic
npm run build   # rebuild pitboss-grill-card.js after changing src/
```

| File | Role |
| --- | --- |
| `config.js` | Defaults and the hardware tile list. |
| `entities.js` | Reads entity state and rides out short "unavailable" blips. |
| `pending.js` | Holds a requested setpoint on screen and resends it until the grill agrees. |
| `status.js`, `chart.js`, `dial.js` | Pure logic and SVG for the status pill, history chart and gauges. |
| `templates.js`, `styles.js` | Markup and CSS. |
| `card.js`, `mini-card.js`, `index.js` | The card elements and their registration. |
