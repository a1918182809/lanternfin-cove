// Keyboard and mouse state, translated to the few actions the game understands.

import { W, H } from './config.js';

export function createInput(canvas) {
  const input = { mouseX: 520, mouseY: 300, down: false, pressed: false, released: false, keys: new Set(), taps: [], clicks: [] };

  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.down = true;
    input.pressed = true;
    input.clicks.push(p);
    e.preventDefault();
  });
  window.addEventListener('mouseup', () => {
    if (input.down) input.released = true;
    input.down = false;
  });
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    input.keys.add(e.code);
    input.taps.push(e.code);
    if (e.code === 'Space') {
      input.down = true;
      input.pressed = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
    if (e.code === 'Space') {
      input.down = false;
      input.released = true;
    }
  });
  window.addEventListener('blur', () => {
    input.down = false;
    input.keys.clear();
  });
  return input;
}

// Called once per frame after the game has read the edges.
export function endFrame(input) {
  input.pressed = false;
  input.released = false;
  input.taps.length = 0;
  input.clicks.length = 0;
}
