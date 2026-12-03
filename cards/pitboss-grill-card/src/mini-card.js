import { PitbossGrillCard } from './card.js';
import { CARD_CSS, MINI_CSS } from './styles.js';
import { miniTemplate } from './templates.js';

// Compact tablet variant: dials, steppers, power, and a button through to the full page.
export class PitbossGrillMiniCard extends PitbossGrillCard {
  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return { columns: 12, rows: 'auto' };
  }

  styles() {
    return CARD_CSS + MINI_CSS;
  }

  template() {
    return miniTemplate(this.config);
  }

  // The mini card has no chart.
  loadHistory() {}

  onAction(action, value) {
    if (action === 'open') {
      window.history.pushState(null, '', this.config.path);
      window.dispatchEvent(new CustomEvent('location-changed'));
      return undefined;
    }
    return super.onAction(action, value);
  }
}
