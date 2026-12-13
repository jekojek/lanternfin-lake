// Lanternfin Lake entry: input, main loop, HUD wiring.
import { TIMES } from './config.js';
import { newGame, startCharge, releaseCast, update, hook, finishCatch, say } from './state.js';
import { drawLake } from './render.js';
import { renderPanel } from './panels.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const g = newGame(params.get('seed') || 'lanternfin-1');
const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const panel = document.getElementById('panel');
let tab = 'fish', holding = false, downAt = 0;

function refresh() {
  document.getElementById('hud-day').textContent = `Day ${g.day} · ${TIMES[g.timeIdx]}`;
  document.getElementById('hud-coins').textContent = `🪙 ${g.coins}`;
  document.getElementById('hud-catch').textContent = `🎣 ${g.caught.length} caught`;
  document.getElementById('hud-spot').textContent = `📍 ${g.spot.name}`;
  renderPanel(g, tab, panel, refresh);
}
document.querySelectorAll('#tabs button').forEach((b) => b.onclick = () => {
  tab = b.dataset.tab;
  document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('on', x === b));
  refresh();
});
function canvasX(e) {
  const r = canvas.getBoundingClientRect();
  return (e.clientX - r.left) / r.width * 1280;
}
canvas.addEventListener('mousemove', (e) => { g.aimX = canvasX(e); });
canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  g.aimX = canvasX(e); holding = true; downAt = performance.now();
  if (g.phase === 'bite') { if (hook(g)) sfx.splash(); }
  else if (g.phase === 'caught') finishCatch(g);
  else startCharge(g);
});
window.addEventListener('mouseup', () => {
  if (g.phase === 'charge') { releaseCast(g); sfx.cast(); }
  holding = false; refresh();
});
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') {
    e.preventDefault(); holding = true;
    if (g.phase === 'bite') { if (hook(g)) sfx.splash(); }
    else if (g.phase === 'caught') finishCatch(g);
    else startCharge(g);
  }
  if (e.key === 'ArrowLeft') g.aimX = Math.max(470, g.aimX - 46);
  if (e.key === 'ArrowRight') g.aimX = Math.min(1210, g.aimX + 46);
  if (e.key === '1') document.querySelector('[data-tab="fish"]').click();
  if (e.key === '2') document.querySelector('[data-tab="log"]').click();
  if (e.key === '3') document.querySelector('[data-tab="shop"]').click();
  if (e.key === '4') document.querySelector('[data-tab="spots"]').click();
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    if (g.phase === 'charge') { releaseCast(g); sfx.cast(); }
    holding = false; refresh();
  }
});
const shot = ['cover','reel','log','shop'].includes(params.get('shot')) ? params.get('shot') : null;
if (shot) {
  tab = stageShot(g, shot);
  document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === tab));
}
let last = performance.now(), reelTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const event = shot ? null : update(g, dt, holding);
  if (event === 'plip') sfx.plip();
  if (event === 'bite') sfx.bite();
  if (event === 'catch') { sfx.catch(); sfx.splash(); refresh(); }
  if (event === 'snap') { sfx.snap(); refresh(); }
  if (event === 'reel' && now - reelTick > 130) { sfx.reel(); reelTick = now; }
  if (shot) g.t += dt; // keep water alive in staged shots, rules frozen
  drawLake(ctx, g);
  if (!shot && Math.floor(now / 500) !== Math.floor((now - dt * 1000) / 500)) refresh();
  requestAnimationFrame(frame);
}
refresh();
requestAnimationFrame(frame);
window.__lanternfin = g;
