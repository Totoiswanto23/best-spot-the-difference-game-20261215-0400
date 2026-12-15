// Double Take — shared constants: canvas, panel geometry, scenes, differences, scoring.
// Difference coordinates are in picture-local space: each picture is 600x500, origin top-left.
// `twin` describes what changed in the right-hand picture; `label` names the find in the footer.

export const W = 1280;
export const H = 720;

export const PANEL = { y: 104, w: 600, h: 500, leftX: 24, rightX: 656 };

export const SCORE = {
  find: 100,
  comboWindow: 6, // seconds between finds that keeps the combo alive
  comboStep: 25, // extra points per combo level…
  comboCap: 100, // …up to this much
  wrong: -25,
  hint: -30,
  hintsPerScene: 3,
  timeBonusPerSecond: 2,
};

export const SCENES = [
  {
    id: 'market',
    name: 'Lantern Market',
    par: 150,
    blurb: 'Dusk in the alley. The lanterns are lit, the tea is hot, and something is off.',
    diffs: [
      { id: 'moon', x: 520, y: 68, r: 36, label: 'Crescent moon', toast: 'The moon went crescent' },
      { id: 'lantern', x: 302, y: 146, r: 32, label: 'Blue lantern', toast: 'One lantern turned blue' },
      { id: 'sign', x: 172, y: 208, r: 34, label: 'Sign spelling', toast: 'TEA SHOPE became TEA SHOP' },
      { id: 'window', x: 456, y: 188, r: 32, label: 'Dark window', toast: 'A lit window went dark' },
      { id: 'awning', x: 172, y: 268, r: 34, label: 'Red awning', toast: 'The awning stripes turned red' },
      { id: 'fruit', x: 456, y: 362, r: 36, label: 'Plums, not apples', toast: 'The apples became plums' },
      { id: 'cat', x: 108, y: 446, r: 34, label: 'Cat tail-tip', toast: 'The cat lost its white tail-tip' },
      { id: 'bunting', x: 92, y: 92, r: 32, label: 'Bunting flag', toast: 'A bunting flag changed colour' },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor Morning',
    par: 160,
    blurb: 'First light on the water. Count the gulls, check the boats, mind the buoy.',
    diffs: [
      { id: 'stripe', x: 112, y: 216, r: 34, label: 'Lighthouse stripe', toast: 'The lighthouse stripe changed colour' },
      { id: 'sail', x: 332, y: 318, r: 38, label: 'Orange sail', toast: 'The big sail turned orange' },
      { id: 'gull', x: 434, y: 92, r: 32, label: 'Missing gull', toast: 'One gull flew away' },
      { id: 'buoy', x: 546, y: 448, r: 32, label: 'Green buoy', toast: 'The buoy turned green' },
      { id: 'flag', x: 168, y: 128, r: 30, label: 'Flag flipped', toast: 'The harbour flag flipped' },
      { id: 'sun', x: 88, y: 78, r: 36, label: 'Extra sun rays', toast: 'The sun grew extra rays' },
      { id: 'crate', x: 252, y: 464, r: 34, label: 'Empty fish crate', toast: 'The fish crate is empty' },
      { id: 'boatname', x: 488, y: 434, r: 34, label: 'Boat renamed', toast: 'WAVEY became WAVE' },
    ],
  },
  {
    id: 'nook',
    name: 'The Reading Nook',
    par: 180,
    blurb: 'Rain on the window, a warm lamp, a sleeping cat. Nine quiet little lies.',
    diffs: [
      { id: 'clock', x: 286, y: 76, r: 34, label: 'Clock +1 hour', toast: 'The clock jumped an hour' },
      { id: 'lamp', x: 176, y: 214, r: 34, label: 'Blue lampshade', toast: 'The lampshade turned blue' },
      { id: 'book', x: 524, y: 198, r: 32, label: 'Teal book', toast: 'One book turned teal' },
      { id: 'hill', x: 414, y: 112, r: 34, label: 'Second hill', toast: 'The picture grew a second hill' },
      { id: 'curtain', x: 54, y: 152, r: 32, label: 'Curtain dots', toast: 'The curtain dots vanished' },
      { id: 'mug', x: 392, y: 360, r: 30, label: 'Mug heart', toast: 'The heart left the mug' },
      { id: 'plant', x: 72, y: 414, r: 34, label: 'Plant blooms', toast: 'The plant burst into bloom' },
      { id: 'cushion', x: 286, y: 352, r: 34, label: 'Cushion pattern', toast: 'The cushion pattern changed' },
      { id: 'catspot', x: 348, y: 468, r: 32, label: 'Cat spot', toast: 'The cat grew a spot' },
    ],
  },
  {
    id: 'glasshouse',
    name: 'Glasshouse Garden',
    par: 190,
    blurb: 'Sun through the glass, tomatoes on the vine. The last picture lies the most.',
    diffs: [
      { id: 'sunflower', x: 106, y: 148, r: 38, label: 'Orange sunflower', toast: 'A sunflower turned orange' },
      { id: 'butterfly', x: 316, y: 108, r: 32, label: 'Purple butterfly', toast: 'The butterfly turned purple' },
      { id: 'birdhouse', x: 472, y: 188, r: 34, label: 'Red birdhouse roof', toast: 'The birdhouse roof turned red' },
      { id: 'can', x: 236, y: 442, r: 34, label: 'Yellow watering can', toast: 'The watering can turned yellow' },
      { id: 'tomatoes', x: 506, y: 322, r: 36, label: 'Ripe tomatoes', toast: 'Two tomatoes ripened' },
      { id: 'pot', x: 142, y: 456, r: 32, label: 'Pot stripe', toast: 'The pot lost its stripe' },
      { id: 'bee', x: 398, y: 236, r: 30, label: 'Missing bee', toast: 'The bee buzzed off' },
      { id: 'signpost', x: 332, y: 386, r: 32, label: 'Signpost arrow', toast: 'The signpost arrow flipped' },
      { id: 'monstera', x: 72, y: 338, r: 36, label: 'Monstera leaf', toast: 'A monstera leaf went missing' },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);

export function fmtTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
