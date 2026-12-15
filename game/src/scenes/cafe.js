// Scene 3 — "Café Lune": a lamplit café street after dark, the hardest hunt.
// Same slot contract: first variant on the left panel, chosen overrides on
// the right, slot centres as click targets.
import {
  PANEL_W, PANEL_H, roundRect, circle, ellipse, vGradient, glow, sparkle,
  starField, cat, festoon, BULBS_WARM,
} from '../scene-kit.js';
import { makeRng } from '../rng.js';

export const CAFE_SLOTS = [
  { id: 'moon', cx: 84, cy: 76, r: 42, variants: ['crescent', 'full'], label: 'the moon filled out' },
  { id: 'antenna', cx: 452, cy: 138, r: 34, variants: ['present', 'absent'], label: 'the rooftop antenna vanished' },
  { id: 'windowDark', cx: 300, cy: 248, r: 36, variants: ['lit', 'dark'], label: 'a window went dark' },
  { id: 'curtains', cx: 128, cy: 318, r: 36, variants: ['red', 'teal'], label: 'the curtains changed colour' },
  { id: 'catWindow', cx: 472, cy: 316, r: 36, variants: ['present', 'absent'], label: 'the window cat moved away' },
  { id: 'stringBulb', cx: 300, cy: 362, r: 36, variants: ['all', 'missing'], label: 'a string bulb went out' },
  { id: 'windowBox', cx: 100, cy: 394, r: 38, variants: ['pink', 'white'], label: 'the window-box flowers changed' },
  { id: 'hangingBasket', cx: 196, cy: 420, r: 36, variants: ['pink', 'white'], label: 'the hanging basket changed' },
  { id: 'sign', cx: 300, cy: 424, r: 54, variants: ['lune', 'luna'], label: 'the café sign was repainted' },
  { id: 'awningLeft', cx: 100, cy: 458, r: 52, variants: ['stripes', 'plain'], label: 'the shop awning lost its stripes' },
  { id: 'wreath', cx: 552, cy: 470, r: 34, variants: ['present', 'absent'], label: 'the door wreath was taken down' },
  { id: 'lampLeft', cx: 44, cy: 470, r: 42, variants: ['lit', 'unlit'], label: 'the street lamp went out' },
  { id: 'umbrella', cx: 132, cy: 494, r: 50, variants: ['red', 'teal'], label: 'the parasol changed colour' },
  { id: 'cups', cx: 132, cy: 540, r: 32, variants: ['present', 'absent'], label: 'the coffee cups were cleared' },
  { id: 'plantFlowers', cx: 240, cy: 578, r: 36, variants: ['pink', 'yellow'], label: 'the potted flowers changed' },
  { id: 'menuBoard', cx: 354, cy: 558, r: 38, variants: ['menu', 'star'], label: 'the menu board was redrawn' },
  { id: 'tablecloth', cx: 452, cy: 534, r: 38, variants: ['checked', 'plain'], label: 'the tablecloth lost its checks' },
  { id: 'chairs', cx: 498, cy: 562, r: 40, variants: ['two', 'one'], label: 'a chair was taken away' },
  { id: 'bicycle', cx: 548, cy: 552, r: 46, variants: ['present', 'absent'], label: 'the bicycle was ridden off' },
  { id: 'pigeon', cx: 300, cy: 594, r: 32, variants: ['present', 'absent'], label: 'the pigeon strutted away' },
];

function litWindow(ctx, x, y, w, h, lit = true) {
  ctx.fillStyle = lit ? '#ffd98a' : '#2c3350';
  roundRect(ctx, x, y, w, h, 3);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(255,180,90,0.35)';
    ctx.fillRect(x, y + h * 0.55, w, h * 0.45);
  }
  ctx.strokeStyle = '#241f38';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function paintSkyAndRoofs(ctx, opts, t) {
  ctx.fillStyle = vGradient(ctx, 0, 220, [[0, '#141a38'], [1, '#2c2a55']]);
  ctx.fillRect(0, 0, PANEL_W, 230);
  starField(ctx, 31337, 0, 0, PANEL_W, 190, 110, (t * 0.1) % 1);
  // Moon, crescent or full.
  glow(ctx, 84, 76, 72, '255,240,200', 0.3);
  ctx.fillStyle = '#fdf6d8';
  circle(ctx, 84, 76, 30);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,196,150,0.5)';
  circle(ctx, 74, 68, 5.4);
  ctx.fill();
  circle(ctx, 92, 86, 4);
  ctx.fill();
  if (opts.moon === 'crescent') {
    ctx.fillStyle = '#1a2044';
    circle(ctx, 99, 66, 26);
    ctx.fill();
  }
  // Rooftop silhouettes: chimneys, dormers, an antenna.
  ctx.fillStyle = '#1e1c3a';
  ctx.beginPath();
  ctx.moveTo(0, 196);
  ctx.lineTo(70, 158);
  ctx.lineTo(150, 188);
  ctx.lineTo(216, 164);
  ctx.lineTo(300, 192);
  ctx.lineTo(384, 162);
  ctx.lineTo(462, 190);
  ctx.lineTo(540, 166);
  ctx.lineTo(600, 192);
  ctx.lineTo(600, 230);
  ctx.lineTo(0, 230);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(120, 150, 20, 34);
  ctx.fillRect(330, 146, 20, 36);
  if (opts.antenna === 'present') {
    ctx.strokeStyle = '#0f0e26';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(452, 184);
    ctx.lineTo(452, 116);
    ctx.moveTo(430, 128);
    ctx.lineTo(474, 128);
    ctx.moveTo(436, 144);
    ctx.lineTo(468, 144);
    ctx.moveTo(442, 160);
    ctx.lineTo(462, 160);
    ctx.stroke();
    ctx.fillStyle = '#e63946';
    circle(ctx, 452, 112, 3.6);
    ctx.fill();
    glow(ctx, 452, 112, 12, '230,57,70', 0.5 + 0.4 * Math.sin(t * 2.4));
  }
}

function paintBuildings(ctx, opts, t) {
  // Three facades: plum, indigo, burgundy.
  const facades = [
    { x: 0, w: 200, wall: '#4a3a63', trim: '#382c4e' },
    { x: 200, w: 200, wall: '#3c4470', trim: '#2c3358' },
    { x: 400, w: 200, wall: '#5c3650', trim: '#472a3e' },
  ];
  for (const f of facades) {
    ctx.fillStyle = f.wall;
    ctx.fillRect(f.x, 196, f.w, 292);
    ctx.fillStyle = f.trim;
    ctx.fillRect(f.x, 196, f.w, 12);
    ctx.fillRect(f.x, 388, f.w, 8);
    ctx.fillRect(f.x, 476, f.w, 12);
  }
  // Upper windows, two floors.
  litWindow(ctx, 36, 224, 34, 46);
  litWindow(ctx, 128, 224, 34, 46, false);
  litWindow(ctx, 238, 224, 34, 46);
  litWindow(ctx, 330, 224, 34, 46);
  litWindow(ctx, 436, 224, 34, 46, false);
  litWindow(ctx, 528, 224, 34, 46);
  litWindow(ctx, 36, 292, 34, 46, false);
  litWindow(ctx, 238, 292, 34, 46);
  litWindow(ctx, 330, 292, 34, 46, false);
  litWindow(ctx, 528, 292, 34, 46);
  // The slot window, centre top.
  litWindow(ctx, 283, 224, 34, 46, opts.windowDark === 'lit');
  // Curtained window, left.
  litWindow(ctx, 111, 292, 34, 46);
  ctx.fillStyle = opts.curtains === 'teal' ? '#1f8a8a' : '#c9184a';
  ctx.beginPath();
  ctx.moveTo(111, 292);
  ctx.lineTo(124, 292);
  ctx.quadraticCurveTo(118, 316, 123, 338);
  ctx.lineTo(111, 338);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(145, 292);
  ctx.lineTo(132, 292);
  ctx.quadraticCurveTo(138, 316, 133, 338);
  ctx.lineTo(145, 338);
  ctx.closePath();
  ctx.fill();
  // Window with the cat, right.
  litWindow(ctx, 455, 292, 34, 46);
  if (opts.catWindow === 'present') {
    cat(ctx, 472, 336, 30, '#241f38', true);
  }
  // Window box under the left ground-floor window.
  litWindow(ctx, 83, 356, 34, 42);
  ctx.fillStyle = '#6e4525';
  roundRect(ctx, 76, 398, 48, 13, 3);
  ctx.fill();
  const boxPetal = opts.windowBox === 'white' ? '#ffffff' : '#ff8fa3';
  for (let i = 0; i < 5; i += 1) {
    const fx = 84 + i * 9;
    ctx.fillStyle = '#3e7d44';
    circle(ctx, fx, 396, 5.4);
    ctx.fill();
    ctx.fillStyle = boxPetal;
    circle(ctx, fx, 392, 4.4);
    ctx.fill();
  }
  // Hanging basket beside the café door.
  ctx.strokeStyle = '#241f38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(196, 396);
  ctx.lineTo(196, 412);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(178, 412);
  ctx.lineTo(214, 412);
  ctx.quadraticCurveTo(208, 434, 196, 434);
  ctx.quadraticCurveTo(184, 434, 178, 412);
  ctx.closePath();
  ctx.fill();
  const basketPetal = opts.hangingBasket === 'white' ? '#ffffff' : '#ff8fa3';
  const rng = makeRng(555);
  for (let i = 0; i < 9; i += 1) {
    const fx = 182 + rng.next() * 28;
    const fy = 404 + rng.next() * 9;
    ctx.fillStyle = '#3e7d44';
    circle(ctx, fx, fy + 3, 5);
    ctx.fill();
    ctx.fillStyle = basketPetal;
    circle(ctx, fx, fy, 4.2);
    ctx.fill();
  }

  // Café front, centre: big windows, door, sign.
  ctx.fillStyle = '#2c3358';
  ctx.fillRect(214, 396, 172, 92);
  glow(ctx, 262, 442, 74, '255,196,110', 0.4);
  glow(ctx, 344, 442, 74, '255,196,110', 0.4);
  litWindow(ctx, 228, 408, 62, 68);
  litWindow(ctx, 316, 408, 62, 68);
  // Silhouettes inside: a hanging lamp and a seated guest.
  ctx.fillStyle = 'rgba(60,36,20,0.75)';
  ctx.beginPath();
  ctx.moveTo(248, 408);
  ctx.lineTo(270, 408);
  ctx.lineTo(264, 424);
  ctx.lineTo(254, 424);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 348, 452, 9);
  ctx.fill();
  ellipse(ctx, 348, 472, 13, 9);
  ctx.fill();
  // Sign board.
  ctx.fillStyle = '#241f38';
  roundRect(ctx, 232, 404, 136, 40, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  roundRect(ctx, 232, 404, 136, 40, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 25px "Noto Sans", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(opts.sign === 'luna' ? 'CAFÉ LUNA' : 'CAFÉ LUNE', 300, 425);
  sparkle(ctx, 248, 424, 6, '#ffd166', 0.9);
  sparkle(ctx, 352, 424, 6, '#ffd166', 0.9);

  // Left shop: awning striped or plain, window with jars.
  litWindow(ctx, 48, 462, 104, 26, false);
  ctx.fillStyle = '#ffd98a';
  ctx.globalAlpha = 0.85;
  ctx.fillRect(52, 466, 96, 18);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(34, 462);
  ctx.lineTo(52, 434);
  ctx.lineTo(148, 434);
  ctx.lineTo(166, 462);
  ctx.closePath();
  ctx.clip();
  if (opts.awningLeft === 'stripes') {
    for (let i = 0; i < 7; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#2a9d8f' : '#fdf0d5';
      ctx.fillRect(30 + i * 20, 430, 20, 36);
    }
  } else {
    ctx.fillStyle = '#2a9d8f';
    ctx.fillRect(30, 430, 140, 36);
  }
  ctx.fillStyle = 'rgba(20,16,40,0.25)';
  ctx.fillRect(30, 452, 140, 14);
  ctx.restore();
  ctx.fillStyle = '#2a9d8f';
  for (let i = 0; i < 6; i += 1) {
    circle(ctx, 45 + i * 22, 462, 11);
    ctx.fill();
  }

  // Right door with a wreath.
  ctx.fillStyle = '#38242f';
  roundRect(ctx, 526, 430, 52, 58, 5);
  ctx.fill();
  ctx.strokeStyle = '#241f38';
  ctx.lineWidth = 3;
  roundRect(ctx, 526, 430, 52, 58, 5);
  ctx.stroke();
  litWindow(ctx, 540, 440, 24, 26);
  ctx.fillStyle = '#ffd166';
  circle(ctx, 568, 476, 3.4);
  ctx.fill();
  if (opts.wreath === 'present') {
    ctx.strokeStyle = '#3e7d44';
    ctx.lineWidth = 8;
    circle(ctx, 552, 470, 13);
    ctx.stroke();
    const wreathRng = makeRng(99);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + wreathRng.next() * 0.4;
      ctx.fillStyle = i % 2 === 0 ? '#e63946' : '#ffd166';
      circle(ctx, 552 + Math.cos(a) * 13, 470 + Math.sin(a) * 13, 3);
      ctx.fill();
    }
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(552, 486);
    ctx.lineTo(542, 478);
    ctx.lineTo(542, 492);
    ctx.closePath();
    ctx.moveTo(552, 486);
    ctx.lineTo(562, 478);
    ctx.lineTo(562, 492);
    ctx.closePath();
    ctx.fill();
  }
  // String lights across the street.
  festoon(ctx, 24, 330, 576, 330, 52, 11, BULBS_WARM, opts.stringBulb === 'missing' ? 5 : -1, t * 0.2);
}

function streetLamp(ctx, x, lit, t) {
  ctx.fillStyle = '#1c1930';
  roundRect(ctx, x - 3.4, 448, 6.8, 96, 3);
  ctx.fill();
  roundRect(ctx, x - 10, 536, 20, 10, 3);
  ctx.fill();
  if (lit) glow(ctx, x, 432, 58, '255,214,120', 0.65 + 0.06 * Math.sin(t * 7 + x));
  ctx.fillStyle = lit ? '#ffe9a8' : '#454a66';
  circle(ctx, x, 432, 13);
  ctx.fill();
  ctx.strokeStyle = '#1c1930';
  ctx.lineWidth = 3;
  circle(ctx, x, 432, 13);
  ctx.stroke();
  ctx.fillStyle = '#1c1930';
  ctx.beginPath();
  ctx.moveTo(x - 16, 424);
  ctx.lineTo(x, 406);
  ctx.lineTo(x + 16, 424);
  ctx.closePath();
  ctx.fill();
  if (lit) sparkle(ctx, x, 432, 8, '#fff6da', 0.85);
}

function cafeTable(ctx, x, y, cloth) {
  ctx.fillStyle = 'rgba(10,8,26,0.4)';
  ellipse(ctx, x, y + 40, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#2c2a44';
  ctx.fillRect(x - 3, y, 6, 38);
  ellipse(ctx, x, y + 40, 18, 4.6);
  ctx.fill();
  // Tabletop with cloth.
  ctx.save();
  ellipse(ctx, x, y, 44, 13);
  ctx.clip();
  ctx.fillStyle = cloth === 'checked' ? '#fdf6ec' : '#fdf6ec';
  ctx.fillRect(x - 46, y - 14, 92, 28);
  if (cloth === 'checked') {
    ctx.fillStyle = 'rgba(214,40,57,0.75)';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(x - 46 + i * 16, y - 14, 8, 28);
    for (let i = 0; i < 2; i += 1) ctx.fillRect(x - 46, y - 12 + i * 12, 92, 5.4);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(120,90,60,0.7)';
  ctx.lineWidth = 2;
  ellipse(ctx, x, y, 44, 13);
  ctx.stroke();
  // Cloth skirt.
  ctx.fillStyle = cloth === 'checked' ? '#f3d9d7' : '#efe6d8';
  ctx.beginPath();
  ctx.moveTo(x - 44, y);
  ctx.quadraticCurveTo(x, y + 22, x + 44, y);
  ctx.quadraticCurveTo(x, y + 10, x - 44, y);
  ctx.closePath();
  ctx.fill();
}

function chair(ctx, x, y, flip = 1) {
  ctx.strokeStyle = '#3a3454';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14 * flip, y - 34);
  ctx.quadraticCurveTo(x - 16 * flip, y - 8, x - 12 * flip, y);
  ctx.moveTo(x - 12 * flip, y);
  ctx.lineTo(x + 14 * flip, y);
  ctx.moveTo(x + 12 * flip, y);
  ctx.lineTo(x + 14 * flip, y + 30);
  ctx.moveTo(x - 10 * flip, y);
  ctx.lineTo(x - 12 * flip, y + 30);
  ctx.stroke();
  ctx.strokeStyle = '#574f7d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 15 * flip, y - 24);
  ctx.quadraticCurveTo(x - 6 * flip, y - 20, x - 13 * flip, y - 12);
  ctx.stroke();
}

function paintStreet(ctx, opts, t) {
  // Cobblestone street with puddle reflections.
  ctx.fillStyle = vGradient(ctx, 488, PANEL_H, [[0, '#3a3a5e'], [1, '#26264a']]);
  ctx.fillRect(0, 488, PANEL_W, PANEL_H - 488);
  ctx.strokeStyle = 'rgba(150,160,210,0.22)';
  ctx.lineWidth = 2;
  const rng = makeRng(8642);
  for (let row = 0; row < 5; row += 1) {
    const y = 512 + row * 26;
    for (let i = 0; i < 12; i += 1) {
      const x = i * 52 + (row % 2) * 26 + rng.next() * 6;
      ellipse(ctx, x, y, 24, 10);
      ctx.stroke();
    }
  }
  // Puddles catching the lamplight.
  for (const [px, py, pw] of [[120, 586, 66], [330, 600, 84], [500, 584, 58]]) {
    ctx.fillStyle = 'rgba(90,110,180,0.4)';
    ellipse(ctx, px, py, pw / 2, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,140,0.5)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i += 1) {
      const wob = Math.sin(t * 2.4 + i * 2.1 + px) * 3;
      ctx.beginPath();
      ctx.moveTo(px - pw / 4 + wob, py - 3 + i * 4);
      ctx.lineTo(px + pw / 4 + wob, py - 3 + i * 4);
      ctx.stroke();
    }
  }

  streetLamp(ctx, 44, opts.lampLeft === 'lit', t);
  streetLamp(ctx, 576, true, t);

  // Left table under a parasol, with coffee cups.
  ctx.strokeStyle = '#4a3a2a';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(132, 548);
  ctx.lineTo(132, 478);
  ctx.stroke();
  const parasol = opts.umbrella === 'teal' ? '#1f8a8a' : '#d62839';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(58, 506);
  ctx.quadraticCurveTo(132, 440, 206, 506);
  ctx.quadraticCurveTo(188, 494, 170, 506);
  ctx.quadraticCurveTo(151, 494, 132, 506);
  ctx.quadraticCurveTo(113, 494, 94, 506);
  ctx.quadraticCurveTo(76, 494, 58, 506);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = parasol;
  ctx.fillRect(52, 436, 160, 76);
  ctx.fillStyle = 'rgba(255,248,236,0.92)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(132, 452);
    ctx.lineTo(66 + i * 44, 512);
    ctx.lineTo(88 + i * 44, 512);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  circle(ctx, 132, 450, 5);
  ctx.fill();
  cafeTable(ctx, 132, 548, 'plain');
  chair(ctx, 76, 556, 1);
  chair(ctx, 190, 556, -1);
  if (opts.cups === 'present') {
    for (const dx of [-20, 16]) {
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, 132 + dx - 8, 532, 16, 11, 3);
      ctx.fill();
      ctx.fillStyle = '#6f4e37';
      ellipse(ctx, 132 + dx, 533, 7, 2.6);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(132 + dx + 10, 537, 4.4, -1.2, 1.2);
      ctx.stroke();
      // Steam curls.
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      const curl = Math.sin(t * 3 + dx) * 2;
      ctx.beginPath();
      ctx.moveTo(132 + dx, 528);
      ctx.quadraticCurveTo(132 + dx + curl, 520, 132 + dx - curl, 513);
      ctx.stroke();
    }
    // A little teapot between the cups.
    ctx.fillStyle = '#4a90c2';
    ellipse(ctx, 132, 538, 11, 8.4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(141, 536);
    ctx.lineTo(150, 531);
    ctx.lineTo(142, 542);
    ctx.closePath();
    ctx.fill();
    circle(ctx, 132, 529, 3);
    ctx.fill();
  }

  // Potted plant between the tables.
  ctx.save();
  ctx.translate(240, 578);
  ctx.fillStyle = '#b5542d';
  ctx.beginPath();
  ctx.moveTo(-17, -8);
  ctx.lineTo(17, -8);
  ctx.lineTo(12, 26);
  ctx.lineTo(-12, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9c4525';
  roundRect(ctx, -19, -15, 38, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#3e7d44';
  circle(ctx, 0, -30, 19);
  ctx.fill();
  circle(ctx, -15, -20, 13);
  ctx.fill();
  circle(ctx, 15, -20, 13);
  ctx.fill();
  const plantPetal = opts.plantFlowers === 'yellow' ? '#ffd93d' : '#ff8fa3';
  const prng = makeRng(2024);
  for (let i = 0; i < 8; i += 1) {
    const fx = (prng.next() - 0.5) * 38;
    const fy = -42 + prng.next() * 26;
    ctx.fillStyle = plantPetal;
    circle(ctx, fx, fy, 4.6);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    circle(ctx, fx, fy, 1.9);
    ctx.fill();
  }
  ctx.restore();

  // A-frame menu board.
  ctx.save();
  ctx.translate(354, 558);
  ctx.fillStyle = '#4a3a2a';
  ctx.beginPath();
  ctx.moveTo(-24, 42);
  ctx.lineTo(-14, -38);
  ctx.lineTo(14, -38);
  ctx.lineTo(24, 42);
  ctx.lineTo(14, 42);
  ctx.lineTo(8, -28);
  ctx.lineTo(-8, -28);
  ctx.lineTo(-14, 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2a3e';
  roundRect(ctx, -17, -36, 34, 62, 3);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2.6;
  roundRect(ctx, -17, -36, 34, 62, 3);
  ctx.stroke();
  if (opts.menuBoard === 'star') {
    sparkle(ctx, 0, -12, 13, '#ffd166', 1);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 10px "Noto Sans", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OUVERT', 0, 14);
  } else {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '800 11px "Noto Sans", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MENU', 0, -22);
    ctx.strokeStyle = 'rgba(255,233,168,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-11, -10 + i * 11);
      ctx.lineTo(11 - (i % 2) * 5, -10 + i * 11);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Right table, checked or plain cloth, one chair or two.
  cafeTable(ctx, 452, 540, opts.tablecloth === 'checked' ? 'checked' : 'plain');
  chair(ctx, 402, 552, 1);
  if (opts.chairs === 'two') chair(ctx, 500, 552, -1);
  // A vase with a rose on the right table.
  ctx.fillStyle = '#4a90c2';
  ctx.beginPath();
  ctx.moveTo(446, 538);
  ctx.lineTo(458, 538);
  ctx.lineTo(455, 522);
  ctx.lineTo(449, 522);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3e7d44';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(452, 522);
  ctx.quadraticCurveTo(450, 512, 446, 506);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  circle(ctx, 445, 503, 6);
  ctx.fill();
  ctx.fillStyle = '#c9184a';
  circle(ctx, 445, 503, 3.2);
  ctx.fill();

  // Bicycle leaning by the right lamp.
  if (opts.bicycle === 'present') {
    ctx.save();
    ctx.translate(548, 552);
    ctx.strokeStyle = '#14122a';
    ctx.lineWidth = 4;
    circle(ctx, -30, 26, 19);
    ctx.stroke();
    circle(ctx, 32, 26, 19);
    ctx.stroke();
    ctx.strokeStyle = '#2a9d8f';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, 26);
    ctx.lineTo(-4, -8);
    ctx.lineTo(26, -6);
    ctx.lineTo(32, 26);
    ctx.moveTo(-4, -8);
    ctx.lineTo(2, 26);
    ctx.lineTo(-30, 26);
    ctx.moveTo(2, 26);
    ctx.lineTo(26, -6);
    ctx.stroke();
    ctx.strokeStyle = '#14122a';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(2, -14);
    ctx.moveTo(26, -6);
    ctx.lineTo(31, -19);
    ctx.quadraticCurveTo(38, -23, 42, -17);
    ctx.stroke();
    ctx.fillStyle = '#6e4525';
    ellipse(ctx, -6, -16, 10, 4);
    ctx.fill();
    ctx.restore();
  }

  // Pigeon pecking at the cobbles.
  if (opts.pigeon === 'present') {
    const peck = Math.max(0, Math.sin(t * 2.6)) * 4;
    ctx.save();
    ctx.translate(300, 594);
    ctx.fillStyle = '#8d99ae';
    ellipse(ctx, 0, -10, 15, 10, -0.15);
    ctx.fill();
    ctx.fillStyle = '#6c7a94';
    ellipse(ctx, -3, -12, 10, 6, -0.35);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-13, -13);
    ctx.lineTo(-26, -19);
    ctx.lineTo(-23, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a6b8c';
    circle(ctx, 13, -19 + peck, 6.4);
    ctx.fill();
    ctx.fillStyle = '#2a9d8f';
    ellipse(ctx, 9, -14 + peck * 0.6, 5, 4, 0.5);
    ctx.fill();
    ctx.fillStyle = '#f4a259';
    ctx.beginPath();
    ctx.moveTo(18, -20 + peck);
    ctx.lineTo(26, -17 + peck);
    ctx.lineTo(18, -15 + peck);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#14122a';
    circle(ctx, 14.5, -21 + peck, 1.5);
    ctx.fill();
    ctx.strokeStyle = '#e07a3f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(-2, 5);
    ctx.moveTo(5, -1);
    ctx.lineTo(5, 5);
    ctx.stroke();
    ctx.restore();
  }
}

export const CAFE = {
  id: 'cafe',
  name: 'Café Lune',
  tagline: 'A lamplit café street after dark',
  slots: CAFE_SLOTS,
  paint(ctx, opts, t) {
    paintSkyAndRoofs(ctx, opts, t);
    paintBuildings(ctx, opts, t);
    paintStreet(ctx, opts, t);
  },
};
