// Double Take — screenshot staging for ?shot=start|play|action|end&seed=7.
// Each shot poses a real game state (found markers, counter, toast, crosshair)
// that the normal rules could reach; shot mode then freezes the simulation so
// the pose holds exactly while the capture tool reads the frame.

import { SCENES } from './config.js';
import { startCampaign, startScene } from './world.js';

function markFound(state, ids) {
  for (const id of ids) {
    if (!state.found.includes(id)) state.found.push(id);
  }
}

export function applyShot(state, name) {
  state.t = 12.5;
  if (name === 'start') {
    // Cover: title card over Lantern Market; three finds ringed on BOTH twins
    // outside the card (moon top-right, bunting top-left, cat bottom-left),
    // five still hiding, counter pill reading 5 LEFT TO FIND.
    startCampaign(state);
    state.phase = 'title';
    markFound(state, ['moon', 'bunting', 'cat']);
    state.score = 325;
    state.elapsed = 0;
    state.toast = null;
    return true;
  }
  if (name === 'play') {
    // Harbor Morning mid-hunt: lighthouse, sail and buoy found; a fading
    // wrong-click cross; crosshair hunting the missing gull.
    startCampaign(state);
    state.sceneIndex = 1;
    startScene(state);
    markFound(state, ['stripe', 'sail', 'buoy']);
    state.score = 740;
    state.elapsed = 83;
    state.combo = 2;
    state.wrongClicks = [{ panel: 1, x: 250, y: 210, at: state.t - 0.25 }];
    state.crosshair = { panel: 0, x: 434, y: 92, visible: true };
    state.toast = { text: '✓ The buoy turned green (+100)', kind: 'find', until: state.t + 99 };
    return true;
  }
  if (name === 'action') {
    // Reading Nook with a hint live: gold pulse rings the plant, four found,
    // crosshair on the picture frame, hint toast up.
    startCampaign(state);
    state.sceneIndex = 2;
    startScene(state);
    markFound(state, ['clock', 'lamp', 'book', 'mug']);
    state.score = 1480;
    state.elapsed = 121;
    state.hintsLeft = 2;
    state.hintTarget = 'plant';
    state.hintUntil = state.t + 99;
    state.crosshair = { panel: 1, x: 414, y: 112, visible: true };
    state.toast = { text: 'Hint (−30): follow the gold ring', kind: 'hint', until: state.t + 99 };
    return true;
  }
  if (name === 'end') {
    // Glasshouse fully ringed behind the campaign card: grade S, 12/12 stars.
    startCampaign(state);
    state.sceneIndex = 3;
    startScene(state);
    markFound(state, SCENES[3].diffs.map((d) => d.id));
    state.elapsed = 132;
    state.score = 3600;
    state.results = [
      { scene: SCENES[0].name, stars: 3, time: 104, par: SCENES[0].par, wrong: 1, timeBonus: 92 },
      { scene: SCENES[1].name, stars: 3, time: 118, par: SCENES[1].par, wrong: 0, timeBonus: 84 },
      { scene: SCENES[2].name, stars: 3, time: 141, par: SCENES[2].par, wrong: 2, timeBonus: 78 },
      { scene: SCENES[3].name, stars: 3, time: 132, par: SCENES[3].par, wrong: 1, timeBonus: 116 },
    ];
    state.phase = 'campaign';
    state.toast = null;
    return true;
  }
  return false;
}
