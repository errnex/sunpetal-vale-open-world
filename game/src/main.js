// Sunpetal Vale: cross one vale on foot, horse and boat, relight the lantern route.
import { WORLD, QUESTS, LANTERNS, NPCS, inLake, seededScatter } from './world.js';
import { drawWorld, VIEW } from './render.js';
import { drawHud } from './hud.js';
import { sfx, startMusic } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
canvas.width = VIEW.w; canvas.height = VIEW.h;

function freshState() {
  return {
    t: 0, night: 0, dayT: 0.32, mapOpen: false, won: false,
    cam: { x: 180, y: 420 },
    player: { x: 700, y: 1010, vx: 0, vy: 0, facing: 1, moving: false, jump: 0, jumpV: 0 },
    horse: { x: 806, y: 1046, facing: -1 },
    boat: { x: 1580, y: 1300 },
    riding: false, sailing: false, swing: 0, hearts: 5, stamina: 1,
    coinsGot: 24, questIndex: 1, toast: '', toastUntil: 0,
    lanterns: LANTERNS.map((l) => ({ ...l, lit: l.id < 2 })),
    npcs: NPCS.map((n) => ({ ...n, homeX: n.x, homeY: n.y, phase: n.x * 0.01 })),
    slimes: seededScatter(99, 7, (r) => ({
      x: 500 + r() * 1700, y: 620 + r() * 900, seed: r() * 9, alive: true, vx: 0, vy: 0,
    })),
    coins: seededScatter(31, 36, (r) => ({ x: 240 + r() * 2150, y: 460 + r() * 1250, got: false })),
  };
}
const state = freshState();
const keys = new Set();
let clickTarget = null;

function questNow() {
  const q = QUESTS[state.questIndex];
  if (!q) return null;
  let progress = '';
  if (q.kind === 'lanterns') progress = `${Math.min(q.need, state.lanterns.filter((l) => l.lit).length - 2)}/${q.need}`;
  return { ...q, progress };
}
function syncQuest() {
  state.quest = questNow();
  state.questTarget = state.quest ? state.quest.target : null;
}
function toast(text, sound) {
  state.toast = text; state.toastUntil = state.t + 3.2;
  if (sound) sfx[sound]();
}
function advanceQuest(text) {
  state.questIndex++;
  if (state.questIndex >= QUESTS.length) { state.won = true; toast('★ Festival! ★', 'quest'); }
  else toast(text || '★ Quest done!', 'quest');
  syncQuest();
}
syncQuest();

function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

function interact() {
  const p = state.player;
  if (state.riding) {
    state.riding = false;
    state.horse.x = p.x - p.facing * 60; state.horse.y = p.y + 14; state.horse.facing = p.facing;
    toast('🐴 On foot', 'neigh'); return;
  }
  if (state.sailing) {
    if (!inLake(p.x, p.y)) { state.sailing = false; state.boat.x = p.x; state.boat.y = p.y; toast('⚓ Ashore', 'splash'); }
    else toast('⚓ Sail to shore first');
    return;
  }
  if (dist(p.x, p.y, state.horse.x, state.horse.y) < 120) {
    state.riding = true; toast('🐴 Riding! Shift = gallop', 'neigh');
    if (state.questIndex === 2) { /* quest completes on reaching the windmill */ }
    return;
  }
  if (dist(p.x, p.y, state.boat.x, state.boat.y) < 140) {
    state.sailing = true; p.x = state.boat.x; p.y = state.boat.y;
    toast('⛵ Sailing!', 'splash'); return;
  }
  for (const npc of state.npcs) {
    if (dist(p.x, p.y, npc.x, npc.y) < 110) {
      toast(`${npc.name}: ${npc.line}`, 'talk');
      if (state.questIndex === 0 && npc.name === 'Mira') advanceQuest('★ Mira smiles!');
      return;
    }
  }
  for (const l of state.lanterns) {
    if (!l.lit && dist(p.x, p.y, l.x, l.y) < 105) { lightLantern(l); return; }
  }
}
function lightLantern(l) {
  l.lit = true;
  const n = state.lanterns.filter((x) => x.lit).length;
  toast(`🏮 Lantern ${n}/12`, 'lantern');
  if (state.questIndex === 1 && n >= 2 + QUESTS[1].need) advanceQuest('★ Route glowing!');
  syncQuest();
}
function swingStaff() {
  if (state.swing > 0) return;
  state.swing = 1; sfx.swing();
  const p = state.player;
  for (const s of state.slimes) {
    if (s.alive && dist(p.x, p.y, s.x, s.y) < 130) {
      s.alive = false; state.coinsGot += 5; toast('● +5 sun coins', 'pop');
    }
  }
  for (const l of state.lanterns) {
    if (!l.lit && dist(p.x, p.y, l.x, l.y) < 130) lightLantern(l);
  }
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k); startMusic();
  if (k === 'e') interact();
  if (k === 'm') state.mapOpen = !state.mapOpen;
  if (k === 'j' || k === 'f') swingStaff();
  if (k === ' ' && state.player.jump === 0 && !state.riding && !state.sailing) state.player.jumpV = 13;
  if (k === 'r' && state.won) Object.assign(state, freshState()), syncQuest();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  startMusic();
  const r = canvas.getBoundingClientRect();
  const sx = (e.clientX - r.left) / r.width * VIEW.w;
  const sy = (e.clientY - r.top) / r.height * VIEW.h;
  if (e.shiftKey || dist(sx, sy, VIEW.w / 2, VIEW.h / 2) < 90) { swingStaff(); return; }
  clickTarget = { x: sx + state.cam.x, y: sy / 0.86 + state.cam.y };
});

function update(dt) {
  state.t += dt;
  state.dayT = (state.dayT + dt / 240) % 1; // a four-minute day
  state.night = state.dayT > 0.72 || state.dayT < 0.06 ? 1 : 0;
  const p = state.player;
  let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  if ((mx || my) && clickTarget) clickTarget = null;
  if (clickTarget && !mx && !my) {
    const dx = clickTarget.x - p.x, dy = clickTarget.y - p.y;
    if (Math.hypot(dx, dy) < 26) clickTarget = null;
    else { mx = dx / Math.hypot(dx, dy); my = dy / Math.hypot(dx, dy); }
  }
  const sprint = keys.has('shift') && state.stamina > 0.02;
  if (sprint && (mx || my)) state.stamina = Math.max(0, state.stamina - dt * 0.32);
  else state.stamina = Math.min(1, state.stamina + dt * 0.2);
  const base = state.riding ? 430 : state.sailing ? 360 : 252;
  const speed = base * (sprint ? 1.55 : 1);
  const len = Math.hypot(mx, my) || 1;
  p.vx += ((mx / len) * speed - p.vx) * Math.min(1, dt * 7);
  p.vy += ((my / len) * speed * 0.86 - p.vy) * Math.min(1, dt * 7);
  const nx = Math.max(50, Math.min(WORLD.w - 50, p.x + p.vx * dt));
  const ny = Math.max(190, Math.min(WORLD.h - 40, p.y + p.vy * dt));
  if (state.sailing || !inLake(nx, ny)) { p.x = nx; p.y = ny; }
  else if (!inLake(nx, p.y)) p.x = nx;
  else if (!inLake(p.x, ny)) p.y = ny;
  p.moving = Math.hypot(p.vx, p.vy) > 34;
  if (Math.abs(p.vx) > 24) p.facing = p.vx > 0 ? 1 : -1;
  if (p.jumpV || p.jump > 0) {
    p.jump += p.jumpV; p.jumpV -= 0.85;
    if (p.jump <= 0) { p.jump = 0; p.jumpV = 0; }
  }
  if (state.swing > 0) state.swing = Math.max(0, state.swing - dt * 3.4);
  // camera with lookahead toward the route
  const tx = Math.max(0, Math.min(WORLD.w - VIEW.w, p.x - VIEW.w / 2 + p.vx * 0.35));
  const ty = Math.max(0, Math.min(WORLD.h - VIEW.h / 0.86, p.y - VIEW.h / 0.86 / 2 + p.vy * 0.3));
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 4.5);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 4.5);
  // villagers stroll around home
  for (const npc of state.npcs) {
    npc.x = npc.homeX + Math.sin(state.t * 0.24 + npc.phase) * 56;
    npc.y = npc.homeY + Math.cos(state.t * 0.19 + npc.phase) * 30;
  }
  // slimes bounce toward the hero, gently
  for (const s of state.slimes) {
    if (!s.alive) continue;
    const d = dist(p.x, p.y, s.x, s.y);
    if (d < 340 && d > 74) { s.x += (p.x - s.x) / d * dt * 62; s.y += (p.y - s.y) / d * dt * 54; }
    if (d < 62 && p.jump === 0 && state.t - (s.lastHit || 0) > 1.4) {
      s.lastHit = state.t; state.hearts = Math.max(1, state.hearts - 1);
      toast('💚 Ouch! Swing with J', 'pop');
    }
  }
  for (const coin of state.coins) {
    if (!coin.got && dist(p.x, p.y, coin.x, coin.y) < 58) {
      coin.got = true; state.coinsGot++; sfx.coin();
    }
  }
  for (const l of state.lanterns) {
    if (!l.lit && dist(p.x, p.y, l.x, l.y) < 62) lightLantern(l);
  }
  const q = QUESTS[state.questIndex];
  if (q && q.kind === 'reach' && dist(p.x, p.y, q.target[0], q.target[1]) < 150) {
    advanceQuest('★ Quest done!');
  }
  document.getElementById('status').textContent =
    `Sunpetal Vale. ${state.quest ? state.quest.text : 'Festival'} Lanterns ${state.lanterns.filter((l) => l.lit).length} of 12.`;
}

// Screenshot staging: ?shot=cover|lake|map|night frames the vale at its best.
function stageShot(name) {
  const p = state.player;
  if (name === 'cover') {
    p.x = 760; p.y = 1006; p.facing = 1; state.riding = true;
    state.horse.x = p.x; state.horse.y = p.y;
    state.cam.x = 340; state.cam.y = 325; state.dayT = 0.34;
    state.questIndex = 2; state.coinsGot = 24;
    state.lanterns.forEach((l, i) => { l.lit = i < 5; });
  } else if (name === 'lake') {
    p.x = 1820; p.y = 1310; p.facing = 1; state.sailing = true;
    state.boat.x = p.x; state.boat.y = p.y;
    state.cam.x = 1220; state.cam.y = 690; state.dayT = 0.52;
    state.questIndex = 3; state.coinsGot = 41;
    state.lanterns.forEach((l, i) => { l.lit = i < 8; });
  } else if (name === 'map') {
    p.x = 1420; p.y = 1080; p.facing = 1;
    state.cam.x = 860; state.cam.y = 560; state.dayT = 0.4; state.mapOpen = true;
    state.questIndex = 3; state.coinsGot = 37;
    state.lanterns.forEach((l, i) => { l.lit = i < 7; });
  } else if (name === 'night') {
    p.x = 700; p.y = 940; p.facing = 1;
    state.horse.x = 820; state.horse.y = 990; state.horse.facing = -1;
    state.cam.x = 340; state.cam.y = 325; state.dayT = 0.82; state.night = 1;
    state.questIndex = 5; state.coinsGot = 58;
    state.lanterns.forEach((l) => { l.lit = true; });
  }
  syncQuest();
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt); else { state.t += dt; state.night = state.dayT > 0.72 ? 1 : 0; }
  drawWorld(c, state);
  drawHud(c, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
