// Verdant Vale v3 — render-hud: everything around the beds. The top
// bar with the 28-day season calendar, the weather and the coins; the
// side panel with tools, the seed inventory, the harvest basket, the
// sell button and the season ledger; the garden path with the big
// gardener and his watering can; and the bottom bar with the day's
// message, the villager orders and the end-day button. Geometry here is
// the single source of truth: input.js imports these same rects, so a
// click and its picture always agree.
import { CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, TOOLS, SEASONS } from './config.js';
import { seasonOf, dayInSeason, seasonIndex } from './state.js';
import { drawBeds, plotRect } from './render-beds.js';
import { drawGardener, drawNpc } from './gardener.js';
import { calendarCells, weatherLine, seasonLedger } from './seasons.js';
import { marketPrices, basketLine, basketCount, basketValue } from './market.js';
import { orderLine, villager } from './orders.js';

const INK = '#2f3a2d';
const CREAM = '#f7f3e8';
const PANEL = '#efe7d3';
const DARK = '#2f3a2d';

export const TOOL_Y0 = 108;
export const TOOL_STEP = 32;
export const SEED_Y0 = 272;
export const SEED_STEP = 40;
export const SELL_Y = 652;

export function toolRect(i) {
  const col = i % 2, row = Math.floor(i / 2);
  return { x: 12 + col * 114, y: TOOL_Y0 + row * TOOL_STEP, w: 110, h: 28 };
}
export function seedRect(i) {
  return { x: 12, y: SEED_Y0 + i * SEED_STEP, w: 226, h: 36 };
}
export function buyRect(i) {
  return { x: 196, y: SEED_Y0 + i * SEED_STEP + 5, w: 42, h: 26 };
}
export function sellRect() {
  return { x: 12, y: SELL_Y, w: 226, h: 30 };
}
export function endDayRect() {
  return { x: CANVAS_W - 218, y: 712, w: 200, h: 72 };
}
export function orderChipRect(i) {
  return { x: 262 + i * 268, y: 748, w: 256, h: 34 };
}
export function gardenerPos() {
  return { x: 700, y: 706 };
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = DARK;
  ctx.fillRect(0, 0, CANVAS_W, 84);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('VERDANT VALE', 12, 34);
  ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = '#c9d6b8';
  ctx.fillText('a gardening game', 12, 58);
  // 28-day calendar: two rows of 14, coloured by season, today gold.
  const cells = calendarCells(state.day);
  const cx0 = 268, cy0 = 10, cw = 16, ch = 13;
  const seasonColors = ['#8ecb7a', '#69a84f', '#c98a4b', '#aebfd0'];
  cells.forEach((c, i) => {
    const x = cx0 + (i % 14) * (cw + 2);
    const y = cy0 + Math.floor(i / 14) * (ch + 3);
    ctx.fillStyle = c.today ? '#ffd64a' : seasonColors[c.season];
    ctx.globalAlpha = c.past ? 0.45 : 1;
    ctx.fillRect(x, y, cw, ch);
    ctx.globalAlpha = 1;
    if (c.today) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x - 1, y - 1, cw + 2, ch + 2); }
  });
  const ledger = seasonLedger(state);
  ctx.fillStyle = CREAM; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(ledger.dayLabel, 520, 32);
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#c9d6b8';
  ctx.fillText(`${ledger.yearLabel} · favoured: ${CROPS[seasonOf(state.day).fav].name}`, 520, 56);
  const w = weatherLine(state);
  ctx.fillStyle = CREAM; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(w.today, 800, 32);
  ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#c9d6b8';
  ctx.fillText(w.next, 800, 56);
  ctx.fillStyle = '#ffd64a'; ctx.font = 'bold 24px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`${state.coins} coins`, CANVAS_W - 16, 34);
  ctx.fillStyle = '#e8b93e'; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(`honey ${state.honey}`, CANVAS_W - 16, 58);
  ctx.textAlign = 'left';
}

function drawSidePanel(ctx, state) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 84, 250, CANVAS_H - 84);
  ctx.fillStyle = INK; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('TOOLS', 12, 100);
  TOOLS.forEach((t, i) => {
    const r = toolRect(i);
    const sel = state.tool === t.id;
    ctx.fillStyle = sel ? DARK : '#fff';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 6); ctx.fill();
    ctx.fillStyle = sel ? CREAM : INK;
    ctx.font = `${sel ? 'bold ' : ''}13px system-ui, sans-serif`;
    ctx.fillText(`${t.key} ${t.name}`, r.x + 8, r.y + 19);
  });
  ctx.fillStyle = INK; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SEEDS — click to plant, BUY for +1', 12, 262);
  const prices = marketPrices(state);
  CROP_ORDER.forEach((id, i) => {
    const r = seedRect(i);
    const c = CROPS[id];
    const sel = state.seed === id;
    ctx.fillStyle = sel ? '#dcead0' : '#fff';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 6); ctx.fill();
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(r.x + 14, r.y + 18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(c.name, r.x + 28, r.y + 15);
    ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = '#5a6b52';
    ctx.fillText(`${c.nights} nights · ${prices[id]}c · have ${state.seeds[id]}`, r.x + 28, r.y + 30);
    const b = buyRect(i);
    ctx.fillStyle = '#2f6b3a';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BUY', b.x + b.w / 2, b.y + 18);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = INK; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('HARVEST BASKET', 12, 612);
  ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#3d4a38';
  const line = basketLine(state);
  ctx.fillText(line.length > 34 ? line.slice(0, 34) + '…' : line, 12, 632);
  ctx.fillText(`${basketCount(state)} crops · worth ${basketValue(state)}c`, 12, 648);
  const s = sellRect();
  ctx.fillStyle = DARK;
  ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 6); ctx.fill();
  ctx.fillStyle = CREAM; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SELL ALL', s.x + s.w / 2, s.y + 20);
  ctx.textAlign = 'left';
  // Season ledger: the choice, on the panel where the player decides.
  const ledger = seasonLedger(state);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.roundRect(12, 696, 226, 92, 8); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = INK; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('SEASON LEDGER', 22, 716);
  ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = '#3d4a38';
  ctx.fillText(ledger.now, 22, 734);
  ctx.fillText(ledger.next, 22, 750);
  ctx.fillStyle = '#2f6b3a'; ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(ledger.advice, 22, 770);
}

function drawPath(ctx, state, t) {
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(262, 584, CANVAS_W - 262, 128);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.ellipse(300 + i * 82, 630 + (i % 2) * 46, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawNpc(ctx, 420, 700, 70, '#c98a4b', 'Bram', 'seeds');
  const g = gardenerPos();
  drawGardener(ctx, g.x, g.y, 135, state.tool === 'water');
  drawNpc(ctx, 980, 700, 70, '#8e5fc0', 'Lila', 'orders');
  // Bees and butterflies drift over the garden.
  ctx.fillStyle = '#3d2b00';
  for (const b of state.bees) {
    const x = 300 + ((b.x * 900 + Math.sin(t / 900 + b.p) * 30) % 900);
    const y = 120 + ((b.y * 400 + Math.cos(t / 700 + b.p) * 20) % 400);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd64a';
    ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d2b00';
  }
  ctx.fillStyle = '#e2725b';
  for (const b of state.butterflies) {
    const x = 320 + ((b.x * 850 + Math.sin(t / 1100 + b.p) * 40) % 850);
    const y = 140 + ((b.y * 360 + Math.cos(t / 900 + b.p) * 26) % 360);
    ctx.beginPath(); ctx.ellipse(x, y, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(262, 712, CANVAS_W - 262, 88);
  ctx.fillStyle = INK; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(state.message, 274, 738);
  state.orders.forEach((o, i) => {
    const line = orderLine(o);
    const r = orderChipRect(i);
    ctx.fillStyle = o.paid ? '#dcead0' : '#fff';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = line.color; ctx.lineWidth = 2; ctx.stroke();
    const w = o.paid ? 1 : o.got / o.need;
    ctx.fillStyle = line.color;
    ctx.fillRect(r.x + 8, r.y + r.h - 4, (r.w - 16) * w, 3);
    ctx.fillStyle = INK; ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`${line.villager}: ${line.crop} ${line.status}`, r.x + 10, r.y + 15);
    ctx.fillStyle = '#5a6b52'; ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`pays ${line.reward}c`, r.x + 10, r.y + 28);
  });
  const e = endDayRect();
  ctx.fillStyle = DARK;
  ctx.beginPath(); ctx.roundRect(e.x, e.y, e.w, e.h, 10); ctx.fill();
  ctx.fillStyle = CREAM; ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('END DAY →', e.x + e.w / 2, e.y + 32);
  ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#c9d6b8';
  ctx.fillText('grow the night away', e.x + e.w / 2, e.y + 54);
  ctx.textAlign = 'left';
}

export function render(ctx, state, t = 0) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawTopBar(ctx, state);
  drawSidePanel(ctx, state);
  drawBeds(ctx, state);
  drawPath(ctx, state, t);
  drawBottomBar(ctx, state);
}

export { plotRect };
