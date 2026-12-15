// Headless play-test of the rules in game/src/game.js: round generation,
// hit-testing, scoring, streaks, hints, the clock and the full win path.
// Run: node tools/playtest.mjs   (exits non-zero on any failure)
import {
  Game, SCREEN, makeRound, hitTest, remaining, referenceOpts, alteredOpts,
  FIND_POINTS, WRONG_PENALTY,
} from '../game/src/game.js';
import { LEVELS } from '../game/src/levels.js';
import { PANEL_W, PANEL_H } from '../game/src/scene-kit.js';

let passed = 0;
let failed = 0;
function check(name, condition) {
  if (condition) {
    passed += 1;
  } else {
    failed += 1;
    console.log(`FAIL: ${name}`);
  }
}

// --- Scene slot sanity -------------------------------------------------------
for (const level of LEVELS) {
  const { scene } = level;
  check(`${scene.name}: at least 18 slots`, scene.slots.length >= 18);
  const ids = new Set(scene.slots.map((s) => s.id));
  check(`${scene.name}: slot ids unique`, ids.size === scene.slots.length);
  for (const slot of scene.slots) {
    check(`${scene.name}/${slot.id}: centre inside panel`,
      slot.cx > 0 && slot.cx < PANEL_W && slot.cy > 0 && slot.cy < PANEL_H);
    check(`${scene.name}/${slot.id}: radius fair`, slot.r >= 30);
    check(`${scene.name}/${slot.id}: has an altered variant`, slot.variants.length >= 2);
  }
}

// --- Round generation across seeds -------------------------------------------
for (const [levelIndex, level] of LEVELS.entries()) {
  for (const seed of [1, 7, 42, 999, 20261215]) {
    const round = makeRound(levelIndex, seed);
    check(`L${levelIndex + 1} seed ${seed}: ${level.differences} differences`,
      round.differences.length === level.differences);
    const ref = referenceOpts(round);
    const alt = alteredOpts(round);
    const changed = Object.keys(ref).filter((k) => ref[k] !== alt[k]);
    check(`L${levelIndex + 1} seed ${seed}: altered panel differs exactly at the differences`,
      changed.length === level.differences
      && round.differences.every((d) => changed.includes(d.id)));
    // Determinism: same seed, same hunt.
    const again = makeRound(levelIndex, seed);
    check(`L${levelIndex + 1} seed ${seed}: deterministic`,
      JSON.stringify(round.differences.map((d) => [d.id, d.variant]))
      === JSON.stringify(again.differences.map((d) => [d.id, d.variant])));
    // Every difference is clickable at its centre.
    for (const diff of round.differences) {
      check(`L${levelIndex + 1} seed ${seed}: ${diff.id} detectable at centre`,
        hitTest(round, diff.cx, diff.cy)?.id === diff.id);
    }
  }
}

// --- Scoring, streaks, mistakes ----------------------------------------------
{
  const game = new Game(7);
  game.start(7);
  const [first, second] = game.round.differences;
  check('click centre finds', game.click(first.cx, first.cy) === 'found');
  check('first find pays base points', game.score === FIND_POINTS);
  game.round.elapsed += 3; // still inside the streak window
  check('second quick find', game.click(second.cx, second.cy) === 'found');
  check('streak bonus applied', game.score === FIND_POINTS + FIND_POINTS + 25);
  check('streak counted', game.round.streak === 2);

  // A point far from every difference is a miss.
  let miss = null;
  outer: for (let x = 10; x < PANEL_W; x += 17) {
    for (let y = 10; y < PANEL_H; y += 17) {
      if (!hitTest(game.round, x, y)) { miss = { x, y }; break outer; }
    }
  }
  const before = game.round.secondsLeft;
  check('empty water is a miss', game.click(miss.x, miss.y) === 'wrong');
  check('miss costs time', Math.abs((before - game.round.secondsLeft) - WRONG_PENALTY) < 1e-9);
  check('miss breaks streak', game.round.streak === 0);
  check('miss counted', game.round.mistakes === 1);

  // Clicking an already-found difference does not double-count.
  const scoreBefore = game.score;
  const leftBefore = remaining(game.round);
  game.click(first.cx, first.cy);
  check('re-clicking a found ring finds nothing new',
    remaining(game.round) === leftBefore && game.score <= scoreBefore);
}

// --- Hints --------------------------------------------------------------------
{
  const game = new Game(42);
  game.start(42);
  game.score = 500;
  const hintsBefore = game.round.hintsLeft;
  const target = game.hint();
  check('hint returns an unfound difference', target && !target.found);
  check('hint is spent', game.round.hintsLeft === hintsBefore - 1);
  check('hint costs points', game.score === 500 - 150);
  while (game.round.hintsLeft > 0) game.hint();
  check('hints run out', game.hint() === null);
}

// --- Clock and game over -------------------------------------------------------
{
  const game = new Game(1);
  game.start(1);
  game.tick(10);
  check('clock drains', Math.abs(game.round.secondsLeft - (LEVELS[0].seconds - 10)) < 1e-9);
  game.tick(LEVELS[0].seconds);
  check('time out ends the game', game.screen === SCREEN.GAME_OVER);
  check('clicks ignored after game over', game.click(100, 100) === null);
}

// --- Full win path --------------------------------------------------------------
{
  const game = new Game(20261215);
  game.start(20261215);
  for (let level = 0; level < LEVELS.length; level += 1) {
    check(`level ${level + 1} starts in play`, game.screen === SCREEN.PLAY);
    for (const diff of [...game.round.differences]) {
      game.round.elapsed += 4;
      check(`level ${level + 1}: find ${diff.id}`, game.click(diff.cx, diff.cy) === 'found');
    }
    check(`level ${level + 1} cleared`, game.screen === SCREEN.LEVEL_DONE);
    check(`level ${level + 1} banked a score`, (game.levelScores[level] ?? 0) > 0);
    game.nextLevel();
  }
  check('victory after level 3', game.screen === SCREEN.VICTORY);
  check('total score positive', game.score > 0);
  check('all differences found', game.totalFound
    === LEVELS.reduce((sum, l) => sum + l.differences, 0));
}

// --- Pause ----------------------------------------------------------------------
{
  const game = new Game(3);
  game.start(3);
  game.togglePause();
  const left = game.round.secondsLeft;
  game.tick(30);
  check('paused clock holds', game.round.secondsLeft === left);
  check('paused clicks ignored', game.click(10, 10) === null);
  game.togglePause();
  check('resume works', game.screen === SCREEN.PLAY);
}

console.log(`playtest: ${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
