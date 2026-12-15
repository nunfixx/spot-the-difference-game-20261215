// Fixed logical layout for the whole frame: a HUD bar on top, two picture
// panels side by side, and a message strip along the bottom. The canvas is
// scaled to fit the window, but every coordinate in the game is in this
// 1280x820 space.
import { PANEL_W, PANEL_H } from './scene-kit.js';

export const VIEW_W = 1280;
export const VIEW_H = 820;
export const HUD_H = 96;
export const PANEL_Y = 116;
export const PANEL_LEFT = { x: 28, y: PANEL_Y, w: PANEL_W, h: PANEL_H };
export const PANEL_RIGHT = { x: VIEW_W - 28 - PANEL_W, y: PANEL_Y, w: PANEL_W, h: PANEL_H };
export const STRIP_Y = PANEL_Y + PANEL_H + 12;

/** Which panel a logical point falls in, and where inside it; null outside both. */
export function panelAt(x, y) {
  for (const [side, panel] of [['left', PANEL_LEFT], ['right', PANEL_RIGHT]]) {
    if (x >= panel.x && x < panel.x + panel.w && y >= panel.y && y < panel.y + panel.h) {
      return { side, x: x - panel.x, y: y - panel.y };
    }
  }
  return null;
}

const hudButton = (id, x, label, w = 118) => ({ id, x, y: 48, w, h: 42, label });

/** Buttons visible for a screen; the renderer draws them, input hit-tests them. */
export function buttonsFor(screen, game) {
  const hintLabel = `Hint · ${game.round.hintsLeft}`;
  switch (screen) {
    case 'play':
      return [
        hudButton('hint', 880, hintLabel, 132),
        hudButton('pause', 1024, 'Pause', 108),
        hudButton('restart', 1144, 'Restart', 112),
      ];
    case 'paused':
      return [
        { id: 'resume', x: VIEW_W / 2 - 130, y: 452, w: 260, h: 60, label: 'Resume', primary: true },
        { id: 'restart', x: VIEW_W / 2 - 130, y: 528, w: 260, h: 52, label: 'Restart level' },
      ];
    case 'title':
      return [{ id: 'start', x: VIEW_W / 2 - 150, y: 714, w: 300, h: 62, label: 'Start hunting', primary: true }];
    case 'level-done':
      return [{ id: 'next', x: VIEW_W / 2 - 150, y: 560, w: 300, h: 64, label: 'Next picture', primary: true }];
    case 'game-over':
      return [
        { id: 'retry', x: VIEW_W / 2 - 262, y: 560, w: 250, h: 60, label: 'Try again', primary: true },
        { id: 'title', x: VIEW_W / 2 + 12, y: 560, w: 250, h: 60, label: 'Title screen' },
      ];
    case 'victory':
      return [{ id: 'again', x: VIEW_W / 2 - 150, y: 596, w: 300, h: 64, label: 'Play again', primary: true }];
    default:
      return [];
  }
}

export function buttonAt(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) ?? null;
}
