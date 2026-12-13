// Lanternfin Lake catalogue: spots, species, tackle. Pure data, no logic.
export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', depth: 0.32, hue: '#2e7d8c', note: 'Sunny shallows. Small fish, quick bites, perfect for learning the reel.' },
  { id: 'lantern', name: 'Deep Lantern Hole', depth: 0.62, hue: '#175d78', note: 'Old lanterns glow under the dock. Bigger fish cruise the dark water.' },
  { id: 'falls', name: 'Misty Falls Pool', depth: 0.48, hue: '#256b7a', note: 'Cold falls water. Rare silver fish feed where the mist lands.' },
];
export const SPECIES = [
  { name: 'Sunperch', color: '#f2b544', belly: '#ffe3a3', min: 0.2, max: 0.9, value: 6, rarity: 'common', spots: ['reeds', 'lantern'], fight: 0.7 },
  { name: 'Reed Minnow', color: '#9fd08a', belly: '#e8f5d0', min: 0.1, max: 0.4, value: 3, rarity: 'common', spots: ['reeds'], fight: 0.5 },
  { name: 'Copper Carp', color: '#c97b3f', belly: '#f3c98f', min: 0.8, max: 2.6, value: 14, rarity: 'common', spots: ['reeds', 'lantern'], fight: 1.0 },
  { name: 'Lanternfin', color: '#ffd94d', belly: '#fff3b0', min: 0.5, max: 1.6, value: 22, rarity: 'uncommon', spots: ['lantern'], fight: 1.1, glow: true },
  { name: 'Dusk Eel', color: '#5b6fb8', belly: '#aebdf0', min: 0.7, max: 2.2, value: 26, rarity: 'uncommon', spots: ['lantern', 'falls'], fight: 1.25, eel: true },
  { name: 'Mist Trout', color: '#b8d4dc', belly: '#f2fbfc', min: 0.6, max: 2.0, value: 30, rarity: 'uncommon', spots: ['falls'], fight: 1.2 },
  { name: 'Ember Koi', color: '#e85d3d', belly: '#ffc9a3', min: 1.0, max: 3.4, value: 48, rarity: 'rare', spots: ['reeds', 'lantern'], fight: 1.45 },
  { name: 'Mooncatfish', color: '#7a6fc0', belly: '#d8d2ff', min: 1.8, max: 5.5, value: 70, rarity: 'rare', spots: ['lantern'], fight: 1.6, whiskers: true },
  { name: 'Silver Falls Salmon', color: '#dfe9ee', belly: '#ffffff', min: 1.5, max: 4.8, value: 85, rarity: 'rare', spots: ['falls'], fight: 1.7 },
  { name: 'Golden Lanternfin', color: '#ffbe0b', belly: '#fff0a8', min: 1.2, max: 3.0, value: 160, rarity: 'legendary', spots: ['lantern'], fight: 1.9, glow: true },
  { name: 'Old King Sturgeon', color: '#6b7f6e', belly: '#cfdcc9', min: 4.0, max: 11.0, value: 240, rarity: 'legendary', spots: ['lantern', 'falls'], fight: 2.2 },
  { name: 'Rainbow Mistfish', color: '#f28bb4', belly: '#ffe0ee', min: 0.8, max: 2.4, value: 190, rarity: 'legendary', spots: ['falls'], fight: 2.0, glow: true },
];
export const RARITY_W = { common: 100, uncommon: 42, rare: 15, legendary: 3.2 };
export const GEAR = [
  { id: 'rod', name: 'Rod', levels: ['Bamboo Rod', 'Cedar Rod', 'Lanternwood Rod', 'Kingfisher Rod'], costs: [0, 60, 180, 450], note: 'Longer casts, calmer tension.' },
  { id: 'line', name: 'Line', levels: ['Twine Line', 'Braided Line', 'Silksteel Line', 'Moonthread Line'], costs: [0, 50, 150, 400], note: 'Wider safe zone on the reel.' },
  { id: 'lure', name: 'Lure', levels: ['Bread Crumb', 'Glow Grub', 'Firefly Spoon', 'Lantern Lure'], costs: [0, 70, 200, 500], note: 'Rarer fish notice you sooner.' },
];
export const TIMES = ['Dawn', 'Morning', 'Midday', 'Golden Hour', 'Dusk'];
export const QUESTS = [
  { text: 'Catch 3 fish today', goal: 3, reward: 40 },
  { text: 'Land a rare or better fish', goal: 1, reward: 80 },
  { text: 'Earn 200 coins in a day', goal: 200, reward: 100 },
];
