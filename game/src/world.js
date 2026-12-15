// Double Take — pure game rules. No DOM, no canvas, no audio: the smoke test
// drives this file directly in Node, and main.js only feeds it input and time.

import { SCENES, SCORE } from './config.js';
import { mulberry32 } from './random.js';

export function newGame(seed = 7) {
  return {
    seed,
    rng: mulberry32(seed),
    phase: 'title', // title | play | paused | clear | campaign
    sceneIndex: 0,
    score: 0,
    combo: 0,
    lastFindAt: -Infinity,
    t: 0, // wall-clock animation time, always advances
    elapsed: 0, // time inside the current scene
    found: [], // diff ids found in the current scene, in find order
    wrongClicks: [], // {panel, x, y, at} fading red crosses
    wrongCount: 0,
    hintsLeft: SCORE.hintsPerScene,
    hintTarget: null, // diff id the gold pulse is ringing
    hintUntil: 0,
    toast: null, // {text, until, kind}
    shakeUntil: 0,
    results: [], // {scene, stars, time, wrong, score} per cleared scene
    crosshair: { panel: 0, x: 300, y: 250, visible: false },
    muted: false,
    lastEvent: null,
  };
}

export function scene(state) {
  return SCENES[state.sceneIndex];
}

export function remaining(state) {
  return scene(state).diffs.length - state.found.length;
}

export function startCampaign(state) {
  state.score = 0;
  state.combo = 0;
  state.results = [];
  state.sceneIndex = 0;
  startScene(state);
}

export function startScene(state) {
  state.phase = 'play';
  state.elapsed = 0;
  state.found = [];
  state.wrongClicks = [];
  state.wrongCount = 0;
  state.hintsLeft = SCORE.hintsPerScene;
  state.hintTarget = null;
  state.combo = 0;
  state.lastFindAt = -Infinity;
  state.toast = { text: scene(state).blurb, until: state.t + 4, kind: 'info' };
}

export function restartScene(state) {
  // Replaying a scene refunds nothing already banked in results; the score
  // keeps whatever the abandoned attempt earned or lost. Simple and honest.
  startScene(state);
}

function toast(state, text, kind = 'info', seconds = 2.6) {
  state.toast = { text, until: state.t + seconds, kind };
}

// One click (or keyboard mark) inside a picture. panel 0 = original, 1 = twin;
// x/y are picture-local. Returns the event so main.js can play the right sound.
export function clickAt(state, panel, x, y) {
  if (state.phase !== 'play') return { type: 'ignored' };
  const diffs = scene(state).diffs;
  let hit = null;
  let hitDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < hitDist) {
      hit = d;
      hitDist = dist;
    }
  }
  if (hit && state.found.includes(hit.id)) {
    toast(state, `Already found: ${hit.label}`, 'info', 1.6);
    return { type: 'already', diff: hit };
  }
  if (hit) {
    const quick = state.elapsed - state.lastFindAt <= SCORE.comboWindow;
    state.combo = quick ? state.combo + 1 : 1;
    const bonus = Math.min(SCORE.comboCap, (state.combo - 1) * SCORE.comboStep);
    const gained = SCORE.find + bonus;
    state.score += gained;
    state.lastFindAt = state.elapsed;
    state.found.push(hit.id);
    if (state.hintTarget === hit.id) state.hintTarget = null;
    const comboNote = bonus > 0 ? ` · combo ×${state.combo} +${bonus}` : '';
    toast(state, `✓ ${hit.toast} (+${gained})${comboNote}`, 'find');
    const done = remaining(state) === 0;
    if (done) clearScene(state);
    return { type: 'found', diff: hit, gained, bonus, combo: state.combo, done };
  }
  state.combo = 0;
  state.wrongCount += 1;
  state.score = Math.max(0, state.score + SCORE.wrong);
  state.wrongClicks.push({ panel, x, y, at: state.t });
  state.shakeUntil = state.t + 0.35;
  toast(state, `✗ Nothing there (${SCORE.wrong})`, 'wrong', 1.6);
  return { type: 'wrong' };
}

export function useHint(state) {
  if (state.phase !== 'play') return { type: 'ignored' };
  const unfound = scene(state).diffs.filter((d) => !state.found.includes(d.id));
  if (unfound.length === 0) return { type: 'ignored' };
  if (state.hintsLeft <= 0) {
    toast(state, 'No hints left in this picture', 'wrong', 1.8);
    return { type: 'nohints' };
  }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score + SCORE.hint);
  const pick = unfound[Math.floor(state.rng() * unfound.length)];
  state.hintTarget = pick.id;
  state.hintUntil = state.t + 3.2;
  toast(state, `Hint (${SCORE.hint}): follow the gold ring`, 'hint', 2.6);
  return { type: 'hint', diff: pick };
}

export function starsFor(elapsed, par, wrong) {
  if (elapsed <= par && wrong <= 2) return 3;
  if (elapsed <= par * 1.6 && wrong <= 5) return 2;
  return 1;
}

export function clearScene(state) {
  const s = scene(state);
  const timeBonus = Math.max(0, Math.round((s.par - state.elapsed) * SCORE.timeBonusPerSecond));
  state.score += timeBonus;
  const stars = starsFor(state.elapsed, s.par, state.wrongCount);
  state.results.push({
    scene: s.name,
    stars,
    time: state.elapsed,
    par: s.par,
    wrong: state.wrongCount,
    timeBonus,
  });
  state.phase = state.sceneIndex >= SCENES.length - 1 ? 'campaign' : 'clear';
  state.hintTarget = null;
  return { stars, timeBonus };
}

export function nextScene(state) {
  if (state.phase !== 'clear') return false;
  state.sceneIndex += 1;
  startScene(state);
  return true;
}

export function totalStars(state) {
  return state.results.reduce((n, r) => n + r.stars, 0);
}

export function gradeFor(stars, maxStars = SCENES.length * 3) {
  const ratio = stars / maxStars;
  if (ratio >= 1) return 'S';
  if (ratio >= 0.83) return 'A';
  if (ratio >= 0.66) return 'B';
  if (ratio >= 0.5) return 'C';
  return 'D';
}

// Fixed-step friendly: main.js calls this with a constant dt.
export function tick(state, dt) {
  state.t += dt;
  if (state.phase === 'play') state.elapsed += dt;
  state.wrongClicks = state.wrongClicks.filter((c) => state.t - c.at < 1.4);
  if (state.hintTarget && state.t > state.hintUntil) state.hintTarget = null;
  if (state.toast && state.t > state.toast.until) state.toast = null;
}
