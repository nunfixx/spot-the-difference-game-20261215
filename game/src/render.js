// Drawing the frame: backdrop, HUD (counter, timer bar, score, buttons),
// the two picture panels with their markers, and the juice — particle
// bursts, floating score text, wrong-click crosses, panel shake and the
// hint ring. Overlay cards live in screens.js.
import {
  VIEW_W, VIEW_H, HUD_H, PANEL_LEFT, PANEL_RIGHT, STRIP_Y, buttonsFor,
} from './layout.js';
import { PANEL_W, PANEL_H, roundRect, circle, vGradient, glow, sparkle, starField } from './scene-kit.js';
import { SCREEN, remaining, referenceOpts, alteredOpts } from './game.js';
import { makeRng } from './rng.js';

export const FONT = '"Noto Sans", "Segoe UI", system-ui, sans-serif';
export const INK = '#f5f1e6';
export const MUTED = '#b9bce0';
export const GOLD = '#ffd166';
export const CORAL = '#ff4757';

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** One rounded button with an optional icon drawn by `icon(ctx, cx, cy)`. */
export function drawButton(ctx, button, mouse, opts = {}) {
  const hover = mouse && mouse.x >= button.x && mouse.x < button.x + button.w
    && mouse.y >= button.y && mouse.y < button.y + button.h;
  const disabled = opts.disabled;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = hover && !disabled ? 16 : 8;
  ctx.shadowOffsetY = 3;
  const grad = ctx.createLinearGradient(0, button.y, 0, button.y + button.h);
  if (disabled) {
    grad.addColorStop(0, '#4a4870');
    grad.addColorStop(1, '#3a3860');
  } else if (button.primary) {
    grad.addColorStop(0, hover ? '#ffb84d' : '#ff9f2e');
    grad.addColorStop(1, hover ? '#ff8a3d' : '#f2703a');
  } else {
    grad.addColorStop(0, hover ? '#554e8f' : '#453f78');
    grad.addColorStop(1, hover ? '#453f78' : '#38335f');
  }
  ctx.fillStyle = grad;
  roundRect(ctx, button.x, button.y, button.w, button.h, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = button.primary ? 'rgba(255,233,168,0.9)' : 'rgba(185,188,224,0.45)';
  ctx.lineWidth = 2;
  roundRect(ctx, button.x + 1, button.y + 1, button.w - 2, button.h - 2, 13);
  ctx.stroke();
  ctx.fillStyle = disabled ? '#8f92b8' : '#fff8ec';
  ctx.font = `800 ${button.primary ? 24 : 19}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const labelX = button.x + button.w / 2 + (opts.icon ? 14 : 0);
  ctx.fillText(button.label, labelX, button.y + button.h / 2 + 1);
  if (opts.icon) opts.icon(ctx, button.x + 28, button.y + button.h / 2, disabled);
  ctx.restore();
}

function bulbIcon(ctx, cx, cy, disabled) {
  ctx.save();
  ctx.fillStyle = disabled ? '#8f92b8' : GOLD;
  circle(ctx, cx, cy - 3, 8);
  ctx.fill();
  ctx.fillRect(cx - 3.4, cy + 4, 6.8, 5);
  if (!disabled) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (const a of [-2.4, -1.57, -0.74]) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 12, cy - 3 + Math.sin(a) * 12);
      ctx.lineTo(cx + Math.cos(a) * 15.5, cy - 3 + Math.sin(a) * 15.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function pauseIcon(ctx, cx, cy) {
  ctx.fillStyle = '#fff8ec';
  roundRect(ctx, cx - 8, cy - 9, 6, 18, 2);
  ctx.fill();
  roundRect(ctx, cx + 2, cy - 9, 6, 18, 2);
  ctx.fill();
}

function restartIcon(ctx, cx, cy) {
  ctx.strokeStyle = '#fff8ec';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, 9.5, -0.4, Math.PI * 1.45);
  ctx.stroke();
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath();
  ctx.moveTo(cx + 13.5, cy - 6);
  ctx.lineTo(cx + 4, cy - 5);
  ctx.lineTo(cx + 9, cy + 3.4);
  ctx.closePath();
  ctx.fill();
}

const BUTTON_ICONS = { hint: bulbIcon, pause: pauseIcon, restart: restartIcon };

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.now = 0;
    this.particles = [];
    this.floaters = [];
    this.wrongMarks = [];
    this.shake = { side: null, until: -1 };
    this.hintRing = null; // {diff, born}
    this.message = '';
    this.messageTone = 'info';
    this.markerBorn = new Map(); // diff id -> renderer time it was found
  }

  /** Turn game events into visible celebration (and the message line). */
  handleEvents(events, game) {
    for (const event of events) {
      if (event.type === 'found') {
        this.markerBorn.set(event.diff.id, this.now);
        for (const panel of [PANEL_LEFT, PANEL_RIGHT]) {
          this.burst(panel.x + event.diff.cx, panel.y + event.diff.cy);
        }
        this.floaters.push({
          x: PANEL_RIGHT.x + event.diff.cx, y: PANEL_RIGHT.y + event.diff.cy - 30,
          text: `+${event.points}`, colour: GOLD, born: this.now,
        });
        const left = event.remaining;
        this.message = left > 0
          ? `Found — ${event.diff.label}. ${left} to go!`
          : `Found — ${event.diff.label}. That was the last one!`;
        this.messageTone = 'good';
      } else if (event.type === 'wrong') {
        this.wrongMarks.push({ x: event.x, y: event.y, side: event.side, born: this.now });
        this.shake = { side: event.side, until: this.now + 0.32 };
        this.floaters.push({
          x: (event.side === 'left' ? PANEL_LEFT.x : PANEL_RIGHT.x) + event.x,
          y: PANEL_LEFT.y + event.y - 24,
          text: `-${event.penalty}s`, colour: CORAL, born: this.now,
        });
        this.message = `Not there — ${event.penalty} seconds gone. Keep looking!`;
        this.messageTone = 'bad';
      } else if (event.type === 'hint') {
        this.hintRing = { diff: event.diff, born: this.now };
        this.message = 'The gold ring marks the neighbourhood of a change…';
        this.messageTone = 'info';
      } else if (event.type === 'level-start') {
        this.markerBorn.clear();
        this.hintRing = null;
        this.wrongMarks = [];
        this.message = game.round.level.intro;
        this.messageTone = 'info';
      }
    }
  }

  burst(x, y) {
    const rng = makeRng(Math.floor(x * 31 + y * 17 + this.now * 1000));
    const colours = [GOLD, '#ff8fa3', '#8ecae6', '#b8f1cc', '#ffffff'];
    for (let i = 0; i < 20; i += 1) {
      const a = rng.next() * Math.PI * 2;
      const speed = 60 + rng.next() * 190;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 70,
        born: this.now,
        life: 0.55 + rng.next() * 0.45,
        size: 2.4 + rng.next() * 3.6,
        colour: colours[i % colours.length],
        star: i % 3 === 0,
      });
    }
  }

  draw(game, mouse, dt) {
    const { ctx } = this;
    this.drawBackdrop();
    if (game.screen === SCREEN.TITLE) return; // screens.js draws the title layout
    this.drawHud(game, mouse);
    this.drawPanels(game, PANEL_LEFT, PANEL_RIGHT, 1);
    this.drawStrip(game);
  }

  drawBackdrop() {
    const { ctx } = this;
    ctx.fillStyle = vGradient(ctx, 0, VIEW_H, [[0, '#1b1a3e'], [0.55, '#23204a'], [1, '#191936']]);
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    starField(ctx, 60606, 0, 0, VIEW_W, VIEW_H, 70, (this.now * 0.05) % 1);
    glow(ctx, VIEW_W / 2, -80, 620, '120,100,220', 0.16);
  }

  drawHud(game, mouse) {
    const { ctx } = this;
    const round = game.round;
    // Title and level.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `800 33px ${FONT}`;
    ctx.fillText('DOUBLE TAKE!', 28, 44);
    ctx.fillStyle = MUTED;
    ctx.font = `600 17px ${FONT}`;
    ctx.fillText(`Level ${game.levelIndex + 1} · ${round.scene.name}`, 30, 72);

    // Remaining counter: pips plus words.
    const total = round.differences.length;
    const left = remaining(round);
    const pipGap = 27;
    const pipsW = total * pipGap;
    const pipsX = 640 - pipsW / 2 - 52;
    for (let i = 0; i < total; i += 1) {
      const x = pipsX + i * pipGap + 10;
      const found = i < total - left;
      if (found) {
        ctx.fillStyle = GOLD;
        circle(ctx, x, 34, 9.5);
        ctx.fill();
        ctx.strokeStyle = '#8a5a00';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 4.4, 34.4);
        ctx.lineTo(x - 1.2, 37.6);
        ctx.lineTo(x + 4.8, 30.4);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(185,188,224,0.75)';
        ctx.lineWidth = 2.4;
        circle(ctx, x, 34, 9);
        ctx.stroke();
        ctx.fillStyle = 'rgba(185,188,224,0.9)';
        ctx.font = `800 13px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('?', x, 38.6);
      }
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = `800 21px ${FONT}`;
    ctx.fillText(left === 1 ? '1 to find' : `${left} to find`, pipsX + pipsW + 8, 42);

    // Timer pressure bar.
    const barX = 392;
    const barW = 496;
    const barY = 60;
    const frac = Math.max(0, round.secondsLeft / round.secondsTotal);
    ctx.fillStyle = 'rgba(12,10,32,0.72)';
    roundRect(ctx, barX, barY, barW, 22, 11);
    ctx.fill();
    const hue = Math.round(frac * 125); // green -> amber -> red
    const pulse = round.secondsLeft < 20 && game.screen === SCREEN.PLAY
      ? 0.75 + 0.25 * Math.sin(this.now * 9)
      : 1;
    ctx.save();
    roundRect(ctx, barX, barY, barW, 22, 11);
    ctx.clip();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = `hsl(${hue} 82% 52%)`;
    roundRect(ctx, barX, barY, Math.max(22, barW * frac), 22, 11);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(barX, barY, Math.max(22, barW * frac), 8);
    ctx.restore();
    ctx.strokeStyle = 'rgba(185,188,224,0.4)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, barX, barY, barW, 22, 11);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 17px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 4;
    const timeText = formatTime(round.secondsLeft);
    const textW = ctx.measureText(timeText).width;
    ctx.fillText(timeText, barX + barW / 2 + 13, barY + 16.5);
    ctx.shadowBlur = 0;
    // Little clock face left of the digits.
    const clockX = barX + barW / 2 - textW / 2 - 2;
    const clockY = barY + 11;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    circle(ctx, clockX, clockY, 7.4);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(clockX, clockY);
    ctx.lineTo(clockX, clockY - 4.6);
    ctx.moveTo(clockX, clockY);
    ctx.lineTo(clockX + 3.6, clockY + 1.6);
    ctx.stroke();

    // Score and streak, above the buttons.
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.font = `700 14px ${FONT}`;
    ctx.fillText('SCORE', VIEW_W - 28, 24);
    ctx.fillStyle = INK;
    ctx.font = `800 29px ${FONT}`;
    ctx.fillText(game.score.toLocaleString('en-US'), VIEW_W - 28, 52 - 6);
    if (round.streak >= 2 && game.screen === SCREEN.PLAY) {
      const sx = 856;
      ctx.fillStyle = '#ff9f2e';
      ctx.beginPath();
      ctx.moveTo(sx, 12);
      ctx.quadraticCurveTo(sx + 11, 26, sx + 7, 36);
      ctx.quadraticCurveTo(sx + 4, 43, sx, 43);
      ctx.quadraticCurveTo(sx - 8, 40, sx - 7, 30);
      ctx.quadraticCurveTo(sx - 6, 21, sx, 12);
      ctx.fill();
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(sx, 26);
      ctx.quadraticCurveTo(sx + 5, 34, sx + 3, 40);
      ctx.quadraticCurveTo(sx, 43, sx - 3, 40);
      ctx.quadraticCurveTo(sx - 5, 33, sx, 26);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffb84d';
      ctx.font = `800 17px ${FONT}`;
      ctx.fillText(`STREAK ×${round.streak}`, sx + 14, 38);
    }

    // Buttons.
    for (const button of buttonsFor(game.screen, game)) {
      if (button.y >= HUD_H) continue;
      drawButton(ctx, button, mouse, {
        icon: BUTTON_ICONS[button.id],
        disabled: button.id === 'hint' && round.hintsLeft <= 0,
      });
    }
  }

  /**
   * Both panels at the given rects and scale (the title screen shrinks them).
   * Markers, hint ring, wrong crosses and shake are drawn in panel space.
   */
  drawPanels(game, leftRect, rightRect, scale) {
    const round = game.round;
    this.drawPanel(game, leftRect, scale, referenceOpts(round), 'ORIGINAL', 'left');
    this.drawPanel(game, rightRect, scale, alteredOpts(round), 'CHANGED', 'right');
    this.drawEffects(game, leftRect, rightRect, scale);
  }

  drawPanel(game, rect, scale, opts, label, side) {
    const { ctx } = this;
    const round = game.round;
    let shakeX = 0;
    if (this.shake.side === side && this.now < this.shake.until) {
      const left = this.shake.until - this.now;
      shakeX = Math.sin(this.now * 70) * 7 * (left / 0.32);
    }
    ctx.save();
    ctx.translate(rect.x + shakeX, rect.y);
    ctx.scale(scale, scale);
    // Frame shadow and border.
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#2e2a52';
    roundRect(ctx, -5, -5, PANEL_W + 10, PANEL_H + 10, 22);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    // The picture itself, clipped to rounded corners.
    ctx.save();
    roundRect(ctx, 0, 0, PANEL_W, PANEL_H, 17);
    ctx.clip();
    round.scene.paint(ctx, opts, this.now);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 3;
    roundRect(ctx, -3.5, -3.5, PANEL_W + 7, PANEL_H + 7, 20);
    ctx.stroke();
    // Label pill.
    ctx.font = `800 13.5px ${FONT}`;
    const labelW = ctx.measureText(label).width + 26;
    ctx.fillStyle = 'rgba(16,14,40,0.62)';
    roundRect(ctx, 12, 12, labelW, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 12 + labelW / 2, 26);
    // Found markers.
    for (const diff of round.differences) {
      if (diff.found) this.drawMarker(diff);
    }
    // On game over, reveal what was missed.
    if (game.screen === SCREEN.GAME_OVER) {
      for (const diff of round.differences) {
        if (!diff.found) this.drawReveal(diff);
      }
    }
    // Wrong-click crosses on this panel.
    for (const mark of this.wrongMarks) {
      if (mark.side !== side) continue;
      const age = this.now - mark.born;
      if (age > 0.75) continue;
      const a = 1 - age / 0.75;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = CORAL;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      const s = 15;
      ctx.beginPath();
      ctx.moveTo(mark.x - s, mark.y - s);
      ctx.lineTo(mark.x + s, mark.y + s);
      ctx.moveTo(mark.x + s, mark.y - s);
      ctx.lineTo(mark.x - s, mark.y + s);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  drawMarker(diff) {
    const { ctx } = this;
    const born = this.markerBorn.get(diff.id);
    const age = born === undefined ? 10 : this.now - born;
    // Pop in with a little overshoot, then breathe gently.
    const pop = age < 0.34 ? 0.4 + (age / 0.34) * 0.85 - Math.pow(age / 0.34, 2) * 0.25 : 1;
    const breathe = 1 + Math.sin(this.now * 2.6 + diff.cx) * 0.02;
    const r = Math.min(48, Math.max(27, diff.r * 0.84)) * pop * breathe;
    ctx.save();
    glow(ctx, diff.cx, diff.cy, r + 16, '255,71,87', 0.32);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 7.5;
    circle(ctx, diff.cx, diff.cy, r);
    ctx.stroke();
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 4.6;
    circle(ctx, diff.cx, diff.cy, r);
    ctx.stroke();
    ctx.restore();
  }

  drawReveal(diff) {
    const { ctx } = this;
    const r = Math.min(48, Math.max(27, diff.r * 0.84));
    const pulse = 0.65 + 0.35 * Math.sin(this.now * 4.4);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#4dd8ff';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    circle(ctx, diff.cx, diff.cy, r + 5);
    ctx.stroke();
    ctx.restore();
  }

  drawEffects(game, leftRect, rightRect, scale) {
    const { ctx } = this;
    // Hint ring on the changed panel: expanding dashed rings around the region.
    if (this.hintRing) {
      const age = this.now - this.hintRing.born;
      if (age < 2.6) {
        const { diff } = this.hintRing;
        ctx.save();
        ctx.translate(rightRect.x, rightRect.y);
        ctx.scale(scale, scale);
        roundRect(ctx, 0, 0, PANEL_W, PANEL_H, 17);
        ctx.clip();
        for (let i = 0; i < 3; i += 1) {
          const phase = ((age * 0.62 + i / 3) % 1);
          const r = 26 + phase * 58;
          ctx.globalAlpha = (1 - phase) * 0.95;
          ctx.setLineDash([12, 9]);
          ctx.strokeStyle = 'rgba(60,40,0,0.85)';
          ctx.lineWidth = 7.4;
          circle(ctx, diff.cx, diff.cy, r);
          ctx.stroke();
          ctx.strokeStyle = GOLD;
          ctx.lineWidth = 4.2;
          circle(ctx, diff.cx, diff.cy, r);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.95;
        ctx.setLineDash([]);
        ctx.fillStyle = GOLD;
        circle(ctx, diff.cx, diff.cy, 4.6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(60,40,0,0.85)';
        ctx.lineWidth = 1.8;
        circle(ctx, diff.cx, diff.cy, 4.6);
        ctx.stroke();
        ctx.restore();
      } else {
        this.hintRing = null;
      }
    }
    // Particles and floaters live in full-frame coordinates (play layout).
    if (scale === 1) {
      this.particles = this.particles.filter((p) => this.now - p.born < p.life);
      for (const p of this.particles) {
        const age = this.now - p.born;
        const x = p.x + p.vx * age;
        const y = p.y + p.vy * age + 190 * age * age;
        const a = 1 - age / p.life;
        if (p.star) sparkle(ctx, x, y, p.size * 2.1, p.colour, a);
        else {
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = p.colour;
          circle(ctx, x, y, p.size);
          ctx.fill();
          ctx.restore();
        }
      }
      this.floaters = this.floaters.filter((f) => this.now - f.born < 1.15);
      ctx.textAlign = 'center';
      ctx.font = `800 27px ${FONT}`;
      for (const f of this.floaters) {
        const age = this.now - f.born;
        ctx.save();
        ctx.globalAlpha = 1 - age / 1.15;
        ctx.fillStyle = f.colour;
        ctx.shadowColor = 'rgba(0,0,0,0.65)';
        ctx.shadowBlur = 5;
        ctx.fillText(f.text, f.x, f.y - age * 52);
        ctx.restore();
      }
    }
    this.wrongMarks = this.wrongMarks.filter((m) => this.now - m.born < 0.8);
  }

  drawStrip(game) {
    const { ctx } = this;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const colour = this.messageTone === 'good' ? '#b8f1cc' : this.messageTone === 'bad' ? '#ffb3ba' : INK;
    ctx.fillStyle = colour;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(this.message, 28, STRIP_Y + 34);
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.font = `600 15.5px ${FONT}`;
    ctx.fillText('Click a change · H hint · P pause · R restart', VIEW_W - 28, STRIP_Y + 34);
  }
}
