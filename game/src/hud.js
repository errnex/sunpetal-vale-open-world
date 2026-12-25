// HUD as icons and numbers only: hearts, coins, lanterns, quest pill, minimap.
import { WORLD, LANDMARKS, ROUTE } from './world.js';
import { VIEW } from './render.js';

function pill(c, x, y, w, h, fill = 'rgba(255,251,240,.93)') {
  c.fillStyle = 'rgba(60,40,20,.22)';
  c.beginPath(); c.roundRect(x + 3, y + 4, w, h, h / 2); c.fill();
  c.fillStyle = fill;
  c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
}
function heart(c, x, y, full) {
  c.fillStyle = full ? '#e63950' : 'rgba(120,110,100,.4)';
  c.beginPath();
  c.moveTo(x, y + 10);
  c.bezierCurveTo(x - 16, y - 4, x - 9, y - 16, x, y - 6);
  c.bezierCurveTo(x + 9, y - 16, x + 16, y - 4, x, y + 10);
  c.fill();
  if (full) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - 5, y - 7, 3.4, 0, 7); c.fill(); }
}

export function drawMinimap(c, state, x, y, w, h, big = false) {
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip();
  c.fillStyle = '#8fce72'; c.fillRect(x, y, w, h);
  const mx = (wx) => x + wx / WORLD.w * w, my = (wy) => y + wy / WORLD.h * h;
  c.fillStyle = '#eef4fb'; c.beginPath(); c.ellipse(mx(560), my(250), w * 0.24, h * 0.17, 0, 0, 7); c.fill();
  c.fillStyle = '#5da05e'; c.beginPath(); c.ellipse(mx(2050), my(520), w * 0.24, h * 0.23, 0, 0, 7); c.fill();
  c.fillStyle = '#f0cd8a'; c.beginPath(); c.ellipse(mx(480), my(1660), w * 0.28, h * 0.18, 0, 0, 7); c.fill();
  c.fillStyle = '#4a9ac4'; c.beginPath(); c.ellipse(mx(1920), my(1430), w * 0.185, h * 0.185, 0, 0, 7); c.fill();
  c.strokeStyle = '#fff6e3'; c.lineWidth = big ? 7 : 4; c.lineJoin = 'round';
  c.beginPath();
  ROUTE.forEach(([wx, wy], i) => { i ? c.lineTo(mx(wx), my(wy)) : c.moveTo(mx(wx), my(wy)); });
  c.stroke();
  for (const lm of LANDMARKS) {
    c.fillStyle = lm.color;
    c.beginPath(); c.arc(mx(lm.x), my(lm.y), big ? 10 : 6, 0, 7); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
    if (big) {
      c.fillStyle = '#43331f'; c.font = '800 17px system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(lm.name, mx(lm.x), my(lm.y) - 16);
    }
  }
  for (const l of state.lanterns) {
    c.fillStyle = l.lit ? '#ffb703' : '#ffffff';
    c.beginPath(); c.arc(mx(l.x), my(l.y), big ? 5 : 3, 0, 7); c.fill();
  }
  if (state.questTarget) {
    const qx = mx(state.questTarget[0]), qy = my(state.questTarget[1]);
    c.fillStyle = '#ffb703'; c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(qx, qy, (big ? 13 : 9) + Math.sin(state.t * 5) * 2, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#7a4a00'; c.font = `900 ${big ? 17 : 12}px system-ui, sans-serif`; c.textAlign = 'center';
    c.fillText('★', qx, qy + (big ? 6 : 4));
  }
  const px = mx(state.player.x), py = my(state.player.y);
  c.fillStyle = '#e4572e'; c.strokeStyle = '#ffffff'; c.lineWidth = 3.5;
  c.beginPath(); c.arc(px, py, big ? 11 : 8, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,251,240,.95)'; c.lineWidth = 5;
  c.beginPath(); c.roundRect(x, y, w, h, 18); c.stroke();
  c.strokeStyle = 'rgba(90,70,50,.55)'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(x + 4, y + 4, w - 8, h - 8, 14); c.stroke();
}

export function drawHud(c, state) {
  // title pill
  pill(c, 22, 20, 252, 52);
  c.fillStyle = '#f2a541'; c.beginPath(); c.arc(52, 46, 16, 0, 7); c.fill();
  c.strokeStyle = '#e4572e'; c.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + state.t * 0.3;
    c.beginPath(); c.moveTo(52 + Math.cos(a) * 20, 46 + Math.sin(a) * 20);
    c.lineTo(52 + Math.cos(a) * 25, 46 + Math.sin(a) * 25); c.stroke();
  }
  c.fillStyle = '#43331f'; c.font = '900 23px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('SUNPETAL VALE', 82, 54);
  // hearts + stamina
  pill(c, 22, 84, 196, 46);
  for (let i = 0; i < 5; i++) heart(c, 52 + i * 34, 110, i < state.hearts);
  c.fillStyle = 'rgba(90,70,50,.25)';
  c.beginPath(); c.roundRect(22, 140, 196, 13, 7); c.fill();
  c.fillStyle = '#63b96f';
  c.beginPath(); c.roundRect(22, 140, 196 * state.stamina, 13, 7); c.fill();
  // coins + lanterns, icons with counts
  pill(c, 22, 164, 196, 46);
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(50, 187, 14, 0, 7); c.fill();
  c.strokeStyle = '#d99a16'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#8a5a00'; c.font = '900 15px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('S', 50, 192);
  c.fillStyle = '#43331f'; c.font = '900 21px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText(String(state.coinsGot), 72, 195);
  c.fillStyle = '#ffb703'; c.beginPath(); c.roundRect(122, 173, 20, 26, 7); c.fill();
  c.strokeStyle = '#7a4a26'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#43331f';
  c.fillText(`${state.lanterns.filter((l) => l.lit).length}/12`, 150, 195);
  // quest pill, one short task
  const q = state.quest;
  if (q && !state.mapOpen) {
    c.font = '900 22px system-ui, sans-serif';
    const label = `★ ${q.text}${q.progress ? `  ${q.progress}` : ''}`;
    const w = c.measureText(label).width + 44;
    pill(c, VIEW.w / 2 - w / 2, 20, w, 52, 'rgba(67,51,31,.88)');
    c.fillStyle = '#ffe9b8'; c.textAlign = 'center';
    c.fillText(label, VIEW.w / 2, 54);
  }
  if (!state.mapOpen) drawMinimap(c, state, VIEW.w - 252, 20, 230, 168);
  // controls, one short line
  pill(c, 22, VIEW.h - 58, 430, 40, 'rgba(67,51,31,.72)');
  c.fillStyle = '#fff6e3'; c.font = '700 17px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('WASD move · E ride / talk · M map', 42, VIEW.h - 32);
  if (state.toast && state.t < state.toastUntil) {
    c.font = '900 26px system-ui, sans-serif';
    const w = c.measureText(state.toast).width + 56;
    pill(c, VIEW.w / 2 - w / 2, VIEW.h - 118, w, 56, 'rgba(255,183,3,.95)');
    c.fillStyle = '#5a3a00'; c.textAlign = 'center';
    c.fillText(state.toast, VIEW.w / 2, VIEW.h - 82);
  }
  if (state.mapOpen) {
    c.fillStyle = 'rgba(30,36,54,.55)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
    drawMinimap(c, state, 190, 70, 900, 580, true);
    c.fillStyle = '#ffffff'; c.font = '900 30px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText('SUNPETAL VALE', VIEW.w / 2, 52);
  }
  if (state.won) {
    c.fillStyle = 'rgba(30,36,54,.45)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
    pill(c, VIEW.w / 2 - 330, 250, 660, 190);
    c.fillStyle = '#e4572e'; c.font = '900 52px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText('★ FESTIVAL! ★', VIEW.w / 2, 330);
    c.fillStyle = '#43331f'; c.font = '800 24px system-ui, sans-serif';
    c.fillText(`${state.lanterns.filter((l) => l.lit).length}/12 lanterns · ${state.coinsGot} sun coins`, VIEW.w / 2, 382);
    c.font = '700 19px system-ui, sans-serif'; c.fillStyle = '#7a6a52';
    c.fillText('R to roam again', VIEW.w / 2, 418);
  }
}
