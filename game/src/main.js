// Double Take — entry point: canvas setup, fixed-step loop, mouse + keyboard
// input, and the ?shot= staging mode the screenshot tool uses.

import { W, H, PANEL } from './config.js';
import { newGame, startCampaign, clickAt, useHint, nextScene, restartScene, tick, remaining } from './world.js';
import { draw, buttonsFor } from './render.js';
import { applyShot } from './shots.js';
import { sfx, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');
const state = newGame(seed);
let hoverId = null;

if (shot) applyShot(state, shot);

const status = document.getElementById('status');
function announce(msg) {
  if (status) status.textContent = msg;
}

function handleEvent(ev) {
  if (!ev) return;
  if (ev.type === 'found') {
    sfx.found(ev.combo);
    announce(`${ev.diff.toast}. ${remaining(state)} left to find.`);
    if (ev.done) {
      if (state.phase === 'campaign') sfx.campaign();
      else sfx.clear();
    }
  } else if (ev.type === 'wrong') {
    sfx.wrong();
    announce('Nothing there. Wrong click.');
  } else if (ev.type === 'already') {
    sfx.already();
  } else if (ev.type === 'hint') {
    sfx.hint();
    announce('Hint shown: follow the gold ring.');
  }
}

function pressButton(id) {
  sfx.click();
  if (id === 'start' || id === 'again') {
    startCampaign(state);
    announce('Lantern Market. Find 8 differences.');
  } else if (id === 'next') {
    nextScene(state);
  } else if (id === 'hint') {
    handleEvent(useHint(state));
  } else if (id === 'pause') {
    state.phase = state.phase === 'paused' ? 'play' : 'paused';
  } else if (id === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
  } else if (id === 'restart') {
    restartScene(state);
  }
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  const b = buttonsFor(state).find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h);
  hoverId = b ? b.id : null;
  canvas.style.cursor = hoverId ? 'pointer' : 'crosshair';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  const b = buttonsFor(state).find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h);
  if (b && !b.disabled) {
    pressButton(b.id);
    return;
  }
  if (state.phase !== 'play') return;
  for (const panel of [0, 1]) {
    const x0 = panel === 0 ? PANEL.leftX : PANEL.rightX;
    if (x >= x0 && x <= x0 + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      state.crosshair = { panel, x: x - x0, y: y - PANEL.y, visible: false };
      handleEvent(clickAt(state, panel, x - x0, y - PANEL.y));
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  const ch = state.crosshair;
  const step = event.shiftKey ? 4 : 18;
  if (key.startsWith('Arrow')) {
    event.preventDefault();
    ch.visible = true;
    if (key === 'ArrowLeft') ch.x -= step;
    if (key === 'ArrowRight') ch.x += step;
    if (key === 'ArrowUp') ch.y -= step;
    if (key === 'ArrowDown') ch.y += step;
    // Wrap between the two panels horizontally; clamp vertically.
    if (ch.x < 0) { ch.panel = ch.panel === 0 ? 1 : 0; ch.x += PANEL.w; }
    if (ch.x > PANEL.w) { ch.panel = ch.panel === 0 ? 1 : 0; ch.x -= PANEL.w; }
    ch.y = Math.max(0, Math.min(PANEL.h, ch.y));
    return;
  }
  if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (state.phase === 'title') pressButton('start');
    else if (state.phase === 'clear') pressButton('next');
    else if (state.phase === 'campaign') pressButton('again');
    else if (state.phase === 'play') {
      ch.visible = true;
      handleEvent(clickAt(state, ch.panel, ch.x, ch.y));
    }
    return;
  }
  const lower = key.toLowerCase();
  if (lower === 'h' && state.phase === 'play') handleEvent(useHint(state));
  else if (lower === 'p' || key === 'Escape') {
    if (state.phase === 'play') state.phase = 'paused';
    else if (state.phase === 'paused') state.phase = 'play';
  } else if (lower === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
  } else if (lower === 'r' && (state.phase === 'play' || state.phase === 'paused')) {
    restartScene(state);
  }
});

// Fixed-step simulation (120 Hz) decoupled from the display refresh.
// In shot mode the simulation is frozen — only animation time advances —
// so staged poses hold exactly for the capture tool.
const STEP = 1 / 120;
let accumulator = 0;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (shot) {
    state.t += dt;
  } else {
    accumulator += dt;
    while (accumulator >= STEP) {
      tick(state, STEP);
      accumulator -= STEP;
    }
  }
  draw(ctx, state, hoverId);
  requestAnimationFrame(frame);
}
draw(ctx, state, null);
requestAnimationFrame(frame);

// Hooks for the screenshot / playtest tools.
window.__game = state;
window.__shotReady = true;
