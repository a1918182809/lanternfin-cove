// Short-lived visuals: water droplets, ripples on the surface, bubbles and floating coin text.

import { SURFACE_Y } from './config.js';

export function createEffects() {
  const fx = { drops: [], ripples: [], bubbles: [], texts: [], sparks: [] };

  fx.splash = (x, y, n) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const s = 80 + Math.random() * 190;
      fx.drops.push({ x, y, vx: Math.cos(a) * s * 0.5, vy: Math.sin(a) * s, life: 0.7 + Math.random() * 0.4, age: 0 });
    }
  };
  fx.ripple = (x) => fx.ripples.push({ x, age: 0, life: 1.6 });
  fx.bubble = (x, y) => fx.bubbles.push({ x: x + (Math.random() - 0.5) * 16, y, r: 1.5 + Math.random() * 3, vy: -30 - Math.random() * 40, age: 0, life: 2 });
  fx.text = (x, y, text, color) => fx.texts.push({ x, y, text, color, age: 0, life: 1.6 });
  fx.sparkle = (x, y, color) => {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 140;
      fx.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, age: 0, life: 0.8 + Math.random() * 0.6, color });
    }
  };

  fx.update = (dt) => {
    for (const d of fx.drops) {
      d.age += dt;
      d.vy += 520 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
    fx.drops = fx.drops.filter((d) => d.age < d.life && d.y < SURFACE_Y + 6);
    for (const list of [fx.ripples, fx.bubbles, fx.texts, fx.sparks]) {
      for (const p of list) {
        p.age += dt;
        if (p.vy !== undefined) p.y += p.vy * dt;
        if (p.vx !== undefined) p.x += p.vx * dt;
        if (p.vx !== undefined && p.color) p.vy += 120 * dt;
      }
    }
    fx.ripples = fx.ripples.filter((p) => p.age < p.life);
    fx.bubbles = fx.bubbles.filter((p) => p.age < p.life && p.y > SURFACE_Y);
    fx.texts = fx.texts.filter((p) => p.age < p.life);
    fx.sparks = fx.sparks.filter((p) => p.age < p.life);
  };

  fx.drawSurface = (ctx) => {
    for (const r of fx.ripples) {
      const k = r.age / r.life;
      ctx.strokeStyle = `rgba(235,250,255,${0.7 * (1 - k)})`;
      ctx.lineWidth = 2 * (1 - k) + 0.5;
      ctx.beginPath();
      ctx.ellipse(r.x, SURFACE_Y + 3, 10 + k * 70, 3 + k * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(240,252,255,0.9)';
    for (const d of fx.drops) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  fx.drawUnderwater = (ctx) => {
    ctx.strokeStyle = 'rgba(220,245,255,0.7)';
    ctx.lineWidth = 1.2;
    for (const b of fx.bubbles) {
      ctx.globalAlpha = 1 - b.age / b.life;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  fx.drawOverlay = (ctx) => {
    for (const s of fx.sparks) {
      ctx.globalAlpha = Math.max(0, 1 - s.age / s.life);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    for (const t of fx.texts) {
      const k = t.age / t.life;
      ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = '#2a1a00';
      ctx.fillText(t.text, t.x + 1, t.y - k * 46 + 1);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y - k * 46);
    }
    ctx.globalAlpha = 1;
  };

  return fx;
}
