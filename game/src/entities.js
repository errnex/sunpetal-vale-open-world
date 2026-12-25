// Characters with weight: hero, horse, boat, villagers and bounce slimes.
function shadow(c, x, y, rx) {
  c.fillStyle = 'rgba(40,60,30,.28)';
  c.beginPath(); c.ellipse(x, y, rx, rx * 0.32, 0, 0, 7); c.fill();
}
function limb(c, x, y, x2, y2, w, color) {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
}

export function drawHero(c, x, y, t, facing, moving, swing) {
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.2) * 1.6;
  const step = moving ? Math.sin(t * 11) * 11 : 0;
  shadow(c, x, y + 4, 24);
  limb(c, x - 6, y - 26 - bob, x - 8 + step, y - 2, 10, '#3d4a7a'); // legs
  limb(c, x + 7, y - 26 - bob, x + 9 - step, y - 2, 10, '#46538a');
  c.fillStyle = '#5a3a22'; // boots
  c.beginPath(); c.ellipse(x - 8 + step, y - 1, 8, 4.5, 0, 0, 7); c.ellipse(x + 9 - step, y - 1, 8, 4.5, 0, 0, 7); c.fill();
  c.fillStyle = '#e4572e'; // tunic, the warm focal colour of every shot
  c.beginPath(); c.roundRect(x - 17, y - 62 - bob, 34, 40, 13); c.fill();
  c.fillStyle = '#f2a541'; c.fillRect(x - 17, y - 34 - bob, 34, 7); // belt
  c.fillStyle = '#2e7d5b'; // scarf tails flying behind
  c.beginPath(); c.moveTo(x - facing * 12, y - 58 - bob);
  c.quadraticCurveTo(x - facing * 44, y - 52 - bob + Math.sin(t * 6) * 5, x - facing * 52, y - 34 - bob);
  c.quadraticCurveTo(x - facing * 30, y - 38 - bob, x - facing * 10, y - 44 - bob); c.fill();
  const armSwing = swing > 0 ? Math.sin(swing * Math.PI) * 1.9 : (moving ? Math.sin(t * 11) * 0.5 : 0.15);
  limb(c, x + facing * 14, y - 54 - bob, x + facing * (24 + armSwing * 12), y - 34 - bob - armSwing * 16, 9, '#e4572e');
  limb(c, x - facing * 14, y - 54 - bob, x - facing * 22, y - 32 - bob + step * 0.4, 9, '#c94a24');
  if (swing > 0) { // lantern staff arc
    c.strokeStyle = 'rgba(255,214,120,.85)'; c.lineWidth = 7;
    c.beginPath(); c.arc(x, y - 44 - bob, 52, facing > 0 ? -1.2 : 2.2, facing > 0 ? 0.7 : 4.1, facing < 0); c.stroke();
  }
  limb(c, x + facing * 24, y - 40 - bob, x + facing * 30, y - 96 - bob, 5, '#7a4a26'); // staff
  const glow = c.createRadialGradient(x + facing * 30, y - 102 - bob, 2, x + facing * 30, y - 102 - bob, 42);
  glow.addColorStop(0, 'rgba(255,224,150,.95)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(x + facing * 30, y - 102 - bob, 42, 0, 7); c.fill();
  c.fillStyle = '#ffd97a'; c.beginPath(); c.roundRect(x + facing * 30 - 8, y - 112 - bob, 16, 20, 5); c.fill();
  c.strokeStyle = '#7a4a26'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#f6c79b'; c.beginPath(); c.arc(x, y - 76 - bob, 16, 0, 7); c.fill(); // head
  c.fillStyle = '#4a2c17'; // hair cap + bun
  c.beginPath(); c.arc(x, y - 81 - bob, 16.5, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  c.beginPath(); c.arc(x - facing * 13, y - 90 - bob, 7.5, 0, 7); c.fill();
  c.fillStyle = '#f2a541'; c.beginPath(); c.arc(x - facing * 13, y - 90 - bob, 3.2, 0, 7); c.fill();
  c.fillStyle = '#2b2118';
  c.beginPath(); c.arc(x + facing * 6, y - 75 - bob, 2.4, 0, 7); c.arc(x + facing * 13, y - 75 - bob, 2.4, 0, 7); c.fill();
  c.strokeStyle = '#a85f3a'; c.lineWidth = 2;
  c.beginPath(); c.arc(x + facing * 9, y - 69 - bob, 4.5, 0.15, 2.6); c.stroke();
  c.fillStyle = 'rgba(240,130,110,.55)';
  c.beginPath(); c.arc(x + facing * 14, y - 70 - bob, 4, 0, 7); c.fill();
}

export function drawHorse(c, x, y, t, facing, gallop) {
  const bob = gallop ? Math.abs(Math.sin(t * 9)) * 7 : Math.sin(t * 1.8) * 1.5;
  const leg = gallop ? Math.sin(t * 9) * 20 : 0;
  shadow(c, x, y + 5, 52);
  limb(c, x - 34, y - 42 - bob, x - 40 + leg, y - 2, 11, '#8a5a34');
  limb(c, x - 18, y - 42 - bob, x - 14 - leg, y - 2, 11, '#7a4e2c');
  limb(c, x + 30, y - 42 - bob, x + 38 - leg, y - 2, 11, '#8a5a34');
  limb(c, x + 44, y - 42 - bob, x + 48 + leg, y - 2, 11, '#7a4e2c');
  c.fillStyle = '#a06a3c';
  c.beginPath(); c.ellipse(x, y - 58 - bob, 56, 27, 0, 0, 7); c.fill(); // body
  c.fillStyle = '#b57a46';
  c.beginPath(); c.ellipse(x - 4, y - 66 - bob, 46, 19, 0, 0, 7); c.fill();
  c.strokeStyle = '#5a3a22'; c.lineWidth = 9; c.lineCap = 'round'; // tail
  c.beginPath(); c.moveTo(x - facing * 54, y - 66 - bob);
  c.quadraticCurveTo(x - facing * 76, y - 44 - bob + Math.sin(t * 5) * 6, x - facing * 70, y - 14 - bob); c.stroke();
  c.fillStyle = '#a06a3c'; // neck + head
  c.beginPath();
  c.moveTo(x + facing * 34, y - 74 - bob); c.lineTo(x + facing * 66, y - 112 - bob);
  c.lineTo(x + facing * 92, y - 100 - bob); c.lineTo(x + facing * 88, y - 82 - bob);
  c.lineTo(x + facing * 58, y - 70 - bob); c.lineTo(x + facing * 46, y - 44 - bob); c.closePath(); c.fill();
  c.fillStyle = '#5a3a22'; // mane
  c.beginPath(); c.moveTo(x + facing * 36, y - 78 - bob); c.lineTo(x + facing * 64, y - 116 - bob);
  c.lineTo(x + facing * 72, y - 106 - bob); c.lineTo(x + facing * 50, y - 66 - bob); c.closePath(); c.fill();
  c.fillStyle = '#8a5a34';
  c.beginPath(); c.moveTo(x + facing * 58, y - 112 - bob); c.lineTo(x + facing * 64, y - 130 - bob); c.lineTo(x + facing * 70, y - 112 - bob); c.fill();
  c.fillStyle = '#2b2118'; c.beginPath(); c.arc(x + facing * 72, y - 100 - bob, 3.4, 0, 7); c.fill();
  c.fillStyle = '#6e4525'; c.beginPath(); c.ellipse(x + facing * 88, y - 88 - bob, 7, 5.5, 0, 0, 7); c.fill();
  c.fillStyle = '#d64550'; c.beginPath(); c.roundRect(x - 19, y - 88 - bob, 38, 17, 8); c.fill(); // saddle blanket
  c.fillStyle = '#f2a541'; c.fillRect(x - 19, y - 76 - bob, 38, 5);
  c.fillStyle = '#7a4a26'; c.beginPath(); c.roundRect(x - 15, y - 98 - bob, 30, 13, 6); c.fill();
}

export function drawBoat(c, x, y, t, facing) {
  const bob = Math.sin(t * 2.4) * 3;
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.beginPath(); c.ellipse(x, y + 16, 66, 13, 0, 0, 7); c.fill();
  c.fillStyle = '#8a5a34';
  c.beginPath(); c.moveTo(x - 62, y - 8 + bob); c.lineTo(x + 62, y - 8 + bob);
  c.lineTo(x + 42, y + 18 + bob); c.lineTo(x - 42, y + 18 + bob); c.closePath(); c.fill();
  c.fillStyle = '#a06a3c'; c.fillRect(x - 62, y - 14 + bob, 124, 9);
  limb(c, x, y - 12 + bob, x, y - 104 + bob, 6, '#6e4525');
  c.fillStyle = '#fff6e3'; // sail with a sun
  c.beginPath(); c.moveTo(x + 4, y - 102 + bob); c.lineTo(x + 4, y - 22 + bob); c.lineTo(x + facing * 52, y - 26 + bob); c.closePath(); c.fill();
  c.fillStyle = '#f2a541'; c.beginPath(); c.arc(x + facing * 20, y - 52 + bob, 11, 0, 7); c.fill();
  c.fillStyle = '#e4572e';
  c.beginPath(); c.moveTo(x, y - 104 + bob); c.lineTo(x + facing * 30, y - 96 + bob + Math.sin(t * 7) * 3); c.lineTo(x, y - 88 + bob); c.fill();
}

export function drawVillager(c, npc, x, y, t) {
  const bob = Math.sin(t * 3 + npc.x) * 2;
  shadow(c, x, y + 3, 18);
  c.fillStyle = npc.hue;
  c.beginPath(); c.moveTo(x - 15, y); c.quadraticCurveTo(x - 13, y - 44 - bob, x, y - 48 - bob);
  c.quadraticCurveTo(x + 13, y - 44 - bob, x + 15, y); c.closePath(); c.fill();
  c.fillStyle = '#fff6e3'; c.beginPath(); c.roundRect(x - 9, y - 40 - bob, 18, 22, 6); c.fill();
  c.fillStyle = '#f6c79b'; c.beginPath(); c.arc(x, y - 60 - bob, 13, 0, 7); c.fill();
  c.fillStyle = '#4a2c17'; c.beginPath(); c.arc(x, y - 64 - bob, 13.5, Math.PI, 7); c.fill();
  c.fillStyle = '#2b2118';
  c.beginPath(); c.arc(x - 4.5, y - 59 - bob, 2, 0, 7); c.arc(x + 4.5, y - 59 - bob, 2, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,251,240,.94)';
  c.beginPath(); c.roundRect(x - 30, y - 108 - bob, 60, 22, 11); c.fill();
  c.beginPath(); c.moveTo(x - 5, y - 87 - bob); c.lineTo(x + 5, y - 87 - bob); c.lineTo(x, y - 78 - bob); c.fill();
  c.fillStyle = '#5a4632'; c.font = '700 14px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(npc.name, x, y - 93 - bob);
}

export function drawSlime(c, x, y, t, seed) {
  const squash = 1 + Math.sin(t * 6 + seed) * 0.16;
  shadow(c, x, y + 3, 22);
  c.fillStyle = '#63c98a';
  c.beginPath(); c.ellipse(x, y - 16 * squash, 24 / squash, 19 * squash, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)';
  c.beginPath(); c.ellipse(x - 8, y - 26 * squash, 7, 4.5, -0.5, 0, 7); c.fill();
  c.fillStyle = '#1e4630';
  c.beginPath(); c.arc(x - 7, y - 17 * squash, 2.8, 0, 7); c.arc(x + 7, y - 17 * squash, 2.8, 0, 7); c.fill();
  c.strokeStyle = '#1e4630'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y - 11 * squash, 5, 0.2, 2.9); c.stroke();
}
