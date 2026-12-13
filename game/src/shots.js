// Screenshot staging: ?shot=cover|reel|log|shop builds a real mid-game state.
import { SPOTS, SPECIES } from './config.js';
import { pickFish, say } from './state.js';

export function stageShot(g, shot) {
  g.coins = 342; g.earnedToday = 248; g.caughtToday = 4; g.rareToday = 1;
  g.log = [
    { day: 1, time: 'Golden Hour', name: 'Ember Koi', kg: 2.84, value: 69, rarity: 'rare', spot: 'Deep Lantern Hole' },
    { day: 1, time: 'Midday', name: 'Lanternfin', kg: 1.32, value: 31, rarity: 'uncommon', spot: 'Deep Lantern Hole' },
    { day: 1, time: 'Morning', name: 'Copper Carp', kg: 2.1, value: 20, rarity: 'common', spot: 'Reed Shallows' },
    { day: 1, time: 'Dawn', name: 'Sunperch', kg: 0.72, value: 8, rarity: 'common', spot: 'Reed Shallows' },
  ];
  g.caught = g.log.map((l) => ({ species: { name: l.name }, kg: l.kg, value: l.value }));
  g.questDone = [true, true, false];
  if (shot === 'cover' || shot === 'reel') {
    g.spot = SPOTS[1]; g.timeIdx = 3;
    g.fish = { species: SPECIES.find((s) => s.name === 'Ember Koi'), kg: 2.84, value: 69 };
    g.phase = 'reel'; g.tension = 0.62; g.progress = 0.58; g.surge = 0.4;
    g.fishX = 760; g.fishDepth = 0.42; g.bobber = { x: 800, y: 540 };
    say(g, '🎣 Ember Koi on the line — keep the needle green!', 999);
  } else if (shot === 'log') {
    g.spot = SPOTS[1]; g.timeIdx = 3; g.phase = 'waiting';
    g.bobber = { x: 820, y: 570 }; g.fish = pickFish(g); g.biteAt = 1e9;
    say(g, '📖 The day so far: 4 fish, 128 coins', 999);
  } else if (shot === 'shop') {
    g.spot = SPOTS[2]; g.timeIdx = 4; g.phase = 'waiting';
    g.bobber = { x: 760, y: 545 }; g.fish = pickFish(g); g.biteAt = 1e9;
    g.gear = { rod: 1, line: 1, lure: 0 };
    say(g, '🛒 Spend the day\'s catch on better tackle', 999);
  }
  return shot === 'log' ? 'log' : shot === 'shop' ? 'shop' : 'fish';
}
