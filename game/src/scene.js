// The cove itself: sky, sun and moon, island lighthouse, sea, seabed, drifting fish and the lantern pier.

import { W, H, SURFACE_Y, SKY_KEYS, SPOTS } from './config.js';
import { drawFish } from './fishart.js';
import { FISH } from './config.js';

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const rgb = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

export function skyAt(hour) {
  const keys = SKY_KEYS;
  if (hour <= keys[0].h) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (hour >= a.h && hour <= b.h) {
      const k = (hour - a.h) / (b.h - a.h);
      return { top: mix(a.top, b.top, k), mid: mix(a.mid, b.mid, k), water: mix(a.water, b.water, k), star: a.star + (b.star - a.star) * k, light: a.light + (b.light - a.light) * k };
    }
  }
  return keys[keys.length - 1];
}

export function seabedY(x) {
  return Math.min(H - 6, 322 + Math.max(0, x - 240) * 0.41);
}

export function createScene(rng) {
  const stars = Array.from({ length: 90 }, () => ({ x: rng.range(0, W), y: rng.range(4, SURFACE_Y - 60), r: rng.range(0.5, 1.6), tw: rng.range(0, 6) }));
  const clouds = Array.from({ length: 5 }, () => ({ x: rng.range(0, W), y: rng.range(40, 140), s: rng.range(0.7, 1.5), v: rng.range(3, 9) }));
  const ambient = Array.from({ length: 11 }, (_, i) => {
    const spot = SPOTS[i % 3];
    return { fish: FISH[(i * 5 + 1) % FISH.length], x: rng.range(spot.from, spot.to), y: SURFACE_Y + spot.depth * rng.range(0.4, 1.0), v: rng.range(10, 26) * (i % 2 ? 1 : -1), size: rng.range(9, 17), ph: rng.range(0, 6) };
  });
  const plants = Array.from({ length: 46 }, () => {
    const x = rng.range(250, W);
    return { x, h: rng.range(18, 70), ph: rng.range(0, 6), kind: x > 520 && x < 740 ? 'coral' : x > 740 ? 'kelp' : 'weed', hue: rng.range(0, 360) };
  });
  const clock = { sway: 0 };
  return { stars, clouds, ambient, plants, clock };
}

export function updateScene(scene, dt) {
  for (const c of scene.clouds) {
    c.x += c.v * dt;
    if (c.x > W + 120) c.x = -140;
  }
  for (const a of scene.ambient) {
    a.x += a.v * dt;
    if (a.x > W + 30) a.x = 250;
    if (a.x < 250) a.x = W + 30;
  }
}

export function drawSky(ctx, scene, hour, time) {
  const sky = skyAt(hour);
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  g.addColorStop(0, rgb(sky.top));
  g.addColorStop(1, rgb(sky.mid));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SURFACE_Y);

  if (sky.star > 0.02) {
    for (const s of scene.stars) {
      ctx.fillStyle = `rgba(255,252,235,${sky.star * (0.55 + 0.45 * Math.sin(time * 1.5 + s.tw))})`;
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
  }

  // The sun climbs from the east and the moon takes the night sky.
  const dayK = (hour - 5.5) / 13;
  const sx = 120 + dayK * 760;
  const sy = SURFACE_Y - 30 - Math.sin(Math.max(0, Math.min(1, dayK)) * Math.PI) * 190;
  if (hour < 20) {
    const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255,236,170,0.8)');
    glow.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 160, sy - 160, 320, 320);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(sx, sy, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hour > 18.5) {
    const mk = Math.min(1, (hour - 18.5) / 4.5);
    const mx = 760 - mk * 460;
    const my = SURFACE_Y - 70 - Math.sin(mk * Math.PI) * 110;
    const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 110);
    glow.addColorStop(0, 'rgba(210,225,255,0.5)');
    glow.addColorStop(1, 'rgba(160,190,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - 120, my - 120, 240, 240);
    ctx.fillStyle = '#f2f5ff';
    ctx.beginPath();
    ctx.arc(mx, my, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgb(sky.top, 0.9);
    ctx.beginPath();
    ctx.arc(mx + 9, my - 4, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const c of scene.clouds) {
    ctx.fillStyle = `rgba(${Math.round(255 * sky.light)},${Math.round(240 * sky.light)},${Math.round(235 * sky.light + 20)},0.55)`;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(c.x + i * 26 * c.s, c.y + (i % 2) * 6, 34 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Lantern island on the horizon.
  ctx.fillStyle = rgb(mix(sky.top, [10, 20, 30], 0.7));
  ctx.beginPath();
  ctx.moveTo(740, SURFACE_Y);
  ctx.quadraticCurveTo(820, 168, 900, SURFACE_Y);
  ctx.fill();
  ctx.fillRect(812, 148, 12, 50);
  ctx.beginPath();
  ctx.moveTo(808, 148);
  ctx.lineTo(828, 148);
  ctx.lineTo(818, 134);
  ctx.fill();
  const beam = Math.max(0, 1 - sky.light * 1.4);
  if (beam > 0.05) {
    const bg = ctx.createRadialGradient(818, 152, 2, 818, 152, 90);
    bg.addColorStop(0, `rgba(255,230,150,${0.9 * beam})`);
    bg.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(700, 60, 240, 190);
  }
}

export function drawWater(ctx, scene, hour, time) {
  const sky = skyAt(hour);
  const top = mix(sky.water, [255, 255, 255], 0.12);
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  g.addColorStop(0, rgb(top));
  g.addColorStop(0.45, rgb(sky.water));
  g.addColorStop(1, rgb(mix(sky.water, [4, 10, 24], 0.72)));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, SURFACE_Y + waveAt(x, time));
  ctx.lineTo(W, H);
  ctx.fill();

  // Slanted light shafts from the surface.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const x = 120 + i * 140 + Math.sin(time * 0.3 + i) * 24;
    const a = 0.05 * sky.light * (0.6 + 0.4 * Math.sin(time * 0.7 + i * 1.7));
    const rg = ctx.createLinearGradient(x, SURFACE_Y, x - 90, H);
    rg.addColorStop(0, `rgba(210,245,255,${a * 1.6})`);
    rg.addColorStop(1, 'rgba(210,245,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x - 20, SURFACE_Y);
    ctx.lineTo(x + 26, SURFACE_Y);
    ctx.lineTo(x - 40, H);
    ctx.lineTo(x - 140, H);
    ctx.fill();
  }
  ctx.restore();
}

export function waveAt(x, time) {
  return Math.sin(x * 0.03 + time * 1.4) * 2.2 + Math.sin(x * 0.011 - time * 0.8) * 2.6;
}

export function drawSeabed(ctx, scene, hour, time) {
  const sky = skyAt(hour);
  const dark = 0.45 + sky.light * 0.55;
  ctx.fillStyle = `rgb(${Math.round(176 * dark)},${Math.round(150 * dark)},${Math.round(112 * dark)})`;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 10) ctx.lineTo(x, seabedY(x) + Math.sin(x * 0.05) * 3);
  ctx.lineTo(W, H);
  ctx.fill();
  ctx.fillStyle = `rgba(20,30,50,${0.5 - sky.light * 0.25})`;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 10) ctx.lineTo(x, seabedY(x) + 14 + Math.sin(x * 0.05) * 3);
  ctx.lineTo(W, H);
  ctx.fill();

  for (const p of scene.plants) {
    const base = seabedY(p.x) + 4;
    const sway = Math.sin(time * 1.3 + p.ph) * 7;
    if (p.kind === 'coral') {
      ctx.fillStyle = `hsla(${(p.hue % 60) + 8},82%,${48 * dark + 8}%,0.95)`;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(p.x + i * 8, base - p.h * (0.5 - Math.abs(i) * 0.15), 6, p.h * (0.5 - Math.abs(i) * 0.1), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = p.kind === 'kelp' ? `rgba(40,${Math.round(110 * dark)},${Math.round(90 * dark)},0.95)` : `rgba(70,${Math.round(150 * dark)},70,0.9)`;
      ctx.lineWidth = p.kind === 'kelp' ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(p.x, base);
      ctx.quadraticCurveTo(p.x + sway, base - p.h * 0.55, p.x + sway * 1.6, base - p.h);
      ctx.stroke();
    }
  }
}

export function drawAmbientFish(ctx, scene, hour, time) {
  const sky = skyAt(hour);
  ctx.save();
  ctx.globalAlpha = 0.32;
  for (const a of scene.ambient) {
    drawFish(ctx, { ...a.fish, mark: a.fish.mark === 'glow' ? 'glow' : 'none', hue: [a.fish.hue[0], a.fish.hue[1] * 0.7, a.fish.hue[2] * (0.5 + sky.light * 0.5)] }, a.x, a.y + Math.sin(time + a.ph) * 6, a.size, a.v > 0 ? 1 : -1, time + a.ph, 1 - sky.light);
  }
  ctx.restore();
}

export function drawSurfaceEdge(ctx, hour, time) {
  const sky = skyAt(hour);
  ctx.strokeStyle = `rgba(235,250,255,${0.55 + 0.25 * sky.light})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 6) {
    const y = SURFACE_Y + waveAt(x, time);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // A shimmer of the sun or moon on the water.
  ctx.fillStyle = `rgba(255,246,210,${0.18 * sky.light + 0.05})`;
  for (let i = 0; i < 22; i++) {
    const x = (i * 97 + time * 18) % W;
    ctx.fillRect(x, SURFACE_Y + 10 + ((i * 53) % 36), 14 + (i % 4) * 6, 2);
  }
}

export function drawPier(ctx, hour, time) {
  const sky = skyAt(hour);
  const shade = 0.5 + sky.light * 0.5;
  const wood = (r, g, b) => `rgb(${Math.round(r * shade)},${Math.round(g * shade)},${Math.round(b * shade)})`;
  // Posts under the deck, drawn into the water.
  ctx.fillStyle = wood(86, 58, 38);
  for (const x of [24, 98, 176, 234]) ctx.fillRect(x, 248, 12, seabedY(x) - 248 + 4);
  // Deck.
  ctx.fillStyle = wood(150, 104, 66);
  ctx.fillRect(0, 238, 262, 12);
  ctx.fillStyle = wood(110, 74, 46);
  ctx.fillRect(0, 248, 262, 5);
  ctx.strokeStyle = wood(90, 60, 38);
  ctx.lineWidth = 1;
  for (let x = 14; x < 262; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 238);
    ctx.lineTo(x, 250);
    ctx.stroke();
  }
  // Shed wall and lanterns on poles.
  ctx.fillStyle = wood(98, 70, 54);
  ctx.fillRect(0, 150, 64, 88);
  ctx.fillStyle = wood(70, 50, 40);
  ctx.beginPath();
  ctx.moveTo(-6, 152);
  ctx.lineTo(32, 118);
  ctx.lineTo(70, 152);
  ctx.fill();
  const lanterns = [
    { x: 92, y: 176 },
    { x: 250, y: 196 },
  ];
  const night = Math.max(0, 1 - sky.light * 1.7);
  for (const [i, l] of lanterns.entries()) {
    ctx.strokeStyle = wood(60, 44, 34);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(l.x, 238);
    ctx.lineTo(l.x, l.y - 6);
    ctx.stroke();
    const flick = 0.9 + 0.1 * Math.sin(time * 9 + i * 2.3);
    const g = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, 70 * flick);
    g.addColorStop(0, `rgba(255,214,120,${0.25 + 0.7 * night})`);
    g.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(l.x - 80, l.y - 80, 160, 160);
    ctx.fillStyle = night > 0.2 ? '#ffe9a8' : '#f0cf86';
    ctx.fillRect(l.x - 7, l.y - 9, 14, 18);
    ctx.strokeStyle = '#4a3322';
    ctx.lineWidth = 2;
    ctx.strokeRect(l.x - 7, l.y - 9, 14, 18);
  }
}
