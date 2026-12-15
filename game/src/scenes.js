// Double Take — four hand-drawn twin scenes, all procedural canvas art.
// paintScene(ctx, index, variant, t) draws one 600x500 picture at the current
// transform origin. variant 0 is the original; variant 1 is the twin, where
// each named difference from config.js is applied as a mutation. Decor uses a
// re-seeded rng on every paint, so both pictures decorate identically and
// only the mutations differ. No image files, no network.

import { decorRng } from './random.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}
function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function text(ctx, str, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---------------------------------------------------------------- Lantern Market
function paintMarket(ctx, twin, t) {
  const rng = decorRng(0);
  ctx.fillStyle = grad(ctx, 0, 500, [[0, '#241d4e'], [0.45, '#5c2e5e'], [0.72, '#c65b54'], [1, '#3a2440']]);
  ctx.fillRect(0, 0, 600, 500);
  for (let i = 0; i < 70; i++) {
    const x = rng() * 600, y = rng() * 190, r = rng() * 1.6 + 0.4;
    circle(ctx, x, y, r, `rgba(255,244,214,${0.35 + rng() * 0.6})`);
  }
  // Moon — full in the original, crescent in the twin.
  circle(ctx, 520, 68, 34, 'rgba(255,236,190,0.18)');
  if (!twin) {
    circle(ctx, 520, 68, 26, '#ffeec2');
    circle(ctx, 510, 58, 5, '#eed9a4');
    circle(ctx, 530, 78, 4, '#eed9a4');
    circle(ctx, 524, 52, 3, '#eed9a4');
  } else {
    ctx.beginPath();
    ctx.arc(520, 68, 26, Math.PI * 0.42, Math.PI * 1.58);
    ctx.arc(534, 60, 21, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fillStyle = '#ffeec2';
    ctx.fill();
  }
  // Distant rooftops.
  ctx.fillStyle = '#2e2148';
  poly(ctx, [[0, 300], [0, 210], [70, 178], [150, 210], [150, 300]], '#2e2148');
  poly(ctx, [[330, 300], [330, 196], [420, 162], [510, 196], [600, 176], [600, 300]], '#332452');
  for (let i = 0; i < 16; i++) {
    const x = 350 + rng() * 230, y = 205 + rng() * 70;
    ctx.fillStyle = rng() > 0.4 ? 'rgba(255,196,110,0.85)' : 'rgba(90,70,120,0.8)';
    ctx.fillRect(x, y, 9, 12);
  }
  // Bunting across the top-left; one flag changes colour in the twin.
  ctx.beginPath();
  ctx.moveTo(-6, 44);
  ctx.quadraticCurveTo(150, 118, 318, 52);
  ctx.strokeStyle = 'rgba(20,14,40,0.85)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const flagColours = ['#e4572e', '#f2a541', '#2a9d8f', '#e9c46a', '#9b5de5', '#ef476f', '#06d6a0', '#f78c6b'];
  for (let i = 0; i < 8; i++) {
    const u = 0.06 + i * 0.125;
    const x = (1 - u) * (1 - u) * -6 + 2 * (1 - u) * u * 150 + u * u * 318;
    const y = (1 - u) * (1 - u) * 44 + 2 * (1 - u) * u * 118 + u * u * 52;
    let colour = flagColours[i];
    if (i === 2 && twin) colour = '#ff5d8f'; // the bunting difference (92,92)
    poly(ctx, [[x - 13, y], [x + 13, y + 2], [x, y + 30]], colour);
  }
  // Tea shop building (left).
  ctx.fillStyle = '#4a2c50';
  ctx.fillRect(36, 196, 272, 304);
  poly(ctx, [[24, 200], [172, 150], [320, 200]], '#33203e');
  ctx.fillStyle = '#5d3862';
  ctx.fillRect(36, 196, 272, 14);
  // Sign — TEA SHOPE in the original, corrected in the twin.
  rr(ctx, 84, 186, 176, 44, 8);
  ctx.fillStyle = '#2c1a34';
  ctx.fill();
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, twin ? 'TEA SHOP' : 'TEA SHOPE', 172, 209, 'bold 27px Georgia, serif', '#ffd98a');
  circle(ctx, 96, 208, 4, '#f2a541');
  circle(ctx, 248, 208, 4, '#f2a541');
  // Awning — teal stripes, red in the twin.
  const awnA = twin ? '#c93b3b' : '#1f7a72';
  for (let i = 0; i < 7; i++) {
    const x = 58 + i * 33;
    poly(ctx, [[x, 246], [x + 33, 246], [x + 38, 290], [x - 5, 290]], i % 2 ? '#f4e3c2' : awnA);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(53, 286, 238, 6);
  // Shop window and door under the awning.
  rr(ctx, 70, 306, 120, 118, 6);
  ctx.fillStyle = '#ffca7a';
  ctx.fill();
  ctx.strokeStyle = '#2c1a34';
  ctx.lineWidth = 5;
  ctx.stroke();
  line(ctx, 130, 306, 130, 424, '#2c1a34', 4);
  line(ctx, 70, 365, 190, 365, '#2c1a34', 4);
  // Teapot silhouette + steam in the window.
  ellipse(ctx, 100, 396, 20, 15, '#7a3b2e');
  poly(ctx, [[116, 388], [134, 380], [118, 398]], '#7a3b2e');
  ctx.beginPath();
  ctx.arc(82, 392, 9, Math.PI * 0.6, Math.PI * 1.7);
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.5;
  for (const sx of [94, 106]) {
    ctx.beginPath();
    ctx.moveTo(sx, 374);
    ctx.bezierCurveTo(sx - 5, 362, sx + 5, 354, sx, 342);
    ctx.stroke();
  }
  rr(ctx, 214, 306, 66, 194, 6);
  ctx.fillStyle = '#38203f';
  ctx.fill();
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, 268, 406, 4.5, '#ffd98a');
  rr(ctx, 228, 324, 38, 52, 4);
  ctx.fillStyle = '#ffca7a';
  ctx.fill();
  // Right building with the window that goes dark.
  ctx.fillStyle = '#42294e';
  ctx.fillRect(372, 226, 214, 274);
  poly(ctx, [[360, 230], [479, 184], [598, 230]], '#2e1c3a');
  const win = (x, y, lit) => {
    rr(ctx, x, y, 44, 56, 4);
    ctx.fillStyle = lit ? '#ffca7a' : '#241a36';
    ctx.fill();
    ctx.strokeStyle = '#241430';
    ctx.lineWidth = 4;
    ctx.stroke();
    line(ctx, x + 22, y, x + 22, y + 56, '#241430', 3);
    line(ctx, x, y + 28, x + 44, y + 28, '#241430', 3);
  };
  win(396, 258, true);
  win(434, 258, true);
  win(520, 258, true);
  // The difference window sits higher, under the eaves.
  rr(ctx, 434, 160, 44, 56, 4);
  ctx.fillStyle = twin ? '#241a36' : '#ffd98a';
  ctx.fill();
  ctx.strokeStyle = '#241430';
  ctx.lineWidth = 4;
  ctx.stroke();
  line(ctx, 456, 160, 456, 216, '#241430', 3);
  line(ctx, 434, 188, 478, 188, '#241430', 3);
  if (!twin) { // a cat silhouette watching from the lit window
    ellipse(ctx, 456, 204, 11, 8, '#4a2c50');
    circle(ctx, 456, 194, 7, '#4a2c50');
    poly(ctx, [[450, 190], [452, 182], [455, 189]], '#4a2c50');
    poly(ctx, [[457, 189], [461, 182], [462, 190]], '#4a2c50');
  }
  // Lantern string across the alley; the middle lantern turns blue.
  ctx.beginPath();
  ctx.moveTo(120, 96);
  ctx.quadraticCurveTo(310, 158, 540, 104);
  ctx.strokeStyle = 'rgba(20,14,40,0.9)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const lanternAt = (x, y, colour) => {
    line(ctx, x, y - 26, x, y - 14, 'rgba(20,14,40,0.9)', 2);
    circle(ctx, x, y, 30, 'rgba(255,190,100,0.16)');
    ellipse(ctx, x, y, 17, 21, colour);
    ctx.strokeStyle = 'rgba(90,30,20,0.55)';
    ctx.lineWidth = 1.6;
    for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) {
      ctx.beginPath();
      ctx.ellipse(x, y, Math.abs(17 * Math.cos(k * 1.4)) + 1, 21, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(x - 8, y - 25, 16, 6);
    ctx.fillRect(x - 8, y + 19, 16, 6);
    line(ctx, x, y + 25, x, y + 36, '#e4572e', 2.5);
  };
  const sway = Math.sin(t * 1.3) * 2;
  lanternAt(178, 132 + sway, '#e4572e');
  lanternAt(240, 142 - sway, '#f2a541');
  lanternAt(302, 146 + sway, twin ? '#3a86ff' : '#e4572e'); // blue lantern (302,122 marker sits on its string glow)
  lanternAt(366, 140 - sway, '#ef476f');
  lanternAt(430, 128 + sway, '#f2a541');
  lanternAt(492, 118 - sway, '#e4572e');
  // Fruit stall — apples become plums.
  ctx.fillStyle = '#5d3a2a';
  ctx.fillRect(384, 396, 160, 12);
  ctx.fillRect(392, 408, 10, 62);
  ctx.fillRect(526, 408, 10, 62);
  poly(ctx, [[376, 396], [552, 396], [532, 356], [396, 356]], '#6e4630');
  const fruit = twin ? '#7b4ba8' : '#d93b3b';
  const fruitHi = twin ? '#a97fd1' : '#ff8a7a';
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6 - row; i++) {
      const x = 412 + i * 19 + row * 10;
      const y = 384 - row * 17;
      circle(ctx, x, y, 10.5, fruit);
      circle(ctx, x - 3.5, y - 3.5, 3.4, fruitHi);
      if (!twin) ellipse(ctx, x + 4, y - 11, 5, 2.6, '#3f9d4e', -0.5);
    }
  }
  // Crates and barrels beside the stall.
  rr(ctx, 384, 428, 52, 42, 3);
  ctx.fillStyle = '#7a5233';
  ctx.fill();
  line(ctx, 384, 442, 436, 442, '#5d3a2a', 3);
  line(ctx, 384, 456, 436, 456, '#5d3a2a', 3);
  ellipse(ctx, 566, 452, 20, 26, '#6e4630');
  line(ctx, 547, 438, 585, 438, '#4a2c1e', 4);
  line(ctx, 547, 464, 585, 464, '#4a2c1e', 4);
  // Ground cobbles.
  ctx.fillStyle = '#33203e';
  ctx.fillRect(0, 470, 600, 30);
  for (let i = 0; i < 46; i++) {
    ellipse(ctx, rng() * 600, 474 + rng() * 22, 12 + rng() * 14, 4.5, 'rgba(255,205,150,0.10)');
  }
  // The cat, sitting left; its white tail-tip vanishes in the twin.
  const cat = '#3d2f5e';
  ctx.beginPath();
  ctx.moveTo(126, 470);
  ctx.bezierCurveTo(158, 466, 162, 432, 140, 420);
  ctx.strokeStyle = cat;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();
  if (!twin) {
    ctx.beginPath();
    ctx.moveTo(146, 426);
    ctx.bezierCurveTo(144, 422, 142, 420, 140, 420);
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = 11;
    ctx.stroke();
  }
  ellipse(ctx, 104, 452, 30, 26, cat);
  circle(ctx, 100, 416, 21, cat);
  poly(ctx, [[84, 404], [86, 386], [98, 400]], cat);
  poly(ctx, [[104, 400], [116, 386], [118, 404]], cat);
  poly(ctx, [[88, 402], [89, 392], [95, 400]], '#e88ca0');
  poly(ctx, [[107, 399], [113, 392], [114, 402]], '#e88ca0');
  ellipse(ctx, 92, 418, 4.5, 6, '#ffd98a');
  ellipse(ctx, 109, 418, 4.5, 6, '#ffd98a');
  circle(ctx, 92, 418, 2, '#1f1830');
  circle(ctx, 109, 418, 2, '#1f1830');
  ellipse(ctx, 100, 428, 3.4, 2.4, '#e88ca0');
  ellipse(ctx, 84, 476, 13, 5.5, cat);
  ellipse(ctx, 118, 476, 13, 5.5, cat);
}

// ---------------------------------------------------------------- Harbor Morning
function paintHarbor(ctx, twin, t) {
  const rng = decorRng(1);
  ctx.fillStyle = grad(ctx, 0, 500, [[0, '#a8d8ea'], [0.5, '#fdeeda'], [0.66, '#ffd9a0'], [1, '#2e7ea6']]);
  ctx.fillRect(0, 0, 600, 500);
  // Sun — extra rays in the twin.
  const rays = twin ? 16 : 8;
  ctx.strokeStyle = '#f2a541';
  ctx.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + 0.2;
    const inner = 40, outer = twin && i % 2 ? 58 : 66;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(88 + Math.cos(a) * inner, 78 + Math.sin(a) * inner);
    ctx.lineTo(88 + Math.cos(a) * outer, 78 + Math.sin(a) * outer);
    ctx.stroke();
  }
  circle(ctx, 88, 78, 34, '#ffd166');
  circle(ctx, 88, 78, 27, '#ffe29a');
  // Clouds.
  const cloud = (x, y, s) => {
    ellipse(ctx, x, y, 42 * s, 15 * s, 'rgba(255,255,255,0.92)');
    ellipse(ctx, x - 26 * s, y + 5 * s, 28 * s, 12 * s, 'rgba(255,255,255,0.92)');
    ellipse(ctx, x + 28 * s, y + 5 * s, 30 * s, 12 * s, 'rgba(255,255,255,0.92)');
    ellipse(ctx, x + 2 * s, y - 10 * s, 26 * s, 14 * s, 'rgba(255,255,255,0.92)');
  };
  cloud(250, 64, 1);
  cloud(500, 52, 0.8);
  cloud(392, 128, 0.62);
  // Gulls — one missing in the twin.
  const gull = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = '#3d5a73';
    ctx.lineWidth = 2.6 * s;
    ctx.lineCap = 'round';
    ctx.stroke();
    ellipse(ctx, x, y + 2 * s, 6 * s, 3.4 * s, '#ffffff');
    circle(ctx, x + 7 * s, y, 3 * s, '#ffffff');
    poly(ctx, [[x + 9 * s, y], [x + 15 * s, y + 1.6 * s], [x + 9 * s, y + 3 * s]], '#f2a541');
  };
  gull(300, 150, 0.9);
  gull(520, 150, 1.05);
  gull(196, 104, 0.75);
  if (!twin) gull(434, 92, 1.1);
  gull(560, 210, 0.8);
  // Distant headland + tiny boats.
  poly(ctx, [[420, 332], [520, 282], [600, 306], [600, 332]], '#7fb3c8');
  poly(ctx, [[0, 332], [90, 300], [190, 332]], '#8fc1d4');
  // Sea.
  ctx.fillStyle = grad(ctx, 330, 500, [[0, '#3d9db8'], [1, '#1d6a8c']]);
  ctx.fillRect(0, 330, 600, 170);
  for (let i = 0; i < 90; i++) {
    const x = rng() * 600, y = 338 + rng() * 152;
    line(ctx, x, y, x + 12 + rng() * 22, y, `rgba(255,255,255,${0.12 + rng() * 0.3})`, 2);
  }
  // Sun glitter path.
  for (let i = 0; i < 26; i++) {
    const y = 340 + i * 6.2;
    const w = 16 + i * 2.4;
    line(ctx, 88 - w / 2 + rng() * 10, y, 88 + w / 2, y, 'rgba(255,209,102,0.5)', 3);
  }
  // Lighthouse on its rock (left). One stripe changes colour; flag flips.
  poly(ctx, [[38, 402], [76, 356], [150, 356], [188, 402], [170, 424], [56, 424]], '#5a6b7a');
  poly(ctx, [[60, 402], [96, 366], [140, 402]], '#6d8091');
  const tower = (y0, y1, colour) => {
    const w0 = 34 - (y0 - 168) * 0.045, w1 = 34 - (y1 - 168) * 0.045;
    poly(ctx, [[112 - w0, y0], [112 + w0, y0], [112 + w1, y1], [112 - w1, y1]], colour);
  };
  tower(168, 196, '#f7f3e8');
  tower(196, 240, twin ? '#2a9d8f' : '#d93b3b'); // the stripe (112,216)
  tower(240, 284, '#f7f3e8');
  tower(284, 328, '#d93b3b');
  tower(328, 362, '#f7f3e8');
  rr(ctx, 100, 318, 24, 44, 10);
  ctx.fillStyle = '#3d5a73';
  ctx.fill();
  circle(ctx, 118, 342, 2.6, '#ffd166');
  circle(ctx, 112, 262, 8, '#ffe9a8');
  ctx.strokeStyle = '#3d5a73';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Lamp room + roof + flag.
  ctx.fillStyle = '#3d5a73';
  ctx.fillRect(88, 156, 48, 14);
  rr(ctx, 94, 122, 36, 36, 4);
  ctx.fillStyle = '#ffe9a8';
  ctx.fill();
  ctx.strokeStyle = '#3d5a73';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  line(ctx, 112, 122, 112, 158, '#3d5a73', 3);
  poly(ctx, [[86, 124], [112, 96], [138, 124]], '#d93b3b');
  line(ctx, 140, 168, 140, 108, '#3d5a73', 3.5);
  if (!twin) poly(ctx, [[140, 110], [182, 120], [140, 132]], '#f2a541');
  else poly(ctx, [[140, 110], [100, 120], [140, 132]], '#f2a541');
  // Big boat centre — sail turns orange.
  const bob = Math.sin(t * 1.1) * 2.5;
  line(ctx, 332, 252 + bob, 332, 392 + bob, '#6e4630', 5);
  poly(ctx, [[338, 262 + bob], [338, 378 + bob], [404, 378 + bob]], twin ? '#f4842c' : '#fdf6e3');
  poly(ctx, [[326, 272 + bob], [326, 378 + bob], [272, 378 + bob]], '#f7ead0');
  ctx.strokeStyle = 'rgba(110,70,48,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(338, 262 + bob); ctx.lineTo(404, 378 + bob); ctx.lineTo(338, 378 + bob); ctx.closePath(); ctx.stroke();
  poly(ctx, [[332, 252 + bob], [362, 260 + bob], [332, 270 + bob]], '#d93b3b');
  poly(ctx, [[252, 390 + bob], [420, 390 + bob], [392, 426 + bob], [282, 426 + bob]], '#8a4b2a');
  ctx.fillStyle = '#6e3a20';
  ctx.fillRect(252, 390 + bob, 168, 9);
  text(ctx, 'KESTREL', 336, 412 + bob, 'bold 15px Georgia, serif', '#ffe9c9');
  ellipse(ctx, 336, 434 + bob, 86, 7, 'rgba(255,255,255,0.35)');
  // Small boat right — renamed in the twin.
  const bob2 = Math.sin(t * 1.1 + 1.4) * 2;
  line(ctx, 488, 352 + bob2, 488, 430 + bob2, '#6e4630', 4);
  poly(ctx, [[493, 360 + bob2], [493, 424 + bob2], [536, 424 + bob2]], '#fdf6e3');
  poly(ctx, [[483, 368 + bob2], [483, 424 + bob2], [448, 424 + bob2]], '#bfe3ee');
  poly(ctx, [[424, 428 + bob2], [556, 428 + bob2], [534, 458 + bob2], [446, 458 + bob2]], '#2a7f9e');
  ctx.fillStyle = '#1d6a8c';
  ctx.fillRect(424, 428 + bob2, 132, 8);
  text(ctx, twin ? 'WAVE' : 'WAVEY', 488, 446 + bob2, 'bold 16px Georgia, serif', '#ffffff');
  ellipse(ctx, 490, 464 + bob2, 64, 6, 'rgba(255,255,255,0.3)');
  // Pier along the bottom with the fish crate.
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(0, 452, 372, 14);
  for (let x = 6; x < 372; x += 34) line(ctx, x, 452, x, 466, '#6e5233', 3);
  for (const x of [30, 140, 250, 350]) ctx.fillRect(x, 466, 12, 34);
  // Fish crate — full of fish, empty in the twin.
  rr(ctx, 220, 420, 64, 34, 3);
  ctx.fillStyle = '#a97c50';
  ctx.fill();
  ctx.strokeStyle = '#6e5233';
  ctx.lineWidth = 3;
  ctx.stroke();
  line(ctx, 220, 432, 284, 432, '#6e5233', 2.5);
  line(ctx, 220, 443, 284, 443, '#6e5233', 2.5);
  if (!twin) {
    const fish = (x, y, flip) => {
      ellipse(ctx, x, y, 13, 5.5, '#bfe3ee');
      poly(ctx, [[x + 12 * flip, y], [x + 20 * flip, y - 6], [x + 20 * flip, y + 6]], '#7fb3c8');
      circle(ctx, x - 8 * flip, y - 1, 1.8, '#23404f');
    };
    fish(240, 424, 1);
    fish(262, 418, -1);
    fish(250, 430, 1);
  } else {
    ctx.fillStyle = '#7a5a38';
    ctx.fillRect(226, 424, 52, 8);
  }
  // Coiled rope + bucket on the pier.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (const r of [15, 10, 5]) { ctx.beginPath(); ctx.ellipse(120, 446, r + 6, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
  poly(ctx, [[162, 426], [188, 426], [184, 452], [166, 452]], '#d93b3b');
  ctx.fillStyle = '#a82c2c';
  ctx.fillRect(162, 426, 26, 6);
  // Buoy foreground right — red turns green.
  const bob3 = Math.sin(t * 1.6 + 0.6) * 3;
  ellipse(ctx, 546, 476 + bob3, 30, 6, 'rgba(255,255,255,0.4)');
  poly(ctx, [[526, 470 + bob3], [566, 470 + bob3], [556, 436 + bob3], [536, 436 + bob3]], twin ? '#2a9d5f' : '#d93b3b');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(531, 450 + bob3, 30, 9);
  line(ctx, 546, 436 + bob3, 546, 420 + bob3, '#3d5a73', 4);
  circle(ctx, 546, 416 + bob3, 6, '#ffd166');
}

// ---------------------------------------------------------------- The Reading Nook
function paintNook(ctx, twin, t) {
  const rng = decorRng(2);
  ctx.fillStyle = grad(ctx, 0, 500, [[0, '#e8d5b5'], [0.75, '#dec39c'], [1, '#b98d5e']]);
  ctx.fillRect(0, 0, 600, 500);
  // Wallpaper dots.
  for (let i = 0; i < 130; i++) circle(ctx, rng() * 600, rng() * 400, 2.2, 'rgba(160,110,70,0.20)');
  // Floor + rug.
  ctx.fillStyle = '#9a6b42';
  ctx.fillRect(0, 428, 600, 72);
  for (let x = 0; x < 600; x += 58) line(ctx, x, 428, x - 14, 500, 'rgba(80,50,26,0.5)', 3);
  ellipse(ctx, 310, 470, 196, 30, '#a63d40');
  ellipse(ctx, 310, 470, 168, 23, '#c1554f');
  ellipse(ctx, 310, 470, 120, 15, '#a63d40');
  // Window with rain (left); curtain dots vanish in the twin.
  rr(ctx, 40, 56, 142, 224, 8);
  ctx.fillStyle = '#2c3e5e';
  ctx.fill();
  ctx.save();
  rr(ctx, 40, 56, 142, 224, 8);
  ctx.clip();
  circle(ctx, 146, 96, 17, '#f4ead0');
  poly(ctx, [[40, 280], [40, 214], [104, 178], [182, 226], [182, 280]], '#22334f');
  ctx.strokeStyle = 'rgba(190,220,255,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const x = 44 + rng() * 134, y = 60 + rng() * 210;
    line(ctx, x, y, x - 4, y + 13, 'rgba(190,220,255,0.55)', 2);
  }
  ctx.restore();
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 7;
  rr(ctx, 40, 56, 142, 224, 8);
  ctx.stroke();
  line(ctx, 111, 56, 111, 280, '#6e4a2f', 5);
  line(ctx, 40, 168, 182, 168, '#6e4a2f', 5);
  line(ctx, 28, 44, 194, 44, '#6e4a2f', 6);
  circle(ctx, 26, 44, 7, '#8a5a34');
  circle(ctx, 196, 44, 7, '#8a5a34');
  const curtain = (x, dots) => {
    ctx.beginPath();
    ctx.moveTo(x, 46);
    ctx.bezierCurveTo(x + 26, 110, x + 20, 210, x + 30, 292);
    ctx.lineTo(x - 4, 292);
    ctx.bezierCurveTo(x + 4, 210, x - 2, 110, x - 6, 46);
    ctx.closePath();
    ctx.fillStyle = '#7a4a63';
    ctx.fill();
    if (dots) {
      for (let i = 0; i < 12; i++) {
        circle(ctx, x + 4 + (i % 3) * 8, 76 + Math.floor(i / 3) * 52, 3.2, '#f2c9d8');
      }
    }
  };
  curtain(34, !twin); // left curtain (54,152)
  curtain(158, true);
  // Clock — an hour later in the twin.
  circle(ctx, 286, 76, 38, '#6e4a2f');
  circle(ctx, 286, 76, 32, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 286 + Math.cos(a) * 26, 76 + Math.sin(a) * 26, 286 + Math.cos(a) * 30, 76 + Math.sin(a) * 30, '#6e4a2f', i % 3 ? 2 : 3.5);
  }
  const hour = twin ? 5 : 4;
  const ha = ((hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 286, 76, 286 + Math.cos(ha) * 17, 76 + Math.sin(ha) * 17, '#3a2a1c', 5);
  line(ctx, 286, 76, 286, 76 - 25, '#3a2a1c', 3.5);
  circle(ctx, 286, 76, 3.6, '#a63d40');
  // Framed picture — a second hill appears.
  rr(ctx, 350, 68, 118, 92, 4);
  ctx.fillStyle = '#6e4a2f';
  ctx.fill();
  ctx.save();
  rr(ctx, 358, 76, 102, 76, 3);
  ctx.clip();
  ctx.fillStyle = grad(ctx, 76, 152, [[0, '#bfe3ee'], [1, '#fdf0d0']]);
  ctx.fillRect(358, 76, 102, 76);
  circle(ctx, 438, 94, 11, '#ffd166');
  poly(ctx, [[358, 152], [358, 122], [398, 96], [438, 152]], '#5f9e52');
  if (twin) poly(ctx, [[404, 152], [436, 108], [460, 128], [460, 152]], '#47823f');
  else poly(ctx, [[404, 152], [432, 130], [460, 140], [460, 152]], '#7fb56a');
  line(ctx, 380, 140, 380, 122, '#6e4a2f', 3.5);
  circle(ctx, 380, 114, 11, '#3f7d3a');
  circle(ctx, 370, 122, 8, '#47823f');
  circle(ctx, 390, 122, 8, '#47823f');
  ctx.restore();
  // Bookshelf (right); one spine turns teal.
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(474, 140, 112, 300);
  ctx.fillStyle = '#7d5636';
  ctx.fillRect(482, 148, 96, 284);
  const bookColours = ['#a63d40', '#2a6f97', '#e0a458', '#5f9e52', '#7a4a63', '#d9734e', '#3d5a73', '#c9a86a'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const yBase = 216 + shelf * 72;
    let x = 486;
    while (x < 566) {
      const w = 9 + rng() * 7;
      const h = 40 + rng() * 18;
      let colour = bookColours[Math.floor(rng() * bookColours.length)];
      // The difference book: first book of the top shelf, centred ~(524,198) region.
      if (shelf === 0 && x > 506 && x < 534) colour = twin ? '#159a8c' : '#a63d40';
      ctx.fillStyle = colour;
      ctx.fillRect(x, yBase - h, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(x + 1.5, yBase - h + 5, w - 3, 2.4);
      x += w + 2;
    }
    ctx.fillStyle = '#6e4a2f';
    ctx.fillRect(482, yBase, 96, 7);
  }
  ellipse(ctx, 530, 132, 17, 10, '#2a6f97'); // vase on top
  poly(ctx, [[520, 126], [540, 126], [534, 112], [526, 112]], '#2a6f97');
  // Lamp beside the chair — shade turns blue.
  circle(ctx, 176, 222, 74, 'rgba(255,214,140,0.30)');
  line(ctx, 176, 252, 176, 428, '#4a3423', 6);
  ellipse(ctx, 176, 434, 30, 8, '#4a3423');
  poly(ctx, [[146, 252], [206, 252], [192, 188], [160, 188]], twin ? '#3a6fd8' : '#f7ead0');
  ctx.strokeStyle = 'rgba(110,74,47,0.6)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(146, 252); ctx.lineTo(206, 252); ctx.lineTo(192, 188); ctx.lineTo(160, 188); ctx.closePath(); ctx.stroke();
  line(ctx, 146, 252, 206, 252, '#e0a458', 4);
  // Armchair with the cushion whose pattern changes.
  rr(ctx, 216, 262, 140, 128, 26);
  ctx.fillStyle = '#8c4a56';
  ctx.fill();
  rr(ctx, 232, 278, 108, 96, 20);
  ctx.fillStyle = '#9c5763';
  ctx.fill();
  rr(ctx, 200, 336, 44, 96, 18);
  ctx.fillStyle = '#7d3f4b';
  ctx.fill();
  rr(ctx, 328, 336, 44, 96, 18);
  ctx.fillStyle = '#7d3f4b';
  ctx.fill();
  rr(ctx, 232, 376, 108, 42, 14);
  ctx.fillStyle = '#a66370';
  ctx.fill();
  ctx.fillStyle = '#5d2f38';
  ctx.fillRect(226, 428, 12, 22);
  ctx.fillRect(334, 428, 12, 22);
  // Cushion (286,352): stripes become dots.
  rr(ctx, 254, 322, 64, 60, 12);
  ctx.fillStyle = '#e9c46a';
  ctx.fill();
  ctx.save();
  rr(ctx, 254, 322, 64, 60, 12);
  ctx.clip();
  if (!twin) {
    ctx.fillStyle = '#d9734e';
    for (let i = 0; i < 4; i++) ctx.fillRect(254, 330 + i * 15, 64, 6);
  } else {
    for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 4; c++) circle(ctx, 266 + c * 15, 334 + r2 * 17, 4.6, '#d9734e');
  }
  ctx.restore();
  // Open book left on the chair arm.
  poly(ctx, [[330, 344], [352, 336], [352, 356], [330, 362]], '#fdf6e3');
  poly(ctx, [[352, 336], [372, 344], [372, 362], [352, 356]], '#f4ead0');
  line(ctx, 352, 336, 352, 356, '#c9b48a', 2);
  // Side table + mug whose heart vanishes.
  ellipse(ctx, 392, 392, 44, 10, '#6e4a2f');
  line(ctx, 392, 398, 392, 442, '#5d3d27', 7);
  ellipse(ctx, 392, 446, 26, 6, '#5d3d27');
  rr(ctx, 376, 346, 32, 34, 5);
  ctx.fillStyle = '#2a6f97';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(412, 362, 9, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#2a6f97';
  ctx.lineWidth = 5;
  ctx.stroke();
  if (!twin) {
    ctx.beginPath();
    ctx.moveTo(392, 372);
    ctx.bezierCurveTo(378, 360, 384, 350, 392, 357);
    ctx.bezierCurveTo(400, 350, 406, 360, 392, 372);
    ctx.fillStyle = '#ff8fab';
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120,90,60,0.55)';
  ctx.lineWidth = 2.4;
  for (const sx of [386, 397]) {
    ctx.beginPath();
    ctx.moveTo(sx, 340);
    ctx.bezierCurveTo(sx - 4, 330, sx + 4, 324, sx, 314 + Math.sin(t * 2 + sx) * 2);
    ctx.stroke();
  }
  // Plant bottom-left — bursts into bloom in the twin.
  poly(ctx, [[46, 440], [98, 440], [90, 486], [54, 486]], '#b45a32');
  ctx.fillStyle = '#9c4a28';
  ctx.fillRect(42, 430, 60, 13);
  const leaf = (x, y, rot, s) => ellipse(ctx, x, y, 26 * s, 10 * s, '#3f7d3a', rot);
  leaf(52, 404, -0.7, 1);
  leaf(92, 400, 0.6, 1);
  leaf(72, 382, -0.1, 1.1);
  leaf(44, 424, -0.3, 0.85);
  leaf(100, 422, 0.3, 0.85);
  if (twin) {
    for (const [x, y] of [[52, 396], [92, 392], [72, 372], [60, 414], [86, 412]]) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, '#ff8fab');
      }
      circle(ctx, x, y, 3.6, '#ffd166');
    }
  }
  // Sleeping cat on the rug — grows a spot.
  ellipse(ctx, 348, 468, 44, 19, '#d98e4a');
  ellipse(ctx, 348, 462, 36, 15, '#e39d58');
  if (twin) ellipse(ctx, 356, 458, 13, 8, '#8a5a34', -0.3);
  circle(ctx, 314, 460, 15, '#d98e4a');
  poly(ctx, [[304, 450], [305, 438], [313, 447]], '#d98e4a');
  poly(ctx, [[316, 447], [324, 438], [325, 450]], '#d98e4a');
  ctx.beginPath();
  ctx.arc(310, 462, 4.5, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(388, 474);
  ctx.bezierCurveTo(404, 470, 406, 456, 394, 452);
  ctx.strokeStyle = '#d98e4a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.stroke();
  text(ctx, 'z', 300, 436 + Math.sin(t * 1.6) * 3, 'bold 17px Georgia, serif', 'rgba(110,74,47,0.75)');
  text(ctx, 'z', 288, 420 + Math.sin(t * 1.6 + 1) * 3, 'bold 12px Georgia, serif', 'rgba(110,74,47,0.55)');
  // Slippers + book pile on the floor.
  ellipse(ctx, 238, 462, 20, 8, '#7a4a63');
  ellipse(ctx, 272, 468, 20, 8, '#8c5a74');
  ctx.fillStyle = '#2a6f97';
  ctx.fillRect(446, 448, 44, 11);
  ctx.fillStyle = '#a63d40';
  ctx.fillRect(450, 437, 38, 11);
  ctx.fillStyle = '#e0a458';
  ctx.fillRect(454, 427, 32, 10);
}

// ---------------------------------------------------------------- Glasshouse Garden
function paintGlasshouse(ctx, twin, t) {
  const rng = decorRng(3);
  ctx.fillStyle = grad(ctx, 0, 500, [[0, '#cdeffd'], [0.55, '#eaf7dc'], [1, '#cfe8b8']]);
  ctx.fillRect(0, 0, 600, 500);
  circle(ctx, 530, 56, 30, 'rgba(255,224,130,0.85)');
  // Distant trees behind the glass.
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 68 + rng() * 22;
    circle(ctx, x, 196 + rng() * 26, 38 + rng() * 20, 'rgba(110,170,100,0.5)');
  }
  // Glass panes + roof lines.
  ctx.strokeStyle = 'rgba(90,140,160,0.45)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 600; x += 100) line(ctx, x, 0, x, 500, 'rgba(90,140,160,0.35)', 3);
  for (let y = 60; y < 500; y += 110) line(ctx, 0, y, 600, y, 'rgba(90,140,160,0.3)', 3);
  line(ctx, 0, 92, 300, 0, 'rgba(90,140,160,0.55)', 5);
  line(ctx, 600, 92, 300, 0, 'rgba(90,140,160,0.55)', 5);
  // Soil beds + path.
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, 400, 600, 100);
  poly(ctx, [[262, 500], [338, 500], [316, 400], [284, 400]], '#d9c39a');
  for (let i = 0; i < 40; i++) ellipse(ctx, rng() * 600, 408 + rng() * 86, 9 + rng() * 12, 4, 'rgba(60,38,20,0.35)');
  // Hanging baskets.
  const basket = (x, y) => {
    line(ctx, x, 0, x, y - 16, 'rgba(90,120,90,0.8)', 2.5);
    poly(ctx, [[x - 26, y], [x + 26, y], [x + 16, y + 22], [x - 16, y + 22]], '#a97c50');
    for (let i = 0; i < 7; i++) circle(ctx, x - 20 + i * 7, y - 4 - rng() * 8, 7, i % 2 ? '#5f9e52' : '#47823f');
    for (let i = 0; i < 4; i++) circle(ctx, x - 16 + rng() * 32, y - 8 + rng() * 8, 3.4, ['#ff8fab', '#ffd166', '#c39bd3'][i % 3]);
  };
  basket(180, 74);
  basket(428, 64);
  // Sunflowers (left); the big one turns orange.
  const sunflower = (x, y, r, petal) => {
    line(ctx, x, y + r, x - 6, 452, '#47823f', 6);
    ellipse(ctx, x - 22, y + r + 52, 24, 9, '#5f9e52', -0.5);
    ellipse(ctx, x + 20, y + r + 84, 22, 9, '#47823f', 0.5);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.52, r * 0.26, petal, a);
    }
    circle(ctx, x, y, r * 0.62, '#6e4a2f');
    for (let i = 0; i < 12; i++) {
      const a = rng() * Math.PI * 2, d = rng() * r * 0.45;
      circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 2.2, '#8a6238');
    }
  };
  sunflower(106, 148, 34, twin ? '#f4842c' : '#ffd23e');
  sunflower(196, 206, 24, '#ffd23e');
  sunflower(48, 232, 20, '#f7c948');
  // Monstera bottom-left — one leaf missing in the twin.
  const monsteraLeaf = (x, y, rot, s) => {
    ellipse(ctx, x, y, 34 * s, 22 * s, '#2e7d4f', rot);
    line(ctx, x - Math.cos(rot) * 30 * s, y - Math.sin(rot) * 30 * s, x + Math.cos(rot) * 30 * s, y + Math.sin(rot) * 30 * s, 'rgba(20,80,45,0.7)', 2.5);
  };
  if (!twin) monsteraLeaf(72, 332, -0.5, 1.05);
  monsteraLeaf(40, 378, -0.9, 0.95);
  monsteraLeaf(108, 372, 0.35, 0.95);
  monsteraLeaf(72, 408, 0.05, 0.85);
  poly(ctx, [[44, 432], [102, 432], [94, 478], [52, 478]], '#8c5a74');
  // Butterfly — pink turns purple.
  const bx = 316 + Math.sin(t * 1.8) * 5, by = 108 + Math.cos(t * 2.3) * 4;
  const wing = twin ? '#9b5de5' : '#ff8fab';
  const flap = 0.75 + Math.sin(t * 9) * 0.18;
  ellipse(ctx, bx - 17 * flap, by - 8, 18 * flap, 12, wing, -0.55);
  ellipse(ctx, bx + 17 * flap, by - 8, 18 * flap, 12, wing, 0.55);
  ellipse(ctx, bx - 13 * flap, by + 11, 13 * flap, 9, wing, 0.5);
  ellipse(ctx, bx + 13 * flap, by + 11, 13 * flap, 9, wing, -0.5);
  circle(ctx, bx - 18 * flap, by - 10, 3.4, 'rgba(255,255,255,0.85)');
  circle(ctx, bx + 18 * flap, by - 10, 3.4, 'rgba(255,255,255,0.85)');
  ellipse(ctx, bx, by, 4.5, 15, '#3a2a3f');
  circle(ctx, bx, by - 16, 5, '#3a2a3f');
  ctx.strokeStyle = '#3a2a3f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bx, by - 19); ctx.quadraticCurveTo(bx - 10, by - 30, bx - 15, by - 28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx, by - 19); ctx.quadraticCurveTo(bx + 10, by - 30, bx + 15, by - 28); ctx.stroke();
  for (let i = 0; i < 5; i++) circle(ctx, bx - 34 - i * 15, by + 16 + Math.sin(i * 1.4) * 7, 2.4, 'rgba(155,93,229,0.45)');
  // Birdhouse — roof turns red.
  line(ctx, 472, 238, 472, 420, '#6e4a2f', 8);
  rr(ctx, 440, 176, 64, 64, 5);
  ctx.fillStyle = '#c98d54';
  ctx.fill();
  poly(ctx, [[432, 180], [472, 146], [512, 180]], twin ? '#d93b3b' : '#8a5a34');
  circle(ctx, 472, 202, 12, '#3a2a1c');
  circle(ctx, 472, 202, 12, null);
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 3;
  ctx.stroke();
  line(ctx, 472, 222, 472, 234, '#6e4a2f', 4);
  circle(ctx, 462, 196, 5, '#5b8dd9'); // a bluebird peeking out
  poly(ctx, [[466, 196], [473, 198], [466, 201]], '#f2a541');
  circle(ctx, 461, 195, 1.6, '#1c2a3a');
  // Bee — gone in the twin (the flower stays).
  const flower = (x, y, petal) => {
    line(ctx, x, y + 8, x, y + 52, '#47823f', 4);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 6.5, petal);
    }
    circle(ctx, x, y, 5.5, '#ffd166');
  };
  flower(398, 262, '#c39bd3');
  flower(356, 292, '#ff8fab');
  flower(438, 300, '#f7c948');
  if (!twin) {
    const ex = 398 + Math.sin(t * 3.1) * 4, ey = 232 + Math.cos(t * 4.2) * 3;
    ellipse(ctx, ex - 4, ey - 11, 10, 6, 'rgba(255,255,255,0.8)', -0.5);
    ellipse(ctx, ex + 7, ey - 11, 10, 6, 'rgba(255,255,255,0.8)', 0.5);
    ellipse(ctx, ex, ey, 15, 10.5, '#ffd23e');
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, ey, 15, 10.5, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(ex - 4, ey - 11, 6, 22);
    ctx.fillRect(ex + 6, ey - 11, 6, 22);
    ctx.restore();
    circle(ctx, ex - 13, ey - 2, 2.2, '#3a2a1c');
    for (let i = 0; i < 4; i++) circle(ctx, ex - 26 - i * 13, ey + 8 + Math.sin(i * 1.7) * 5, 2.2, 'rgba(90,70,40,0.4)');
  }
  // Tomato vine (right) — two ripen.
  line(ctx, 548, 250, 548, 430, '#8a6238', 5);
  line(ctx, 478, 282, 572, 282, '#8a6238', 4);
  line(ctx, 478, 352, 572, 352, '#8a6238', 4);
  for (let i = 0; i < 14; i++) {
    ellipse(ctx, 486 + rng() * 82, 262 + rng() * 140, 15, 8, i % 2 ? '#47823f' : '#5f9e52', rng() * 1.6 - 0.8);
  }
  const tomato = (x, y, ripe) => {
    circle(ctx, x, y, 13, ripe ? '#e23b3b' : '#7fb56a');
    circle(ctx, x - 4, y - 4, 4, ripe ? '#ff9a8a' : '#b5d99a');
    poly(ctx, [[x - 7, y - 11], [x + 7, y - 11], [x, y - 4]], '#47823f');
  };
  tomato(494, 310, true);
  tomato(520, 330, twin); // ripens (506,322 is between the pair)
  tomato(494, 344, twin);
  tomato(544, 316, true);
  tomato(548, 368, false);
  tomato(506, 386, true);
  // Signpost — arrow flips.
  line(ctx, 332, 356, 332, 452, '#6e4a2f', 8);
  if (!twin) {
    poly(ctx, [[296, 372], [356, 372], [374, 386], [356, 400], [296, 400]], '#a97c50');
    text(ctx, 'ROSES', 328, 387, 'bold 14px Georgia, serif', '#3a2a1c');
  } else {
    poly(ctx, [[368, 372], [308, 372], [290, 386], [308, 400], [368, 400]], '#a97c50');
    text(ctx, 'ROSES', 336, 387, 'bold 14px Georgia, serif', '#3a2a1c');
  }
  poly(ctx, [[306, 410], [358, 410], [358, 428], [306, 428]], '#8a6238');
  text(ctx, 'HERBS', 332, 420, 'bold 12px Georgia, serif', '#fdf6e3');
  // Watering can — teal turns yellow.
  const can = twin ? '#f7c948' : '#2a9d8f';
  rr(ctx, 206, 422, 62, 42, 9);
  ctx.fillStyle = can;
  ctx.fill();
  poly(ctx, [[206, 452], [168, 424], [178, 412], [212, 436]], can);
  circle(ctx, 172, 416, 9, can);
  ctx.beginPath();
  ctx.arc(237, 420, 24, Math.PI, Math.PI * 2);
  ctx.strokeStyle = can;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(274, 443, 13, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ellipse(ctx, 237, 424, 20, 5, 'rgba(255,255,255,0.45)');
  for (let i = 0; i < 5; i++) circle(ctx, 158 - rng() * 8, 428 + i * 9, 2.6, 'rgba(90,170,220,0.8)');
  // Pots row — one loses its stripe.
  const pot = (x, y, colour, striped) => {
    poly(ctx, [[x - 26, y], [x + 26, y], [x + 19, y + 40], [x - 19, y + 40]], colour);
    ctx.fillStyle = colour;
    ctx.fillRect(x - 29, y - 9, 58, 11);
    if (striped) {
      ctx.fillStyle = '#fdf6e3';
      ctx.fillRect(x - 23, y + 14, 46, 7);
    }
    for (let i = 0; i < 5; i++) ellipse(ctx, x - 16 + i * 8, y - 18 - (i % 2) * 7, 11, 6, '#47823f', (i - 2) * 0.45);
    circle(ctx, x, y - 26, 5, '#ff8fab');
  };
  pot(142, 446, '#b45a32', !twin);
  pot(430, 452, '#2a6f97', true);
  pot(540, 446, '#7a4a63', false);
  // Flower bed dots along the soil.
  const bedColours = ['#ff8fab', '#ffd166', '#c39bd3', '#ff7a59', '#ffffff'];
  for (let i = 0; i < 34; i++) {
    const x = 16 + rng() * 568, y = 404 + rng() * 40;
    if (x > 250 && x < 350) continue;
    circle(ctx, x, y, 3.6, bedColours[Math.floor(rng() * bedColours.length)]);
    circle(ctx, x, y, 1.5, '#fff3c9');
  }
}

const PAINTERS = [paintMarket, paintHarbor, paintNook, paintGlasshouse];

export function paintScene(ctx, sceneIndex, variant, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 500);
  ctx.clip();
  PAINTERS[sceneIndex](ctx, variant === 1, t);
  ctx.restore();
}
