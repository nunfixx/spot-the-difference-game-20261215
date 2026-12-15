// Small canvas drawing helpers shared by every scene painter: shapes, glows,
// gradients and deterministic decoration (stars, shimmer) that must land in
// exactly the same place on both panels.
import { makeRng } from './rng.js';

/** The logical size of one picture panel; scenes draw inside 0..PANEL_W, 0..PANEL_H. */
export const PANEL_W = 600;
export const PANEL_H = 616;

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

/** A vertical linear gradient through [offset, colour] stops. */
export function vGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

/** A soft radial glow centred at (x, y): `colour` is an "r,g,b" triple. */
export function glow(ctx, x, y, r, rgb, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.fill();
}

/** A four-point sparkle (a diamond star) of radius r. */
export function sparkle(ctx, x, y, r, colour, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

/**
 * A field of stars in the rectangle, placed by `seed` so both panels agree.
 * `twinkle` (0..1) fades a rotating subset; pass a fixed value for stills.
 */
export function starField(ctx, seed, x, y, w, h, count, twinkle = 0) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i += 1) {
    const sx = x + rng.next() * w;
    const sy = y + rng.next() * h;
    const r = 0.8 + rng.next() * 1.7;
    const phase = rng.next() * Math.PI * 2;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(phase + twinkle * Math.PI * 2));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff7e0';
    circle(ctx, sx, sy, r);
    ctx.fill();
    if (r > 2.1) sparkle(ctx, sx, sy, r * 3.2, '#fff3c4', a * 0.5);
  }
  ctx.globalAlpha = 1;
}

/** A puffy cartoon cloud centred at (x, y), `s` roughly its half-width. */
export function cloud(ctx, x, y, s, colour, shade) {
  ctx.fillStyle = colour;
  ellipse(ctx, x, y, s, s * 0.42);
  ctx.fill();
  circle(ctx, x - s * 0.45, y - s * 0.18, s * 0.42);
  ctx.fill();
  circle(ctx, x + s * 0.05, y - s * 0.34, s * 0.52);
  ctx.fill();
  circle(ctx, x + s * 0.5, y - s * 0.14, s * 0.38);
  ctx.fill();
  if (shade) {
    ctx.fillStyle = shade;
    ellipse(ctx, x, y + s * 0.3, s * 0.72, s * 0.2);
    ctx.fill();
  }
}

/** A simple flying bird: two arcs meeting at the body. */
export function bird(ctx, x, y, s, colour, flap = 0) {
  const lift = Math.sin(flap) * s * 0.35;
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(1.6, s * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y - lift);
  ctx.quadraticCurveTo(x - s * 0.45, y + s * 0.45, x, y);
  ctx.quadraticCurveTo(x + s * 0.45, y + s * 0.45, x + s, y - lift);
  ctx.stroke();
}

/** A sitting cat silhouette with a curled tail, facing left. `s` is body height. */
export function cat(ctx, x, y, s, colour, tailUp = true) {
  ctx.fillStyle = colour;
  // Haunch and chest.
  ellipse(ctx, x, y - s * 0.32, s * 0.42, s * 0.36);
  ctx.fill();
  ellipse(ctx, x - s * 0.18, y - s * 0.52, s * 0.3, s * 0.42);
  ctx.fill();
  // Head with ears.
  circle(ctx, x - s * 0.22, y - s * 0.95, s * 0.27);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.46, y - s * 1.08);
  ctx.lineTo(x - s * 0.42, y - s * 1.34);
  ctx.lineTo(x - s * 0.24, y - s * 1.16);
  ctx.moveTo(x - s * 0.18, y - s * 1.18);
  ctx.lineTo(x - s * 0.04, y - s * 1.36);
  ctx.lineTo(x + s * 0.02, y - s * 1.1);
  ctx.fill();
  // Front leg.
  roundRect(ctx, x - s * 0.34, y - s * 0.42, s * 0.15, s * 0.42, s * 0.07);
  ctx.fill();
  // Tail: curled around the feet, or raised behind.
  ctx.strokeStyle = colour;
  ctx.lineWidth = s * 0.13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (tailUp) {
    ctx.moveTo(x + s * 0.36, y - s * 0.3);
    ctx.quadraticCurveTo(x + s * 0.72, y - s * 0.55, x + s * 0.6, y - s * 1.05);
  } else {
    ctx.moveTo(x + s * 0.34, y - s * 0.12);
    ctx.quadraticCurveTo(x + s * 0.1, y + s * 0.04, x - s * 0.42, y - s * 0.02);
  }
  ctx.stroke();
}

/** A string of festoon lights sagging between two points, bulbs along the curve. */
export function festoon(ctx, x0, y0, x1, y1, sag, bulbs, colours, missing = -1, twinkle = 0) {
  const midX = (x0 + x1) / 2;
  const midY = Math.max(y0, y1) + sag;
  ctx.strokeStyle = 'rgba(30,24,40,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(midX, midY, x1, y1);
  ctx.stroke();
  for (let i = 0; i < bulbs; i += 1) {
    if (i === missing) continue;
    const t = (i + 0.5) / bulbs;
    const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * midX + t * t * x1;
    const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * midY + t * t * y1;
    const colour = colours[i % colours.length];
    const flicker = 0.82 + 0.18 * Math.sin(twinkle * Math.PI * 2 + i * 1.7);
    glow(ctx, bx, by + 7, 17, colour.rgb, 0.5 * flicker);
    ctx.strokeStyle = 'rgba(30,24,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by + 5);
    ctx.stroke();
    ctx.fillStyle = colour.fill;
    circle(ctx, bx, by + 9, 4.6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    circle(ctx, bx - 1.4, by + 7.4, 1.5);
    ctx.fill();
  }
}

/** Warm bulb palette used by the festoon strings. */
export const BULBS_WARM = [
  { fill: '#ffd166', rgb: '255,209,102' },
  { fill: '#ff8fa3', rgb: '255,143,163' },
  { fill: '#8ecae6', rgb: '142,202,230' },
  { fill: '#b8f1cc', rgb: '184,241,204' },
];

/** Clip subsequent drawing to a rounded rectangle; pair with ctx.restore(). */
export function clipRound(ctx, x, y, w, h, r) {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
}
