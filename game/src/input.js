// Mouse and keyboard, translated into game actions. Coordinates arrive in
// client pixels and leave in the frame's logical 1280x820 space.
import { VIEW_W, VIEW_H, panelAt, buttonAt, buttonsFor } from './layout.js';

/**
 * Wire pointer and keyboard events on `canvas` to `onAction(action)`, where
 * action is one of:
 *   {type:'button', id}        a HUD or card button was clicked
 *   {type:'panel', side, x, y} a picture was clicked (panel coordinates)
 *   {type:'key', key}          h / r / p / escape / enter / space
 *   {type:'hover', x, y}       pointer moved (logical coordinates)
 */
export function attachInput(canvas, game, onAction) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toLogical(event);
    onAction({ type: 'hover', x, y });
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toLogical(event);
    const button = buttonAt(buttonsFor(game.screen, game), x, y);
    if (button) {
      onAction({ type: 'button', id: button.id });
      return;
    }
    const panel = panelAt(x, y);
    if (panel) onAction({ type: 'panel', side: panel.side, x: panel.x, y: panel.y });
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['h', 'r', 'p', 'escape', 'enter', ' '].includes(key)) {
      if (key === ' ') event.preventDefault();
      onAction({ type: 'key', key: key === ' ' ? 'space' : key });
    }
  });
}

/** True when the pointer is over a button (for the pointer cursor). */
export function overButton(game, mouse) {
  return Boolean(mouse && buttonAt(buttonsFor(game.screen, game), mouse.x, mouse.y));
}
