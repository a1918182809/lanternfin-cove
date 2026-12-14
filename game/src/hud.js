// On-screen interface while fishing: clock and purse, tackle, catch feed, tension gauge, hints and the catch card.

import { W, H, SPOTS, RARITY_NAMES, RARITY_COLORS } from './config.js';
import { gearOf, discoveredCount } from './economy.js';
import { hourOf, periodOf, formatClock } from './state.js';
import { castTarget, spotAt } from './fishing.js';
import { drawFish } from './fishart.js';

export const FONT = 'system-ui, "Segoe UI", sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';

export function panel(ctx, x, y, w, h, alpha = 0.78, border = 'rgba(120,214,226,0.7)') {
  ctx.fillStyle = `rgba(8,20,36,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function label(ctx, str, x, y, size, color = '#eaf7ff', align = 'left', weight = '600', font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(0,10,20,0.55)';
  ctx.fillText(str, x + 1, y + 1.5);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function button(ctx, ui, x, y, w, h, text, action, opts = {}) {
  const hot = ui.mouseX >= x && ui.mouseX <= x + w && ui.mouseY >= y && ui.mouseY <= y + h;
  ctx.fillStyle = opts.disabled ? 'rgba(60,76,92,0.8)' : hot ? (opts.hot ?? '#ffd166') : (opts.fill ?? '#2fa4b8');
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 6, opts.size ?? 17, opts.disabled ? '#9aa8b4' : hot ? '#2a1a00' : '#fff', 'center', '700');
  if (!opts.disabled) ui.buttons.push({ x, y, w, h, action });
}

function coinIcon(ctx, x, y, r = 9) {
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8862a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8862a';
  ctx.fillRect(x - 1.5, y - r * 0.5, 3, r);
}

export function drawTopBar(ctx, state, f) {
  const hour = hourOf(state);
  const period = periodOf(hour);
  panel(ctx, 14, 12, 330, 62);
  label(ctx, `Day ${state.day}`, 30, 40, 22, '#ffd166', 'left', '700', SERIF);
  label(ctx, `${formatClock(hour)}  ·  ${period.name}`, 30, 63, 16, '#cfeaf2');
  coinIcon(ctx, 262, 34, 11);
  label(ctx, `${state.coins}`, 282, 42, 24, '#fff2c4', 'left', '700');

  const gear = gearOf(state);
  panel(ctx, W - 344, 12, 330, 62);
  label(ctx, `Catch today: ${state.catches.length}`, W - 328, 38, 19, '#b8f2c9', 'left', '700');
  const today = state.catches.reduce((s, c) => s + c.value, 0);
  label(ctx, `Worth ${today} coins`, W - 328, 61, 15, '#ffe3a0');
  label(ctx, gear.bait.name, W - 28, 38, 15, '#cfeaf2', 'right');
  label(ctx, `${gear.rod.name.split(' ')[0]} · ${gear.line.name.split(' ')[0]}`, W - 28, 61, 14, '#9ec6d2', 'right');
  void f;
}

export function drawBaitKeys(ctx, state, f) {
  if (f.phase === 'fight' || f.phase === 'landing') return;
  const gear = gearOf(state);
  const y = 84;
  let x = W - 344;
  for (const [i, id] of ['dough', 'shrimp', 'glowgrub'].entries()) {
    const owned = state.owned.bait.includes(id);
    const active = gear.bait.id === id;
    ctx.fillStyle = active ? 'rgba(255,209,102,0.95)' : owned ? 'rgba(14,34,54,0.75)' : 'rgba(14,34,54,0.4)';
    ctx.beginPath();
    ctx.roundRect(x, y, 104, 26, 8);
    ctx.fill();
    label(ctx, `${i + 1}  ${['Dough', 'Shrimp', 'Glow Grub'][i]}`, x + 52, y + 18, 13, active ? '#2a1a00' : owned ? '#cfeaf2' : '#6b8190', 'center', '700');
    x += 113;
  }
}

export function drawFeed(ctx, state) {
  let y = H - 18;
  for (const item of state.feed.slice(0, 5)) {
    const alpha = Math.max(0.25, 1 - item.age / 40);
    ctx.globalAlpha = alpha;
    panel(ctx, 14, y - 24, 300, 28, 0.6, 'rgba(120,214,226,0.25)');
    label(ctx, item.text, 26, y - 5, 15, item.color);
    ctx.globalAlpha = 1;
    y -= 33;
  }
}

export function drawSpotLabel(ctx, state, f) {
  if (f.phase !== 'idle') return;
  const x = castTarget(state, f);
  const spot = spotAt(x);
  panel(ctx, x - 90, SPOTS ? 276 : 276, 180, 30, 0.7);
  label(ctx, `${spot.name}`, x, 297, 15, '#eaf7ff', 'center', '700');
  const reach = gearOf(state).rod.reach;
  if (f.aimX > reach + 4) label(ctx, 'Beyond your rod’s reach', x, 326, 13, '#ffb4a0', 'center');
}

export function drawTensionGauge(ctx, f, time) {
  if (f.phase !== 'fight') return;
  const x = 250;
  const y = 108;
  const w = 340;
  panel(ctx, x - 16, y - 30, w + 32, 112, 0.78);
  label(ctx, `Hooked: ${f.fish.name}`, x, y - 8, 17, '#ffd166', 'left', '700');
  label(ctx, `${f.kg.toFixed(1)} kg`, x + w, y - 8, 17, '#eaf7ff', 'right', '700');
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x, y + 4, w, 20);
  ctx.fillStyle = 'rgba(90,200,120,0.55)';
  ctx.fillRect(x + w * 0.3, y + 4, w * 0.54, 20);
  ctx.fillStyle = 'rgba(235,70,60,0.6)';
  ctx.fillRect(x + w * 0.84, y + 4, w * 0.16, 20);
  const nx = x + Math.min(1, f.tension) * w;
  ctx.fillStyle = '#fff';
  ctx.fillRect(nx - 3, y - 1, 6, 30);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.strokeRect(x, y + 4, w, 20);
  label(ctx, 'TENSION', x, y + 44, 12, '#9ec6d2', 'left', '700');

  const warn = f.mode === 'warn' || f.mode === 'surge';
  const text = f.mode === 'surge' ? 'SURGE!  Let go!' : f.mode === 'warn' ? 'It’s about to bolt…' : f.tension < 0.3 ? 'Reel in!' : 'Hold to reel';
  const color = f.mode === 'surge' ? '#ff8d7a' : f.mode === 'warn' ? '#ffd166' : '#b8f2c9';
  label(ctx, text, x + w / 2, y + 48, warn ? 20 + Math.sin(time * 20) * 1.5 : 19, color, 'center', '800');

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x, y + 58, w, 8);
  ctx.fillStyle = '#6cc4ff';
  ctx.fillRect(x, y + 58, w * (1 - f.dist), 8);
  label(ctx, 'LANDING', x + w, y + 54, 12, '#9ec6d2', 'right', '700');
}

export function drawHints(ctx, state, f, time) {
  let text = '';
  if (f.phase === 'idle') text = state.day === 1 && state.catches.length === 0 ? 'Aim with the mouse, click or press Space to cast' : 'Click to cast';
  else if (f.phase === 'waiting') text = 'Watch the bobber…  (click to reel in)';
  else if (f.phase === 'bite') {
    ctx.save();
    ctx.translate(f.hookX, 218 - Math.sin(time * 30) * 3);
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#7a4a00';
    ctx.lineWidth = 3;
    ctx.font = `900 56px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.strokeText('!', 0, 0);
    ctx.fillText('!', 0, 0);
    ctx.restore();
    text = 'BITE!  Click now!';
  }
  if (!text) return;
  panel(ctx, W / 2 - 200, H - 52, 400, 36, 0.6, 'rgba(120,214,226,0.3)');
  label(ctx, text, W / 2, H - 27, f.phase === 'bite' ? 21 : 17, f.phase === 'bite' ? '#ffd166' : '#eaf7ff', 'center', '700');
}

export function drawMessage(ctx, f) {
  if (f.messageLeft <= 0 || !f.message) return;
  ctx.globalAlpha = Math.min(1, f.messageLeft * 2);
  label(ctx, f.message, W / 2, 190, 30, '#ffb4a0', 'center', '800', SERIF);
  ctx.globalAlpha = 1;
}

export function drawCatchCard(ctx, f, glow, time) {
  if (f.phase !== 'landing' || !f.landed || f.t < 0.9) return;
  const c = f.landed;
  const k = Math.min(1, (f.t - 0.9) / 0.25);
  const ease = 1 - Math.pow(1 - k, 3);
  const cw = 380;
  const ch = 238;
  const cx = (W - cw) / 2;
  const cy = 74 - (1 - ease) * 40;
  ctx.globalAlpha = ease;
  panel(ctx, cx, cy, cw, ch, 0.9, RARITY_COLORS[c.fish.rarity]);
  const sheen = ctx.createRadialGradient(W / 2, cy + 90, 10, W / 2, cy + 90, 150);
  sheen.addColorStop(0, `${RARITY_COLORS[c.fish.rarity]}55`);
  sheen.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx, cy, cw, ch);
  label(ctx, c.firstTime ? 'NEW CATCH!' : 'CAUGHT!', W / 2, cy + 30, 16, c.firstTime ? '#ff9ae6' : '#b8f2c9', 'center', '800');
  drawFish(ctx, c.fish, W / 2, cy + 98, 38 + Math.sqrt(c.kg) * 5, 1, time, glow);
  label(ctx, c.fish.name, W / 2, cy + 168, 26, '#fff', 'center', '700', SERIF);
  label(ctx, `${RARITY_NAMES[c.fish.rarity]}  ·  ${c.kg.toFixed(1)} kg${c.trophy ? '  ·  TROPHY' : ''}`, W / 2, cy + 192, 16, RARITY_COLORS[c.fish.rarity], 'center', '700');
  coinIcon(ctx, W / 2 - 38, cy + 218, 9);
  label(ctx, `+${c.value}`, W / 2 - 22, cy + 225, 22, '#ffd166', 'left', '800');
  ctx.globalAlpha = 1;
}

export function drawPlayHud(ctx, state, f, glow, time) {
  drawTopBar(ctx, state, f);
  drawBaitKeys(ctx, state, f);
  drawFeed(ctx, state);
  drawSpotLabel(ctx, state, f);
  drawTensionGauge(ctx, f, time);
  drawHints(ctx, state, f, time);
  drawMessage(ctx, f);
  drawCatchCard(ctx, f, glow, time);
  label(ctx, `Log ${discoveredCount(state)}/12   ·   M mute`, W - 28, H - 14, 13, 'rgba(220,240,250,0.8)', 'right');
}
