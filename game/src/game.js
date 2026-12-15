// The rules of the hunt, with no DOM anywhere: rounds are built from a seed,
// clicks are judged in panel coordinates, and the clock, score, streak and
// hints all live here so the whole game can be play-tested headlessly.
import { makeRng, hashSeed } from './rng.js';
import { LEVELS } from './levels.js';

export const SCREEN = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSED: 'paused',
  LEVEL_DONE: 'level-done',
  GAME_OVER: 'game-over',
  VICTORY: 'victory',
};

/** Points for one find before the streak bonus. */
export const FIND_POINTS = 100;
/** Extra points per streak step beyond the first. */
export const STREAK_STEP = 25;
/** Finds this many seconds apart or closer keep the streak alive. */
export const STREAK_WINDOW = 7;
/** Seconds a wrong click costs. */
export const WRONG_PENALTY = 5;
/** Points a hint costs. */
export const HINT_COST = 150;
/** Points per second left when a level is cleared. */
export const TIME_BONUS = 10;
/** Differences are never placed closer than this, centre to centre. */
const MIN_GAP = 92;

/**
 * Build one round: pick `level.differences` slots from the scene (spread out,
 * seeded) and give each an altered variant for the right-hand panel.
 */
export function makeRound(levelIndex, seed) {
  const level = LEVELS[levelIndex];
  const rng = makeRng(seed ^ hashSeed(level.scene.id));
  const candidates = rng.shuffled(level.scene.slots);
  const chosen = [];
  for (const slot of candidates) {
    if (chosen.length >= level.differences) break;
    const crowded = chosen.some((other) => Math.hypot(other.cx - slot.cx, other.cy - slot.cy) < MIN_GAP);
    if (!crowded) chosen.push(slot);
  }
  // Extremely defensive: if spacing starved the round, top up ignoring it.
  for (const slot of candidates) {
    if (chosen.length >= level.differences) break;
    if (!chosen.includes(slot)) chosen.push(slot);
  }
  const differences = chosen.map((slot) => {
    const alts = slot.variants.slice(1);
    return {
      id: slot.id,
      label: slot.label,
      cx: slot.cx,
      cy: slot.cy,
      r: slot.r,
      variant: alts[Math.floor(rng.next() * alts.length)],
      found: false,
      foundAt: -1,
    };
  });
  return {
    levelIndex,
    level,
    scene: level.scene,
    seed,
    differences,
    secondsLeft: level.seconds,
    secondsTotal: level.seconds,
    hintsLeft: level.hints,
    elapsed: 0,
    lastFindAt: -Infinity,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsUsed: 0,
    finished: false,
  };
}

/** The variant map the left (reference) panel paints with. */
export function referenceOpts(round) {
  const opts = {};
  for (const slot of round.scene.slots) opts[slot.id] = slot.variants[0];
  return opts;
}

/** The variant map the right (altered) panel paints with. */
export function alteredOpts(round) {
  const opts = referenceOpts(round);
  for (const diff of round.differences) opts[diff.id] = diff.variant;
  return opts;
}

export function remaining(round) {
  return round.differences.filter((d) => !d.found).length;
}

/**
 * The unfound difference a click at panel coordinates (x, y) hits, or null.
 * The nearest centre wins when radii overlap; a little slack keeps small
 * details fair.
 */
export function hitTest(round, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of round.differences) {
    if (diff.found) continue;
    const dist = Math.hypot(diff.cx - x, diff.cy - y);
    if (dist <= Math.max(diff.r, 34) && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * A whole game: title, three levels, score carried across them.
 * `events` collects what just happened so the renderer can celebrate it:
 * {type:'found'|'wrong'|'hint'|'level-done'|'game-over'|'victory', ...}.
 */
export class Game {
  constructor(seed = 1) {
    this.seed = seed;
    this.screen = SCREEN.TITLE;
    this.score = 0;
    this.levelIndex = 0;
    this.round = makeRound(0, seed);
    this.events = [];
    this.levelScores = [];
    this.totalFound = 0;
    this.totalMistakes = 0;
  }

  /** Start (or restart) the whole game from level 1 with a fresh seed. */
  start(seed = this.seed) {
    this.seed = seed;
    this.score = 0;
    this.levelIndex = 0;
    this.levelScores = [];
    this.totalFound = 0;
    this.totalMistakes = 0;
    this.round = makeRound(0, seed);
    this.screen = SCREEN.PLAY;
    this.events.push({ type: 'level-start', levelIndex: 0 });
  }

  /** Restart just the current level, keeping the score banked before it. */
  restartLevel() {
    this.score -= this.levelScores[this.levelIndex] ?? 0;
    this.levelScores[this.levelIndex] = 0;
    this.round = makeRound(this.levelIndex, this.seed + this.levelIndex * 7919 + Math.floor(this.round.elapsed));
    this.screen = SCREEN.PLAY;
    this.events.push({ type: 'level-start', levelIndex: this.levelIndex });
  }

  /** Move to the next level after a clear, or finish the game. */
  nextLevel() {
    if (this.levelIndex >= LEVELS.length - 1) {
      this.screen = SCREEN.VICTORY;
      this.events.push({ type: 'victory', score: this.score });
      return;
    }
    this.levelIndex += 1;
    this.round = makeRound(this.levelIndex, this.seed + this.levelIndex * 104729);
    this.screen = SCREEN.PLAY;
    this.events.push({ type: 'level-start', levelIndex: this.levelIndex });
  }

  togglePause() {
    if (this.screen === SCREEN.PLAY) this.screen = SCREEN.PAUSED;
    else if (this.screen === SCREEN.PAUSED) this.screen = SCREEN.PLAY;
  }

  /** Advance the clock by dt seconds (only while playing). */
  tick(dt) {
    if (this.screen !== SCREEN.PLAY || this.round.finished) return;
    const round = this.round;
    round.elapsed += dt;
    round.secondsLeft -= dt;
    if (round.secondsLeft <= 0) {
      round.secondsLeft = 0;
      round.finished = true;
      this.screen = SCREEN.GAME_OVER;
      this.events.push({ type: 'game-over', levelIndex: this.levelIndex, found: round.differences.length - remaining(round) });
    }
  }

  /**
   * Judge a click at panel coordinates. Returns 'found', 'wrong' or null
   * (not playing). A find pays FIND_POINTS plus a streak bonus when finds
   * come quickly one after another; a miss costs time and breaks the streak.
   */
  click(x, y) {
    if (this.screen !== SCREEN.PLAY || this.round.finished) return null;
    const round = this.round;
    const diff = hitTest(round, x, y);
    if (!diff) {
      round.mistakes += 1;
      this.totalMistakes += 1;
      round.streak = 0;
      round.secondsLeft = Math.max(0, round.secondsLeft - WRONG_PENALTY);
      this.events.push({ type: 'wrong', x, y, penalty: WRONG_PENALTY });
      if (round.secondsLeft <= 0) this.tick(0.0001);
      return 'wrong';
    }
    diff.found = true;
    diff.foundAt = round.elapsed;
    this.totalFound += 1;
    round.streak = round.elapsed - round.lastFindAt <= STREAK_WINDOW ? round.streak + 1 : 1;
    round.bestStreak = Math.max(round.bestStreak, round.streak);
    round.lastFindAt = round.elapsed;
    const points = FIND_POINTS + STREAK_STEP * (round.streak - 1);
    this.score += points;
    this.levelScores[this.levelIndex] = (this.levelScores[this.levelIndex] ?? 0) + points;
    this.events.push({ type: 'found', diff, points, streak: round.streak, remaining: remaining(round) });
    if (remaining(round) === 0) {
      round.finished = true;
      const bonus = Math.round(round.secondsLeft) * TIME_BONUS;
      this.score += bonus;
      this.levelScores[this.levelIndex] += bonus;
      this.screen = SCREEN.LEVEL_DONE;
      this.events.push({ type: 'level-done', levelIndex: this.levelIndex, bonus, score: this.score });
    }
    return 'found';
  }

  /**
   * Spend a hint: returns an unfound difference to ring on one panel, or
   * null when no hints are left (or nothing remains to find).
   */
  hint() {
    if (this.screen !== SCREEN.PLAY || this.round.finished) return null;
    const round = this.round;
    if (round.hintsLeft <= 0) return null;
    const open = round.differences.filter((d) => !d.found);
    if (open.length === 0) return null;
    round.hintsLeft -= 1;
    round.hintsUsed += 1;
    round.streak = 0;
    const cost = Math.min(HINT_COST, this.score);
    this.score -= cost;
    this.levelScores[this.levelIndex] = (this.levelScores[this.levelIndex] ?? 0) - cost;
    const diff = open[Math.floor((round.elapsed * 7 + open.length) % open.length)];
    this.events.push({ type: 'hint', diff, cost });
    return diff;
  }

  /** Drain pending events for the renderer/audio layer. */
  takeEvents() {
    const events = this.events;
    this.events = [];
    return events;
  }
}
