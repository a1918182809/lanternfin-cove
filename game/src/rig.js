// The angler, rod, line, bobber and the fish on the end of the line.

import { SURFACE_Y, PIER, H } from './config.js';
import { drawFish } from './fishart.js';
import { fishPosition, castTarget } from './fishing.js';
import { waveAt, seabedY } from './scene.js';

const HAND = { x: 200, y: 214 };

function rodTip(f) {
  const bend = f.phase === 'fight' ? f.tension * 22 + f.thrash * 8 : f.phase === 'bite' ? 8 : 0;
  return { x: PIER.tipX - bend * 0.35, y: PIER.tipY + bend };
}

export function drawAngler(ctx, f, state, time) {
  const night = state.nightness ?? 0;
  const lean = f.phase === 'fight' ? 0.12 + f.tension * 0.16 : 0;
  ctx.save();
  ctx.translate(178, 238);
  ctx.rotate(lean);
  // legs and body
  ctx.fillStyle = '#35506b';
  ctx.fillRect(-14, -14, 30, 14);
  ctx.fillStyle = '#d9604c';
  ctx.beginPath();
  ctx.roundRect(-14, -52, 28, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(2, -62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c35a';
  ctx.beginPath();
  ctx.ellipse(2, -68, 21, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -70, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#243044';
  ctx.beginPath();
  ctx.arc(8, -61, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#d9604c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(184, 202 + lean * 40);
  ctx.lineTo(HAND.x, HAND.y);
  ctx.stroke();
  ctx.lineCap = 'butt';
  void time;
  void night;
}

export function drawRod(ctx, f) {
  const tip = rodTip(f);
  ctx.strokeStyle = '#6b4526';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(HAND.x - 12, HAND.y + 12);
  ctx.quadraticCurveTo((HAND.x + tip.x) / 2 + 4, (HAND.y + tip.y) / 2 - 8 + (tip.y - PIER.tipY) * 0.2, tip.x, tip.y);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#c9ced6';
  ctx.beginPath();
  ctx.arc(HAND.x - 4, HAND.y + 8, 5, 0, Math.PI * 2);
  ctx.fill();
  return tip;
}

function lineColor(f) {
  if (f.phase !== 'fight') return 'rgba(246,252,255,0.9)';
  const t = f.tension;
  if (t < 0.84) return `rgba(246,252,255,0.92)`;
  const k = Math.min(1, (t - 0.84) / 0.16);
  return `rgb(255,${Math.round(240 - 170 * k)},${Math.round(230 - 180 * k)})`;
}

// Draws the line from the rod tip to the bobber or hook; returns where the bobber sits.
export function drawLine(ctx, f, tip, time) {
  if (f.phase === 'idle' || f.phase === 'landing' || f.phase === 'lost') return null;
  ctx.strokeStyle = lineColor(f);
  ctx.lineWidth = f.phase === 'fight' && f.tension > 0.84 ? 2.6 : 1.6;

  if (f.phase === 'casting') {
    const k = Math.min(1, f.t / 0.7);
    const x = tip.x + (f.hookX - tip.x) * k;
    const y = tip.y + (SURFACE_Y - tip.y) * k - Math.sin(k * Math.PI) * 130;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + x) / 2, Math.min(tip.y, y) - 20 * (1 - k), x, y);
    ctx.stroke();
    drawBobber(ctx, x, y, 0, false, time);
    return { x, y };
  }

  if (f.phase === 'fight') {
    const pos = fishPosition(f);
    const slackness = Math.max(0, 0.3 - f.tension) * 60;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + pos.x) / 2, (tip.y + SURFACE_Y) / 2 + slackness, pos.x, SURFACE_Y);
    ctx.lineTo(pos.x - 6 * f.fishFacing * -1, pos.y);
    ctx.stroke();
    return { x: pos.x, y: SURFACE_Y };
  }

  const bob = f.phase === 'bite' ? 8 + Math.sin(time * 40) * 3 : f.dip * 6;
  const bx = f.hookX;
  const by = SURFACE_Y + waveAt(bx, time) + bob;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + bx) / 2, Math.max(tip.y, SURFACE_Y - 30) + 22, bx, by);
  ctx.stroke();
  drawBobber(ctx, bx, by, bob, f.phase === 'bite', time);
  return { x: bx, y: by };
}

function drawBobber(ctx, x, y, dip, alarm, time) {
  ctx.fillStyle = '#f5f5f0';
  ctx.beginPath();
  ctx.arc(x, y - 4, 6, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = alarm && Math.floor(time * 12) % 2 ? '#ffd23f' : '#e8433a';
  ctx.beginPath();
  ctx.arc(x, y - 4, 6, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#6a6a6a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x, y - 18);
  ctx.stroke();
  void dip;
}

// The hooked fish below the surface, or the idle hook waiting at its depth.
export function drawUnderwaterRig(ctx, f, spotDepth, glow, time) {
  if (f.phase === 'fight') {
    const pos = fishPosition(f);
    const tilt = f.fishFacing === 1 ? -0.25 * f.thrash : 0.15 * Math.sin(time * 5);
    const size = 14 + Math.sqrt(f.kg) * 7.5;
    drawFish(ctx, f.fish, pos.x, pos.y, size, f.fishFacing, time * (1 + f.thrash * 1.4), glow, tilt);
    return;
  }
  if (f.phase === 'waiting' || f.phase === 'bite') {
    const x = f.hookX;
    const y = SURFACE_Y + Math.min(spotDepth, seabedY(x) - SURFACE_Y - 24);
    ctx.strokeStyle = 'rgba(246,252,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y + 4);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = '#d6dbe2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 4, y + 4, 5, -0.4, Math.PI * 1.3);
    ctx.stroke();
    if (f.phase === 'bite' && f.fish) {
      const k = 1 - f.biteLeft / 1.15;
      drawFish(ctx, f.fish, x - 30 + k * 26, y - 2, 10 + Math.sqrt(f.kg) * 5, 1, time * 2, glow);
    }
  }
}

// Where the landed fish flies from the water up to the pier.
export function drawLandingFish(ctx, f, glow, time) {
  if (f.phase !== 'landing' || !f.landed || f.t > 0.9) return;
  const k = f.t / 0.9;
  const sx = f.hookX;
  const sy = SURFACE_Y + 10;
  const ex = PIER.x + 30;
  const ey = 224;
  const x = sx + (ex - sx) * k;
  const y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * 170;
  drawFish(ctx, f.landed.fish, x, y, 14 + Math.sqrt(f.landed.kg) * 7.5, -1, time * 2, glow, k * 6.0 - 3.0);
}

export function drawAimGuide(ctx, f, state, time) {
  if (f.phase !== 'idle') return;
  const tx = castTarget(state, f);
  const tip = rodTip(f);
  ctx.setLineDash([5, 7]);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + tx) / 2, tip.y - 120, tx, SURFACE_Y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(time * 5) * 0.12;
  ctx.strokeStyle = 'rgba(255,240,170,0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(tx, SURFACE_Y + 4, 20 * pulse, 6 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(tx, SURFACE_Y + 4, 9 * pulse, 3 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  void H;
}
