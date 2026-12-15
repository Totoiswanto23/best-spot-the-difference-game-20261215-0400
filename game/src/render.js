// Double Take — all drawing: header HUD with the big remaining counter,
// framed twin panels, found markers, hint pulse, footer chips and cards.
// buttonsFor() is the single source of button rectangles; main.js hit-tests
// exactly what is drawn here.

import { W, H, PANEL, SCENES, fmtTime } from './config.js';
import { scene, remaining, totalStars, gradeFor } from './world.js';
import { paintScene } from './scenes.js';

const INK = '#f7ead0';
const GOLD = '#f2a541';
const GREEN = '#2ee66b';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, str, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function buttonsFor(state) {
  const buttons = [];
  if (state.phase === 'title') {
    buttons.push({ id: 'start', label: '▶  START HUNTING', x: 490, y: 452, w: 300, h: 54, primary: true });
  } else if (state.phase === 'clear') {
    buttons.push({ id: 'next', label: 'NEXT PICTURE  ▶', x: 490, y: 468, w: 300, h: 54, primary: true });
  } else if (state.phase === 'campaign') {
    buttons.push({ id: 'again', label: '↻  PLAY AGAIN', x: 490, y: 540, w: 300, h: 54, primary: true });
  }
  if (state.phase === 'play' || state.phase === 'paused') {
    buttons.push({ id: 'hint', label: `💡 HINT × ${state.hintsLeft}`, x: 1012, y: 614, w: 244, h: 46, primary: state.hintsLeft > 0, disabled: state.hintsLeft <= 0 });
    buttons.push({ id: 'pause', label: state.phase === 'paused' ? 'RESUME' : 'PAUSE', x: 1012, y: 668, w: 76, h: 38 });
    buttons.push({ id: 'mute', label: state.muted ? 'MUTED' : 'SOUND', x: 1096, y: 668, w: 76, h: 38 });
    buttons.push({ id: 'restart', label: 'RESTART', x: 1180, y: 668, w: 76, h: 38 });
  }
  return buttons;
}

export function activeButton(state, id) {
  return buttonsFor(state).find((b) => b.id === id) ?? null;
}

function drawButton(ctx, b, hover) {
  ctx.save();
  if (b.disabled) ctx.globalAlpha = 0.45;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = b.primary ? (hover ? '#ffb84d' : GOLD) : (hover ? '#3a4470' : '#2a3054');
  ctx.fill();
  ctx.strokeStyle = b.primary ? '#ffe1ae' : '#5a6699';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, `bold ${b.h > 44 ? 21 : 11.5}px Verdana, sans-serif`, b.primary ? '#3a2410' : INK);
  ctx.restore();
}

function drawHeader(ctx, state) {
  const s = scene(state);
  text(ctx, 'DOUBLE TAKE', 24, 30, 'bold 30px Georgia, serif', INK, 'left');
  text(ctx, 'Two pictures. One is lying.', 25, 58, 'italic 15px Georgia, serif', '#c9b8e8', 'left');
  text(ctx, `PICTURE ${state.sceneIndex + 1} OF ${SCENES.length} · ${s.name.toUpperCase()}`, 25, 84, 'bold 13px Verdana, sans-serif', GOLD, 'left');

  // The counter pill: how many differences remain, readable at a glance.
  const left = remaining(state);
  const px = 452, py = 10, pw = 376, ph = 84;
  rr(ctx, px, py, pw, ph, 20);
  ctx.fillStyle = left === 0 ? '#14532d' : '#1d2447';
  ctx.fill();
  ctx.strokeStyle = left === 0 ? GREEN : GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Magnifier icon.
  ctx.beginPath();
  ctx.arc(px + 40, py + 34, 15, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px + 51, py + 45);
  ctx.lineTo(px + 63, py + 58);
  ctx.stroke();
  const label = left === 0 ? 'ALL FOUND! ✓' : `${left} LEFT TO FIND`;
  text(ctx, label, px + pw / 2 + 26, py + 32, 'bold 36px Verdana, sans-serif', left === 0 ? GREEN : '#ffffff');
  // Pips: filled = found, hollow = still hiding.
  const total = s.diffs.length;
  const pipGap = 26;
  const startX = px + pw / 2 + 26 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(startX + i * pipGap, py + 66, 7, 0, Math.PI * 2);
    if (i < state.found.length) {
      ctx.fillStyle = GREEN;
      ctx.fill();
    } else {
      ctx.strokeStyle = '#8a93b8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Score / time / hints on the right.
  const rx = W - 24;
  const comboNote = state.combo >= 2 && state.phase === 'play' ? ` · COMBO ×${state.combo} 🔥` : '';
  text(ctx, `SCORE${comboNote}`, rx, 24, 'bold 12px Verdana, sans-serif', comboNote ? '#ffb84d' : '#8a93b8', 'right');
  text(ctx, String(state.score), rx, 50, 'bold 32px Verdana, sans-serif', '#ffffff', 'right');
  const overPar = state.elapsed > s.par;
  text(ctx, `TIME ${fmtTime(state.elapsed)} / PAR ${fmtTime(s.par)}`, rx, 80, 'bold 14px Verdana, sans-serif', overPar ? '#ff9a8a' : '#c9d4f2', 'right');
}

function drawPanel(ctx, state, panel) {
  const x0 = panel === 0 ? PANEL.leftX : PANEL.rightX;
  const shake = state.t < state.shakeUntil ? Math.sin(state.t * 70) * 3 : 0;
  ctx.save();
  ctx.translate(x0 + shake, PANEL.y);
  // Frame + shadow.
  rr(ctx, -5, -5, PANEL.w + 10, PANEL.h + 10, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  ctx.save();
  rr(ctx, 0, 0, PANEL.w, PANEL.h, 10);
  ctx.clip();
  paintScene(ctx, state.sceneIndex, panel, state.t);
  ctx.restore();
  rr(ctx, 0, 0, PANEL.w, PANEL.h, 10);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // ORIGINAL / TWIN label pill inside the picture.
  const label = panel === 0 ? 'ORIGINAL' : 'TWIN';
  ctx.font = 'bold 13px Verdana, sans-serif';
  const lw = ctx.measureText(label).width + 24;
  rr(ctx, 12, 12, lw, 26, 13);
  ctx.fillStyle = 'rgba(18,20,42,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,165,65,0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, 12 + lw / 2, 26, 'bold 13px Verdana, sans-serif', INK);
  // Found markers: green ring + check badge on BOTH pictures.
  for (const d of scene(state).diffs) {
    if (!state.found.includes(d.id)) continue;
    const r = Math.max(24, d.r * 0.85);
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fillStyle = GREEN;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text(ctx, '✓', bx, by + 1, 'bold 15px Verdana, sans-serif', '#0c2b16');
  }
  // Hint pulse: dashed gold ring around one unfound difference.
  if (state.hintTarget && state.phase === 'play') {
    const d = scene(state).diffs.find((k) => k.id === state.hintTarget);
    if (d) {
      const pulse = 40 + Math.sin(state.t * 6) * 7;
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -state.t * 40;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse + 12, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,210,62,0.4)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  // Wrong-click crosses, fading.
  for (const c of state.wrongClicks) {
    if (c.panel !== panel) continue;
    const age = state.t - c.at;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x - 14, c.y - 14);
    ctx.lineTo(c.x + 14, c.y + 14);
    ctx.moveTo(c.x + 14, c.y - 14);
    ctx.lineTo(c.x - 14, c.y + 14);
    ctx.stroke();
    ctx.restore();
  }
  // Keyboard crosshair.
  const ch = state.crosshair;
  if (ch.visible && ch.panel === panel && state.phase === 'play') {
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    for (const [dx, dy] of [[0, -26], [0, 26], [-26, 0], [26, 0]]) {
      ctx.beginPath();
      ctx.moveTo(ch.x + dx * 0.72, ch.y + dy * 0.72);
      ctx.lineTo(ch.x + dx, ch.y + dy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(ch.x, ch.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd23e';
    ctx.fill();
  }
  ctx.restore();
}

function drawFooter(ctx, state) {
  const s = scene(state);
  // Found-difference chips naming each find.
  if (state.found.length === 0) {
    text(ctx, 'Click a difference in either picture — found ones are named here.', 24, 632, 'italic 15px Georgia, serif', '#8a93b8', 'left');
  } else {
    let x = 24, y = 614;
    ctx.font = 'bold 13.5px Verdana, sans-serif';
    for (const id of state.found) {
      const d = s.diffs.find((k) => k.id === id);
      const label = `✓ ${d.label}`;
      const w = ctx.measureText(label).width + 22;
      if (x + w > 996) { x = 24; y += 36; }
      rr(ctx, x, y, w, 29, 14);
      ctx.fillStyle = '#14532d';
      ctx.fill();
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(ctx, label, x + w / 2, y + 15, 'bold 13.5px Verdana, sans-serif', '#d8ffe2');
      x += w + 8;
    }
  }
  text(ctx, 'Mouse: click either picture   ·   Arrows: move crosshair (Shift = fine)   ·   Enter: mark   ·   H: hint   ·   P: pause   ·   M: mute   ·   R: restart',
    24, 702, '13px Verdana, sans-serif', '#8a93b8', 'left');
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  const { text: msg, kind } = state.toast;
  ctx.font = 'bold 19px Verdana, sans-serif';
  const w = Math.min(920, ctx.measureText(msg).width + 48);
  const x = (W - w) / 2, y = 548;
  rr(ctx, x, y, w, 42, 21);
  ctx.fillStyle = kind === 'find' ? 'rgba(20,83,45,0.94)' : kind === 'wrong' ? 'rgba(110,28,38,0.94)' : kind === 'hint' ? 'rgba(110,80,10,0.94)' : 'rgba(24,28,58,0.94)';
  ctx.fill();
  ctx.strokeStyle = kind === 'find' ? GREEN : kind === 'wrong' ? '#ff4757' : GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, msg, W / 2, y + 22, 'bold 19px Verdana, sans-serif', '#ffffff');
}

function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,12,30,0.55)';
  ctx.fillRect(0, 0, W, H);
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = 'rgba(26,30,62,0.97)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function starsRow(ctx, cx, y, earned, size = 30) {
  for (let i = 0; i < 3; i++) {
    text(ctx, i < earned ? '★' : '☆', cx + (i - 1) * (size + 12), y, `${size}px Verdana, sans-serif`, i < earned ? '#ffd23e' : '#5a6699');
  }
}

function drawTitle(ctx, state) {
  // Card sits low enough that the staged cover finds (moon, bunting, cat)
  // stay ringed and visible on both twins outside it.
  card(ctx, 390, 226, 500, 300);
  text(ctx, 'DOUBLE TAKE', W / 2, 268, 'bold 50px Georgia, serif', INK);
  text(ctx, 'Two pictures. One is lying.', W / 2, 304, 'italic 20px Georgia, serif', GOLD);
  text(ctx, 'Spot every difference between the ORIGINAL and its TWIN.', W / 2, 336, '15.5px Verdana, sans-serif', '#c9d4f2');
  text(ctx, 'Click either picture to mark a find. Wrong clicks cost 25.', W / 2, 359, '15.5px Verdana, sans-serif', '#c9d4f2');
  text(ctx, 'Quick finds build a combo. Three hints per picture.', W / 2, 382, '15.5px Verdana, sans-serif', '#c9d4f2');
  text(ctx, 'Lantern Market ×8 · Harbor ×8 · Reading Nook ×9 · Glasshouse ×9', W / 2, 412, 'bold 13.5px Verdana, sans-serif', '#8a93b8');
  text(ctx, '34 differences · 4 pictures · beat par for 3 stars', W / 2, 434, '13.5px Verdana, sans-serif', '#8a93b8');
}

function drawClear(ctx, state) {
  const r = state.results[state.results.length - 1];
  card(ctx, 415, 216, 450, 322);
  text(ctx, 'PICTURE CLEAR!', W / 2, 262, 'bold 40px Georgia, serif', GREEN);
  text(ctx, r.scene, W / 2, 298, 'italic 20px Georgia, serif', GOLD);
  starsRow(ctx, W / 2, 338, r.stars, 38);
  text(ctx, `Time ${fmtTime(r.time)} · par ${fmtTime(r.par)} · wrong clicks ${r.wrong}`, W / 2, 382, '17px Verdana, sans-serif', '#c9d4f2');
  text(ctx, r.timeBonus > 0 ? `Time bonus +${r.timeBonus}` : 'No time bonus — beat par next time', W / 2, 410, '17px Verdana, sans-serif', '#c9d4f2');
  text(ctx, `Score ${state.score}`, W / 2, 442, 'bold 22px Verdana, sans-serif', '#ffffff');
}

function drawCampaign(ctx, state) {
  const stars = totalStars(state);
  card(ctx, 400, 128, 480, 484);
  text(ctx, 'CASE CLOSED', W / 2, 172, 'bold 42px Georgia, serif', INK);
  text(ctx, 'Every lying picture, caught.', W / 2, 204, 'italic 18px Georgia, serif', GOLD);
  // Grade medallion.
  ctx.beginPath();
  ctx.arc(W / 2 - 130, 262, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#1d2447';
  ctx.fill();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, gradeFor(stars), W / 2 - 130, 264, 'bold 52px Georgia, serif', '#ffd23e');
  text(ctx, `${stars} / ${SCENES.length * 3} STARS`, W / 2 + 44, 244, 'bold 30px Verdana, sans-serif', '#ffffff');
  text(ctx, `${state.score} POINTS`, W / 2 + 44, 282, 'bold 24px Verdana, sans-serif', GOLD);
  let y = 340;
  for (const r of state.results) {
    text(ctx, r.scene, 452, y, '16.5px Verdana, sans-serif', '#c9d4f2', 'left');
    text(ctx, `${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}`, 700, y, '18px Verdana, sans-serif', '#ffd23e');
    text(ctx, fmtTime(r.time), 828, y, '16.5px Verdana, sans-serif', '#c9d4f2', 'right');
    y += 34;
  }
  text(ctx, '34 differences found across 4 pictures', W / 2, y + 8, '15px Verdana, sans-serif', '#8a93b8');
}

function drawPaused(ctx) {
  card(ctx, 490, 276, 300, 150);
  text(ctx, '❚❚ PAUSED', W / 2, 330, 'bold 34px Georgia, serif', INK);
  text(ctx, 'Press P or RESUME to keep hunting', W / 2, 372, '15px Verdana, sans-serif', '#c9d4f2');
}

export function draw(ctx, state, hoverId = null) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#161a38');
  bg.addColorStop(1, '#232046');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawHeader(ctx, state);
  drawPanel(ctx, state, 0);
  drawPanel(ctx, state, 1);
  drawFooter(ctx, state);
  drawToast(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state);
  else if (state.phase === 'clear') drawClear(ctx, state);
  else if (state.phase === 'campaign') drawCampaign(ctx, state);
  else if (state.phase === 'paused') drawPaused(ctx);
  for (const b of buttonsFor(state)) drawButton(ctx, b, b.id === hoverId);
}
