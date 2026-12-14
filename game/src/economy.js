// What a catch is worth, what the day added up to, and what the tackle shop sells.

import { FISH, RODS, LINES, BAITS } from './config.js';

const GEAR_TABLES = { rod: RODS, line: LINES, bait: BAITS };

export function fishById(id) {
  return FISH.find((f) => f.id === id);
}

export function gearOf(state) {
  return {
    rod: RODS.find((r) => r.id === state.gear.rod),
    line: LINES.find((l) => l.id === state.gear.line),
    bait: BAITS.find((b) => b.id === state.gear.bait),
  };
}

// Heavier fish pay more with the square root of their weight; a trophy fish pays half again.
export function priceCatch(fish, kg) {
  const [lo, hi] = fish.kg;
  const trophy = kg >= lo + (hi - lo) * 0.82;
  const value = Math.round(fish.price * Math.sqrt(kg) * (trophy ? 1.5 : 1));
  return { value, trophy };
}

export function recordCatch(state, catchInfo) {
  state.catches.push(catchInfo);
  state.coins += catchInfo.value;
  const entry = state.log[catchInfo.fishId] ?? { count: 0, bestKg: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, catchInfo.kg);
  state.log[catchInfo.fishId] = entry;
}

export function summariseDay(state) {
  const rows = new Map();
  let total = 0;
  let trophies = 0;
  for (const c of state.catches) {
    const row = rows.get(c.fishId) ?? { fish: fishById(c.fishId), count: 0, value: 0, bestKg: 0 };
    row.count += 1;
    row.value += c.value;
    row.bestKg = Math.max(row.bestKg, c.kg);
    rows.set(c.fishId, row);
    total += c.value;
    if (c.trophy) trophies += 1;
  }
  const list = [...rows.values()].sort((a, b) => b.value - a.value);
  return { rows: list, total, trophies, count: state.catches.length };
}

export function shopItems(state) {
  const items = [];
  for (const kind of Object.keys(GEAR_TABLES)) {
    for (const item of GEAR_TABLES[kind]) {
      const owned = state.owned[kind].includes(item.id);
      const equipped = state.gear[kind] === item.id;
      items.push({ kind, item, owned, equipped, affordable: state.coins >= item.cost });
    }
  }
  return items;
}

// Buys the item if it can be paid for, and equips an owned one. Returns a short message or null.
export function buyOrEquip(state, kind, id) {
  const item = GEAR_TABLES[kind].find((g) => g.id === id);
  if (!item) return null;
  if (!state.owned[kind].includes(id)) {
    if (state.coins < item.cost) return 'Not enough coins';
    state.coins -= item.cost;
    state.owned[kind].push(id);
  }
  state.gear[kind] = id;
  return `${item.name} ready`;
}

export function discoveredCount(state) {
  return Object.keys(state.log).length;
}
