// The three hunts, in order. Difficulty rises through more differences,
// less time per find, and scenes whose details hide changes better.
import { HARBOR } from './scenes/harbor.js';
import { MARKET } from './scenes/market.js';
import { CAFE } from './scenes/cafe.js';

export const LEVELS = [
  {
    scene: HARBOR,
    differences: 7,
    seconds: 180,
    hints: 3,
    intro: 'Seven changes hide in the harbor dusk.',
  },
  {
    scene: MARKET,
    differences: 8,
    seconds: 180,
    hints: 3,
    intro: 'Eight changes hide in the market square.',
  },
  {
    scene: CAFE,
    differences: 10,
    seconds: 210,
    hints: 2,
    intro: 'Ten changes hide in the lamplit street.',
  },
];
