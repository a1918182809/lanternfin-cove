// Every sound is synthesised with the Web Audio API: no sample files, no network.

export function createAudio() {
  let ac = null;
  let master = null;
  let muted = false;
  let hum = null;
  let lastTick = 0;
  let musicTimer = 0;
  let musicStep = 0;
  let noiseBuffer = null;

  const SCALE = [0, 3, 5, 7, 10];

  function ensure() {
    if (ac) return true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    ac = new Ctx();
    master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(ac.destination);
    const len = ac.sampleRate * 2;
    noiseBuffer = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slideTo = null) {
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function noise(dur, from, to, vol = 0.2, type = 'bandpass') {
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t0);
    f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      if (ensure() && ac.state === 'suspended') ac.resume();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.55;
      return muted;
    },
    isMuted: () => muted,
    cast() {
      noise(0.5, 500, 3200, 0.16);
    },
    splash() {
      noise(0.45, 1800, 300, 0.22);
      tone(180, 0.2, 'sine', 0.12, 0, 90);
    },
    nibble() {
      tone(880, 0.08, 'triangle', 0.08);
    },
    bite() {
      tone(988, 0.12, 'square', 0.1);
      tone(1318, 0.18, 'square', 0.1, 0.09);
    },
    hook() {
      noise(0.25, 2400, 600, 0.2);
      tone(220, 0.25, 'sawtooth', 0.1, 0, 440);
    },
    tension(level, reeling) {
      if (!ac || muted) return;
      if (!hum) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'triangle';
        g.gain.value = 0;
        o.connect(g).connect(master);
        o.start();
        hum = { o, g };
      }
      const t = ac.currentTime;
      hum.o.frequency.setTargetAtTime(150 + level * 520, t, 0.05);
      hum.g.gain.setTargetAtTime(0.03 + level * level * 0.1, t, 0.05);
      if (reeling && t - lastTick > 0.09) {
        lastTick = t;
        tone(1400 + level * 500, 0.03, 'square', 0.035);
      }
    },
    stopTension() {
      if (hum && ac) hum.g.gain.setTargetAtTime(0, ac.currentTime, 0.04);
    },
    snap() {
      noise(0.2, 6000, 900, 0.3, 'highpass');
      tone(300, 0.3, 'sawtooth', 0.12, 0, 60);
    },
    lose() {
      tone(392, 0.2, 'triangle', 0.12);
      tone(294, 0.35, 'triangle', 0.12, 0.16);
    },
    catchJingle(rarity) {
      const base = 523;
      [0, 4, 7, 12, 16].slice(0, 3 + Math.min(2, rarity)).forEach((semi, i) => {
        tone(base * Math.pow(2, semi / 12), 0.28, 'triangle', 0.14, i * 0.09);
      });
    },
    coin() {
      tone(1568, 0.08, 'square', 0.07);
      tone(2093, 0.16, 'square', 0.07, 0.07);
    },
    click() {
      tone(660, 0.05, 'triangle', 0.08);
    },
    // A slow pentatonic drift: tempo and register follow the light.
    music(dt, nightness) {
      if (!ac || muted) return;
      musicTimer -= dt;
      if (musicTimer > 0) return;
      musicTimer = 1.25 + nightness * 0.7;
      musicStep += 1;
      const root = 174.6 * (nightness > 0.5 ? 0.75 : 1);
      const note = SCALE[(musicStep * 3 + (musicStep >> 2)) % SCALE.length];
      tone(root * Math.pow(2, note / 12), 1.6, 'sine', 0.045);
      if (musicStep % 4 === 0) tone(root * 0.5, 2.6, 'triangle', 0.04);
      if (musicStep % 8 === 5) tone(root * 2 * Math.pow(2, SCALE[musicStep % 5] / 12), 1.2, 'sine', 0.03);
    },
  };
}
