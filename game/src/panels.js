// Full-screen panels between days: the day's ledger, the tackle shop and the fish log, plus the title card.

import { W, H, FISH, RODS, LINES, BAITS, SPOTS, PERIODS, RARITY_NAMES, RARITY_COLORS } from './config.js';
import { summariseDay, discoveredCount } from './economy.js';
import { drawFish, drawSilhouette } from './fishart.js';
import { panel, label, button, SERIF } from './hud.js';

const TABS = [
  { id: 'ledger', text: 'Day Ledger' },
  { id: 'shop', text: 'Tackle Shop' },
  { id: 'log', text: 'Fish Log' },
];

function frame(ctx, ui, state, title) {
  ctx.fillStyle = 'rgba(4,10,22,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 40, 24, W - 80, H - 48, 0.92);
  label(ctx, title, 70, 70, 34, '#ffd166', 'left', '700', SERIF);
  let x = W - 560;
  for (const tab of TABS) {
    const on = state.scene === tab.id;
    button(ctx, ui, x, 40, 130, 38, tab.text, () => (state.scene = tab.id), { fill: on ? '#b8862a' : '#2a5668', size: 15 });
    x += 138;
  }
}

export function drawLedger(ctx, ui, state, time) {
  const sum = summariseDay(state);
  frame(ctx, ui, state, `Day ${state.day} Ledger`);
  label(ctx, sum.count ? `${sum.count} fish landed, ${sum.trophies} trophy` + (sum.trophies === 1 ? '' : ' fish') : 'No fish landed today', 70, 104, 17, '#cfeaf2');

  const top = 126;
  label(ctx, 'FISH', 116, top + 6, 13, '#8fb4c2', 'left', '800');
  label(ctx, 'CAUGHT', 470, top + 6, 13, '#8fb4c2', 'center', '800');
  label(ctx, 'BEST', 580, top + 6, 13, '#8fb4c2', 'center', '800');
  label(ctx, 'VALUE', 710, top + 6, 13, '#8fb4c2', 'right', '800');
  ctx.strokeStyle = 'rgba(120,214,226,0.4)';
  ctx.beginPath();
  ctx.moveTo(70, top + 16);
  ctx.lineTo(730, top + 16);
  ctx.stroke();
  sum.rows.slice(0, 7).forEach((row, i) => {
    const y = top + 52 + i * 46;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)';
    ctx.fillRect(70, y - 30, 660, 42);
    drawFish(ctx, row.fish, 96, y - 8, 15, 1, time + i, 0.6);
    label(ctx, row.fish.name, 126, y - 3, 19, RARITY_COLORS[row.fish.rarity], 'left', '700');
    label(ctx, `×${row.count}`, 470, y - 3, 19, '#fff', 'center', '700');
    label(ctx, `${row.bestKg.toFixed(1)} kg`, 580, y - 3, 17, '#cfeaf2', 'center');
    label(ctx, `${row.value}`, 710, y - 3, 21, '#ffd166', 'right', '800');
  });
  if (sum.rows.length > 7) label(ctx, `…and ${sum.rows.length - 7} more kinds`, 100, top + 52 + 7 * 46, 14, '#9ec6d2');

  panel(ctx, 760, 126, 160, 330, 0.55, 'rgba(255,209,102,0.5)');
  label(ctx, 'TODAY’S HAUL', 840, 156, 14, '#ffd166', 'center', '800');
  label(ctx, `${sum.total}`, 840, 214, 52, '#fff2c4', 'center', '800', SERIF);
  label(ctx, 'coins earned', 840, 238, 15, '#cfeaf2', 'center');
  label(ctx, 'IN THE PURSE', 840, 290, 13, '#8fb4c2', 'center', '800');
  label(ctx, `${state.coins}`, 840, 326, 34, '#ffd166', 'center', '800', SERIF);
  label(ctx, 'BEST DAY', 840, 372, 13, '#8fb4c2', 'center', '800');
  label(ctx, `${Math.max(state.bestDay, sum.total)}`, 840, 404, 26, '#b8f2c9', 'center', '800', SERIF);
  label(ctx, `Fish log ${discoveredCount(state)}/12`, 840, 440, 13, '#cfeaf2', 'center');

  button(ctx, ui, 70, H - 96, 260, 50, 'Visit the Tackle Shop', () => (state.scene = 'shop'));
  button(ctx, ui, W - 330, H - 96, 260, 50, `Start Day ${state.day + 1}`, () => ui.nextDay(), { fill: '#c98a1b', size: 19 });
}

function gearCard(ctx, ui, state, kind, item, x, y, w, stat) {
  const owned = state.owned[kind].includes(item.id);
  const equipped = state.gear[kind] === item.id;
  const can = owned || state.coins >= item.cost;
  panel(ctx, x, y, w, 88, equipped ? 0.9 : 0.55, equipped ? '#ffd166' : 'rgba(120,214,226,0.4)');
  label(ctx, item.name, x + 12, y + 26, 16, '#fff', 'left', '700');
  label(ctx, stat, x + 12, y + 46, 13, '#9be0ee');
  label(ctx, item.note, x + 12, y + 65, 12, '#aac3cd', 'left', '500');
  const text = equipped ? 'In use' : owned ? 'Equip' : `Buy ${item.cost}`;
  button(ctx, ui, x + w - 92, y + 52, 82, 28, text, () => ui.buy(kind, item.id), { fill: owned ? '#2a7a58' : '#a9741a', size: 13, disabled: !can || equipped });
}

export function drawShop(ctx, ui, state) {
  frame(ctx, ui, state, 'Tackle Shop');
  label(ctx, `${state.coins} coins`, 460, 70, 24, '#fff2c4', 'left', '800');
  const colW = 280;
  const cols = [
    { kind: 'rod', title: 'RODS', list: RODS, stat: (r) => `Reach ${r.reach}  ·  Reel ×${r.reel}` },
    { kind: 'line', title: 'LINES', list: LINES, stat: (l) => `Strength ×${l.strength}` },
    { kind: 'bait', title: 'BAIT  (keys 1-3)', list: BAITS, stat: (b) => `Bite speed ×${b.attract}` },
  ];
  cols.forEach((col, i) => {
    const x = 62 + i * (colW + 14);
    label(ctx, col.title, x + 4, 116, 14, '#8fb4c2', 'left', '800');
    col.list.forEach((item, j) => gearCard(ctx, ui, state, col.kind, item, x, 128 + j * 100, colW, col.stat(item)));
  });
  label(ctx, 'Longer rods reach deeper spots. Stronger line survives surges. Bait changes which fish come.', 70, 460, 15, '#cfeaf2');
  button(ctx, ui, 70, H - 96, 220, 50, 'Back to the Ledger', () => (state.scene = 'ledger'), { fill: '#2a5668' });
  button(ctx, ui, W - 330, H - 96, 260, 50, `Start Day ${state.day + 1}`, () => ui.nextDay(), { fill: '#c98a1b', size: 19 });
}

export function drawLog(ctx, ui, state, time) {
  frame(ctx, ui, state, 'Fish Log');
  label(ctx, `${discoveredCount(state)} of ${FISH.length} species found`, 70, 100, 16, '#cfeaf2');
  FISH.forEach((fish, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 62 + col * 210;
    const y = 116 + row * 114;
    const seen = state.log[fish.id];
    panel(ctx, x, y, 200, 104, 0.55, seen ? RARITY_COLORS[fish.rarity] : 'rgba(120,214,226,0.25)');
    if (seen) drawFish(ctx, fish, x + 100, y + 38, 24, 1, time + i, 0.7);
    else drawSilhouette(ctx, fish, x + 100, y + 38, 24, 1);
    label(ctx, seen ? fish.name : '? ? ?', x + 100, y + 78, 14, seen ? '#fff' : '#6b8190', 'center', '700');
    const spot = Object.keys(fish.spots)[0];
    const best = PERIODS.reduce((a, p) => (fish.time[p.id] > fish.time[a.id] ? p : a), PERIODS[0]);
    const detail = seen ? `×${seen.count}  ·  best ${seen.bestKg.toFixed(1)} kg` : `${RARITY_NAMES[fish.rarity]} · ${SPOTS.find((s) => s.id === spot).name.split(' ')[1]}`;
    label(ctx, detail, x + 100, y + 96, 12, '#9ec6d2', 'center', '500');
    if (seen) label(ctx, best.name, x + 190, y + 18, 11, '#ffd166', 'right', '700');
  });
  button(ctx, ui, 70, H - 74, 220, 40, 'Back to the Ledger', () => (state.scene = 'ledger'), { fill: '#2a5668', size: 15 });
  button(ctx, ui, W - 330, H - 74, 260, 40, `Start Day ${state.day + 1}`, () => ui.nextDay(), { fill: '#c98a1b', size: 17 });
}

export function drawTitle(ctx, ui, time) {
  ctx.fillStyle = 'rgba(4,10,22,0.6)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 180, 90, 600, 400, 0.88, '#ffd166');
  label(ctx, 'Lanternfin Cove', W / 2, 168, 54, '#ffd166', 'center', '700', SERIF);
  label(ctx, 'A quiet day of fishing from the lantern pier', W / 2, 202, 18, '#cfeaf2', 'center');
  const lines = [
    'Aim with the mouse and click (or Space) to cast.',
    'When the bobber dives and “!” appears, click to set the hook.',
    'Hold to reel. Let go when the fish surges, or the line snaps.',
    'Dawn, day, dusk and night change who bites. Keys 1-3 swap bait.',
    'Sell the haul, upgrade your tackle, fill the fish log.',
  ];
  lines.forEach((t, i) => label(ctx, t, W / 2, 262 + i * 30, 17, '#eaf7ff', 'center', '500'));
  button(ctx, ui, W / 2 - 110, 430, 220, 48, 'Start Fishing', () => ui.begin(), { fill: '#c98a1b', size: 20 });
  drawFish(ctx, FISH[3], 250 + Math.sin(time) * 10, 130, 18, 1, time, 1);
  drawFish(ctx, FISH[10], 700, 128 + Math.sin(time * 1.3) * 6, 20, -1, time, 1);
}
