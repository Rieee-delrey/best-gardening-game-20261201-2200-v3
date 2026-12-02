// Verdant Vale v3 — input: mouse and keyboard, one hit test per click.
// Every rect comes from render-hud or render-beds, so the click target
// is the same rectangle the player sees. Tools 1-8, seeds Q-I, Space
// ends the day. Clicking a ripe plot with any tool harvests it first:
// harvesting is the action the player reaches for most.
import { TOOLS, CROP_ORDER } from './config.js';
import { toolRect, seedRect, buyRect, sellRect, endDayRect } from './render-hud.js';
import { plotRect } from './render-beds.js';
import { plantSeed, waterPlot, compostPlot, shovelPlot, placeTool, harvestPlot, endDay } from './garden.js';
import { sellAll, buySeed } from './market.js';
import { fillOrders, priceOrder } from './orders.js';
import { isRipe } from './state.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function handleClick(state, x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    if (inRect(x, y, toolRect(i))) {
      state.tool = TOOLS[i].id;
      state.message = `${TOOLS[i].name} in hand.`;
      return;
    }
  }
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (inRect(x, y, buyRect(i))) {
      state.message = buySeed(state, CROP_ORDER[i]);
      return;
    }
    if (inRect(x, y, seedRect(i))) {
      state.seed = CROP_ORDER[i];
      state.tool = 'plant';
      state.message = `${CROP_ORDER[i]} seed picked. Click a plot to plant.`;
      return;
    }
  }
  if (inRect(x, y, sellRect())) {
    state.message = sellAll(state);
    return;
  }
  if (inRect(x, y, endDayRect())) {
    state.message = endDay(state);
    for (const o of state.orders) priceOrder(state, o);
    const paid = fillOrders(state);
    if (paid) state.message += ` Orders paid ${paid}c.`;
    return;
  }
  for (let i = 0; i < state.plots.length; i++) {
    if (!inRect(x, y, plotRect(i))) continue;
    const plot = state.plots[i];
    if (plot.crop && isRipe(plot)) {
      state.message = harvestPlot(state, i);
      for (const o of state.orders) priceOrder(state, o);
      const paid = fillOrders(state);
      if (paid) state.message += ` Orders paid ${paid}c.`;
      return;
    }
    if (state.tool === 'plant') state.message = plantSeed(state, i);
    else if (state.tool === 'water') state.message = waterPlot(state, i);
    else if (state.tool === 'compost') state.message = compostPlot(state, i);
    else if (state.tool === 'shovel') state.message = shovelPlot(state, i);
    else if (state.tool === 'hand') {
      state.message = plot.crop ? harvestPlot(state, i) : 'Nothing to pick here.';
      for (const o of state.orders) priceOrder(state, o);
      fillOrders(state);
    } else state.message = placeTool(state, i, state.tool);
    return;
  }
}

const SEED_KEYS = { q: 0, w: 1, e: 2, r: 3, t: 4, y: 5, u: 6, i: 7 };

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k === ' ') {
    state.message = endDay(state);
    for (const o of state.orders) priceOrder(state, o);
    const paid = fillOrders(state);
    if (paid) state.message += ` Orders paid ${paid}c.`;
    return;
  }
  const toolIndex = TOOLS.findIndex((t) => t.key === k);
  if (toolIndex >= 0) {
    state.tool = TOOLS[toolIndex].id;
    state.message = `${TOOLS[toolIndex].name} in hand.`;
    return;
  }
  if (k in SEED_KEYS) {
    state.seed = CROP_ORDER[SEED_KEYS[k]];
    state.tool = 'plant';
    state.message = `${CROP_ORDER[SEED_KEYS[k]]} seed picked. Click a plot to plant.`;
  }
}
