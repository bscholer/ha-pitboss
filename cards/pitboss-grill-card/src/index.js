import { PitbossGrillCard } from './card.js';
import { PitbossGrillMiniCard } from './mini-card.js';

if (!customElements.get('pitboss-grill-card')) {
  customElements.define('pitboss-grill-card', PitbossGrillCard);
  customElements.define('pitboss-grill-mini-card', PitbossGrillMiniCard);

  window.customCards = window.customCards || [];
  window.customCards.push(
    { type: 'pitboss-grill-card', name: 'Pit Boss Grill', description: 'Full-page pellet grill control' },
    { type: 'pitboss-grill-mini-card', name: 'Pit Boss Grill (mini)', description: 'Compact pellet grill control' },
  );
}
