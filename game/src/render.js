// Canvas painting: dawn sky, layered hills, living water, fisher, line, fish.
import { TIMES } from './config.js';
const W = 1280, H = 800, SURFACE = 452;
const SKIES = [
  ['#2b4a7a', '#e88ca0', '#ffd9a0'], ['#4a90c4', '#a8d8ea', '#fff3d6'],
  ['#3a9ad9', '#bfe8f5', '#ffffff'], ['#7a5a9e', '#f2a65a', '#ffe3a3'],
  ['#2e2a5e', '#b85c7a', '#ffb37a'],
];
export function drawLake(ctx, g) {
  const sky = SKIES[g.timeIdx];
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE);
  grad.addColorStop(0, sky[0]); grad.addColorStop(0.65, sky[1]); grad.addColorStop(1, sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, SURFACE);
  drawSun(ctx, g); drawHills(ctx, g); drawWater(ctx, g);
  drawSpotScenery(ctx, g); drawDockAndFisher(ctx, g);
  drawAmbientFish(ctx, g);
  if (g.bobber || g.phase === 'reel' || g.phase === 'caught') drawLineAndFish(ctx, g);
  drawAim(ctx, g); drawMeters(ctx, g); drawMessage(ctx, g);
}
function drawSun(ctx, g) {
  const x = 180 + g.timeIdx * 220, y = 330 - Math.sin((g.timeIdx + 0.5) / 5 * Math.PI) * 230;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 170);
  glow.addColorStop(0, 'rgba(255,240,190,0.95)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 170, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(x, y, 42, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + g.t * (6 + i * 2)) % 1400) - 60, cy = 70 + (i % 3) * 62;
    ctx.beginPath(); ctx.ellipse(cx, cy, 74, 20, 0, 0, 7); ctx.ellipse(cx + 44, cy + 6, 52, 16, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,50,80,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const bx = 500 + i * 130 + Math.sin(g.t * 0.7 + i) * 26, by = 120 + (i % 2) * 46 + Math.cos(g.t + i) * 7;
    const flap = Math.sin(g.t * 6 + i * 2) * 8;
    ctx.beginPath(); ctx.moveTo(bx - 16, by + flap); ctx.quadraticCurveTo(bx, by - 8, bx, by);
    ctx.quadraticCurveTo(bx, by - 8, bx + 16, by + flap); ctx.stroke();
  }
}
function drawHills(ctx, g) {
  const layers = [['rgba(70,90,130,0.55)', 300, 60], ['rgba(46,94,94,0.75)', 356, 44], ['rgba(30,80,66,0.92)', 404, 30]];
  layers.forEach(([color, base, amp], li) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, SURFACE);
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + li * 2.1)) * amp - Math.sin(x * 0.011 + li) * 12);
    ctx.lineTo(W, SURFACE); ctx.closePath(); ctx.fill();
  });
  ctx.fillStyle = 'rgba(24,64,54,0.95)';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7) * 12, h = 44 + (i % 4) * 13;
    ctx.beginPath(); ctx.moveTo(x, SURFACE - h); ctx.lineTo(x - 15, SURFACE); ctx.lineTo(x + 15, SURFACE); ctx.fill();
  }
}
function drawWater(ctx, g) {
  const grad = ctx.createLinearGradient(0, SURFACE, 0, H);
  grad.addColorStop(0, g.spot.hue); grad.addColorStop(0.35, '#14506e'); grad.addColorStop(1, '#082a44');
  ctx.fillStyle = grad; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  ctx.fillStyle = 'rgba(255,220,150,0.35)';
  const sunX = 180 + g.timeIdx * 220;
  for (let i = 0; i < 34; i++) {
    const y = SURFACE + 12 + i * 10, w = 30 + i * 5 + Math.sin(g.t * 2 + i) * 16;
    ctx.fillRect(sunX - w / 2 + Math.sin(g.t * 1.6 + i * 1.7) * 22, y, w, 3);
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = SURFACE + 18 + (i % 9) * 36, x = ((i * 197 + g.t * (14 + i % 5 * 5)) % 1360) - 40;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 26, y - 5, x + 52, y); ctx.stroke();
  }
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.75 - r.age * 0.42})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 14 + r.age * 58, 5 + r.age * 17, 0, 0, 7); ctx.stroke();
  }
  for (const s of g.splash) {
    ctx.fillStyle = 'rgba(240,252,255,0.9)';
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI, d = s.age * 74;
      ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * d, s.y - Math.sin(a) * d * 0.75, 3.4, 0, 7); ctx.fill();
    }
  }
}
function drawSpotScenery(ctx, g) {
  if (g.spot.id === 'reeds') {
    ctx.strokeStyle = '#2f7a4a'; ctx.lineWidth = 6;
    for (let i = 0; i < 30; i++) {
      const x = 880 + i * 14 + Math.sin(i * 3) * 6, h = 90 + (i % 5) * 22;
      ctx.beginPath(); ctx.moveTo(x, SURFACE + 46);
      ctx.quadraticCurveTo(x + Math.sin(g.t + i) * 9, SURFACE - h * 0.6, x + Math.sin(g.t * 1.3 + i) * 15, SURFACE - h); ctx.stroke();
      ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(x + Math.sin(g.t * 1.3 + i) * 15, SURFACE - h - 12, 6, 17, 0.2, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#3f9e5f';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(700 + i * 74, SURFACE + 60 + (i % 3) * 42, 34, 11, 0.15, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f7a8c4'; ctx.beginPath(); ctx.arc(846, SURFACE + 58, 13, 0, 7); ctx.fill();
  } else if (g.spot.id === 'lantern') {
    for (let i = 0; i < 7; i++) {
      const x = 620 + i * 92, y = SURFACE + 92 + (i % 3) * 74 + Math.sin(g.t * 1.4 + i) * 6;
      const glow = ctx.createRadialGradient(x, y, 4, x, y, 66);
      glow.addColorStop(0, 'rgba(255,205,90,0.85)'); glow.addColorStop(1, 'rgba(255,205,90,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 66, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffdf8a'; ctx.beginPath(); ctx.ellipse(x, y, 13, 18, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 3; ctx.strokeRect(x - 13, y - 18, 26, 36);
    }
  } else {
    ctx.fillStyle = 'rgba(240,250,255,0.85)';
    ctx.fillRect(1060, 120, 92, SURFACE - 110);
    ctx.fillStyle = 'rgba(200,235,250,0.65)';
    for (let i = 0; i < 9; i++) ctx.fillRect(1068 + i * 10, 120, 4, SURFACE - 110);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 12; i++) {
      const x = 1010 + (i % 4) * 62 + Math.sin(g.t * 2 + i) * 16, y = SURFACE + 8 + Math.floor(i / 4) * 30;
      ctx.beginPath(); ctx.ellipse(x, y, 58, 17, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#5a6a72';
    ctx.beginPath(); ctx.moveTo(990, SURFACE + 30); ctx.lineTo(1040, SURFACE - 60); ctx.lineTo(1090, SURFACE + 30); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1130, SURFACE + 34); ctx.lineTo(1186, SURFACE - 44); ctx.lineTo(1240, SURFACE + 34); ctx.fill();
  }
}
function drawDockAndFisher(ctx, g) {
  ctx.fillStyle = '#6e4a26'; ctx.fillRect(0, SURFACE + 26, 372, 20);
  ctx.fillStyle = '#8a5f33';
  for (let x = 8; x < 372; x += 46) ctx.fillRect(x, SURFACE + 22, 40, 9);
  ctx.fillStyle = '#54371c';
  [40, 180, 330].forEach((x) => ctx.fillRect(x, SURFACE + 40, 20, 120));
  const fx = 252, fy = SURFACE + 22;
  ctx.fillStyle = '#274b63'; ctx.fillRect(fx - 17, fy - 74, 34, 48); // coat
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(fx, fy - 92, 17, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.ellipse(fx, fy - 104, 31, 9, 0, 0, 7); ctx.fill(); // hat brim
  ctx.fillRect(fx - 17, fy - 124, 34, 22);
  ctx.strokeStyle = '#274b63'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx + 8, fy - 62); ctx.lineTo(fx + 46, fy - 44); ctx.stroke(); // arm
  ctx.strokeStyle = '#3a3a4a'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(fx - 8, fy - 28); ctx.lineTo(fx - 12, fy); ctx.moveTo(fx + 12, fy - 28); ctx.lineTo(fx + 18, fy); ctx.stroke();
  const bend = g.phase === 'reel' ? g.tension * 54 : g.phase === 'charge' ? -g.power * 26 : 8;
  ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(fx + 40, fy - 40);
  ctx.quadraticCurveTo(fx + 130, fy - 150 + bend * 0.4, fx + 212, fy - 196 + bend); ctx.stroke();
  g.rodTip = { x: fx + 212, y: fy - 196 + bend };
  // lantern on the dock + bucket of the day's catch
  const lx = 96, ly = SURFACE - 8;
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 74);
  glow.addColorStop(0, 'rgba(255,205,90,0.8)'); glow.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 74, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffdf8a'; ctx.beginPath(); ctx.ellipse(lx, ly, 15, 21, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 3; ctx.strokeRect(lx - 15, ly - 21, 30, 42);
  ctx.fillStyle = '#9a4a2e'; ctx.beginPath();
  ctx.moveTo(150, SURFACE - 4); ctx.lineTo(162, SURFACE + 24); ctx.lineTo(198, SURFACE + 24); ctx.lineTo(210, SURFACE - 4); ctx.fill();
  ctx.fillStyle = '#fff8e7'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`${g.caughtToday} in bucket`, 180, SURFACE + 52);
}
export function drawFishShape(ctx, sp, x, y, size, flip = 1, wiggle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.rotate(wiggle);
  if (sp.glow) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, size * 1.5);
    glow.addColorStop(0, 'rgba(255,220,110,0.75)'); glow.addColorStop(1, 'rgba(255,220,110,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, size * 1.5, 0, 7); ctx.fill();
  }
  ctx.fillStyle = sp.color;
  ctx.beginPath(); ctx.ellipse(0, 0, size, size * (sp.eel ? 0.22 : 0.42), 0, 0, 7); ctx.fill();
  ctx.fillStyle = sp.belly;
  ctx.beginPath(); ctx.ellipse(size * 0.12, size * 0.16, size * 0.72, size * 0.24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = sp.color;
  ctx.beginPath(); ctx.moveTo(-size * 0.9, 0); ctx.lineTo(-size * 1.45, -size * 0.5);
  ctx.lineTo(-size * 1.45, size * 0.5); ctx.closePath(); ctx.fill(); // tail
  ctx.beginPath(); ctx.moveTo(-size * 0.2, -size * 0.38); ctx.lineTo(size * 0.25, -size * 0.78);
  ctx.lineTo(size * 0.45, -size * 0.3); ctx.closePath(); ctx.fill(); // dorsal
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-size * 0.3 + i * size * 0.34, 0, size * 0.1, size * 0.34, 0.3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#14202a'; ctx.beginPath(); ctx.arc(size * 0.62, -size * 0.12, Math.max(3, size * 0.09), 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size * 0.65, -size * 0.16, Math.max(1.4, size * 0.035), 0, 7); ctx.fill();
  if (sp.whiskers) {
    ctx.strokeStyle = sp.belly; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(size * 0.9, size * 0.1); ctx.quadraticCurveTo(size * 1.3, size * 0.3, size * 1.55, size * 0.1);
    ctx.moveTo(size * 0.9, size * 0.18); ctx.quadraticCurveTo(size * 1.25, size * 0.5, size * 1.5, size * 0.42); ctx.stroke();
  }
  ctx.restore();
}
function drawAmbientFish(ctx, g) {
  const shades = ['rgba(20,60,80,0.55)', 'rgba(30,80,90,0.5)', 'rgba(16,50,74,0.6)'];
  for (let i = 0; i < 9; i++) {
    const dir = i % 2 ? -1 : 1;
    const x = ((i * 173 + g.t * (22 + i * 4) * dir) % 1500 + 1500) % 1500 - 110;
    const y = SURFACE + 70 + (i % 4) * 62 + Math.sin(g.t * 1.8 + i * 2) * 9;
    drawFishShape(ctx, { color: shades[i % 3], belly: shades[i % 3] }, x, y, 30 + (i % 3) * 11, dir, Math.sin(g.t * 5 + i) * 0.09);
  }
}
function drawLineAndFish(ctx, g) {
  const tip = g.rodTip || { x: 464, y: 278 };
  let end;
  if (g.phase === 'reel' || g.phase === 'caught') {
    const fy = g.phase === 'caught' ? SURFACE - 96 : SURFACE + g.fishDepth * 190;
    const fx = g.phase === 'caught' ? 520 : g.fishX;
    end = { x: fx - (44 + Math.min(70, g.fish.kg * 13)) * 0.92, y: fy - 4 };
    const size = 44 + Math.min(70, g.fish.kg * 13);
    drawFishShape(ctx, g.fish.species, fx, fy, size, -1, Math.sin(g.t * 9) * (g.phase === 'reel' ? 0.24 : 0.1));
    if (g.phase === 'reel' && g.surge > 0.3) {
      ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('💨 SURGE — release!', fx, fy - size - 26);
    }
  } else if (g.bobber) {
    const bob = g.phase === 'bite' ? 16 : Math.sin(g.t * 3.2) * 4;
    end = { x: g.bobber.x, y: g.bobber.y + bob };
    ctx.fillStyle = '#e23b3b'; ctx.beginPath(); ctx.arc(end.x, end.y - 6, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff8e7'; ctx.beginPath(); ctx.arc(end.x, end.y - 6, 11, 0, Math.PI); ctx.fill();
    if (g.phase === 'bite') {
      ctx.fillStyle = '#ffe14d'; ctx.font = 'bold 72px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('!', end.x, end.y - 44);
      if (g.fish) drawFishShape(ctx, g.fish.species, end.x - 66, end.y + 42, 52, 1, Math.sin(g.t * 8) * 0.15);
    }
    if (g.phase === 'waiting') {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(end.x, end.y); ctx.lineTo(end.x, end.y + 54); ctx.stroke();
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(end.x, end.y + 58, 5, 0, 7); ctx.fill();
    }
  } else return;
  const tense = g.phase === 'reel' ? g.tension : 0.25;
  ctx.strokeStyle = tense > 0.85 ? '#ff5a4d' : tense > 0.6 ? '#ffd94d' : 'rgba(255,248,231,0.92)';
  ctx.lineWidth = g.phase === 'reel' ? 3.4 : 2.2;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.min(tip.y, end.y) + (1 - tense) * 120, end.x, end.y);
  ctx.stroke();
}
function drawAim(ctx, g) {
  if (g.phase !== 'aim' && g.phase !== 'charge') return;
  const x = Math.max(470, Math.min(1210, g.aimX));
  ctx.strokeStyle = 'rgba(255,233,176,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.ellipse(x, SURFACE + g.spot.depth * 190, 44, 13, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('cast here', x, SURFACE + g.spot.depth * 190 + 38);
}
function drawMeters(ctx, g) {
  if (g.phase === 'charge') meter(ctx, 440, 700, 400, g.power, '#ffd94d', 'CAST POWER');
  if (g.phase === 'reel') {
    meter(ctx, 440, 664, 400, g.progress, '#7be495', 'REELING IN');
    // tension bar with safe zone
    const x = 440, y = 706, w = 400;
    ctx.fillStyle = 'rgba(8,32,44,0.8)'; ctx.fillRect(x - 6, y - 26, w + 12, 52);
    ctx.fillStyle = '#3d5a6b'; ctx.fillRect(x, y, w, 18);
    ctx.fillStyle = '#57c46a'; ctx.fillRect(x + w * 0.18, y, w * (0.60 + g.gear.line * 0.05), 18);
    ctx.fillStyle = '#e23b3b'; ctx.fillRect(x + w * 0.9, y, w * 0.1, 18);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + Math.min(1, g.tension) * w - 3, y - 5, 6, 28);
    ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9b0';
    ctx.fillText('LINE TENSION — keep the needle in the green', x + w / 2, y - 8);
  }
  ctx.fillStyle = 'rgba(8,32,44,0.66)';
  ctx.fillRect(16, 656, 300, 118);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(`☀ ${TIMES[g.timeIdx]} · Day ${g.day}`, 30, 688);
  ctx.font = '17px Georgia'; ctx.fillStyle = '#eaf6ff';
  ctx.fillText(`Earned today: ${g.earnedToday} coins`, 30, 716);
  ctx.fillText(`Best: ${g.log.length ? Math.max(...g.log.map((l) => l.kg)) + ' kg' : '—'}`, 30, 744);
}
function meter(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(8,32,44,0.8)'; ctx.fillRect(x - 6, y - 26, w + 12, 52);
  ctx.fillStyle = '#3d5a6b'; ctx.fillRect(x, y, w, 18);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), 18);
  ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText(label, x + w / 2, y - 8);
}
function drawMessage(ctx, g) {
  if (g.t > g.messageUntil && g.phase !== 'aim') return;
  ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8,32,44,0.55)';
  const w = ctx.measureText(g.message).width + 48;
  ctx.beginPath(); ctx.roundRect(640 - w / 2, 84, w, 52, 26); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.fillText(g.message, 640, 120);
}
