// Verdant Vale v3 — main: boot the canvas, wire input, and paint the
// garden every frame. The ?shot= query picks one of the four staged
// scenes for screenshots; without it the player starts on Spring day 1.
// window.__vale exposes the state and the plot rects so a play-test can
// drive real clicks and read the game back.
import { CANVAS_W, CANVAS_H } from './config.js';
import { newGame } from './state.js';
import { render, plotRect } from './render-hud.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = shot ? stageShot(shot) : newGame();
window.__vale = { state, plotRect };

function frame(t) {
  render(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (CANVAS_W / r.width);
  const y = (e.clientY - r.top) * (CANVAS_H / r.height);
  const before = state.day;
  handleClick(state, x, y);
  if (state.day !== before) sfx('day');
  else if (/planted/.test(state.message)) sfx('plant');
  else if (/watered/.test(state.message)) sfx('water');
  else if (/harvested/.test(state.message)) sfx('harvest');
  else if (/Sold/.test(state.message)) sfx('sell');
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  handleKey(state, e.key);
});
