// Scene 2 — "Garden Market": a sunny village square with three market stalls,
// a fountain and bunting overhead. Same slot contract as the harbor: the left
// panel paints every slot's first variant, the right panel overrides the
// chosen differences.
import {
  PANEL_W, PANEL_H, roundRect, circle, ellipse, vGradient, glow, sparkle,
  cloud, bird, cat,
} from '../scene-kit.js';
import { makeRng } from '../rng.js';

export const MARKET_SLOTS = [
  { id: 'sun', cx: 92, cy: 84, r: 48, variants: ['shades', 'plain'], label: 'the sun took its sunglasses off' },
  { id: 'cloud', cx: 498, cy: 108, r: 52, variants: ['present', 'absent'], label: 'a cloud drifted away' },
  { id: 'chimneySmoke', cx: 452, cy: 192, r: 36, variants: ['present', 'absent'], label: 'the chimney stopped smoking' },
  { id: 'roofBird', cx: 298, cy: 218, r: 32, variants: ['present', 'absent'], label: 'the bird left the rooftop' },
  { id: 'shutters', cx: 148, cy: 284, r: 34, variants: ['open', 'closed'], label: 'the shutters were closed' },
  { id: 'treeApples', cx: 68, cy: 268, r: 54, variants: ['red', 'green'], label: 'the apples turned green' },
  { id: 'bunting', cx: 300, cy: 292, r: 36, variants: ['all', 'missing'], label: 'a bunting flag went missing' },
  { id: 'butterfly', cx: 430, cy: 302, r: 34, variants: ['present', 'absent'], label: 'the butterfly fluttered off' },
  { id: 'awningLeft', cx: 140, cy: 350, r: 56, variants: ['red', 'blue'], label: 'the awning changed colour' },
  { id: 'awningCentre', cx: 300, cy: 350, r: 56, variants: ['green', 'purple'], label: 'the awning changed colour' },
  { id: 'signIcon', cx: 300, cy: 398, r: 34, variants: ['bread', 'fish'], label: 'the stall sign changed' },
  { id: 'fruitPile', cx: 110, cy: 416, r: 38, variants: ['apples', 'oranges'], label: 'apples became oranges' },
  { id: 'jars', cx: 368, cy: 412, r: 36, variants: ['three', 'two'], label: 'a jar of jam was sold' },
  { id: 'stallCat', cx: 178, cy: 472, r: 38, variants: ['present', 'absent'], label: 'the market cat slipped away' },
  { id: 'sacks', cx: 398, cy: 480, r: 36, variants: ['two', 'three'], label: 'another sack appeared' },
  { id: 'flowerBuckets', cx: 466, cy: 454, r: 42, variants: ['pink', 'yellow'], label: 'the flowers changed colour' },
  { id: 'vegCrate', cx: 96, cy: 516, r: 44, variants: ['carrots', 'cabbages'], label: 'carrots became cabbages' },
  { id: 'duck', cx: 356, cy: 550, r: 34, variants: ['present', 'absent'], label: 'the fountain duck paddled off' },
  { id: 'bicycleBasket', cx: 522, cy: 512, r: 44, variants: ['flowers', 'empty'], label: 'the bicycle basket was emptied' },
  { id: 'borderFlower', cx: 152, cy: 590, r: 34, variants: ['red', 'purple'], label: 'one border flower changed colour' },
];

function paintSkyAndRoofs(ctx, opts, t) {
  ctx.fillStyle = vGradient(ctx, 0, 300, [[0, '#8fd4f2'], [0.7, '#cdeffb'], [1, '#eaf9ec']]);
  ctx.fillRect(0, 0, PANEL_W, 320);
  // Sun with optional sunglasses.
  glow(ctx, 92, 84, 96, '255,214,90', 0.55);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.sin(t * 0.6) * 0.05;
    ctx.beginPath();
    ctx.moveTo(92 + Math.cos(a) * 46, 84 + Math.sin(a) * 46);
    ctx.lineTo(92 + Math.cos(a) * 60, 84 + Math.sin(a) * 60);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd93d';
  circle(ctx, 92, 84, 40);
  ctx.fill();
  ctx.fillStyle = '#ffe873';
  circle(ctx, 80, 72, 26);
  ctx.fill();
  if (opts.sun === 'shades') {
    ctx.fillStyle = '#263238';
    roundRect(ctx, 60, 74, 26, 17, 6);
    ctx.fill();
    roundRect(ctx, 98, 74, 26, 17, 6);
    ctx.fill();
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(86, 80);
    ctx.lineTo(98, 80);
    ctx.stroke();
    ctx.strokeStyle = '#b26a00';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(92, 96, 13, 0.25, Math.PI - 0.25);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#8a5a00';
    circle(ctx, 79, 80, 3.6);
    ctx.fill();
    circle(ctx, 105, 80, 3.6);
    ctx.fill();
    ctx.strokeStyle = '#8a5a00';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(92, 92, 14, 0.3, Math.PI - 0.3);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,140,120,0.65)';
    circle(ctx, 66, 94, 6);
    ctx.fill();
    circle(ctx, 118, 94, 6);
    ctx.fill();
  }
  cloud(ctx, 292, 66, 54, 'rgba(255,255,255,0.95)', 'rgba(180,220,240,0.6)');
  if (opts.cloud === 'present') cloud(ctx, 498, 108, 58, 'rgba(255,255,255,0.95)', 'rgba(180,220,240,0.6)');
  cloud(ctx, 176, 150, 40, 'rgba(255,255,255,0.85)', 'rgba(180,220,240,0.5)');
  bird(ctx, 392, 120, 11, 'rgba(38,64,84,0.8)', t * 7);
  bird(ctx, 424, 140, 9, 'rgba(38,64,84,0.7)', t * 7 + 2);

  // Rolling hills behind the rooftops.
  ctx.fillStyle = '#9fd8a8';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(140, 238, 300, 282);
  ctx.quadraticCurveTo(460, 322, 600, 272);
  ctx.lineTo(600, 340);
  ctx.lineTo(0, 340);
  ctx.closePath();
  ctx.fill();

  // Three houses: cream, peach, rose, with terracotta roofs.
  const houses = [
    { x: 52, w: 168, wall: '#fdf0d5', roof: '#c8553d' },
    { x: 228, w: 150, wall: '#ffe3c2', roof: '#b84a39' },
    { x: 386, w: 164, wall: '#fde2e4', roof: '#c8553d' },
  ];
  for (const h of houses) {
    ctx.fillStyle = h.wall;
    ctx.fillRect(h.x, 252, h.w, 96);
    ctx.fillStyle = h.roof;
    ctx.beginPath();
    ctx.moveTo(h.x - 12, 256);
    ctx.lineTo(h.x + h.w / 2, 204);
    ctx.lineTo(h.x + h.w + 12, 256);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,30,0.45)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      const y = 256 - i * 13;
      const inset = i * (h.w / 2 + 12) / 4;
      ctx.beginPath();
      ctx.moveTo(h.x - 12 + inset, y);
      ctx.lineTo(h.x + h.w + 12 - inset, y);
      ctx.stroke();
    }
  }
  // Chimney with drifting smoke puffs.
  ctx.fillStyle = '#a85751';
  ctx.fillRect(440, 196, 24, 40);
  ctx.fillStyle = '#8c423e';
  ctx.fillRect(436, 190, 32, 9);
  if (opts.chimneySmoke === 'present') {
    for (let i = 0; i < 4; i += 1) {
      const drift = ((t * 0.24 + i * 0.27) % 1);
      const x = 452 + drift * 34;
      const y = 182 - drift * 44;
      ctx.fillStyle = `rgba(255,255,255,${0.85 - drift * 0.6})`;
      circle(ctx, x, y, 7 + drift * 10);
      ctx.fill();
    }
  }
  // Windows; the left house has shutters that open or close.
  const windowPane = (x, y) => {
    ctx.fillStyle = '#7fb6c9';
    roundRect(ctx, x, y, 30, 38, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 34);
    ctx.lineTo(x + 17, y + 4);
    ctx.lineTo(x + 24, y + 4);
    ctx.lineTo(x + 12, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, 30, 38, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 15, y);
    ctx.lineTo(x + 15, y + 38);
    ctx.stroke();
  };
  windowPane(84, 268);
  windowPane(268, 268);
  windowPane(330, 268);
  windowPane(500, 268);
  // Shuttered window on the left house.
  windowPane(133, 266);
  ctx.fillStyle = '#2a9d8f';
  if (opts.shutters === 'open') {
    roundRect(ctx, 116, 266, 15, 38, 2);
    ctx.fill();
    roundRect(ctx, 165, 266, 15, 38, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,90,80,0.7)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(118, 274 + i * 8);
      ctx.lineTo(129, 274 + i * 8);
      ctx.moveTo(167, 274 + i * 8);
      ctx.lineTo(178, 274 + i * 8);
      ctx.stroke();
    }
  } else {
    roundRect(ctx, 133, 266, 15, 38, 2);
    ctx.fill();
    roundRect(ctx, 148, 266, 15, 38, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,90,80,0.7)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(135, 274 + i * 8);
      ctx.lineTo(161, 274 + i * 8);
      ctx.stroke();
    }
  }
  // Bird on the middle roof.
  if (opts.roofBird === 'present') {
    ctx.save();
    ctx.translate(298, 218);
    ctx.fillStyle = '#4a90c2';
    ellipse(ctx, 0, -8, 13, 9, -0.2);
    ctx.fill();
    circle(ctx, 10, -16, 6.4);
    ctx.fill();
    ctx.fillStyle = '#f4a259';
    ctx.beginPath();
    ctx.moveTo(15, -17);
    ctx.lineTo(24, -14);
    ctx.lineTo(15, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2f6da3';
    ellipse(ctx, -3, -10, 9, 5, -0.4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(-22, -16);
    ctx.lineTo(-19, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d3557';
    circle(ctx, 12, -18, 1.6);
    ctx.fill();
    ctx.restore();
  }
}

function paintTree(ctx, x, y, s, fruitColour) {
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y);
  ctx.quadraticCurveTo(x - 5 * s, y - 52 * s, x - 14 * s, y - 84 * s);
  ctx.lineTo(x - 4 * s, y - 88 * s);
  ctx.quadraticCurveTo(x, y - 60 * s, x + 4 * s, y - 88 * s);
  ctx.lineTo(x + 15 * s, y - 82 * s);
  ctx.quadraticCurveTo(x + 6 * s, y - 50 * s, x + 10 * s, y);
  ctx.closePath();
  ctx.fill();
  const blobs = [[0, -118, 52], [-42, -94, 38], [42, -96, 40], [-18, -140, 38], [24, -138, 36]];
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = '#4e9b47';
    circle(ctx, x + dx * s, y + dy * s, r * s);
    ctx.fill();
  }
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = '#67b95c';
    circle(ctx, x + (dx - 8) * s, y + (dy - 10) * s, r * 0.62 * s);
    ctx.fill();
  }
  if (fruitColour) {
    const rng = makeRng(1357);
    for (let i = 0; i < 17; i += 1) {
      const a = rng.next() * Math.PI * 2;
      const d = rng.next() * 52 * s;
      const fx = x + Math.cos(a) * d;
      const fy = y - 112 * s + Math.sin(a) * d * 0.78;
      ctx.fillStyle = fruitColour;
      circle(ctx, fx, fy, 5.4 * s);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      circle(ctx, fx - 1.8 * s, fy - 1.8 * s, 1.7 * s);
      ctx.fill();
    }
  }
}

function paintStall(ctx, x, w, stripe, goods) {
  const topY = 326;
  const counterY = 428;
  // Posts and counter.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x + 4, topY + 26, 9, counterY - topY + 66);
  ctx.fillRect(x + w - 13, topY + 26, 9, counterY - topY + 66);
  ctx.fillStyle = '#a8743c';
  roundRect(ctx, x, counterY, w, 58, 4);
  ctx.fill();
  ctx.fillStyle = '#96603a';
  ctx.fillRect(x, counterY, w, 10);
  ctx.strokeStyle = 'rgba(90,55,25,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 4) * i, counterY + 12);
    ctx.lineTo(x + (w / 4) * i, counterY + 54);
    ctx.stroke();
  }
  // Goods sit on the counter, behind the awning's scalloped edge.
  goods(x, w, counterY);
  // Striped awning with a scalloped valance.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 14, topY + 34);
  ctx.lineTo(x + 12, topY - 16);
  ctx.lineTo(x + w - 12, topY - 16);
  ctx.lineTo(x + w + 14, topY + 34);
  ctx.closePath();
  ctx.clip();
  const stripeW = 24;
  for (let i = 0; i * stripeW < w + 60; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? stripe : '#fff8ec';
    ctx.fillRect(x - 20 + i * stripeW, topY - 20, stripeW, 60);
  }
  ctx.fillStyle = 'rgba(90,50,20,0.16)';
  ctx.fillRect(x - 20, topY + 18, w + 40, 22);
  ctx.restore();
  ctx.fillStyle = stripe;
  const scallops = Math.floor((w + 28) / 22);
  for (let i = 0; i < scallops; i += 1) {
    circle(ctx, x - 3 + i * 22, topY + 34, 11);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,248,236,0.9)';
  for (let i = 0; i < scallops; i += 2) {
    circle(ctx, x - 3 + i * 22, topY + 34, 7);
    ctx.fill();
  }
}

function fruitPile(ctx, cx, baseY, colour, leaf) {
  const rows = [[-26, 0], [-9, 0], [9, 0], [26, 0], [-17, -13], [0, -13], [17, -13], [-8, -25], [8, -25], [0, -36]];
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(cx - 42, baseY + 4);
  ctx.lineTo(cx + 42, baseY + 4);
  ctx.lineTo(cx + 34, baseY + 20);
  ctx.lineTo(cx - 34, baseY + 20);
  ctx.closePath();
  ctx.fill();
  for (const [dx, dy] of rows) {
    ctx.fillStyle = colour;
    circle(ctx, cx + dx, baseY + dy, 10.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    circle(ctx, cx + dx - 3.4, baseY + dy - 3.6, 3);
    ctx.fill();
    if (leaf) {
      ctx.fillStyle = '#4e9b47';
      ellipse(ctx, cx + dx + 4, baseY + dy - 10, 5, 2.6, -0.6);
      ctx.fill();
    }
  }
}

function paintMarket(ctx, opts, t) {
  // Ground behind the stalls: a hedge row and warm earth, so the square
  // does not float over the backdrop.
  ctx.fillStyle = vGradient(ctx, 330, 492, [[0, '#b7dd9a'], [1, '#e6d3a8']]);
  ctx.fillRect(0, 330, PANEL_W, 162);
  ctx.fillStyle = '#6fae56';
  for (let x = 8; x < PANEL_W; x += 34) {
    circle(ctx, x, 352, 21);
    ctx.fill();
  }
  ctx.fillStyle = '#84c168';
  for (let x = 24; x < PANEL_W; x += 34) {
    circle(ctx, x, 344, 15);
    ctx.fill();
  }

  // Bunting strung over the square.
  const bx0 = 36;
  const bx1 = 564;
  const by = 262;
  const sag = 46;
  ctx.strokeStyle = 'rgba(90,64,40,0.8)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bx0, by);
  ctx.quadraticCurveTo(300, by + sag * 2, bx1, by);
  ctx.stroke();
  const flagColours = ['#e63946', '#ffd166', '#2a9d8f', '#4a90c2', '#ff8fa3'];
  const flags = 15;
  for (let i = 0; i < flags; i += 1) {
    if (opts.bunting === 'missing' && i === 7) continue;
    const tt = (i + 0.5) / flags;
    const fx = (1 - tt) * (1 - tt) * bx0 + 2 * (1 - tt) * tt * 300 + tt * tt * bx1;
    const fy = (1 - tt) * (1 - tt) * by + 2 * (1 - tt) * tt * (by + sag * 2) + tt * tt * by;
    const sway = Math.sin(t * 2.2 + i * 0.9) * 2.4;
    ctx.fillStyle = flagColours[i % flagColours.length];
    ctx.beginPath();
    ctx.moveTo(fx - 11, fy);
    ctx.lineTo(fx + 11, fy);
    ctx.lineTo(fx + sway, fy + 24);
    ctx.closePath();
    ctx.fill();
  }

  // Butterfly near the right tree.
  if (opts.butterfly === 'present') {
    const bx = 430 + Math.sin(t * 1.8) * 9;
    const byy = 302 + Math.cos(t * 2.6) * 6;
    const flap = Math.abs(Math.sin(t * 11)) * 0.75 + 0.25;
    ctx.fillStyle = '#9b5de5';
    ellipse(ctx, bx - 9 * flap, byy - 5, 10 * flap, 7, -0.5);
    ctx.fill();
    ellipse(ctx, bx + 9 * flap, byy - 5, 10 * flap, 7, 0.5);
    ctx.fill();
    ellipse(ctx, bx - 7 * flap, byy + 5, 7.4 * flap, 5.4, 0.5);
    ctx.fill();
    ellipse(ctx, bx + 7 * flap, byy + 5, 7.4 * flap, 5.4, -0.5);
    ctx.fill();
    ctx.fillStyle = '#3a2a4d';
    ellipse(ctx, bx, byy, 2.6, 8);
    ctx.fill();
  }

  // Left stall: fruit. Centre stall: jam and bread. Right stall: flowers.
  paintStall(ctx, 66, 148, opts.awningLeft === 'blue' ? '#3a86c9' : '#e63946', (x, w, counterY) => {
    fruitPile(ctx, x + 44, counterY - 16, opts.fruitPile === 'oranges' ? '#f4841f' : '#d62828', opts.fruitPile !== 'oranges');
    fruitPile(ctx, x + 108, counterY - 16, '#ffd93d', true);
  });
  paintStall(ctx, 226, 148, opts.awningCentre === 'purple' ? '#9b5de5' : '#2a9d5c', (x, w, counterY) => {
    // Bread loaves.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = '#e0a458';
      ellipse(ctx, x + 30 + i * 6, counterY - 12 - i * 13, 24, 11, -0.12);
      ctx.fill();
      ctx.strokeStyle = '#b87a34';
      ctx.lineWidth = 2.2;
      for (let s = 0; s < 3; s += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 18 + i * 6 + s * 12, counterY - 18 - i * 13);
        ctx.lineTo(x + 24 + i * 6 + s * 12, counterY - 11 - i * 13);
        ctx.stroke();
      }
    }
    // Jam jars, three or two.
    const jarCount = opts.jars === 'two' ? 2 : 3;
    const jarColours = ['#c9184a', '#f4841f', '#7b2cbf'];
    for (let i = 0; i < jarCount; i += 1) {
      const jx = x + 96 + i * 24;
      ctx.fillStyle = jarColours[i];
      roundRect(ctx, jx, counterY - 34, 19, 32, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(jx + 3, counterY - 30, 4, 22);
      ctx.fillStyle = '#e63946';
      roundRect(ctx, jx - 1.5, counterY - 41, 22, 9, 3);
      ctx.fill();
    }
  });
  // Hanging sign under the centre awning: a loaf or a fish.
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(286, 362);
  ctx.lineTo(292, 380);
  ctx.moveTo(314, 362);
  ctx.lineTo(308, 380);
  ctx.stroke();
  ctx.fillStyle = '#fdf0d5';
  roundRect(ctx, 272, 380, 56, 40, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  roundRect(ctx, 272, 380, 56, 40, 6);
  ctx.stroke();
  if (opts.signIcon === 'fish') {
    ctx.fillStyle = '#4a90c2';
    ellipse(ctx, 298, 400, 17, 8.4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(313, 400);
    ctx.lineTo(324, 391);
    ctx.lineTo(324, 409);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fdf0d5';
    circle(ctx, 289, 397, 2.4);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e0a458';
    ellipse(ctx, 300, 402, 19, 10, -0.1);
    ctx.fill();
    ctx.strokeStyle = '#b87a34';
    ctx.lineWidth = 2.4;
    for (let s = 0; s < 3; s += 1) {
      ctx.beginPath();
      ctx.moveTo(288 + s * 11, 396);
      ctx.lineTo(293 + s * 11, 402);
      ctx.stroke();
    }
  }
  paintStall(ctx, 390, 148, '#f4841f', (x, w, counterY) => {
    // Buckets of cut flowers.
    const petal = opts.flowerBuckets === 'yellow' ? '#ffd93d' : '#ff8fa3';
    for (let b = 0; b < 3; b += 1) {
      const bx = x + 30 + b * 46;
      ctx.strokeStyle = '#4e9b47';
      ctx.lineWidth = 2.6;
      for (let s = -1; s <= 1; s += 1) {
        ctx.beginPath();
        ctx.moveTo(bx, counterY - 6);
        ctx.lineTo(bx + s * 11, counterY - 40);
        ctx.stroke();
        ctx.fillStyle = petal;
        for (let p = 0; p < 5; p += 1) {
          const a = (p / 5) * Math.PI * 2;
          circle(ctx, bx + s * 11 + Math.cos(a) * 6, counterY - 44 + Math.sin(a) * 6, 5.4);
          ctx.fill();
        }
        ctx.fillStyle = '#fff3b0';
        circle(ctx, bx + s * 11, counterY - 44, 4);
        ctx.fill();
      }
      ctx.fillStyle = '#8d99ae';
      ctx.beginPath();
      ctx.moveTo(bx - 14, counterY - 16);
      ctx.lineTo(bx + 14, counterY - 16);
      ctx.lineTo(bx + 10, counterY + 16);
      ctx.lineTo(bx - 10, counterY + 16);
      ctx.closePath();
      ctx.fill();
    }
  });

  // Cat asleep in the shade of the left stall.
  if (opts.stallCat === 'present') {
    ctx.fillStyle = 'rgba(60,40,20,0.25)';
    ellipse(ctx, 178, 502, 30, 5.4);
    ctx.fill();
    cat(ctx, 178, 502, 42, '#e07a3f', false);
    ctx.strokeStyle = 'rgba(140,70,25,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(165, 470);
    ctx.lineTo(171, 481);
    ctx.moveTo(176, 466);
    ctx.lineTo(181, 477);
    ctx.stroke();
  }
  // Sacks by the centre stall, two or three.
  const sack = (x, y, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 22);
    ctx.quadraticCurveTo(x - 19, y - 8, x - 7, y - 16);
    ctx.lineTo(x + 7, y - 16);
    ctx.quadraticCurveTo(x + 19, y - 8, x + 15, y + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,80,40,0.8)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 13);
    ctx.lineTo(x + 8, y - 13);
    ctx.stroke();
  };
  sack(384, 480, '#d9c49a');
  sack(414, 484, '#cbb27f');
  if (opts.sacks === 'three') sack(399, 458, '#e6d3ab');
}

function paintPlaza(ctx, opts, t) {
  // Cobblestone plaza with grass verges.
  ctx.fillStyle = vGradient(ctx, 486, PANEL_H, [[0, '#efe3cb'], [1, '#e0cda6']]);
  ctx.fillRect(0, 486, PANEL_W, PANEL_H - 486);
  ctx.strokeStyle = 'rgba(160,130,90,0.4)';
  ctx.lineWidth = 2;
  const rng = makeRng(2468);
  for (let row = 0; row < 5; row += 1) {
    const y = 506 + row * 26;
    for (let i = 0; i < 12; i += 1) {
      const x = i * 52 + (row % 2) * 26 + rng.next() * 6;
      ellipse(ctx, x, y, 24, 10);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#7ec850';
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.quadraticCurveTo(90, 500, 120, 540);
  ctx.quadraticCurveTo(80, 590, 0, 600);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(600, 486);
  ctx.quadraticCurveTo(516, 502, 488, 544);
  ctx.quadraticCurveTo(526, 592, 600, 602);
  ctx.closePath();
  ctx.fill();

  // Vegetable crate on the left verge.
  ctx.save();
  ctx.translate(96, 516);
  if (opts.vegCrate === 'cabbages') {
    for (const [dx, dy] of [[-20, -6], [2, -12], [22, -5], [-9, -22], [13, -21]]) {
      ctx.fillStyle = '#7fbc5a';
      circle(ctx, dx, dy, 14);
      ctx.fill();
      ctx.strokeStyle = '#5d9440';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, 9, 0.4, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dx, dy, 4.6, 2.2, Math.PI * 2.1);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      const dx = -26 + i * 10.5;
      ctx.fillStyle = '#f4841f';
      ctx.beginPath();
      ctx.moveTo(dx - 5, -16);
      ctx.lineTo(dx + 5, -16);
      ctx.lineTo(dx, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#4e9b47';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(dx, -16);
      ctx.lineTo(dx - 4, -28);
      ctx.moveTo(dx, -16);
      ctx.lineTo(dx + 4, -29);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#a8743c';
  roundRect(ctx, -40, -4, 80, 34, 3);
  ctx.fill();
  ctx.strokeStyle = '#7a4f24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-40, 8);
  ctx.lineTo(40, 8);
  ctx.moveTo(-40, 20);
  ctx.lineTo(40, 20);
  ctx.stroke();
  ctx.restore();

  // Fountain in the middle of the square.
  ctx.save();
  ctx.translate(300, 536);
  ctx.fillStyle = 'rgba(90,70,40,0.25)';
  ellipse(ctx, 0, 52, 118, 15);
  ctx.fill();
  ctx.fillStyle = '#b8c4cc';
  ellipse(ctx, 0, 30, 112, 34);
  ctx.fill();
  ctx.fillStyle = '#9fb2bc';
  ellipse(ctx, 0, 24, 112, 32);
  ctx.fill();
  ctx.fillStyle = '#7fd4e8';
  ellipse(ctx, 0, 24, 96, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i += 1) {
    const phase = ((t * 0.7 + i * 0.29) % 1);
    ctx.globalAlpha = 0.7 - phase * 0.55;
    ellipse(ctx, -40 + i * 26, 26, 8 + phase * 17, 3 + phase * 5);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Column and top bowl.
  ctx.fillStyle = '#aebec7';
  roundRect(ctx, -9, -44, 18, 66, 4);
  ctx.fill();
  ellipse(ctx, 0, -46, 38, 11);
  ctx.fill();
  ctx.fillStyle = '#7fd4e8';
  ellipse(ctx, 0, -49, 31, 8);
  ctx.fill();
  ctx.fillStyle = '#aebec7';
  circle(ctx, 0, -64, 7);
  ctx.fill();
  // Arcing jets.
  ctx.strokeStyle = 'rgba(160,225,245,0.9)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -66);
    ctx.quadraticCurveTo(dir * 34, -84, dir * 52, -46);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * 30, -50);
    ctx.quadraticCurveTo(dir * 66, -58, dir * 82, 16);
    ctx.stroke();
  }
  sparkle(ctx, -52, -44, 6, '#ffffff', 0.8);
  sparkle(ctx, 54, -42, 5, '#ffffff', 0.7);
  // The fountain duck.
  if (opts.duck === 'present') {
    const bob = Math.sin(t * 2.2) * 1.8;
    ctx.save();
    ctx.translate(56, 14 + bob);
    ctx.fillStyle = '#ffd93d';
    ellipse(ctx, 0, 0, 17, 11);
    ctx.fill();
    circle(ctx, 13, -11, 8.4);
    ctx.fill();
    ctx.fillStyle = '#f4841f';
    ellipse(ctx, 22, -9, 6.4, 3.6);
    ctx.fill();
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, -3, -2, 10, 6, -0.3);
    ctx.fill();
    ctx.fillStyle = '#263238';
    circle(ctx, 15, -13, 1.8);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Bicycle leaning at the right verge, basket full or empty.
  ctx.save();
  ctx.translate(522, 540);
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 4;
  circle(ctx, -34, 22, 21);
  ctx.stroke();
  circle(ctx, 38, 22, 21);
  ctx.stroke();
  ctx.strokeStyle = '#c9184a';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, 22);
  ctx.lineTo(-6, -14);
  ctx.lineTo(30, -12);
  ctx.lineTo(38, 22);
  ctx.moveTo(-6, -14);
  ctx.lineTo(4, 22);
  ctx.lineTo(-34, 22);
  ctx.moveTo(4, 22);
  ctx.lineTo(30, -12);
  ctx.stroke();
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-12, -20);
  ctx.lineTo(0, -20);
  ctx.moveTo(30, -12);
  ctx.lineTo(36, -26);
  ctx.quadraticCurveTo(44, -30, 48, -24);
  ctx.stroke();
  ctx.fillStyle = '#6e4525';
  ellipse(ctx, -8, -22, 11, 4.4);
  ctx.fill();
  // Front basket.
  ctx.fillStyle = '#c98d54';
  ctx.beginPath();
  ctx.moveTo(34, -18);
  ctx.lineTo(58, -18);
  ctx.lineTo(53, 2);
  ctx.lineTo(39, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9a6a38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(35, -10);
  ctx.lineTo(57, -10);
  ctx.moveTo(37, -2);
  ctx.lineTo(55, -2);
  ctx.stroke();
  if (opts.bicycleBasket === 'flowers') {
    const blooms = [[38, -24, '#ff8fa3'], [46, -28, '#ffd93d'], [54, -23, '#c77dff'], [42, -20, '#ff6b6b'], [51, -19, '#ffa8c5']];
    for (const [fx, fy, colour] of blooms) {
      ctx.fillStyle = colour;
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, fx + Math.cos(a) * 4.6, fy + Math.sin(a) * 4.6, 4.2);
        ctx.fill();
      }
      ctx.fillStyle = '#fff3b0';
      circle(ctx, fx, fy, 3);
      ctx.fill();
    }
    ctx.fillStyle = '#4e9b47';
    ellipse(ctx, 40, -17, 6, 3, -0.5);
    ctx.fill();
    ellipse(ctx, 53, -16, 6, 3, 0.5);
    ctx.fill();
  }
  ctx.restore();

  // Flower border along the bottom; one bloom is a slot.
  const borderColours = ['#ff8fa3', '#ffd93d', '#c77dff', '#ff6b6b', '#ffa8c5'];
  for (let i = 0; i < 13; i += 1) {
    const fx = 44 + i * 43;
    const fy = 592 + (i % 2) * 8;
    ctx.strokeStyle = '#4e9b47';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx, PANEL_H);
    ctx.quadraticCurveTo(fx + 3, fy + 12, fx, fy + 4);
    ctx.stroke();
    ctx.fillStyle = '#67b95c';
    ellipse(ctx, fx - 7, fy + 13, 7, 3.4, -0.6);
    ctx.fill();
    let colour = borderColours[i % borderColours.length];
    if (i === 3) colour = opts.borderFlower === 'purple' ? '#9b5de5' : '#e63946';
    ctx.fillStyle = colour;
    for (let p = 0; p < 6; p += 1) {
      const a = (p / 6) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 7.4, fy + Math.sin(a) * 7.4, 6.2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    circle(ctx, fx, fy, 4.6);
    ctx.fill();
  }
}

export const MARKET = {
  id: 'market',
  name: 'Garden Market',
  tagline: 'A sunny square of stalls, jam and bunting',
  slots: MARKET_SLOTS,
  paint(ctx, opts, t) {
    paintSkyAndRoofs(ctx, opts, t);
    paintTree(ctx, 68, 392, 1, opts.treeApples === 'green' ? '#95d13d' : '#e63946');
    paintTree(ctx, 544, 400, 0.82, '#f4841f');
    paintMarket(ctx, opts, t);
    paintPlaza(ctx, opts, t);
  },
};
