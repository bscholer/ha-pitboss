const HOLD_MS = 500;

// Wire tap and long-press handling onto a card's shadow root.
//   [data-action]  runs onAction(action, value) on tap.
//   [data-entity]  opens that entity's more-info dialog on a long press, or on a tap when the
//                  element has no data-action.
export function attachGestures(root, { onAction, onMoreInfo }) {
  let holdTimer = null;
  let held = false;
  const cancelHold = () => clearTimeout(holdTimer);

  root.addEventListener('pointerdown', (event) => {
    const target = event.target.closest('[data-entity]');
    held = false;
    cancelHold();
    if (!target) return;
    holdTimer = setTimeout(() => {
      held = true;
      onMoreInfo(target.dataset.entity);
    }, HOLD_MS);
  });

  ['pointerup', 'pointercancel', 'pointerleave', 'scroll'].forEach((type) =>
    root.addEventListener(type, cancelHold, true),
  );

  // A long press would otherwise also open the browser's context menu.
  root.addEventListener('contextmenu', (event) => {
    if (event.target.closest('[data-entity]')) event.preventDefault();
  });

  root.addEventListener('click', (event) => {
    if (held) {
      held = false;
      return;
    }
    const action = event.target.closest('[data-action]');
    if (action) {
      onAction(action.dataset.action, action.dataset.value);
      return;
    }
    const entity = event.target.closest('[data-entity]');
    if (entity) onMoreInfo(entity.dataset.entity);
  });
}
