// The whole game state: the clock, the purse, the gear, today's catch and the lifetime log.

import { DAY_SECONDS, DAY_START_HOUR, DAY_END_HOUR, PERIODS } from './config.js';

const SAVE_KEY = 'lanternfin-cove-save-v1';

export function createState() {
  return {
    scene: 'play',
    day: 1,
    coins: 0,
    clock: 0,
    gear: { rod: 'willow', line: 'thread', bait: 'dough' },
    owned: { rod: ['willow'], line: ['thread'], bait: ['dough'] },
    catches: [],
    log: {},
    feed: [],
    bestDay: 0,
    shake: 0,
    time: 0,
  };
}

export function hourOf(state) {
  return DAY_START_HOUR + (state.clock / DAY_SECONDS) * (DAY_END_HOUR - DAY_START_HOUR);
}

export function periodOf(hour) {
  return PERIODS.find((p) => hour >= p.from && hour < p.to) ?? PERIODS[PERIODS.length - 1];
}

export function formatClock(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function pushFeed(state, text, color = '#e8f6ff') {
  state.feed.unshift({ text, color, age: 0 });
  if (state.feed.length > 6) state.feed.pop();
}

export function dayIsOver(state) {
  return state.clock >= DAY_SECONDS;
}

export function startNextDay(state) {
  state.day += 1;
  state.clock = 0;
  state.catches = [];
  state.feed = [];
  state.scene = 'play';
}

export function saveState(state) {
  try {
    const { day, coins, gear, owned, log, bestDay } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ day, coins, gear, owned, log, bestDay }));
  } catch {
    // Storage may be blocked; the game plays on without saving.
  }
}

export function loadState(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    Object.assign(state, JSON.parse(raw));
    return true;
  } catch {
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}
