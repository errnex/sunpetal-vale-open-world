// Painterly oblique renderer: sky and peaks first, then the vale sorted by depth.
import { WORLD, LANDMARKS, ROUTE, HOUSES, TREES, FLOWERS, ROCKS } from './world.js';
import { drawHero, drawHorse, drawBoat, drawVillager, drawSlime } from './entities.js';

export const VIEW = { w: 1280, h: 720 };
export function project(state, wx, wy) {
  return [wx - state.cam.x, (wy - state.cam.y) * 0.86];
}

function skyAndPeaks(c, state) {
  const night = state.night;
  const g = c.createLinearGradient(0, 0, 0, VIEW.h);
  if (night > 0.5) { g.addColorStop(0, '#1d2a52'); g.addColorStop(0.45, '#4a4a7a'); g.addColorStop(1, '#8a6a8a'); }
  else { g.addColorStop(0, '#6db9e8'); g.addColorStop(0.4, '#a8dcf2'); g.addColorStop(0.72, '#ffe3b3'); g.addColorStop(1, '#ffd9a0'); }
  c.fillStyle = g; c.fillRect(0, 0, VIEW.w, VIEW.h);
  const sunX = 1080 - state.cam.x * 0.04, sunY = 92 + night * 30;
  const glow = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, night > 0.5 ? 'rgba(240,240,255,.9)' : 'rgba(255,236,170,.95)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(sunX, sunY, 150, 0, 7); c.fill();
  c.fillStyle = night > 0.5 ? '#f2f0e6' : '#fff3c4';
  c.beginPath(); c.arc(sunX, sunY, night > 0.5 ? 30 : 40, 0, 7); c.fill();
  if (night > 0.5) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173) % VIEW.w, sy = (i * 97) % 300;
      c.fillRect(sx, sy, 2.4, 2.4);
    }
  }
  // clouds drifting with parallax
  c.fillStyle = night > 0.5 ? 'rgba(90,90,140,.5)' : 'rgba(255,255,255,.88)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 340 + state.t * 9 - state.cam.x * 0.12) % (VIEW.w + 320)) - 160;
    const cy = 52 + (i % 3) * 46;
    c.beginPath();
    c.ellipse(cx, cy, 74, 24, 0, 0, 7); c.ellipse(cx + 48, cy + 8, 54, 19, 0, 0, 7);
    c.ellipse(cx - 52, cy + 9, 48, 17, 0, 0, 7); c.fill();
  }
  // snow peaks on the horizon, always pulling the eye north
  const base = 315 - state.cam.y * 0.16;
  const peaks = [[-80, 250], [150, 150], [380, 215], [610, 120], [850, 200], [1080, 140], [1310, 230]];
  for (let i = 0; i < peaks.length - 1; i++) {
    const [x1, h1] = peaks[i], [x2, h2] = peaks[i + 1];
    const px = x1 - (state.cam.x * 0.18 % 230), px2 = x2 - (state.cam.x * 0.18 % 230);
    c.fillStyle = night > 0.5 ? '#3a4470' : '#7d9cc4';
    c.beginPath(); c.moveTo(px - 150, base); c.lineTo(px, base - h1); c.lineTo(px2, base - h2); c.lineTo(px2 + 150, base); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(px - 34, base - h1 + 44); c.lineTo(px, base - h1); c.lineTo(px + 34, base - h1 + 44);
    c.lineTo(px + 12, base - h1 + 32); c.lineTo(px, base - h1 + 48); c.lineTo(px - 14, base - h1 + 30); c.closePath(); c.fill();
  }
  c.fillStyle = night > 0.5 ? '#2e4a3a' : '#5d9c63'; // far pine ridge
  c.beginPath(); c.moveTo(0, base + 26);
  for (let x = 0; x <= VIEW.w; x += 64) c.lineTo(x, base + 6 + Math.sin(x * 0.02 + state.cam.x * 0.002) * 16);
  c.lineTo(VIEW.w, base + 90); c.lineTo(0, base + 90); c.closePath(); c.fill();
}

function ground(c, state) {
  const P = (x, y) => project(state, x, y);
  const [gx, gy] = P(0, 0);
  const grad = c.createLinearGradient(0, gy, 0, gy + WORLD.h * 0.86);
  grad.addColorStop(0, state.night > 0.5 ? '#33523c' : '#79b96a');
  grad.addColorStop(0.55, state.night > 0.5 ? '#2c4a34' : '#8fce72');
  grad.addColorStop(1, state.night > 0.5 ? '#3a4a30' : '#a8d97c');
  c.fillStyle = grad;
  c.fillRect(gx - 400, Math.max(gy, 282), WORLD.w + 800, WORLD.h * 0.86 + 400);
  const blob = (x, y, rx, ry, color) => {
    const [sx, sy] = P(x, y); c.fillStyle = color;
    c.beginPath(); c.ellipse(sx, sy, rx, ry * 0.86, 0, 0, 7); c.fill();
  };
  blob(560, 250, 620, 300, state.night > 0.5 ? '#aebfd4' : '#eef4fb'); // snowfield
  blob(2050, 520, 620, 430, state.night > 0.5 ? '#274434' : '#5da05e'); // pinewood floor
  blob(480, 1660, 720, 330, state.night > 0.5 ? '#8a6f45' : '#f0cd8a'); // dunes
  blob(880, 980, 520, 380, state.night > 0.5 ? '#4a5a34' : '#c9e29a'); // village green
  blob(1420, 760, 560, 320, 'rgba(255,240,180,.35)'); // sun meadow wash
  // lake with a sandy rim and moving sparkle
  blob(1920, 1430, 505, 360, '#f2ddab');
  const [lx, ly] = P(1920, 1430);
  const lg = c.createRadialGradient(lx - 120, ly - 90, 60, lx, ly, 520);
  lg.addColorStop(0, state.night > 0.5 ? '#3a6a9a' : '#7fd4e8');
  lg.addColorStop(1, state.night > 0.5 ? '#24486e' : '#3a9ac4');
  c.fillStyle = lg; c.beginPath(); c.ellipse(lx, ly, 470, 330 * 0.86, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const wx = 1560 + ((i * 211 + state.t * 26) % 720), wy = 1200 + (i * 137) % 470;
    const [sx, sy] = P(wx, wy);
    c.beginPath(); c.arc(sx, sy, 16 + (i % 4) * 7, 0.25, 2.4); c.stroke();
  }
  // dune ripples
  c.strokeStyle = 'rgba(190,140,70,.5)'; c.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const [sx, sy] = P(60 + i * 110, 1500 + (i % 3) * 130);
    c.beginPath(); c.arc(sx, sy, 70, 3.4, 5.9); c.stroke();
  }
  // flowers and rocks, only near the camera
  for (const f of FLOWERS) {
    const [sx, sy] = P(f.x, f.y);
    if (sx < -20 || sx > VIEW.w + 20 || sy < 240 || sy > VIEW.h + 20) continue;
    c.fillStyle = ['#ff8fab', '#ffd97a', '#ffffff', '#c39bd3'][Math.floor(f.hue * 4)];
    c.beginPath(); c.arc(sx, sy, 3.4 * f.s, 0, 7); c.fill();
    c.fillStyle = '#f2a541'; c.beginPath(); c.arc(sx, sy, 1.4 * f.s, 0, 7); c.fill();
  }
  for (const r of ROCKS) {
    const [sx, sy] = P(r.x, r.y);
    if (sx < -40 || sx > VIEW.w + 40 || sy < 230 || sy > VIEW.h + 40) continue;
    c.fillStyle = '#9aa5ad';
    c.beginPath(); c.ellipse(sx, sy, 16 * r.s, 10 * r.s, 0, Math.PI, 7); c.fill();
    c.fillStyle = '#c3ccd2';
    c.beginPath(); c.ellipse(sx - 5 * r.s, sy - 6 * r.s, 8 * r.s, 5 * r.s, -0.4, 0, 7); c.fill();
  }
}

function routePath(c, state) {
  const P = (x, y) => project(state, x, y);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(222,196,150,.95)'; c.lineWidth = 34;
  c.beginPath();
  ROUTE.forEach(([x, y], i) => { const [sx, sy] = P(x, y); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); });
  c.stroke();
  c.strokeStyle = 'rgba(255,246,220,.9)'; c.lineWidth = 22; c.stroke();
  // stepping stones along the route
  c.fillStyle = 'rgba(180,160,130,.8)';
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const [ax, ay] = ROUTE[i], [bx, by] = ROUTE[i + 1];
    for (let k = 0; k < 7; k++) {
      const [sx, sy] = P(ax + (bx - ax) * k / 7, ay + (by - ay) * k / 7);
      if (sx < -30 || sx > VIEW.w + 30 || sy < 220 || sy > VIEW.h + 30) continue;
      c.beginPath(); c.ellipse(sx + ((k * 37) % 17) - 8, sy, 9, 5.5, 0, 0, 7); c.fill();
    }
  }
  // golden objective trail from the hero to the current task
  const q = state.questTarget;
  if (q) {
    c.strokeStyle = 'rgba(255,190,60,.95)'; c.lineWidth = 6; c.setLineDash([2, 20]);
    c.lineDashOffset = -state.t * 60;
    c.beginPath();
    const [hx, hy] = P(state.player.x, state.player.y); c.moveTo(hx, hy - 8);
    const [qx, qy] = P(q[0], q[1]);
    c.quadraticCurveTo((hx + qx) / 2, Math.min(hy, qy) - 70, qx, qy - 10);
    c.stroke(); c.setLineDash([]);
    const pulse = 1 + Math.sin(state.t * 5) * 0.16;
    c.fillStyle = '#ffb703';
    c.save(); c.translate(qx, qy - 118 + Math.sin(state.t * 3.4) * 8); c.scale(pulse, pulse);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 24;
      i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill();
    c.strokeStyle = '#fff3c4'; c.lineWidth = 3; c.stroke(); c.restore();
  }
}

function tree(c, x, y, s, pine, hue, night) {
  c.fillStyle = 'rgba(40,60,30,.25)';
  c.beginPath(); c.ellipse(x, y + 3, 26 * s, 8 * s, 0, 0, 7); c.fill();
  c.fillStyle = '#6e4525'; c.fillRect(x - 5 * s, y - 34 * s, 10 * s, 36 * s);
  if (pine) {
    c.fillStyle = night > 0.5 ? '#1e4630' : '#2e7d5b';
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 12) * s, top = y - (58 + i * 34) * s;
      c.beginPath(); c.moveTo(x - w / 2, top + 44 * s); c.lineTo(x, top); c.lineTo(x + w / 2, top + 44 * s); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath(); c.moveTo(x - 9 * s, y - 118 * s); c.lineTo(x, y - 132 * s); c.lineTo(x + 9 * s, y - 118 * s); c.closePath(); c.fill();
  } else {
    const greens = night > 0.5 ? ['#2c5a3a', '#356b44', '#2e6b4f'] : ['#4da35e', '#63b96f', '#7ac74f'];
    c.fillStyle = greens[Math.floor(hue * 3)];
    c.beginPath(); c.arc(x, y - 62 * s, 34 * s, 0, 7); c.fill();
    c.beginPath(); c.arc(x - 24 * s, y - 44 * s, 24 * s, 0, 7); c.arc(x + 24 * s, y - 44 * s, 24 * s, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,220,.35)';
    c.beginPath(); c.arc(x - 12 * s, y - 76 * s, 15 * s, 0, 7); c.fill();
    c.fillStyle = '#e4572e';
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.arc(x + Math.sin(i * 2.4 + hue * 9) * 24 * s, y - (48 + (i * 13) % 30) * s, 3.6 * s, 0, 7); c.fill();
    }
  }
}

function house(c, x, y, roof, night) {
  c.fillStyle = 'rgba(40,60,30,.25)';
  c.beginPath(); c.ellipse(x, y + 4, 62, 15, 0, 0, 7); c.fill();
  c.fillStyle = '#fff3dd'; c.beginPath(); c.roundRect(x - 52, y - 78, 104, 78, 7); c.fill();
  c.fillStyle = 'rgba(190,150,110,.5)';
  for (let i = 0; i < 4; i++) c.fillRect(x - 52, y - 60 + i * 18, 104, 3);
  c.fillStyle = roof;
  c.beginPath(); c.moveTo(x - 66, y - 72); c.lineTo(x, y - 128); c.lineTo(x + 66, y - 72); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)';
  c.beginPath(); c.moveTo(x - 66, y - 72); c.lineTo(x, y - 128); c.lineTo(x + 8, y - 72); c.closePath(); c.fill();
  c.fillStyle = '#8a8f96'; c.fillRect(x + 30, y - 122, 15, 34);
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 38 + i * 7, y - 134 - i * 15, 8 + i * 3.5, 0, 7); c.fill(); }
  c.fillStyle = '#7a4a26'; c.beginPath(); c.roundRect(x - 14, y - 52, 28, 52, 12); c.fill();
  c.fillStyle = '#ffd97a'; c.beginPath(); c.arc(x + 8, y - 26, 3.4, 0, 7); c.fill();
  c.fillStyle = night > 0.5 ? '#ffd97a' : '#bfe6f5';
  c.beginPath(); c.roundRect(x - 42, y - 62, 24, 24, 5); c.roundRect(x + 20, y - 62, 24, 24, 5); c.fill();
  c.strokeStyle = '#7a4a26'; c.lineWidth = 3;
  c.strokeRect(x - 42, y - 62, 24, 24); c.strokeRect(x + 20, y - 62, 24, 24);
  c.beginPath(); c.moveTo(x - 30, y - 62); c.lineTo(x - 30, y - 38); c.moveTo(x + 32, y - 62); c.lineTo(x + 32, y - 38); c.stroke();
  c.fillStyle = '#e4572e';
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x - 44 + i * 17, y - 4, 5, 0, 7); c.fill(); }
}

function landmark(c, lm, x, y, t, night) {
  c.fillStyle = 'rgba(40,60,30,.25)';
  c.beginPath(); c.ellipse(x, y + 5, 58, 15, 0, 0, 7); c.fill();
  if (lm.kind === 'windmill') {
    c.fillStyle = '#f7ead2';
    c.beginPath(); c.moveTo(x - 38, y); c.lineTo(x - 24, y - 168); c.lineTo(x + 24, y - 168); c.lineTo(x + 38, y); c.closePath(); c.fill();
    c.fillStyle = '#c94a24';
    c.beginPath(); c.moveTo(x - 34, y - 164); c.lineTo(x, y - 208); c.lineTo(x + 34, y - 164); c.closePath(); c.fill();
    c.save(); c.translate(x, y - 168); c.rotate(t * 0.55);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = '#fff6e3'; c.beginPath(); c.roundRect(6, -11, 78, 22, 9); c.fill();
      c.strokeStyle = '#b08968'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#f2a541'; c.fillRect(64, -11, 20, 22);
    }
    c.restore();
    c.fillStyle = '#7a4a26'; c.beginPath(); c.arc(x, y - 168, 11, 0, 7); c.fill();
    c.beginPath(); c.roundRect(x - 15, y - 56, 30, 56, 13); c.fill();
    c.fillStyle = night > 0.5 ? '#ffd97a' : '#bfe6f5';
    c.beginPath(); c.roundRect(x - 11, y - 118, 22, 26, 6); c.fill();
  } else if (lm.kind === 'tower') {
    c.fillStyle = '#f7ead2'; c.beginPath(); c.roundRect(x - 34, y - 196, 68, 196, 9); c.fill();
    c.fillStyle = 'rgba(190,150,110,.45)';
    for (let i = 0; i < 6; i++) c.fillRect(x - 34, y - 170 + i * 30, 68, 4);
    c.fillStyle = '#e4572e';
    c.beginPath(); c.moveTo(x - 48, y - 190); c.lineTo(x, y - 262); c.lineTo(x + 48, y - 190); c.closePath(); c.fill();
    c.fillStyle = '#ffd97a'; c.beginPath(); c.arc(x, y - 272, 10, 0, 7); c.fill();
    c.fillStyle = '#5a4632'; c.beginPath(); c.roundRect(x - 24, y - 176, 48, 56, 20); c.fill();
    const sway = Math.sin(t * 2.2) * 7;
    c.fillStyle = '#f2b134';
    c.beginPath(); c.moveTo(x - 17 + sway, y - 128); c.quadraticCurveTo(x - 20 + sway, y - 168, x + sway, y - 170);
    c.quadraticCurveTo(x + 20 + sway, y - 168, x + 17 + sway, y - 128); c.closePath(); c.fill();
    c.beginPath(); c.arc(x + sway, y - 122, 7, 0, 7); c.fill();
    c.fillStyle = '#fff6e3'; c.beginPath(); c.arc(x, y - 88, 21, 0, 7); c.fill();
    c.strokeStyle = '#7a4a26'; c.lineWidth = 4; c.stroke();
    limbClock(c, x, y - 88, t);
    c.fillStyle = '#7a4a26'; c.beginPath(); c.roundRect(x - 16, y - 58, 32, 58, 14); c.fill();
    // festival bunting from the tower
    for (let s = -1; s <= 1; s += 2) {
      c.strokeStyle = 'rgba(90,70,50,.7)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x, y - 196); c.quadraticCurveTo(x + s * 90, y - 150, x + s * 165, y - 178); c.stroke();
      const cols = ['#e4572e', '#f2a541', '#2e7d5b', '#4a7fb5', '#d64550'];
      for (let i = 1; i < 7; i++) {
        const bx = x + s * i * 24, by = y - 196 + Math.sin(i / 7 * Math.PI) * 30 + i * 2.4;
        c.fillStyle = cols[i % 5];
        c.beginPath(); c.moveTo(bx - 8, by); c.lineTo(bx + 8, by); c.lineTo(bx, by + 17); c.fill();
      }
    }
  } else if (lm.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? '#fff6e3' : '#d64550';
      const w = 46 - i * 4;
      c.beginPath(); c.roundRect(x - w / 2, y - 42 - i * 42, w, 44, 5); c.fill();
    }
    c.fillStyle = '#33415c'; c.beginPath(); c.roundRect(x - 24, y - 248, 48, 34, 7); c.fill();
    c.fillStyle = '#ffd97a'; c.beginPath(); c.roundRect(x - 15, y - 242, 30, 22, 5); c.fill();
    c.beginPath(); c.moveTo(x - 30, y - 246); c.lineTo(x, y - 282); c.lineTo(x + 30, y - 246); c.closePath(); c.fill();
    const beam = Math.sin(t * 0.8) * 0.5;
    c.fillStyle = night > 0.5 ? 'rgba(255,224,150,.4)' : 'rgba(255,224,150,.22)';
    c.beginPath(); c.moveTo(x, y - 231);
    c.lineTo(x + Math.cos(beam) * 330, y - 231 + Math.sin(beam) * 150 - 44);
    c.lineTo(x + Math.cos(beam) * 330, y - 231 + Math.sin(beam) * 150 + 44); c.closePath(); c.fill();
    c.fillStyle = '#7a4a26'; c.beginPath(); c.roundRect(x - 13, y - 50, 26, 50, 11); c.fill();
  } else if (lm.kind === 'shrine') {
    c.fillStyle = '#8a8f96';
    c.beginPath(); c.roundRect(x - 70, y - 26, 140, 26, 7); c.fill();
    c.beginPath(); c.roundRect(x - 54, y - 48, 108, 24, 7); c.fill();
    c.fillStyle = '#b03a2e';
    c.fillRect(x - 58, y - 168, 17, 124); c.fillRect(x + 41, y - 168, 17, 124);
    c.beginPath(); c.roundRect(x - 86, y - 196, 172, 24, 11); c.fill();
    c.beginPath(); c.roundRect(x - 66, y - 150, 132, 16, 8); c.fill();
    c.fillStyle = '#f2a541'; c.beginPath(); c.arc(x, y - 104, 17, 0, 7); c.fill();
    c.strokeStyle = '#b03a2e'; c.lineWidth = 4; c.stroke();
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = ['#ff8fab', '#ffd97a', '#7fd4e8'][Math.abs(i) % 3];
      c.beginPath(); c.arc(x + i * 30, y - 62 + Math.sin(t * 4 + i) * 3, 8, 0, 7); c.fill();
    }
  } else if (lm.kind === 'bridge') {
    const cols = ['#e4572e', '#f2a541', '#ffd97a', '#63b96f', '#4a9ac4', '#7b5ea7'];
    cols.forEach((col, i) => {
      c.strokeStyle = col; c.lineWidth = 13;
      c.beginPath(); c.arc(x, y + 6, 128 - i * 13, Math.PI, 7); c.stroke();
    });
    c.fillStyle = '#8a5a34';
    for (let i = -4; i <= 4; i++) c.fillRect(x + i * 26 - 11, y - 8 - (16 - Math.abs(i) * 3), 22, 9);
    c.fillStyle = '#fff6e3';
    c.beginPath(); c.ellipse(x - 128, y - 4, 42, 17, 0, 0, 7); c.ellipse(x + 128, y - 4, 42, 17, 0, 0, 7); c.fill();
  } else if (lm.kind === 'ruins') {
    c.fillStyle = '#e6cf9e';
    [-78, -30, 26, 76].forEach((dx, i) => {
      const h = [128, 176, 96, 150][i];
      c.beginPath(); c.roundRect(x + dx - 15, y - h, 30, h, 6); c.fill();
      c.fillStyle = '#c9a86a'; c.fillRect(x + dx - 19, y - h - 12, 38, 14); c.fillRect(x + dx - 19, y - 14, 38, 14);
      c.fillStyle = '#e6cf9e';
    });
    c.fillStyle = '#c9a86a'; c.beginPath(); c.roundRect(x - 96, y - 196, 150, 24, 8); c.fill();
    c.fillStyle = '#f2b134'; c.beginPath(); c.arc(x, y - 92, 30, 0, 7); c.fill();
    c.strokeStyle = '#c98f3d'; c.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.2;
      c.beginPath(); c.moveTo(x + Math.cos(a) * 38, y - 92 + Math.sin(a) * 38);
      c.lineTo(x + Math.cos(a) * 52, y - 92 + Math.sin(a) * 52); c.stroke();
    }
  } else { // observatory
    c.fillStyle = '#e8eef5'; c.beginPath(); c.roundRect(x - 52, y - 120, 104, 120, 10); c.fill();
    c.fillStyle = '#4a7fb5';
    c.beginPath(); c.arc(x, y - 118, 58, Math.PI, 7); c.fill();
    c.save(); c.translate(x + 16, y - 158); c.rotate(-0.62);
    c.fillStyle = '#f2b134'; c.beginPath(); c.roundRect(0, -13, 118, 26, 12); c.fill();
    c.fillStyle = '#33415c'; c.beginPath(); c.roundRect(104, -16, 20, 32, 7); c.fill();
    c.restore();
    c.fillStyle = night > 0.5 ? '#ffd97a' : '#bfe6f5';
    c.beginPath(); c.roundRect(x - 36, y - 92, 24, 28, 6); c.roundRect(x + 14, y - 92, 24, 28, 6); c.fill();
    c.fillStyle = '#33415c'; c.beginPath(); c.roundRect(x - 15, y - 56, 30, 56, 13); c.fill();
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(x - 70 + (i * 37) % 150, y - 4 + (i % 3) * 5, 9, 0, 7); c.fill(); }
  }
  // name tag drawn after depth sort, see drawWorld
}
function limbClock(c, x, y, t) {
  c.strokeStyle = '#33415c'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t * 0.5) * 13, y + Math.sin(t * 0.5) * 13); c.stroke();
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 15); c.stroke();
}

function lanternPost(c, l, x, y, t, night) {
  c.strokeStyle = '#5a4632'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 62); c.stroke();
  if (l.lit) {
    const r = night > 0.5 ? 74 : 46;
    const g = c.createRadialGradient(x, y - 74, 3, x, y - 74, r);
    g.addColorStop(0, 'rgba(255,226,160,.95)'); g.addColorStop(1, 'rgba(255,190,80,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y - 74, r, 0, 7); c.fill();
  }
  c.fillStyle = l.lit ? '#ffb703' : '#b9c4cc';
  c.beginPath(); c.roundRect(x - 11, y - 88, 22, 27, 8); c.fill();
  c.strokeStyle = '#7a4a26'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#e4572e'; c.beginPath(); c.moveTo(x - 14, y - 86); c.lineTo(x, y - 100); c.lineTo(x + 14, y - 86); c.fill();
  if (!l.lit) {
    c.fillStyle = '#ffffff'; c.font = '900 17px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText('!', x, y - 108 + Math.sin(t * 4 + l.id) * 4);
  }
}

export function drawWorld(c, state) {
  skyAndPeaks(c, state);
  ground(c, state);
  routePath(c, state);
  const P = (x, y) => project(state, x, y);
  const items = [];
  for (const tr of TREES) items.push({ y: tr.y, draw: () => { const [x, y] = P(tr.x, tr.y); if (x > -90 && x < VIEW.w + 90 && y > 190 && y < VIEW.h + 90) tree(c, x, y, tr.s, tr.pine, tr.hue, state.night); } });
  for (const h of HOUSES) items.push({ y: h.y, draw: () => { const [x, y] = P(h.x, h.y); if (x > -130 && x < VIEW.w + 130 && y > 180 && y < VIEW.h + 130) house(c, x, y, h.roof, state.night); } });
  for (const lm of LANDMARKS) items.push({ y: lm.y, draw: () => { const [x, y] = P(lm.x, lm.y); if (x > -260 && x < VIEW.w + 260 && y > 120 && y < VIEW.h + 160) landmark(c, lm, x, y, state.t, state.night); } });
  for (const l of state.lanterns) items.push({ y: l.y, draw: () => { const [x, y] = P(l.x, l.y); if (x > -60 && x < VIEW.w + 60 && y > 200 && y < VIEW.h + 60) lanternPost(c, l, x, y, state.t, state.night); } });
  for (const npc of state.npcs) items.push({ y: npc.y, draw: () => { const [x, y] = P(npc.x, npc.y); if (x > -80 && x < VIEW.w + 80 && y > 210 && y < VIEW.h + 80) drawVillager(c, npc, x, y, state.t); } });
  for (const s of state.slimes) if (s.alive) items.push({ y: s.y, draw: () => { const [x, y] = P(s.x, s.y); drawSlime(c, x, y, state.t, s.seed); } });
  for (const coin of state.coins) if (!coin.got) items.push({ y: coin.y, draw: () => {
    const [x, y] = P(coin.x, coin.y);
    const bob = Math.sin(state.t * 4 + coin.x) * 4, squash = Math.abs(Math.cos(state.t * 3 + coin.x));
    c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(x, y - 18 + bob, 11 * squash + 2, 13, 0, 0, 7); c.fill();
    c.strokeStyle = '#d99a16'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fff3c4'; c.font = '900 13px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText('S', x, y - 13 + bob);
  } });
  if (!state.riding) items.push({ y: state.horse.y, draw: () => { const [x, y] = P(state.horse.x, state.horse.y); drawHorse(c, x, y, state.t, state.horse.facing, false); } });
  if (!state.sailing) items.push({ y: state.boat.y, draw: () => { const [x, y] = P(state.boat.x, state.boat.y); drawBoat(c, x, y, state.t, 1); } });
  items.push({ y: state.player.y + 1, draw: () => {
    const [x, y] = P(state.player.x, state.player.y);
    c.save(); c.translate(x, y); c.scale(1.16, 1.16); c.translate(-x, -y);
    if (state.riding) {
      drawHorse(c, x, y, state.t, state.player.facing, state.player.moving);
      drawHero(c, x - state.player.facing * 2, y - 56, state.t, state.player.facing, false, state.swing);
    } else if (state.sailing) {
      drawBoat(c, x, y, state.t, state.player.facing);
      drawHero(c, x - state.player.facing * 18, y - 26, state.t, state.player.facing, false, state.swing);
    } else {
      drawHero(c, x, y - state.player.jump, state.t, state.player.facing, state.player.moving, state.swing);
    }
    c.restore();
  } });
  items.sort((a, b) => a.y - b.y).forEach((it) => it.draw());
  for (const lm of LANDMARKS) {
    const [x, y] = P(lm.x, lm.y);
    if (x < -80 || x > VIEW.w + 80 || y < 200 || y > VIEW.h - 30) continue;
    c.font = '800 16px system-ui, sans-serif'; c.textAlign = 'center';
    const w = c.measureText(lm.name).width + 22;
    c.fillStyle = 'rgba(255,251,240,.94)';
    c.beginPath(); c.roundRect(x - w / 2, y + 12, w, 26, 13); c.fill();
    c.fillStyle = '#5a4632'; c.fillText(lm.name, x, y + 30);
  }
  // drifting petals / fireflies over everything
  for (let i = 0; i < 42; i++) {
    const px = (i * 211 + state.t * (14 + i % 5 * 4)) % VIEW.w;
    const py = 240 + ((i * 137 + Math.sin(state.t + i) * 26) % 460);
    c.fillStyle = state.night > 0.5 ? 'rgba(255,240,170,.9)' : 'rgba(255,183,197,.8)';
    c.beginPath(); c.ellipse(px, py, state.night > 0.5 ? 3 : 6, state.night > 0.5 ? 3 : 3.6, state.t + i, 0, 7); c.fill();
  }
  if (state.night > 0.5) { c.fillStyle = 'rgba(20,26,64,.18)'; c.fillRect(0, 0, VIEW.w, VIEW.h); }
}
