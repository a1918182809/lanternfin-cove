// Draws each species from its table entry: body shape, tail, fins, markings and glow.

const HEIGHT_RATIO = { round: 0.62, slim: 0.34, deep: 0.8, long: 0.26, torpedo: 0.36, ray: 0.2, eel: 0.1, angler: 0.7 };

function hsl(h, s, l, a = 1) {
  return `hsla(${h},${s}%,${l}%,${a})`;
}

function bodyPath(ctx, L, h) {
  ctx.beginPath();
  ctx.moveTo(L, 0);
  ctx.bezierCurveTo(L * 0.6, -h * 1.35, -L * 0.3, -h * 1.15, -L * 0.75, -h * 0.28);
  ctx.lineTo(-L * 0.75, h * 0.28);
  ctx.bezierCurveTo(-L * 0.3, h * 1.05, L * 0.6, h * 1.25, L, 0);
  ctx.closePath();
}

function drawTail(ctx, L, h, wag, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-L * 0.68, 0);
  ctx.lineTo(-L * 1.3, -h * 1.0 + wag * h);
  ctx.quadraticCurveTo(-L * 1.05, wag * h * 0.6, -L * 1.3, h * 1.0 + wag * h);
  ctx.closePath();
  ctx.fill();
}

function drawEel(ctx, fish, L, time, glowAlpha) {
  const [hu, sa, li] = fish.hue;
  const n = 26;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    const x = L - k * L * 2.1;
    const y = Math.sin(time * 4 + k * 5) * L * 0.12 * (0.3 + k);
    const r = L * 0.085 * (k < 0.08 ? 0.8 + k * 3 : 1 - k * 0.55);
    ctx.fillStyle = hsl(hu, sa, li - 14 + (k % 0.12) * 40);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2, r), 0, Math.PI * 2);
    ctx.fill();
    if (i % 4 === 2) {
      ctx.fillStyle = hsl(170, 80, 70, 0.35 + glowAlpha);
      ctx.beginPath();
      ctx.arc(x, y + r * 0.4, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#e8fbff';
  ctx.beginPath();
  ctx.arc(L * 0.92, -L * 0.03, L * 0.04 + 1, 0, Math.PI * 2);
  ctx.fill();
}

function drawRay(ctx, fish, L, time) {
  const [hu, sa, li] = fish.hue;
  const flap = Math.sin(time * 5) * L * 0.18;
  const grad = ctx.createLinearGradient(0, -L * 0.6, 0, L * 0.6);
  grad.addColorStop(0, hsl(hu, sa, li + 8));
  grad.addColorStop(1, hsl(hu, sa - 10, li - 14));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L, 0);
  ctx.quadraticCurveTo(L * 0.1, -L * 0.75 - flap, -L * 0.7, -L * 0.1);
  ctx.quadraticCurveTo(-L * 0.4, 0, -L * 0.7, L * 0.1);
  ctx.quadraticCurveTo(L * 0.1, L * 0.75 + flap, L, 0);
  ctx.fill();
  ctx.strokeStyle = hsl(hu, sa, li - 10);
  ctx.lineWidth = Math.max(1.5, L * 0.04);
  ctx.beginPath();
  ctx.moveTo(-L * 0.7, 0);
  ctx.quadraticCurveTo(-L * 1.1, Math.sin(time * 3) * L * 0.15, -L * 1.6, Math.sin(time * 3 + 1) * L * 0.3);
  ctx.stroke();
  ctx.fillStyle = hsl(hu + 30, 80, 80, 0.8);
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(L * (0.4 - i * 0.18), (i % 2 ? 1 : -1) * L * 0.2, L * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#10202a';
  ctx.beginPath();
  ctx.arc(L * 0.62, -L * 0.07, L * 0.035 + 1, 0, Math.PI * 2);
  ctx.fill();
}

function drawMarks(ctx, fish, L, h) {
  const [hu, sa, li] = fish.hue;
  ctx.save();
  bodyPath(ctx, L, h);
  ctx.clip();
  if (fish.mark === 'stripes' || fish.mark === 'bands') {
    ctx.fillStyle = hsl(hu + 20, sa, li - 22, 0.55);
    for (let i = 0; i < 5; i++) {
      const x = L * 0.5 - i * L * 0.3;
      if (fish.mark === 'stripes') ctx.fillRect(x, -h * 1.4, L * 0.09, h * 2.8);
      else ctx.fillRect(-L, -h * 0.3 + i * h * 0.12 - h * 0.1, L * 2, h * 0.1);
    }
  } else if (fish.mark === 'spots') {
    ctx.fillStyle = hsl(hu + 40, 70, li + 26, 0.8);
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(L * 0.45 - i * L * 0.22, ((i * 37) % 5 - 2) * h * 0.18, h * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.mark === 'fade') {
    const g = ctx.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0, hsl(hu, sa, li - 18, 0.7));
    g.addColorStop(0.55, hsl(hu, sa, li, 0));
    g.addColorStop(1, hsl(hu - 10, sa - 20, li + 34, 0.9));
    ctx.fillStyle = g;
    ctx.fillRect(-L, -h * 1.4, L * 2, h * 2.8);
  }
  ctx.restore();
}

// facing: 1 looks right, -1 looks left. glow (0 to 1) brightens the glowing species at night.
export function drawFish(ctx, fish, x, y, size, facing, time, glow = 0, tilt = 0) {
  const [hu, sa, li] = fish.hue;
  const glowing = fish.mark === 'glow';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(tilt);
  const L = size;
  if (glowing) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, L * 2.4);
    g.addColorStop(0, hsl(hu, 100, 70, 0.35 + glow * 0.4));
    g.addColorStop(1, hsl(hu, 100, 60, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-L * 2.6, -L * 2.6, L * 5.2, L * 5.2);
  }
  if (fish.shape === 'eel') drawEel(ctx, fish, L, time, glow * 0.5);
  else if (fish.shape === 'ray') drawRay(ctx, fish, L, time);
  else {
    const h = L * HEIGHT_RATIO[fish.shape];
    const wag = Math.sin(time * 9) * 0.35;
    drawTail(ctx, L, h, wag, hsl(hu + 10, sa, li - 6));
    ctx.fillStyle = hsl(hu, sa, li - 12);
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -h * 0.85);
    ctx.quadraticCurveTo(-L * 0.1, -h * 1.9, -L * 0.55, -h * 0.6);
    ctx.fill();
    if (fish.shape === 'angler') {
      ctx.strokeStyle = hsl(hu, sa, li - 20);
      ctx.lineWidth = Math.max(1.5, L * 0.05);
      ctx.beginPath();
      ctx.moveTo(L * 0.5, -h * 0.9);
      ctx.quadraticCurveTo(L * 1.1, -h * 2.3, L * 1.4, -h * 1.5);
      ctx.stroke();
      const lg = ctx.createRadialGradient(L * 1.4, -h * 1.5, 1, L * 1.4, -h * 1.5, L * 0.5);
      lg.addColorStop(0, 'rgba(210,255,250,1)');
      lg.addColorStop(1, 'rgba(80,240,220,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(L * 1.4, -h * 1.5, L * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    bodyPath(ctx, L, h);
    const grad = ctx.createLinearGradient(0, -h, 0, h);
    grad.addColorStop(0, hsl(hu, sa, li - 10));
    grad.addColorStop(0.5, hsl(hu, sa, li));
    grad.addColorStop(1, hsl(hu - 8, Math.max(10, sa - 30), Math.min(92, li + 28)));
    ctx.fillStyle = grad;
    ctx.fill();
    drawMarks(ctx, fish, L, h);
    ctx.strokeStyle = hsl(hu, sa, li - 24, 0.8);
    ctx.lineWidth = 1.2;
    bodyPath(ctx, L, h);
    ctx.stroke();
    ctx.fillStyle = hsl(hu, sa, li - 16, 0.9);
    ctx.beginPath();
    ctx.moveTo(L * 0.1, h * 0.6);
    ctx.quadraticCurveTo(-L * 0.1, h * 1.6, -L * 0.3, h * 0.7);
    ctx.fill();
    ctx.strokeStyle = hsl(hu, sa, li - 28, 0.7);
    ctx.beginPath();
    ctx.arc(L * 0.5, 0, h * 0.95, Math.PI * 0.6, Math.PI * 1.4);
    ctx.stroke();
    ctx.fillStyle = '#f4fdff';
    ctx.beginPath();
    ctx.arc(L * 0.68, -h * 0.18, Math.max(2, h * 0.2), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c1a24';
    ctx.beginPath();
    ctx.arc(L * 0.71, -h * 0.18, Math.max(1.2, h * 0.11), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A dark shape for a fish the log has not met yet.
export function drawSilhouette(ctx, fish, x, y, size, facing) {
  ctx.save();
  ctx.globalAlpha = 0.9;
  const dim = { ...fish, hue: [215, 20, 12], mark: 'none' };
  drawFish(ctx, dim, x, y, size, facing, 0, 0, 0);
  ctx.restore();
}
