// Entry point: owns the canvas, wires the modules together and runs the frame loop.

import { W, H, SPOTS, SURFACE_Y } from './config.js';
import { makeRng } from './random.js';
import { createInput, endFrame } from './input.js';
import { createAudio } from './audio.js';
import { createEffects } from './effects.js';
import { createState, hourOf, dayIsOver, startNextDay, saveState, loadState } from './state.js';
import { buyOrEquip, summariseDay } from './economy.js';
import { createFishing, updateFishing } from './fishing.js';
import { createScene, updateScene, skyAt, drawSky, drawWater, drawSeabed, drawAmbientFish, drawSurfaceEdge, drawPier } from './scene.js';
import { drawAngler, drawRod, drawLine, drawUnderwaterRig, drawLandingFish, drawAimGuide } from './rig.js';
import { drawPlayHud } from './hud.js';
import { drawLedger, drawShop, drawLog, drawTitle } from './panels.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() & 0xffff);
const rng = makeRng(seed);
const input = createInput(canvas);
const audio = createAudio();
const fx = createEffects();
const state = createState();
const f = createFishing();
const scene = createScene(makeRng(7));
const ui = { mouseX: 0, mouseY: 0, buttons: [], nextDay: null, buy: null, begin: null };
const game = { state, f, rng, fx, input, audio, scene, frozen: false };
const ctxFx = { audio, fx };

ui.begin = () => {
  audio.unlock();
  state.scene = 'play';
};
ui.nextDay = () => {
  audio.click();
  startNextDay(state);
  Object.assign(f, createFishing());
  saveState(state);
};
ui.buy = (kind, id) => {
  const message = buyOrEquip(state, kind, id);
  if (message === 'Not enough coins') return;
  audio.coin();
  saveState(state);
};

state.scene = 'title';
const shotName = params.get('shot');
if (shotName) applyShot(shotName, game);
else if (loadState(state)) state.scene = 'title';

function endDayIfDone() {
  if (!dayIsOver(state)) return;
  if (!['idle', 'waiting'].includes(f.phase)) return;
  const total = summariseDay(state).total;
  state.bestDay = Math.max(state.bestDay, total);
  saveState(state);
  f.phase = 'idle';
  state.scene = 'ledger';
}

function handleKeys() {
  for (const code of input.taps) {
    if (code === 'KeyM') audio.toggleMute();
    const bait = { Digit1: 'dough', Digit2: 'shrimp', Digit3: 'glowgrub' }[code];
    if (bait && state.scene === 'play' && state.owned.bait.includes(bait) && ['idle', 'waiting'].includes(f.phase)) {
      state.gear.bait = bait;
      audio.click();
    }
    if (code === 'Enter' && state.scene === 'title') ui.begin();
  }
}

function handleClicks() {
  for (const p of input.clicks) {
    audio.unlock();
    for (const b of ui.buttons) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        b.action();
        input.pressed = false;
        break;
      }
    }
  }
  if (state.scene !== 'play') input.pressed = false;
}

function update(dt) {
  state.time += dt;
  ui.mouseX = input.mouseX;
  ui.mouseY = input.mouseY;
  handleKeys();
  handleClicks();
  updateScene(scene, dt);
  fx.update(dt);
  state.shake = Math.max(0, state.shake - dt * 1.6);
  const sky = skyAt(hourOf(state));
  state.nightness = Math.max(0, Math.min(1, (1 - sky.light) / 0.78));
  if (game.frozen) return;
  for (const item of state.feed) item.age += dt;
  if (state.scene === 'play') {
    const wasLanding = f.phase === 'landing';
    const tickingClock = f.phase !== 'landing';
    if (tickingClock) state.clock += dt;
    updateFishing(state, f, dt, input, rng, ctxFx);
    audio.music(dt, state.nightness);
    if (!wasLanding && f.phase === 'landing') {
      audio.catchJingle(f.landed.fish.rarity);
      setTimeout(() => audio.coin(), 350);
    }
    endDayIfDone();
  } else {
    audio.music(dt, state.nightness);
  }
}

function draw() {
  const hour = hourOf(state);
  const time = state.time;
  const glow = state.nightness;
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake * 10, (Math.random() - 0.5) * state.shake * 10);
  drawSky(ctx, scene, hour, time);
  drawWater(ctx, scene, hour, time);
  drawSeabed(ctx, scene, hour, time);
  drawAmbientFish(ctx, scene, hour, time);
  fx.drawUnderwater(ctx);
  const spotDepth = f.hookX ? (SPOTS.find((s) => f.hookX >= s.from && f.hookX < s.to) ?? SPOTS[2]).depth : 80;
  drawUnderwaterRig(ctx, f, spotDepth, glow, time);
  drawPier(ctx, hour, time);
  drawSurfaceEdge(ctx, hour, time);
  drawAngler(ctx, f, state, time);
  const tip = drawRod(ctx, f);
  drawLine(ctx, f, tip, time);
  drawLandingFish(ctx, f, glow, time);
  drawAimGuide(ctx, f, state, time);
  fx.drawSurface(ctx);
  fx.drawOverlay(ctx);
  ctx.restore();

  ui.buttons = [];
  if (state.scene === 'play') drawPlayHud(ctx, state, f, glow, time);
  else if (state.scene === 'ledger') drawLedger(ctx, ui, state, time);
  else if (state.scene === 'shop') drawShop(ctx, ui, state);
  else if (state.scene === 'log') drawLog(ctx, ui, state, time);
  else drawTitle(ctx, ui, time);
  void SURFACE_Y;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.lanternfin = { state, f, step: (s = 1 / 60) => { update(s); draw(); endFrame(input); } };
