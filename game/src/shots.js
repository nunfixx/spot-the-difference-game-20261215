// Deterministic screenshot scenes behind ?shot=start|play|hint|end&seed=N.
// Each one stages a real game state (real round, real markers, real HUD)
// and freezes the renderer's clock, so the same seed always frames the
// same picture. Nothing here is reachable in normal play.
import { SCREEN, makeRound } from './game.js';

/** Pick `count` differences spread across the picture, for tidy markers. */
function spread(differences, count) {
  const sorted = differences.slice().sort((a, b) => (a.cx + a.cy * 1.6) - (b.cx + b.cy * 1.6));
  const picked = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(sorted[Math.floor(((i + 0.5) / count) * sorted.length)]);
  }
  return [...new Set(picked)];
}

function markFound(game, diffs) {
  for (const diff of diffs) {
    diff.found = true;
    diff.foundAt = 0;
    game.totalFound += 1;
  }
}

/**
 * Stage `name` on `game`/`renderer`; returns the frozen renderer time.
 * Unknown names stage the title screen.
 */
export function stageShot(name, seed, game, renderer) {
  game.events = [];
  renderer.particles = [];
  renderer.floaters = [];
  renderer.wrongMarks = [];
  renderer.markerBorn.clear();
  renderer.hintRing = null;

  if (name === 'play') {
    game.start(seed);
    const found = spread(game.round.differences, 3);
    markFound(game, found);
    game.score = 375;
    game.levelScores[0] = 375;
    game.round.streak = 3;
    game.round.bestStreak = 3;
    game.round.elapsed = 73;
    game.round.secondsLeft = 107;
    renderer.message = `Found — ${found[found.length - 1].label}. 4 to go!`;
    renderer.messageTone = 'good';
    game.events = [];
    return 12.35;
  }

  if (name === 'hint') {
    game.start(seed);
    game.levelIndex = 1;
    game.round = makeRound(1, seed + 104729);
    game.screen = SCREEN.PLAY;
    const found = spread(game.round.differences, 5);
    markFound(game, found);
    game.score = 640;
    game.levelScores = [0, 640];
    game.round.elapsed = 116;
    game.round.secondsLeft = 64;
    game.round.hintsLeft = 2;
    game.round.hintsUsed = 1;
    const target = game.round.differences.find((d) => !d.found && d.cy < 500)
      ?? game.round.differences.find((d) => !d.found);
    const frozen = 8.2;
    renderer.hintRing = { diff: target, born: frozen - 0.55 };
    renderer.message = 'The gold ring marks the neighbourhood of a change…';
    renderer.messageTone = 'info';
    game.events = [];
    return frozen;
  }

  if (name === 'end') {
    game.start(seed);
    game.levelIndex = 2;
    game.round = makeRound(2, seed + 2 * 104729);
    markFound(game, game.round.differences);
    game.levelScores = [1250, 1480, 1690];
    game.score = 4420;
    game.round.secondsLeft = 74;
    game.round.elapsed = 136;
    game.screen = SCREEN.VICTORY;
    game.events = [];
    return 4.0;
  }

  if (name === 'cafe') {
    // Debug staging (not in shots.json): the third picture mid-hunt, so the
    // café art can be eyeballed undimmed while developing.
    game.start(seed);
    game.levelIndex = 2;
    game.round = makeRound(2, seed + 2 * 104729);
    game.screen = SCREEN.PLAY;
    const found = spread(game.round.differences, 4);
    markFound(game, found);
    game.score = 1910;
    game.levelScores = [1250, 660];
    game.round.elapsed = 88;
    game.round.secondsLeft = 122;
    renderer.message = `Found — ${found[found.length - 1].label}. 6 to go!`;
    renderer.messageTone = 'good';
    game.events = [];
    return 6.4;
  }

  // Title screen with three demo markers already ringed.
  game.screen = SCREEN.TITLE;
  game.levelIndex = 0;
  game.round = makeRound(0, seed);
  markFound(game, spread(game.round.differences, 3));
  game.score = 0;
  renderer.message = '';
  game.events = [];
  return 2.4;
}
