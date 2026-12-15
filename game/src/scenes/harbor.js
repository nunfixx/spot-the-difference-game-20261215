// Scene 1 — "Harbor Lights": a fishing harbor at dusk. The painter draws the
// whole picture from a map of slot variants; the left panel uses every slot's
// first variant, the right panel overrides the slots chosen as differences.
// Slot centres double as the click targets, in panel coordinates.
import {
  PANEL_W, PANEL_H, roundRect, circle, ellipse, vGradient, glow, sparkle,
  starField, cloud, bird, cat, festoon, BULBS_WARM,
} from '../scene-kit.js';
import { makeRng } from '../rng.js';

export const HARBOR_SLOTS = [
  { id: 'moon', cx: 468, cy: 92, r: 46, variants: ['full', 'crescent'], label: 'the moon changed shape' },
  { id: 'cloud', cx: 126, cy: 82, r: 56, variants: ['present', 'absent'], label: 'a cloud drifted away' },
  { id: 'birds', cx: 222, cy: 128, r: 48, variants: ['three', 'five'], label: 'more gulls joined the flock' },
  { id: 'lighthouseStripes', cx: 508, cy: 276, r: 42, variants: ['red', 'teal'], label: 'the lighthouse was repainted' },
  { id: 'lighthouseLamp', cx: 508, cy: 206, r: 36, variants: ['lit', 'dark'], label: 'the lighthouse lamp went out' },
  { id: 'farBoat', cx: 342, cy: 334, r: 38, variants: ['present', 'absent'], label: 'a distant boat sailed off' },
  { id: 'sailPattern', cx: 240, cy: 332, r: 60, variants: ['stripes', 'plain'], label: 'the sail lost its stripes' },
  { id: 'hullColour', cx: 212, cy: 454, r: 54, variants: ['teal', 'coral'], label: 'the hull changed colour' },
  { id: 'mastFlag', cx: 224, cy: 244, r: 32, variants: ['red', 'yellow'], label: 'the pennant changed colour' },
  { id: 'sternLantern', cx: 138, cy: 426, r: 32, variants: ['lit', 'unlit'], label: 'the stern lantern went out' },
  { id: 'buoy', cx: 80, cy: 438, r: 34, variants: ['red', 'green'], label: 'the buoy changed colour' },
  { id: 'rowboatOar', cx: 450, cy: 468, r: 42, variants: ['present', 'absent'], label: 'an oar went missing' },
  { id: 'festoonBulb', cx: 300, cy: 462, r: 36, variants: ['all', 'missing'], label: 'a festoon bulb went out' },
  { id: 'gull', cx: 70, cy: 416, r: 34, variants: ['present', 'absent'], label: 'the gull on the post flew off' },
  { id: 'sign', cx: 530, cy: 480, r: 38, variants: ['nine', 'six'], label: 'the pier number changed' },
  { id: 'crates', cx: 116, cy: 550, r: 50, variants: ['three', 'two'], label: 'a crate was taken away' },
  { id: 'barrel', cx: 194, cy: 578, r: 38, variants: ['oak', 'blue'], label: 'the barrel was painted blue' },
  { id: 'bucket', cx: 258, cy: 588, r: 32, variants: ['red', 'blue'], label: 'the bucket changed colour' },
  { id: 'cat', cx: 334, cy: 578, r: 42, variants: ['present', 'absent'], label: 'the dock cat wandered off' },
  { id: 'dockLantern', cx: 512, cy: 526, r: 40, variants: ['lit', 'unlit'], label: 'the dock lantern went out' },
];

const HORIZON = 348;

function paintSky(ctx, opts, t) {
  ctx.fillStyle = vGradient(ctx, 0, HORIZON, [
    [0, '#1b2148'], [0.42, '#46306e'], [0.72, '#9c4a6e'], [0.92, '#e2703a'], [1, '#f7b267'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, HORIZON);
  starField(ctx, 7101, 0, 0, PANEL_W, 210, 90, (t * 0.14) % 1);
  // Last of the sun, a glow sitting on the horizon.
  glow(ctx, 148, HORIZON, 190, '255,166,88', 0.55);
  ctx.fillStyle = '#ffd9a0';
  circle(ctx, 148, HORIZON - 4, 26);
  ctx.fill();
  // Moon, full or crescent.
  const mx = 468;
  const my = 92;
  glow(ctx, mx, my, 78, '255,240,200', 0.35);
  ctx.fillStyle = '#fdf6d8';
  circle(ctx, mx, my, 33);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,196,150,0.55)';
  circle(ctx, mx - 11, my - 7, 6);
  ctx.fill();
  circle(ctx, mx + 9, my + 12, 4.5);
  ctx.fill();
  circle(ctx, mx + 14, my - 13, 3.6);
  ctx.fill();
  if (opts.moon === 'crescent') {
    ctx.fillStyle = '#2c2a5c';
    circle(ctx, mx + 17, my - 9, 29);
    ctx.fill();
  }
  // Clouds catching the sunset.
  if (opts.cloud === 'present') cloud(ctx, 126, 82, 62, 'rgba(122,84,130,0.9)', 'rgba(255,170,120,0.35)');
  cloud(ctx, 318, 52, 48, 'rgba(96,70,122,0.85)', 'rgba(255,170,120,0.28)');
  cloud(ctx, 536, 158, 44, 'rgba(110,76,124,0.8)', 'rgba(255,170,120,0.3)');
  cloud(ctx, 70, 196, 52, 'rgba(140,88,128,0.75)', 'rgba(255,178,128,0.4)');
  // Gulls heading home.
  const flock = opts.birds === 'five'
    ? [[196, 116, 13], [226, 132, 11], [252, 112, 12], [214, 148, 9], [262, 140, 9]]
    : [[196, 116, 13], [226, 132, 11], [252, 112, 12]];
  flock.forEach(([x, y, s], i) => bird(ctx, x, y, s, 'rgba(24,20,44,0.85)', t * 6 + i * 1.4));
}

function paintHeadlands(ctx, opts, t) {
  // Far hills.
  ctx.fillStyle = '#3d3a68';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.quadraticCurveTo(90, 292, 196, 322);
  ctx.quadraticCurveTo(300, 348, 402, 326);
  ctx.quadraticCurveTo(500, 306, 600, 332);
  ctx.lineTo(600, HORIZON);
  ctx.closePath();
  ctx.fill();
  // Tiny lit windows on the far shore.
  const rng = makeRng(4242);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 16; i += 1) {
    const x = 18 + rng.next() * 380;
    const y = 322 + rng.next() * 18;
    ctx.globalAlpha = 0.5 + rng.next() * 0.5;
    ctx.fillRect(x, y, 3.4, 4.4);
  }
  ctx.globalAlpha = 1;
  // The lighthouse point, right.
  ctx.fillStyle = '#2b2a52';
  ctx.beginPath();
  ctx.moveTo(428, HORIZON);
  ctx.quadraticCurveTo(478, 306, 528, 316);
  ctx.quadraticCurveTo(576, 326, 600, 340);
  ctx.lineTo(600, HORIZON);
  ctx.closePath();
  ctx.fill();
  paintLighthouse(ctx, opts, t);
}

function paintLighthouse(ctx, opts, t) {
  const x = 508;
  const baseY = 330;
  const topY = 222;
  // Sweeping beam behind the tower.
  if (opts.lighthouseLamp === 'lit') {
    const sweep = Math.sin(t * 0.45) * 0.16 - 0.1;
    ctx.save();
    ctx.translate(x, 208);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -330, 0);
    beam.addColorStop(0, 'rgba(255,236,170,0.5)');
    beam.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(-330, -46);
    ctx.lineTo(-330, 40);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Tapered tower with painted bands.
  const stripe = opts.lighthouseStripes === 'teal' ? '#1f8a8a' : '#d64541';
  const bands = 5;
  for (let i = 0; i < bands; i += 1) {
    const y0 = topY + ((baseY - topY) / bands) * i;
    const y1 = topY + ((baseY - topY) / bands) * (i + 1);
    const w0 = 15 + (i / bands) * 9;
    const w1 = 15 + ((i + 1) / bands) * 9;
    ctx.fillStyle = i % 2 === 0 ? '#f4ead8' : stripe;
    ctx.beginPath();
    ctx.moveTo(x - w0, y0);
    ctx.lineTo(x + w0, y0);
    ctx.lineTo(x + w1, y1);
    ctx.lineTo(x - w1, y1);
    ctx.closePath();
    ctx.fill();
  }
  // Gallery, lamp room and cap.
  ctx.fillStyle = '#33304f';
  roundRect(ctx, x - 21, topY - 8, 42, 9, 3);
  ctx.fill();
  if (opts.lighthouseLamp === 'lit') glow(ctx, x, 208, 52, '255,224,140', 0.75);
  ctx.fillStyle = opts.lighthouseLamp === 'lit' ? '#ffe9a8' : '#4a4a66';
  roundRect(ctx, x - 11, 196, 22, 24, 3);
  ctx.fill();
  ctx.strokeStyle = '#33304f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 11, 208);
  ctx.lineTo(x + 11, 208);
  ctx.moveTo(x, 196);
  ctx.lineTo(x, 220);
  ctx.stroke();
  ctx.fillStyle = '#33304f';
  ctx.beginPath();
  ctx.moveTo(x - 16, 196);
  ctx.lineTo(x, 178);
  ctx.lineTo(x + 16, 196);
  ctx.closePath();
  ctx.fill();
  // Door and a window.
  ctx.fillStyle = '#33304f';
  roundRect(ctx, x - 6, baseY - 24, 12, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  roundRect(ctx, x - 4, 258, 8, 11, 3);
  ctx.fill();
}

function paintWater(ctx, opts, t) {
  ctx.fillStyle = vGradient(ctx, HORIZON, 512, [[0, '#7a4a63'], [0.25, '#3c4470'], [1, '#1d2c4c']]);
  ctx.fillRect(0, HORIZON, PANEL_W, 512 - HORIZON);
  // Sunset path and moon path: broken horizontal streaks.
  const rng = makeRng(90210);
  for (let i = 0; i < 130; i += 1) {
    const y = HORIZON + 6 + rng.next() * 152;
    const spread = 14 + (y - HORIZON) * 0.55;
    const nearSun = rng.chance(0.62);
    const cx = nearSun ? 148 : 468;
    const x = cx + (rng.next() - 0.5) * 2 * spread;
    const len = 8 + rng.next() * 30 * (0.4 + (y - HORIZON) / 160);
    const shimmer = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 2.39));
    ctx.strokeStyle = nearSun
      ? `rgba(255,${150 + Math.floor(rng.next() * 60)},90,${shimmer * 0.75})`
      : `rgba(230,238,255,${shimmer * 0.6})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.lineTo(x + len / 2, y);
    ctx.stroke();
  }
  // General wave flecks.
  ctx.strokeStyle = 'rgba(190,214,255,0.28)';
  for (let i = 0; i < 46; i += 1) {
    const x = rng.next() * PANEL_W;
    const y = HORIZON + 10 + rng.next() * 148;
    const len = 10 + rng.next() * 22;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 2.6, x + len, y);
    ctx.stroke();
  }
  // Distant boat silhouette on the horizon.
  if (opts.farBoat === 'present') {
    ctx.fillStyle = 'rgba(30,28,58,0.9)';
    ctx.beginPath();
    ctx.moveTo(316, 340);
    ctx.lineTo(368, 340);
    ctx.lineTo(358, 348);
    ctx.lineTo(326, 348);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(340, 312, 3, 28);
    ctx.beginPath();
    ctx.moveTo(343, 313);
    ctx.lineTo(343, 338);
    ctx.lineTo(362, 338);
    ctx.closePath();
    ctx.fillStyle = 'rgba(244,234,216,0.85)';
    ctx.fill();
  }
}

function paintSailboat(ctx, opts, t) {
  const bob = Math.sin(t * 1.1) * 2.2;
  const tilt = Math.sin(t * 0.9 + 1) * 0.012;
  ctx.save();
  ctx.translate(212, 452 + bob);
  ctx.rotate(tilt);
  // Reflection smudge.
  ctx.fillStyle = 'rgba(20,26,52,0.35)';
  ellipse(ctx, 0, 34, 104, 10);
  ctx.fill();
  // Mast and boom.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -196);
  ctx.lineTo(10, 6);
  ctx.moveTo(10, -34);
  ctx.lineTo(88, -26);
  ctx.stroke();
  // Rigging.
  ctx.strokeStyle = 'rgba(240,230,210,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(10, -192);
  ctx.lineTo(-92, -2);
  ctx.moveTo(10, -192);
  ctx.lineTo(96, -4);
  ctx.stroke();
  // Main sail (right of mast), striped or plain.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(16, -188);
  ctx.quadraticCurveTo(74, -120, 84, -32);
  ctx.lineTo(16, -38);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#fdf3e0';
  ctx.fillRect(10, -196, 84, 170);
  if (opts.sailPattern === 'stripes') {
    ctx.fillStyle = '#e4572e';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(10, -176 + i * 40, 84, 17);
  }
  ctx.fillStyle = 'rgba(160,120,80,0.18)';
  ctx.fillRect(10, -196, 12, 170);
  ctx.restore();
  ctx.strokeStyle = 'rgba(120,90,60,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, -188);
  ctx.quadraticCurveTo(74, -120, 84, -32);
  ctx.lineTo(16, -38);
  ctx.closePath();
  ctx.stroke();
  // Jib (left of mast).
  ctx.fillStyle = '#f7e8cc';
  ctx.beginPath();
  ctx.moveTo(4, -182);
  ctx.quadraticCurveTo(-52, -110, -78, -14);
  ctx.lineTo(4, -30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,60,0.5)';
  ctx.stroke();
  // Pennant at the masthead.
  ctx.fillStyle = opts.mastFlag === 'yellow' ? '#ffd166' : '#e63946';
  const wave = Math.sin(t * 5) * 3;
  ctx.beginPath();
  ctx.moveTo(10, -198);
  ctx.quadraticCurveTo(30, -202 + wave, 46, -194 + wave);
  ctx.quadraticCurveTo(30, -190 + wave, 10, -186);
  ctx.closePath();
  ctx.fill();
  // Hull with a cream sheer stripe and portholes.
  const hull = opts.hullColour === 'coral' ? '#e4572e' : '#1f7a72';
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-104, -8);
  ctx.lineTo(104, -8);
  ctx.quadraticCurveTo(92, 26, 52, 34);
  ctx.lineTo(-58, 34);
  ctx.quadraticCurveTo(-94, 24, -104, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fdf3e0';
  ctx.fillRect(-104, -8, 208, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(-96, 22, 192, 5);
  ctx.fillStyle = '#ffe9a8';
  [-64, -34, 38, 66].forEach((x) => {
    circle(ctx, x, 10, 5);
    ctx.fill();
  });
  // Cabin.
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, -34, -34, 62, 27, 4);
  ctx.fill();
  ctx.fillStyle = '#6e4525';
  roundRect(ctx, -38, -40, 70, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  roundRect(ctx, -26, -28, 15, 13, 2);
  ctx.fill();
  roundRect(ctx, 2, -28, 15, 13, 2);
  ctx.fill();
  // Stern lantern on a little post.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-88, -8);
  ctx.lineTo(-88, -34);
  ctx.stroke();
  if (opts.sternLantern === 'lit') glow(ctx, -88, -42, 30, '255,214,120', 0.8);
  ctx.fillStyle = opts.sternLantern === 'lit' ? '#ffe9a8' : '#5a5a72';
  roundRect(ctx, -95, -52, 14, 18, 3);
  ctx.fill();
  ctx.strokeStyle = '#33304f';
  ctx.lineWidth = 2;
  roundRect(ctx, -95, -52, 14, 18, 3);
  ctx.stroke();
  ctx.restore();
}

function paintRowboatAndBuoy(ctx, opts, t) {
  // Buoy bobbing left.
  const bobB = Math.sin(t * 1.7 + 2) * 2.4;
  ctx.save();
  ctx.translate(80, 438 + bobB);
  ctx.rotate(Math.sin(t * 1.3) * 0.07);
  ctx.fillStyle = opts.buoy === 'green' ? '#2a9d5c' : '#d64541';
  ctx.beginPath();
  ctx.moveTo(-15, 12);
  ctx.lineTo(15, 12);
  ctx.lineTo(9, -14);
  ctx.lineTo(-9, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4ead8';
  ctx.fillRect(-12.4, -3, 24.8, 7);
  ctx.fillStyle = '#33304f';
  ctx.fillRect(-2.4, -24, 4.8, 11);
  circle(ctx, 0, -27, 4.4);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(200,224,255,0.4)';
  ctx.lineWidth = 2;
  ellipse(ctx, 80, 454, 26, 5);
  ctx.stroke();

  // Rowboat right, with or without its oar.
  const bob = Math.sin(t * 1.25 + 4) * 2;
  ctx.save();
  ctx.translate(450, 472 + bob);
  ctx.rotate(Math.sin(t * 1.05 + 2) * 0.015);
  ctx.fillStyle = 'rgba(20,26,52,0.35)';
  ellipse(ctx, 0, 26, 74, 8);
  ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(-72, -6);
  ctx.lineTo(72, -6);
  ctx.quadraticCurveTo(60, 20, 34, 25);
  ctx.lineTo(-38, 25);
  ctx.quadraticCurveTo(-62, 18, -72, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#96603a';
  ctx.fillRect(-72, -10, 144, 7);
  ctx.fillStyle = '#c98d54';
  ctx.fillRect(-40, -4, 26, 6);
  ctx.fillRect(16, -4, 26, 6);
  // A coiled rope and a fish crate inside.
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 3;
  circle(ctx, -52, 4, 8);
  ctx.stroke();
  circle(ctx, -52, 4, 4.6);
  ctx.stroke();
  ctx.fillStyle = '#a8743c';
  roundRect(ctx, 34, -16, 30, 15, 2);
  ctx.fill();
  ctx.fillStyle = '#b8c9d9';
  ellipse(ctx, 49, -17, 11, 4.4);
  ctx.fill();
  if (opts.rowboatOar === 'present') {
    ctx.strokeStyle = '#c98d54';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.lineTo(38, 16);
    ctx.stroke();
    ctx.fillStyle = '#c98d54';
    ellipse(ctx, 44, 20, 11, 5.4, 0.7);
    ctx.fill();
  }
  ctx.restore();
}

function paintDock(ctx, opts, t) {
  // Deck.
  ctx.fillStyle = vGradient(ctx, 500, PANEL_H, [[0, '#7d5636'], [1, '#54381f']]);
  ctx.fillRect(0, 500, PANEL_W, PANEL_H - 500);
  ctx.strokeStyle = 'rgba(40,24,12,0.55)';
  ctx.lineWidth = 2.4;
  for (let y = 524; y < PANEL_H; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PANEL_W, y);
    ctx.stroke();
  }
  const rng = makeRng(777);
  ctx.strokeStyle = 'rgba(40,24,12,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i += 1) {
    const x = rng.next() * PANEL_W;
    const y = 508 + rng.next() * 100;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26 + rng.next() * 40, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#3c2716';
  ctx.fillRect(0, 496, PANEL_W, 9);

  // Posts the festoon string hangs from.
  for (const px of [70, 530]) {
    ctx.fillStyle = '#4a3220';
    roundRect(ctx, px - 8, 424, 16, 118, 5);
    ctx.fill();
    ctx.fillStyle = '#5d4028';
    roundRect(ctx, px - 11, 418, 22, 12, 4);
    ctx.fill();
    ctx.strokeStyle = '#d9c49a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - 8, 452);
    ctx.lineTo(px + 8, 452);
    ctx.moveTo(px - 8, 460);
    ctx.lineTo(px + 8, 460);
    ctx.stroke();
  }
  festoon(ctx, 70, 430, 530, 430, 50, 9, BULBS_WARM, opts.festoonBulb === 'missing' ? 4 : -1, t * 0.22);

  // Gull on the left post.
  if (opts.gull === 'present') {
    ctx.save();
    ctx.translate(70, 418);
    ctx.fillStyle = '#f2f4f6';
    ellipse(ctx, 0, -12, 17, 11, -0.15);
    ctx.fill();
    circle(ctx, 14, -24, 8);
    ctx.fill();
    ctx.fillStyle = '#c9d4de';
    ellipse(ctx, -3, -14, 12, 6.4, -0.35);
    ctx.fill();
    ctx.fillStyle = '#f4a259';
    ctx.beginPath();
    ctx.moveTo(21, -25);
    ctx.lineTo(33, -22);
    ctx.lineTo(21, -20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22223a';
    circle(ctx, 16, -26, 1.9);
    ctx.fill();
    ctx.strokeStyle = '#f4a259';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.lineTo(-2, 2);
    ctx.moveTo(6, -3);
    ctx.lineTo(6, 2);
    ctx.stroke();
    ctx.restore();
  }

  // Pier sign on the right post.
  ctx.save();
  ctx.translate(530, 480);
  ctx.fillStyle = '#f4ead8';
  roundRect(ctx, -34, -19, 68, 38, 5);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  roundRect(ctx, -34, -19, 68, 38, 5);
  ctx.stroke();
  ctx.fillStyle = '#33304f';
  ctx.font = '800 19px "Noto Sans", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(opts.sign === 'six' ? 'PIER 6' : 'PIER 9', 0, 1);
  ctx.restore();

  // Crates, two or three high.
  const crate = (x, y, s) => {
    ctx.fillStyle = '#a8743c';
    roundRect(ctx, x, y, s, s, 3);
    ctx.fill();
    ctx.strokeStyle = '#7a4f24';
    ctx.lineWidth = 3;
    roundRect(ctx, x + 2, y + 2, s - 4, s - 4, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 3);
    ctx.lineTo(x + s - 3, y + s - 3);
    ctx.moveTo(x + s - 3, y + 3);
    ctx.lineTo(x + 3, y + s - 3);
    ctx.stroke();
  };
  crate(84, 556, 46);
  crate(132, 556, 46);
  if (opts.crates === 'three') crate(108, 512, 46);

  // Barrel, oak or painted blue.
  ctx.save();
  ctx.translate(194, 578);
  const barrelBody = opts.barrel === 'blue' ? '#2f6db3' : '#96603a';
  ctx.fillStyle = barrelBody;
  ctx.beginPath();
  ctx.moveTo(-19, -30);
  ctx.quadraticCurveTo(-25, 0, -19, 30);
  ctx.lineTo(19, 30);
  ctx.quadraticCurveTo(25, 0, 19, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = opts.barrel === 'blue' ? '#26598f' : '#7a4a2b';
  ellipse(ctx, 0, -30, 19, 5.6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,24,40,0.65)';
  ctx.lineWidth = 3.4;
  for (const y of [-17, 0, 17]) {
    ctx.beginPath();
    ctx.moveTo(-22.6, y);
    ctx.quadraticCurveTo(0, y + 4.4, 22.6, y);
    ctx.stroke();
  }
  ctx.restore();

  // Bucket.
  ctx.save();
  ctx.translate(258, 588);
  ctx.fillStyle = opts.bucket === 'blue' ? '#3a86c9' : '#d64541';
  ctx.beginPath();
  ctx.moveTo(-16, -16);
  ctx.lineTo(16, -16);
  ctx.lineTo(12, 18);
  ctx.lineTo(-12, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-16, -16, 32, 5);
  ctx.strokeStyle = '#8d99ae';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -16, 15, Math.PI, 0);
  ctx.stroke();
  ctx.restore();

  // Coiled rope and a draped net.
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 4;
  circle(ctx, 424, 594, 17);
  ctx.stroke();
  circle(ctx, 424, 594, 10.5);
  ctx.stroke();
  circle(ctx, 424, 594, 4.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217,196,154,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(452 + i * 9, 540);
    ctx.quadraticCurveTo(456 + i * 9, 572, 452 + i * 9, 600);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(450, 546 + i * 13);
    ctx.quadraticCurveTo(470, 552 + i * 13, 490, 546 + i * 13);
    ctx.stroke();
  }

  // The dock cat, watching the boats.
  if (opts.cat === 'present') {
    ctx.fillStyle = 'rgba(20,14,10,0.3)';
    ellipse(ctx, 334, 606, 34, 6);
    ctx.fill();
    cat(ctx, 334, 606, 46, '#2e2a3e', true);
    ctx.fillStyle = '#ffd166';
    circle(ctx, 334 - 46 * 0.3, 606 - 46 * 0.97, 2);
    ctx.fill();
  }

  // Lantern post, right foreground.
  ctx.fillStyle = '#33304f';
  roundRect(ctx, 508, 532, 8, 76, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(496, 508);
  ctx.lineTo(512, 492);
  ctx.lineTo(528, 508);
  ctx.closePath();
  ctx.fill();
  if (opts.dockLantern === 'lit') glow(ctx, 512, 522, 46, '255,214,120', 0.8);
  ctx.fillStyle = opts.dockLantern === 'lit' ? '#ffe9a8' : '#5a5a72';
  roundRect(ctx, 500, 508, 24, 28, 4);
  ctx.fill();
  ctx.strokeStyle = '#33304f';
  ctx.lineWidth = 2.6;
  roundRect(ctx, 500, 508, 24, 28, 4);
  ctx.stroke();
  sparkle(ctx, 512, 522, 7, '#fff6da', opts.dockLantern === 'lit' ? 0.9 : 0);
}

export const HARBOR = {
  id: 'harbor',
  name: 'Harbor Lights',
  tagline: 'A fishing harbor settling into dusk',
  slots: HARBOR_SLOTS,
  paint(ctx, opts, t) {
    paintSky(ctx, opts, t);
    paintHeadlands(ctx, opts, t);
    paintWater(ctx, opts, t);
    paintSailboat(ctx, opts, t);
    paintRowboatAndBuoy(ctx, opts, t);
    paintDock(ctx, opts, t);
  },
};
