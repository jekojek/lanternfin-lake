// Game state and rules: cast, wait, bite, hook, reel tension, catch, day cycle.
import { SPOTS, SPECIES, RARITY_W, GEAR, TIMES, QUESTS } from './config.js';
import { makeRng } from './random.js';

export function newGame(seed) {
  return {
    rng: makeRng(seed), seed,
    day: 1, timeIdx: 0, castsToday: 0,
    coins: 0, earnedToday: 0, caught: [], log: [],
    gear: { rod: 0, line: 0, lure: 0 }, spot: SPOTS[0],
    phase: 'aim', // aim | charge | flying | waiting | bite | reel | caught | escaped
    aimX: 760, power: 0, bobber: null, fish: null, biteAt: 0, biteWindow: 0,
    tension: 0.5, progress: 0, fishX: 760, fishDepth: 0.5, surge: 0, surgeAt: 0,
    message: 'Hold click to charge your cast', messageUntil: 0,
    questDone: QUESTS.map(() => false), rareToday: 0, caughtToday: 0,
    splash: [], ripples: [], t: 0,
  };
}
export function say(g, text, secs = 2.4) { g.message = text; g.messageUntil = g.t + secs; }
export function pickFish(g) {
  const pool = SPECIES.filter((s) => s.spots.includes(g.spot.id));
  const lureBoost = 1 + g.gear.lure * 0.55;
  const duskBoost = g.timeIdx >= 3 ? 1.5 : 1;
  let total = 0;
  const weights = pool.map((s) => {
    let w = RARITY_W[s.rarity];
    if (s.rarity !== 'common') w *= lureBoost * duskBoost;
    total += w; return w;
  });
  let roll = g.rng() * total, sp = pool[0];
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { sp = pool[i]; break; } }
  const kg = +(sp.min + g.rng() * (sp.max - sp.min)).toFixed(2);
  const value = Math.round(sp.value * (0.6 + kg / sp.max));
  return { species: sp, kg, value };
}
export function startCharge(g) { if (g.phase === 'aim') { g.phase = 'charge'; g.power = 0; } }
export function releaseCast(g) {
  if (g.phase !== 'charge') return;
  const reach = 0.45 + g.power * 0.55 + g.gear.rod * 0.05;
  const targetX = 430 + (g.aimX - 430) * Math.min(1.15, reach);
  g.bobber = { x: 300, y: 300, tx: Math.max(470, Math.min(1210, targetX)), ty: 452 + g.spot.depth * 190, t: 0 };
  g.phase = 'flying'; g.castsToday++;
}
export function update(g, dt, holding) {
  g.t += dt;
  g.ripples = g.ripples.filter((r) => (r.age += dt) < 1.6);
  g.splash = g.splash.filter((s) => (s.age += dt) < 0.7);
  if (g.phase === 'charge') g.power = Math.min(1, g.power + dt * 0.85);
  if (g.phase === 'flying' && g.bobber) {
    g.bobber.t += dt * 1.7;
    const k = Math.min(1, g.bobber.t);
    g.bobber.x = 300 + (g.bobber.tx - 300) * k;
    g.bobber.y = 300 + (g.bobber.ty - 300) * k - Math.sin(k * Math.PI) * 190;
    if (k >= 1) {
      g.phase = 'waiting';
      g.fish = pickFish(g);
      g.biteAt = g.t + 1.4 + g.rng() * 3.4 - g.gear.lure * 0.35;
      g.ripples.push({ x: g.bobber.x, y: g.bobber.y, age: 0 });
      say(g, 'The bobber settles… watch it', 2);
      return 'plip';
    }
  }
  if (g.phase === 'waiting' && g.t >= g.biteAt) {
    g.phase = 'bite'; g.biteWindow = g.t + 0.85;
    g.ripples.push({ x: g.bobber.x, y: g.bobber.y, age: 0 });
    say(g, '❗ BITE! Click!', 0.9);
    return 'bite';
  }
  if (g.phase === 'bite' && g.t > g.biteWindow) {
    g.phase = 'aim'; g.fish = null; g.bobber = null;
    say(g, 'Too slow — it stole the bait 😅');
    advanceTime(g);
    return 'snap';
  }
  if (g.phase === 'reel') return updateReel(g, dt, holding);
  return null;
}
export function hook(g) {
  if (g.phase !== 'bite') return false;
  g.phase = 'reel'; g.tension = 0.45; g.progress = 0.12; g.surge = 0;
  g.fishX = g.bobber.x; g.fishDepth = g.spot.depth + 0.18;
  g.surgeAt = g.t + 0.8 + g.rng();
  say(g, `Hooked a ${g.fish.species.name}! Hold to reel, release when it surges`, 2.6);
  return true;
}
function updateReel(g, dt, holding) {
  const fight = g.fish.species.fight;
  if (g.t >= g.surgeAt) { g.surge = 0.7 + g.rng() * 0.7; g.surgeAt = g.t + 1.1 + g.rng() * 1.4; }
  g.surge = Math.max(0, g.surge - dt * 0.9);
  const rodCalm = 1 - g.gear.rod * 0.13;
  if (holding) g.tension += dt * (0.42 + g.surge * 0.85) * fight * rodCalm;
  else g.tension -= dt * (0.5 - g.surge * 0.22);
  g.tension += Math.sin(g.t * 7) * dt * 0.05 * fight;
  g.tension = Math.max(0, Math.min(1.15, g.tension));
  const safeHi = 0.78 + g.gear.line * 0.05;
  if (holding && g.tension > 0.18 && g.tension < safeHi) g.progress += dt * 0.30 / Math.sqrt(fight);
  if (!holding && g.surge > 0.25) g.progress -= dt * 0.02;
  g.progress = Math.max(0, g.progress);
  g.fishX += (330 - g.fishX) * dt * (0.25 + g.progress * 0.8);
  g.fishDepth += ((g.spot.depth * 0.4) - g.fishDepth) * dt * 0.5;
  if (Math.random() < dt * 6) g.splash.push({ x: g.fishX, y: 452 + g.fishDepth * 190, age: 0 });
  if (g.tension >= 1.12) {
    g.phase = 'aim'; const name = g.fish.species.name; g.fish = null; g.bobber = null;
    say(g, `💥 Line snapped! The ${name} escaped`, 3); advanceTime(g); return 'snap';
  }
  if (g.tension <= 0.01 && g.progress < 0.3) {
    g.phase = 'aim'; g.fish = null; g.bobber = null;
    say(g, 'Slack line… it shook the hook free', 3); advanceTime(g); return 'snap';
  }
  if (g.progress >= 1) return landFish(g);
  return holding ? 'reel' : null;
}
function landFish(g) {
  const f = g.fish;
  g.caught.push(f); g.caughtToday++;
  g.coins += f.value; g.earnedToday += f.value;
  if (f.species.rarity === 'rare' || f.species.rarity === 'legendary') g.rareToday++;
  g.log.unshift({ day: g.day, time: TIMES[g.timeIdx], name: f.species.name, kg: f.kg, value: f.value, rarity: f.species.rarity, spot: g.spot.name });
  g.phase = 'caught';
  say(g, `🎉 ${f.species.name} · ${f.kg} kg · +${f.value} coins!`, 3.4);
  checkQuests(g);
  return 'catch';
}
export function finishCatch(g) { if (g.phase === 'caught') { g.phase = 'aim'; g.fish = null; g.bobber = null; advanceTime(g); } }
function checkQuests(g) {
  let again = true;
  while (again) {
    again = false;
    const vals = [g.caughtToday, g.rareToday, g.earnedToday];
    QUESTS.forEach((q, i) => {
      if (!g.questDone[i] && vals[i] >= q.goal) {
        g.questDone[i] = true; g.coins += q.reward; g.earnedToday += q.reward; again = true;
        say(g, `🏆 Quest done: ${q.text} (+${q.reward})`, 3.4);
      }
    });
  }
}
function advanceTime(g) {
  g.timeIdx++;
  if (g.timeIdx >= TIMES.length) {
    g.timeIdx = 0; g.day++; g.caughtToday = 0; g.rareToday = 0; g.earnedToday = 0;
    g.questDone = QUESTS.map(() => false);
    say(g, `🌅 Day ${g.day} on Lanternfin Lake`, 3);
  }
}
export function buyGear(g, id) {
  const gear = GEAR.find((x) => x.id === id);
  const lvl = g.gear[id];
  if (lvl >= 3 || g.coins < gear.costs[lvl + 1]) return false;
  g.coins -= gear.costs[lvl + 1]; g.gear[id]++;
  say(g, `✨ ${gear.levels[g.gear[id]]} equipped!`, 2.6);
  return true;
}
export function dayWorth(g) { return g.log.filter((l) => l.day === g.day).reduce((a, l) => a + l.value, 0); }
