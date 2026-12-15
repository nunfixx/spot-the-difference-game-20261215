// Full-frame screens drawn over (or instead of) the play layout: the title
// screen with both pictures on show, and the pause / level-complete /
// game-over / victory cards.
import { VIEW_W, VIEW_H, buttonsFor } from './layout.js';
import { roundRect, circle, glow, sparkle } from './scene-kit.js';
import { SCREEN, remaining } from './game.js';
import { LEVELS } from './levels.js';
import { FONT, INK, MUTED, GOLD, drawButton, formatTime } from './render.js';
import { makeRng } from './rng.js';

function dim(ctx) {
  ctx.fillStyle = 'rgba(12,10,34,0.58)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function card(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = 'rgba(32,29,70,0.97)';
  roundRect(ctx, x, y, w, h, 26);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)';
  ctx.lineWidth = 2.6;
  roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 25);
  ctx.stroke();
}

function star(ctx, cx, cy, r, filled) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (filled) {
    glow(ctx, cx, cy, r * 1.7, '255,209,102', 0.4);
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.strokeStyle = '#c98a1b';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(120,122,170,0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(185,188,224,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawButtons(ctx, game, mouse) {
  for (const button of buttonsFor(game.screen, game)) {
    drawButton(ctx, button, mouse, {});
  }
}

/** The title screen: big name, both pictures with demo markers, how to play. */
export function drawTitle(ctx, game, renderer, mouse) {
  renderer.drawBackdrop();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  glow(ctx, VIEW_W / 2, 62, 330, '255,170,80', 0.22);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `800 66px ${FONT}`;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillText('DOUBLE TAKE!', VIEW_W / 2, 76);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = MUTED;
  ctx.font = `700 19px ${FONT}`;
  ctx.fillText('S P O T   T H E   D I F F E R E N C E', VIEW_W / 2, 108);

  // Both pictures, slightly shrunk, markers already on three changes.
  const scale = 0.885;
  const w = 600 * scale;
  const h = 616 * scale;
  const gap = 30;
  const x0 = (VIEW_W - (w * 2 + gap)) / 2;
  const y0 = 128;
  renderer.drawPanels(
    game,
    { x: x0, y: y0, w, h },
    { x: x0 + w + gap, y: y0, w, h },
    scale,
  );
  // Counter pill straddling the gap at the pictures' feet.
  const left = remaining(game.round);
  const pillText = `${left} more to find`;
  ctx.font = `800 19px ${FONT}`;
  const pillW = ctx.measureText(pillText).width + 44;
  const pillY = y0 + h - 56;
  ctx.fillStyle = 'rgba(16,14,40,0.88)';
  roundRect(ctx, VIEW_W / 2 - pillW / 2, pillY, pillW, 40, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.8)';
  ctx.lineWidth = 2.2;
  roundRect(ctx, VIEW_W / 2 - pillW / 2, pillY, pillW, 40, 20);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  circle(ctx, VIEW_W / 2 - pillW / 2 + 22, pillY + 20, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5a00';
  ctx.font = `800 13px ${FONT}`;
  ctx.fillText('?', VIEW_W / 2 - pillW / 2 + 22, pillY + 24.6);
  ctx.fillStyle = INK;
  ctx.font = `800 19px ${FONT}`;
  ctx.fillText(pillText, VIEW_W / 2 + 12, pillY + 27);

  // Bottom row: how to play (left), start button (centre), the hunts (right).
  const baseY = 716;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `700 17.5px ${FONT}`;
  ctx.fillText('Click a change in either picture to ring it.', 28, baseY + 6);
  ctx.fillStyle = MUTED;
  ctx.font = `600 15.5px ${FONT}`;
  ctx.fillText('Wrong clicks cost 5 seconds. Hints ring the', 28, baseY + 32);
  ctx.fillText('neighbourhood. Quick finds build a streak.', 28, baseY + 54);

  ctx.textAlign = 'right';
  LEVELS.forEach((level, i) => {
    const y = baseY - 14 + i * 34;
    ctx.fillStyle = GOLD;
    ctx.font = `800 16.5px ${FONT}`;
    ctx.fillText(`${i + 1}. ${level.scene.name}`, VIEW_W - 28, y);
    ctx.fillStyle = MUTED;
    ctx.font = `600 14.5px ${FONT}`;
    ctx.fillText(`${level.differences} changes · ${formatTime(level.seconds)}`, VIEW_W - 28, y + 17);
  });

  drawButtons(ctx, game, mouse);
}

function drawPaused(ctx, game, mouse) {
  dim(ctx);
  card(ctx, VIEW_W / 2 - 260, 286, 520, 330);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = `800 52px ${FONT}`;
  ctx.fillText('Paused', VIEW_W / 2, 376);
  ctx.fillStyle = MUTED;
  ctx.font = `600 18px ${FONT}`;
  ctx.fillText('The pictures are waiting for you.', VIEW_W / 2, 414);
  drawButtons(ctx, game, mouse);
}

function drawLevelDone(ctx, game, mouse) {
  dim(ctx);
  const round = game.round;
  card(ctx, VIEW_W / 2 - 310, 196, 620, 452);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b8f1cc';
  ctx.font = `800 50px ${FONT}`;
  ctx.fillText('Picture complete!', VIEW_W / 2, 272);
  ctx.fillStyle = MUTED;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText(`${round.scene.name} — every change found`, VIEW_W / 2, 306);
  const stars = round.mistakes === 0 && round.hintsUsed === 0 ? 3
    : round.mistakes + round.hintsUsed <= 3 ? 2 : 1;
  for (let i = 0; i < 3; i += 1) {
    star(ctx, VIEW_W / 2 + (i - 1) * 92, 368, i === 1 ? 40 : 32, i < stars);
  }
  const rows = [
    ['Time left', formatTime(round.secondsLeft)],
    ['Best streak', `×${round.bestStreak}`],
    ['Mistakes', String(round.mistakes)],
    ['Score so far', game.score.toLocaleString('en-US')],
  ];
  ctx.font = `600 19px ${FONT}`;
  rows.forEach(([label, value], i) => {
    const y = 436 + i * 30;
    ctx.textAlign = 'left';
    ctx.fillStyle = MUTED;
    ctx.fillText(label, VIEW_W / 2 - 190, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = `800 19px ${FONT}`;
    ctx.fillText(value, VIEW_W / 2 + 190, y);
    ctx.font = `600 19px ${FONT}`;
  });
  drawButtons(ctx, game, mouse);
}

function drawGameOver(ctx, game, mouse) {
  dim(ctx);
  const round = game.round;
  const found = round.differences.length - remaining(round);
  card(ctx, VIEW_W / 2 - 310, 196, 620, 452);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb3ba';
  ctx.font = `800 52px ${FONT}`;
  ctx.fillText("Time's up!", VIEW_W / 2, 274);
  ctx.fillStyle = MUTED;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText(
    `You found ${found} of ${round.differences.length} changes in ${round.scene.name}.`,
    VIEW_W / 2, 310,
  );
  ctx.fillText('The dashed blue rings show what was hiding.', VIEW_W / 2, 340);
  ctx.fillStyle = INK;
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(`Score ${game.score.toLocaleString('en-US')}`, VIEW_W / 2, 404);
  ctx.fillStyle = MUTED;
  ctx.font = `600 17px ${FONT}`;
  ctx.fillText('A fresh shuffle of changes awaits on the retry.', VIEW_W / 2, 442);
  drawButtons(ctx, game, mouse);
}

function drawVictory(ctx, game, renderer, mouse) {
  ctx.fillStyle = 'rgba(12,10,34,0.4)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Static confetti, seeded so the frame is stable.
  const rng = makeRng(20261215);
  const colours = ['#ffd166', '#ff8fa3', '#8ecae6', '#b8f1cc', '#c77dff'];
  for (let i = 0; i < 90; i += 1) {
    const x = rng.next() * VIEW_W;
    const y = rng.next() * VIEW_H;
    const s = 4 + rng.next() * 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng.next() * Math.PI);
    ctx.globalAlpha = 0.5 + rng.next() * 0.5;
    ctx.fillStyle = colours[i % colours.length];
    if (i % 4 === 0) sparkle(ctx, 0, 0, s * 1.5, colours[i % colours.length], 0.9);
    else ctx.fillRect(-s / 2, -s / 4, s, s / 2);
    ctx.restore();
  }
  card(ctx, VIEW_W / 2 - 330, 150, 660, 536);
  ctx.textAlign = 'center';
  // Trophy.
  ctx.save();
  ctx.translate(VIEW_W / 2, 238);
  glow(ctx, 0, 0, 86, '255,209,102', 0.4);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(-34, -44);
  ctx.lineTo(34, -44);
  ctx.quadraticCurveTo(34, 6, 0, 14);
  ctx.quadraticCurveTo(-34, 6, -34, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(-40, -28, 15, Math.PI * 0.5, Math.PI * 1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(40, -28, 15, Math.PI * 1.4, Math.PI * 0.5);
  ctx.stroke();
  ctx.fillRect(-6, 12, 12, 18);
  roundRect(ctx, -24, 30, 48, 11, 4);
  ctx.fill();
  sparkle(ctx, 0, -20, 13, '#fff6da', 0.95);
  ctx.restore();

  ctx.fillStyle = '#ffe9a8';
  ctx.font = `800 52px ${FONT}`;
  ctx.fillText('You found them all!', VIEW_W / 2, 356);
  ctx.fillStyle = MUTED;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText('All three pictures, every last change.', VIEW_W / 2, 390);

  ctx.font = `600 19px ${FONT}`;
  LEVELS.forEach((level, i) => {
    const y = 438 + i * 32;
    ctx.textAlign = 'left';
    ctx.fillStyle = MUTED;
    ctx.fillText(`${i + 1}. ${level.scene.name}`, VIEW_W / 2 - 200, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = `800 19px ${FONT}`;
    ctx.fillText((game.levelScores[i] ?? 0).toLocaleString('en-US'), VIEW_W / 2 + 200, y);
    ctx.font = `600 19px ${FONT}`;
  });
  ctx.strokeStyle = 'rgba(255,209,102,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW_W / 2 - 200, 542);
  ctx.lineTo(VIEW_W / 2 + 200, 542);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText(`Total ${game.score.toLocaleString('en-US')}`, VIEW_W / 2, 584);
  drawButtons(ctx, game, mouse);
}

/** Draw whichever overlay the current screen needs (title draws its own layout). */
export function drawOverlay(ctx, game, renderer, mouse) {
  switch (game.screen) {
    case SCREEN.TITLE:
      drawTitle(ctx, game, renderer, mouse);
      break;
    case SCREEN.PAUSED:
      drawPaused(ctx, game, mouse);
      break;
    case SCREEN.LEVEL_DONE:
      drawLevelDone(ctx, game, mouse);
      break;
    case SCREEN.GAME_OVER:
      drawGameOver(ctx, game, mouse);
      break;
    case SCREEN.VICTORY:
      drawVictory(ctx, game, renderer, mouse);
      break;
    default:
      break;
  }
}
