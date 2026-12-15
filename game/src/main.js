// Double Take! — boot, the frame loop, and wiring between the rules
// (game.js), the drawing (render.js, screens.js), input and sound.
// With ?shot=start|play|hint|end&seed=N the game stages a frozen
// screenshot scene instead of playing.
import { Game, SCREEN, makeRound } from './game.js';
import { Renderer } from './render.js';
import { drawOverlay } from './screens.js';
import { attachInput, overButton } from './input.js';
import { sound } from './audio.js';
import { stageShot } from './shots.js';
import { VIEW_W, VIEW_H } from './layout.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '', 10) || 20261215;

const game = new Game(seed);
const renderer = new Renderer(ctx);
let mouse = null;
let frozenTime = null;

if (shotName) {
  frozenTime = stageShot(shotName, seed, game, renderer);
  renderer.now = frozenTime;
} else {
  renderer.message = 'Click Start hunting when you are ready.';
  // Ring three changes as a demo behind the title.
  const sorted = game.round.differences.slice().sort((a, b) => a.cx - b.cx);
  [sorted[0], sorted[Math.floor(sorted.length / 2)], sorted[sorted.length - 1]]
    .forEach((diff) => { diff.found = true; });
}

// Keep the canvas at the frame's aspect, as large as the window allows.
function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
}
window.addEventListener('resize', resize);
resize();

function announce(text) {
  if (status && status.textContent !== text) status.textContent = text;
}

function playEventSounds(events) {
  for (const event of events) {
    if (event.type === 'found') sound.found(event.streak);
    else if (event.type === 'wrong') sound.wrong();
    else if (event.type === 'hint') sound.hint();
    else if (event.type === 'level-done') sound.levelDone();
    else if (event.type === 'victory') sound.victory();
    else if (event.type === 'game-over') sound.gameOver();
  }
}

function drainEvents(side = null) {
  const events = game.takeEvents();
  for (const event of events) {
    if (event.type === 'wrong' && side) event.side = side;
  }
  renderer.handleEvents(events, game);
  playEventSounds(events);
  announce(renderer.message);
}

function freshSeed() {
  return (Math.floor(Date.now() / 1000) % 900000) + 17;
}

function pressButton(id) {
  sound.unlock();
  sound.click();
  if (id === 'start' || id === 'again') game.start(frozenTime === null ? freshSeed() : seed);
  else if (id === 'next') game.nextLevel();
  else if (id === 'retry' || id === 'restart') game.restartLevel();
  else if (id === 'pause' || id === 'resume') game.togglePause();
  else if (id === 'title') {
    game.screen = SCREEN.TITLE;
    game.levelIndex = 0;
    game.score = 0;
    game.levelScores = [];
    game.round = makeRound(0, game.seed);
    // Ring three changes as a demo behind the title.
    const sorted = game.round.differences.slice().sort((a, b) => a.cx - b.cx);
    [sorted[0], sorted[Math.floor(sorted.length / 2)], sorted[sorted.length - 1]]
      .forEach((diff) => { diff.found = true; });
    renderer.markerBorn.clear();
  } else if (id === 'hint') {
    if (!game.hint()) {
      renderer.message = game.round.hintsLeft <= 0
        ? 'No hints left this picture — trust your eyes!'
        : 'Nothing left to hint at.';
      renderer.messageTone = 'info';
      announce(renderer.message);
      return;
    }
  }
  drainEvents();
}

attachInput(canvas, game, (action) => {
  if (action.type === 'hover') {
    mouse = { x: action.x, y: action.y };
    canvas.style.cursor = overButton(game, mouse) ? 'pointer' : 'default';
    return;
  }
  sound.unlock();
  if (action.type === 'button') {
    pressButton(action.id);
  } else if (action.type === 'panel') {
    if (game.screen === SCREEN.PLAY) {
      game.click(action.x, action.y);
      drainEvents(action.side);
    }
  } else if (action.type === 'key') {
    if (action.key === 'h' && game.screen === SCREEN.PLAY) pressButton('hint');
    else if (action.key === 'p' || action.key === 'escape') {
      if (game.screen === SCREEN.PLAY || game.screen === SCREEN.PAUSED) pressButton('pause');
    } else if (action.key === 'r') {
      if (game.screen === SCREEN.PLAY || game.screen === SCREEN.PAUSED || game.screen === SCREEN.GAME_OVER) {
        pressButton('restart');
      }
    } else if (action.key === 'enter' || action.key === 'space') {
      if (game.screen === SCREEN.TITLE) pressButton('start');
      else if (game.screen === SCREEN.LEVEL_DONE) pressButton('next');
      else if (game.screen === SCREEN.VICTORY) pressButton('again');
      else if (game.screen === SCREEN.GAME_OVER) pressButton('retry');
      else if (game.screen === SCREEN.PAUSED) pressButton('resume');
    }
  }
});

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (frozenTime === null) {
    renderer.now += dt;
    game.tick(dt);
    drainEvents();
  }
  const scaleX = canvas.width / VIEW_W;
  const scaleY = canvas.height / VIEW_H;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  renderer.draw(game, mouse, dt);
  drawOverlay(ctx, game, renderer, mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
