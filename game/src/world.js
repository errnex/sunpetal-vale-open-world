// Sunpetal Vale world data: one vale, five biomes, seven landmarks, one lantern route.
export const WORLD = { w: 2600, h: 1900 };

export const LANDMARKS = [
  { id: 'bell', name: 'Bell Tower', x: 720, y: 760, kind: 'tower', color: '#e4572e' },
  { id: 'windmill', name: 'Windmill', x: 1080, y: 600, kind: 'windmill', color: '#f2a541' },
  { id: 'shrine', name: 'Pine Shrine', x: 2080, y: 500, kind: 'shrine', color: '#2e7d5b' },
  { id: 'bridge', name: 'Rainbow Bridge', x: 1420, y: 1040, kind: 'bridge', color: '#7b5ea7' },
  { id: 'lighthouse', name: 'Lighthouse', x: 2120, y: 1120, kind: 'lighthouse', color: '#d64550' },
  { id: 'ruins', name: 'Dune Ruins', x: 430, y: 1580, kind: 'ruins', color: '#c98f3d' },
  { id: 'observatory', name: 'Snow Observatory', x: 520, y: 300, kind: 'observatory', color: '#4a7fb5' },
];

// The golden route every screenshot shows: village -> windmill -> shrine -> bridge -> lake.
export const ROUTE = [
  [640, 1020], [720, 880], [860, 760], [1080, 640], [1320, 700], [1620, 620],
  [2080, 540], [1880, 820], [1420, 1040], [1720, 1220], [2120, 1160],
];

export const QUESTS = [
  { text: 'Talk to Mira', target: [760, 900], kind: 'talk' },
  { text: 'Light 3 lanterns', target: [1080, 640], kind: 'lanterns', need: 3 },
  { text: 'Ride to the Windmill', target: [1080, 640], kind: 'reach' },
  { text: 'Sail to the Lighthouse', target: [2120, 1160], kind: 'reach' },
  { text: 'Light the Observatory', target: [520, 340], kind: 'reach' },
  { text: 'Festival at the Bell Tower', target: [720, 820], kind: 'reach' },
];

export const LANTERNS = [
  [700, 940], [820, 800], [980, 700], [1180, 660], [1420, 680], [1700, 600],
  [1960, 560], [1820, 880], [1500, 1000], [1780, 1180], [1980, 1180], [620, 520],
].map(([x, y], i) => ({ id: i, x, y, lit: i < 2 }));

export const NPCS = [
  { name: 'Mira', x: 760, y: 900, hue: '#e4572e', line: 'The lanterns went out!' },
  { name: 'Tomo', x: 620, y: 1080, hue: '#2e7d5b', line: 'My horse loves carrots.' },
  { name: 'Pia', x: 1020, y: 860, hue: '#7b5ea7', line: 'Windmill flour, fresh!' },
  { name: 'Rin', x: 1660, y: 1240, hue: '#4a7fb5', line: 'Take my boat, sailor.' },
  { name: 'Old Fen', x: 2020, y: 620, hue: '#8a6d3b', line: 'The pines remember.' },
  { name: 'Suki', x: 480, y: 1480, hue: '#d64550', line: 'Ruins hide a sun coin.' },
  { name: 'Noel', x: 600, y: 420, hue: '#5b8e7d', line: 'Stars tonight, promise.' },
  { name: 'Bibi', x: 1320, y: 1180, hue: '#f2a541', line: 'Bridge troll? Just me.' },
];

export const HOUSES = [
  [560, 860, '#e4572e'], [880, 900, '#f2a541'], [640, 1160, '#2e7d5b'], [940, 1120, '#d64550'],
  [500, 1020, '#7b5ea7'], [1160, 820, '#4a7fb5'], [780, 1240, '#e4572e'], [1240, 980, '#f2a541'],
  [1620, 1320, '#2e7d5b'], [1980, 760, '#8a6d3b'],
].map(([x, y, roof]) => ({ x, y, roof }));

// Deterministic scatter so every screenshot and every player sees the same vale.
export function seededScatter(seed, count, place) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const out = [];
  for (let i = 0; i < count; i++) { const p = place(rnd); if (p) out.push(p); }
  return out;
}

export const TREES = seededScatter(12345, 260, (r) => {
  const pine = r() < 0.45;
  const x = pine ? 1550 + r() * 1000 : 120 + r() * 2350;
  const y = pine ? 180 + r() * 700 : 380 + r() * 1250;
  if (x > 1450 && y > 1080 && x < 2400 && y < 1780) return null; // keep the lake clear
  if (x > 430 && x < 1300 && y > 640 && y < 1320 && r() < 0.72) return null; // village clearing
  return { x, y, s: 0.75 + r() * 0.8, pine, hue: r() };
});

export const FLOWERS = seededScatter(777, 420, (r) => ({
  x: 80 + r() * 2440, y: 420 + r() * 1380, hue: r(), s: 0.6 + r(),
}));

export const ROCKS = seededScatter(4242, 70, (r) => ({
  x: 80 + r() * 2440, y: 260 + r() * 1550, s: 0.5 + r() * 1.1,
}));

export function inLake(x, y) {
  const dx = (x - 1920) / 470, dy = (y - 1430) / 330;
  return dx * dx + dy * dy < 1;
}
export function biomeAt(x, y) {
  if (inLake(x, y)) return 'lake';
  if (y < 430 && x < 1100) return 'snow';
  if (x > 1500 && y < 920) return 'pinewood';
  if (y > 1380 && x < 1050) return 'dunes';
  if (x > 430 && x < 1320 && y > 620 && y < 1340) return 'village';
  return 'meadow';
}
