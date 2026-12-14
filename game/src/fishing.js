// The fishing loop: aim, cast, wait, bite, hook, fight the line, land or lose the fish.

import { FISH, SPOTS, SURFACE_Y, PIER } from './config.js';
import { gearOf, priceCatch, recordCatch } from './economy.js';
import { hourOf, periodOf, pushFeed } from './state.js';

const MIN_CAST_X = 280;
const BITE_WINDOW = 1.15;
const SLACK_ESCAPE = 2.4;

export function createFishing() {
  return {
    phase: 'idle',
    t: 0,
    aimX: 560,
    hookX: 0,
    bobberY: SURFACE_Y,
    dip: 0,
    waitLeft: 0,
    nibbleLeft: 0,
    fish: null,
    kg: 0,
    biteLeft: 0,
    dist: 1,
    tension: 0.4,
    mode: 'calm',
    modeLeft: 1.5,
    slack: 0,
    reeling: false,
    fishX: 0,
    fishY: 0,
    fishFacing: 1,
    thrash: 0,
    landed: null,
    message: '',
    messageLeft: 0,
  };
}

export function spotAt(x) {
  return SPOTS.find((s) => x >= s.from && x < s.to) ?? SPOTS[SPOTS.length - 1];
}

export function reachOf(state) {
  return gearOf(state).rod.reach;
}

export function castTarget(state, f) {
  return Math.max(MIN_CAST_X, Math.min(f.aimX, reachOf(state)));
}

// How eager the cove is to bite right now: the sum of species weights for this spot, hour and bait.
export function biteWeights(state, spot, bait) {
  const period = periodOf(hourOf(state)).id;
  return FISH.map((fish) => ({
    fish,
    weight: (fish.spots[spot.id] ?? 0) * fish.time[period] * (bait.likes[fish.tag] ?? 1),
  })).filter((w) => w.weight > 0);
}

function setMessage(f, text, seconds = 1.6) {
  f.message = text;
  f.messageLeft = seconds;
}

function scheduleBite(state, f, rng) {
  const { bait } = gearOf(state);
  const weights = biteWeights(state, spotAt(f.hookX), bait);
  const eagerness = Math.min(2.2, 0.5 + weights.reduce((sum, w) => sum + w.weight, 0));
  f.waitLeft = rng.range(2.4, 6.4) / (bait.attract * eagerness);
  f.nibbleLeft = Math.max(0.5, f.waitLeft - rng.range(0.7, 1.4));
}

function rollFish(state, f, rng) {
  const { bait } = gearOf(state);
  const pick = rng.weighted(biteWeights(state, spotAt(f.hookX), bait), (w) => w.weight);
  const fish = pick ? pick.fish : FISH[0];
  const [lo, hi] = fish.kg;
  f.fish = fish;
  f.kg = Math.round((lo + (hi - lo) * Math.pow(rng(), 1.7)) * 10) / 10;
}

export function startCast(state, f, rng, ctx) {
  f.hookX = castTarget(state, f);
  f.phase = 'casting';
  f.t = 0;
  f.dip = 0;
  ctx.audio.cast();
  scheduleBite(state, f, rng);
}

export function forceBite(state, f, rng, fishId) {
  rollFish(state, f, rng);
  if (fishId) {
    f.fish = FISH.find((x) => x.id === fishId);
    f.kg = Math.round(((f.fish.kg[0] + f.fish.kg[1]) / 2) * 10) / 10;
  }
  f.phase = 'bite';
  f.biteLeft = BITE_WINDOW;
  f.t = 0;
}

export function startFight(state, f, rng, ctx) {
  f.phase = 'fight';
  f.t = 0;
  f.dist = 0.92;
  f.tension = 0.42;
  f.mode = 'calm';
  f.modeLeft = rng.range(1.0, 1.8);
  f.slack = 0;
  f.thrash = 0;
  f.fishFacing = 1;
  ctx.audio.hook();
  ctx.fx.splash(f.hookX, SURFACE_Y, 14);
  state.shake = 0.35;
}

export function fishPosition(f) {
  const startX = PIER.tipX + 40;
  const x = startX + (f.hookX - startX) * f.dist;
  const spot = spotAt(f.hookX);
  const y = SURFACE_Y + spot.depth * (0.3 + 0.7 * f.dist) + Math.sin(f.t * 3.1) * 7 * (1 - f.thrash * 0.5);
  return { x, y };
}

function nextMode(f, rng) {
  const pull = f.fish.pull;
  if (f.mode === 'calm') {
    f.mode = 'warn';
    f.modeLeft = 0.5;
  } else if (f.mode === 'warn') {
    f.mode = 'surge';
    f.modeLeft = rng.range(0.9, 1.4) * (0.7 + pull * 0.6);
  } else {
    f.mode = 'calm';
    f.modeLeft = rng.range(1.4, 2.6) * (1.5 - pull * 0.5);
  }
}

function updateFight(state, f, dt, input, rng, ctx) {
  const { rod, line } = gearOf(state);
  const pull = f.fish.pull;
  const strength = Math.pow(line.strength, 0.75);
  f.reeling = input.down;
  f.t += dt;
  f.modeLeft -= dt;
  if (f.modeLeft <= 0) nextMode(f, rng);

  const surging = f.mode === 'surge';
  const tired = 0.55 + 0.45 * f.dist;
  let dTension = f.reeling ? 0.46 : -0.72;
  if (surging) dTension += (0.55 + 0.75 * pull) * tired;
  if (f.mode === 'warn') dTension += 0.12;
  f.tension = Math.max(0, f.tension + (dTension * dt) / (surging && f.reeling ? strength : Math.sqrt(strength)));

  const inZone = f.tension > 0.3 && f.tension < 0.84;
  if (f.reeling && !surging) {
    const zone = inZone ? 1 : 0.45;
    f.dist -= 0.2 * rod.reel * (1.25 - 0.55 * pull) * zone * dt;
  }
  if (surging) f.dist += 0.045 * pull * dt;
  if (f.tension < 0.1 && !f.reeling) f.slack += dt;
  else f.slack = Math.max(0, f.slack - dt * 0.8);
  if (f.slack > 0.6) f.dist += 0.03 * dt;
  f.dist = Math.min(1, f.dist);

  f.thrash += ((surging ? 1 : 0) - f.thrash) * Math.min(1, dt * 8);
  const pos = fishPosition(f);
  f.fishFacing = surging ? 1 : -1;
  f.fishX = pos.x;
  f.fishY = pos.y;
  ctx.audio.tension(f.tension, f.reeling);
  if (Math.random() < dt * 5 * f.thrash) ctx.fx.bubble(f.fishX, f.fishY);

  if (f.tension >= 1) return loseFish(state, f, 'The line snapped!', ctx, true);
  if (f.slack > SLACK_ESCAPE) return loseFish(state, f, `${f.fish.name} shook the hook`, ctx, false);
  if (f.dist <= 0) return landFish(state, f, ctx);
}

function loseFish(state, f, text, ctx, snapped) {
  f.phase = 'lost';
  f.t = 0;
  setMessage(f, text, 1.8);
  pushFeed(state, text, '#ff9a8a');
  ctx.audio.stopTension();
  if (snapped) {
    ctx.audio.snap();
    state.shake = 0.6;
  } else {
    ctx.audio.lose();
  }
}

function landFish(state, f, ctx) {
  const { value, trophy } = priceCatch(f.fish, f.kg);
  const firstTime = !state.log[f.fish.id];
  recordCatch(state, { fishId: f.fish.id, kg: f.kg, value, trophy, hour: hourOf(state), spot: spotAt(f.hookX).id });
  f.landed = { fish: f.fish, kg: f.kg, value, trophy, firstTime };
  f.phase = 'landing';
  f.t = 0;
  ctx.audio.stopTension();
  ctx.audio.splash();
  ctx.fx.splash(f.hookX, SURFACE_Y, 22);
  pushFeed(state, `${f.fish.name} ${f.kg.toFixed(1)} kg  +${value}`, trophy ? '#ffd166' : '#b8f2c9');
  ctx.fx.text(PIER.x + 40, 200, `+${value}`, trophy ? '#ffd166' : '#b8f2c9');
  if (f.fish.rarity >= 3 || trophy) ctx.fx.sparkle(PIER.x + 70, 190, trophy ? '#ffd166' : '#8fe0ff');
}

export function updateFishing(state, f, dt, input, rng, ctx) {
  f.t += f.phase === 'fight' ? 0 : dt;
  if (f.messageLeft > 0) f.messageLeft -= dt;
  f.dip = Math.max(0, f.dip - dt * 3);

  if (f.phase === 'idle') {
    if (input.keys.has('ArrowLeft')) f.aimX -= 260 * dt;
    if (input.keys.has('ArrowRight')) f.aimX += 260 * dt;
    if (input.mouseY > 120) f.aimX = Math.max(f.aimX - 600 * dt, Math.min(f.aimX + 600 * dt, input.mouseX));
    f.aimX = Math.max(MIN_CAST_X, Math.min(f.aimX, 940));
    if (input.pressed && input.mouseY > 40) startCast(state, f, rng, ctx);
    return;
  }

  if (f.phase === 'casting') {
    if (f.t >= 0.7) {
      f.phase = 'waiting';
      f.t = 0;
      f.dip = 1;
      ctx.audio.splash();
      ctx.fx.splash(f.hookX, SURFACE_Y, 8);
      ctx.fx.ripple(f.hookX);
    }
    return;
  }

  if (f.phase === 'waiting') {
    if (input.pressed) {
      f.phase = 'idle';
      return;
    }
    const before = f.waitLeft;
    f.waitLeft -= dt;
    if (before > f.nibbleLeft && f.waitLeft <= f.nibbleLeft) {
      f.dip = 0.5;
      ctx.audio.nibble();
      ctx.fx.ripple(f.hookX);
    }
    if (f.waitLeft <= 0) {
      rollFish(state, f, rng);
      f.phase = 'bite';
      f.biteLeft = BITE_WINDOW;
      f.t = 0;
      ctx.audio.bite();
      ctx.fx.ripple(f.hookX);
      ctx.fx.splash(f.hookX, SURFACE_Y, 6);
    }
    return;
  }

  if (f.phase === 'bite') {
    f.biteLeft -= dt;
    f.dip = 1;
    if (input.pressed) return startFight(state, f, rng, ctx);
    if (f.biteLeft <= 0) {
      setMessage(f, 'It slipped the bait', 1.4);
      f.phase = 'waiting';
      f.t = 0;
      scheduleBite(state, f, rng);
    }
    return;
  }

  if (f.phase === 'fight') return updateFight(state, f, dt, input, rng, ctx);

  if (f.phase === 'landing') {
    if (f.t > 2.8 || (f.t > 0.9 && input.pressed)) {
      f.phase = 'idle';
      f.landed = null;
    }
    return;
  }

  if (f.phase === 'lost' && f.t > 1.6) f.phase = 'idle';
}
