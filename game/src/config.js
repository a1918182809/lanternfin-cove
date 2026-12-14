// Static tables for Lanternfin Cove: the cove's spots, the clock, the fish and the tackle.

export const W = 960;
export const H = 600;
export const SURFACE_Y = 262;
export const PIER = { x: 150, y: 246, tipX: 232, tipY: 168 };

export const DAY_SECONDS = 165;
export const DAY_START_HOUR = 5;
export const DAY_END_HOUR = 23;

export const SPOTS = [
  { id: 'shallows', name: 'Mossy Shallows', from: 270, to: 520, depth: 78 },
  { id: 'reef', name: 'Ambergate Reef', from: 520, to: 730, depth: 150 },
  { id: 'deep', name: 'Blue Hollow', from: 730, to: 925, depth: 250 },
];

export const PERIODS = [
  { id: 'dawn', name: 'Dawn', from: 5, to: 8 },
  { id: 'day', name: 'Day', from: 8, to: 17 },
  { id: 'dusk', name: 'Dusk', from: 17, to: 19.5 },
  { id: 'night', name: 'Night', from: 19.5, to: 23.01 },
];

// weight[period] scales how often a species bites; kg is [min, max]; pull is how hard it fights.
export const FISH = [
  { id: 'pebblefin', name: 'Pebblefin', spots: { shallows: 1 }, tag: 'small', time: { dawn: 1, day: 1, dusk: 0.8, night: 0.3 }, kg: [0.2, 0.9], price: 9, pull: 0.35, rarity: 1, hue: [196, 20, 62], shape: 'round', mark: 'spots' },
  { id: 'sunscale', name: 'Sunscale Darter', spots: { shallows: 0.9, reef: 0.3 }, tag: 'small', time: { dawn: 0.6, day: 1.4, dusk: 0.7, night: 0.1 }, kg: [0.3, 1.2], price: 12, pull: 0.45, rarity: 1, hue: [42, 90, 58], shape: 'slim', mark: 'stripes' },
  { id: 'mossbream', name: 'Moss Bream', spots: { shallows: 0.9, reef: 0.4 }, tag: 'small', time: { dawn: 1, day: 0.7, dusk: 1.3, night: 0.5 }, kg: [0.6, 2.4], price: 14, pull: 0.5, rarity: 1, hue: [118, 40, 40], shape: 'deep', mark: 'bands' },
  { id: 'lanternminnow', name: 'Lantern Minnow', spots: { shallows: 0.5, reef: 0.3 }, tag: 'glow', time: { dawn: 0.1, day: 0, dusk: 0.8, night: 2 }, kg: [0.1, 0.4], price: 26, pull: 0.3, rarity: 2, hue: [168, 80, 66], shape: 'slim', mark: 'glow' },
  { id: 'ribbonlip', name: 'Ribbonlip Wrasse', spots: { reef: 1 }, tag: 'reef', time: { dawn: 1, day: 1.2, dusk: 0.8, night: 0.2 }, kg: [0.8, 2.8], price: 20, pull: 0.55, rarity: 1, hue: [330, 70, 60], shape: 'long', mark: 'stripes' },
  { id: 'ambertail', name: 'Ambertail Snapper', spots: { reef: 1, deep: 0.2 }, tag: 'reef', time: { dawn: 0.5, day: 0.8, dusk: 1.6, night: 0.7 }, kg: [1.5, 5.5], price: 27, pull: 0.65, rarity: 2, hue: [24, 90, 56], shape: 'deep', mark: 'fade' },
  { id: 'prismgrunt', name: 'Prism Grunt', spots: { reef: 0.8, deep: 0.3 }, tag: 'reef', time: { dawn: 0.6, day: 1.3, dusk: 0.6, night: 0.2 }, kg: [1.2, 4.0], price: 31, pull: 0.6, rarity: 2, hue: [276, 60, 62], shape: 'round', mark: 'bands' },
  { id: 'tidebloomray', name: 'Tidebloom Ray', spots: { reef: 0.35, deep: 0.5 }, tag: 'deep', time: { dawn: 0.3, day: 0.6, dusk: 1, night: 1.5 }, kg: [3, 9], price: 44, pull: 0.8, rarity: 3, hue: [300, 55, 50], shape: 'ray', mark: 'spots' },
  { id: 'ghostjaw', name: 'Ghostjaw Eel', spots: { deep: 0.9 }, tag: 'deep', time: { dawn: 0.3, day: 0.2, dusk: 0.8, night: 1.8 }, kg: [2.5, 7], price: 52, pull: 0.85, rarity: 3, hue: [210, 10, 80], shape: 'eel', mark: 'none' },
  { id: 'ironback', name: 'Ironback Tuna', spots: { deep: 1 }, tag: 'deep', time: { dawn: 1.2, day: 1.1, dusk: 0.9, night: 0.2 }, kg: [8, 22], price: 36, pull: 0.95, rarity: 3, hue: [214, 38, 38], shape: 'torpedo', mark: 'fade' },
  { id: 'abyssalfin', name: 'Abyssal Lanternfin', spots: { deep: 0.45 }, tag: 'glow', time: { dawn: 0, day: 0, dusk: 0.4, night: 2.2 }, kg: [4, 12], price: 90, pull: 0.9, rarity: 4, hue: [186, 100, 56], shape: 'angler', mark: 'glow' },
  { id: 'moonscale', name: 'Moonscale King', spots: { deep: 0.2 }, tag: 'glow', time: { dawn: 0, day: 0, dusk: 0.2, night: 2.5 }, kg: [14, 40], price: 160, pull: 1, rarity: 5, hue: [52, 30, 82], shape: 'torpedo', mark: 'glow' },
];

export const RODS = [
  { id: 'willow', name: 'Willow Rod', cost: 0, reach: 560, reel: 1, note: 'Reaches the shallows and the reef edge.' },
  { id: 'bamboo', name: 'Bamboo Rod', cost: 140, reach: 740, reel: 1.2, note: 'Casts across the reef. Quicker reel.' },
  { id: 'carbon', name: 'Moonlit Carbon Rod', cost: 420, reach: 930, reel: 1.45, note: 'Reaches Blue Hollow. Fast reel.' },
];

export const LINES = [
  { id: 'thread', name: 'Cotton Thread', cost: 0, strength: 1, note: 'Snaps when the fish thrashes.' },
  { id: 'braid', name: 'Braided Line', cost: 110, strength: 1.35, note: 'Holds through short surges.' },
  { id: 'silk', name: 'Silk-Steel Line', cost: 320, strength: 1.8, note: 'Built for big fish.' },
];

// attract is the bite speed; likes names the fish tags the bait draws in.
export const BAITS = [
  { id: 'dough', name: 'Bread Dough', cost: 0, attract: 1, likes: { small: 1.5, reef: 0.8, deep: 0.5, glow: 0.5 }, note: 'Calls the small fish.' },
  { id: 'shrimp', name: 'River Shrimp', cost: 90, attract: 1.35, likes: { small: 0.8, reef: 1.8, deep: 0.9, glow: 0.7 }, note: 'The reef cannot resist it.' },
  { id: 'glowgrub', name: 'Glow Grub', cost: 260, attract: 1.7, likes: { small: 0.5, reef: 0.9, deep: 1.7, glow: 2.6 }, note: 'Lures the deep and the glowing.' },
];

export const RARITY_NAMES = ['', 'Common', 'Fine', 'Rare', 'Prized', 'Legend'];
export const RARITY_COLORS = ['', '#cfe3ea', '#8fe0a8', '#6cc4ff', '#ffc857', '#ff7ad9'];

// Keyframes for the sky: hour, top, horizon, water tint, sun glow, star alpha.
export const SKY_KEYS = [
  { h: 5, top: [26, 30, 70], mid: [214, 120, 130], water: [38, 70, 112], star: 0.7, light: 0.45 },
  { h: 7, top: [96, 146, 214], mid: [255, 190, 150], water: [44, 120, 160], star: 0, light: 0.85 },
  { h: 11, top: [70, 150, 232], mid: [170, 224, 245], water: [30, 138, 172], star: 0, light: 1 },
  { h: 16, top: [84, 150, 226], mid: [200, 226, 236], water: [36, 130, 168], star: 0, light: 0.95 },
  { h: 18, top: [124, 90, 170], mid: [255, 150, 90], water: [78, 84, 140], star: 0.1, light: 0.65 },
  { h: 19.5, top: [36, 28, 80], mid: [198, 90, 110], water: [30, 52, 108], star: 0.55, light: 0.4 },
  { h: 21, top: [10, 14, 42], mid: [30, 44, 88], water: [14, 30, 70], star: 1, light: 0.25 },
  { h: 23, top: [6, 9, 30], mid: [20, 32, 70], water: [10, 22, 56], star: 1, light: 0.2 },
];
