// Screenshot set-ups: ?shot=name builds a real game state through the game's own functions and freezes it.

import { DAY_SECONDS, DAY_START_HOUR, DAY_END_HOUR, FISH } from './config.js';
import { recordCatch, priceCatch, fishById } from './economy.js';
import { pushFeed } from './state.js';
import { forceBite, fishPosition } from './fishing.js';

function setHour(state, hour) {
  state.clock = ((hour - DAY_START_HOUR) / (DAY_END_HOUR - DAY_START_HOUR)) * DAY_SECONDS;
}

function stockCatches(state, picks) {
  for (const [id, kg, hour] of picks) {
    const fish = fishById(id);
    const { value, trophy } = priceCatch(fish, kg);
    recordCatch(state, { fishId: id, kg, value, trophy, hour, spot: 'reef' });
  }
}

const FEED = [
  ['Sunscale Darter 0.9 kg  +11', '#b8f2c9'],
  ['Moss Bream 2.1 kg  +20', '#b8f2c9'],
  ['Ambertail Snapper 5.2 kg  +86', '#ffd166'],
  ['The line snapped!', '#ff9a8a'],
];

function dayStock(state) {
  stockCatches(state, [
    ['pebblefin', 0.5, 6], ['pebblefin', 0.8, 6.4], ['sunscale', 0.9, 7.2], ['mossbream', 2.1, 8.5],
    ['ribbonlip', 2.2, 9.3], ['ambertail', 5.2, 10.1], ['prismgrunt', 3.1, 11.4], ['ironback', 14.8, 12.6],
    ['tidebloomray', 6.5, 14], ['pebblefin', 0.4, 15], ['ribbonlip', 1.7, 16.2], ['ghostjaw', 5.9, 17.4],
  ]);
}

function advanceFeed(state) {
  state.feed = [];
  for (const [text, color] of [...FEED].reverse()) pushFeed(state, text, color);
}

function gearUp(state, rod, line, bait) {
  state.gear = { rod, line, bait };
  state.owned = { rod: ['willow', 'bamboo', 'carbon'].slice(0, ['willow', 'bamboo', 'carbon'].indexOf(rod) + 1), line: ['thread', 'braid', 'silk'].slice(0, ['thread', 'braid', 'silk'].indexOf(line) + 1), bait: ['dough', 'shrimp', 'glowgrub'].slice(0, ['dough', 'shrimp', 'glowgrub'].indexOf(bait) + 1) };
}

export function applyShot(name, game) {
  const { state, f, rng, fx } = game;
  game.frozen = true;
  state.scene = 'play';
  state.day = 4;
  state.log = {};

  if (name === 'fight') {
    gearUp(state, 'carbon', 'braid', 'shrimp');
    setHour(state, 17.7);
    dayStock(state);
    advanceFeed(state);
    f.phase = 'fight';
    f.hookX = 800;
    f.fish = fishById('ironback');
    f.kg = 17.4;
    f.dist = 0.58;
    f.tension = 0.7;
    f.mode = 'calm';
    f.t = 2.4;
    f.thrash = 0;
    f.fishFacing = -1;
    const pos = fishPosition(f);
    f.fishX = pos.x;
    f.fishY = pos.y;
    for (let i = 0; i < 9; i++) fx.bubble(pos.x + 40 + i * 6, pos.y - i * 10);
    fx.ripple(f.hookX);
    fx.ripple(f.hookX - 70);
  } else if (name === 'bite') {
    gearUp(state, 'carbon', 'silk', 'glowgrub');
    setHour(state, 21);
    dayStock(state);
    advanceFeed(state);
    f.hookX = 830;
    forceBite(state, f, rng, 'abyssalfin');
    f.biteLeft = 0.8;
    f.t = 0.4;
    fx.ripple(f.hookX);
    fx.ripple(f.hookX + 30);
    fx.splash(f.hookX, 262, 10);
  } else if (name === 'catch') {
    gearUp(state, 'bamboo', 'braid', 'shrimp');
    setHour(state, 6.6);
    dayStock(state);
    delete state.log.ambertail;
    state.catches.pop();
    advanceFeed(state);
    f.hookX = 640;
    f.fish = FISH.find((x) => x.id === 'ambertail');
    f.kg = 5.3;
    const { value, trophy } = priceCatch(f.fish, f.kg);
    f.landed = { fish: f.fish, kg: f.kg, value, trophy, firstTime: true };
    f.phase = 'landing';
    f.t = 1.35;
    fx.text(190, 200, `+${value}`, '#ffd166');
    fx.sparkle(220, 190, '#ffd166');
  } else if (name === 'ledger') {
    gearUp(state, 'bamboo', 'braid', 'shrimp');
    setHour(state, 22.9);
    dayStock(state);
    stockCatches(state, [['lanternminnow', 0.3, 20.2], ['abyssalfin', 7.9, 21.4], ['moonscale', 31, 22.3]]);
    state.scene = 'ledger';
  } else if (name === 'shop') {
    gearUp(state, 'bamboo', 'braid', 'shrimp');
    setHour(state, 22.9);
    dayStock(state);
    state.scene = 'shop';
  } else if (name === 'log') {
    dayStock(state);
    state.scene = 'log';
  } else {
    game.frozen = false;
    state.scene = 'title';
  }
  state.coins = 612;
  if (state.scene === 'play' || name === 'ledger') {
    for (const id of ['dough']) if (!state.owned.bait.includes(id)) state.owned.bait.push(id);
  }
}
