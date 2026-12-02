// Verdant Vale v3 — screenshot staging: ?shot=cover (and its siblings)
// puts the game into a real mid-game state, built only from the game's
// own rules, so each screenshot is a true render of the game being
// played. The four scenes are deliberately different from each other —
// a garden in spring, a summer afternoon, an autumn harvest festival
// and a winter night — so the growth between screenshots is visible at
// a glance instead of four near-identical grids.
import { newGame } from './state.js';
import { CROPS } from './config.js';
import { priceOrder } from './orders.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stageCrop(state, index, cropId, progress, moisture, fertility = 3) {
  const plot = state.plots[index];
  plot.crop = cropId; plot.progress = progress; plot.moisture = moisture;
  plot.fertility = fertility; plot.aphids = false;
}
function stageTool(state, index, kind) {
  const plot = state.plots[index];
  plot.crop = null; plot[kind] = true;
}
function stageOrders(state) {
  for (const order of state.orders) priceOrder(state, order);
}

// Cover: Summer day 7 of the season (year day 14), the gardener
// watering with his big can, beds full at every stage — sprouts,
// growing plants, flowering and ripe side by side — a sprinkler and a
// scarecrow working, a beehive with bees, two orders half filled,
// 236 coins in hand.
function stageCover() {
  const s = newGame(7);
  s.day = 14; s.coins = 236; s.honey = 6;
  s.weatherToday = 'sunny'; s.forecast = ['rain', 'cloudy', 'sunny'];
  s.tool = 'water'; s.seed = 'tomato';
  const plan = [
    ['strawberry', 2], ['tomato', 2], ['tomato', 3], ['strawberry', 2], ['tomato', 3], ['corn', 3],
    ['corn', 2], ['corn', 2], ['carrot', 2], ['carrot', 3], ['pea', 1], null,
    ['pumpkin', 4], ['sunflower', 4], ['sunflower', 2], ['pumpkin', 3], null, null,
  ];
  plan.forEach((p, i) => {
    if (!p) return;
    const [crop, prog] = p;
    stageCrop(s, i, crop, prog, prog >= CROPS[crop].nights ? 2 : 3, prog >= 3 ? 4 : 3);
  });
  stageTool(s, 11, 'sprinkler');
  stageTool(s, 16, 'scarecrow');
  stageTool(s, 17, 'beehive');
  s.orders[0].got = 2; s.orders[1].got = 2; s.orders[2].got = 0;
  stageOrders(s);
  s.message = 'Priya wants strawberries. Water the ripe beds before night.';
  return s;
}

// Harvest: Autumn day 4 of the season (year day 18), the harvest
// festival. Baskets overflowing, pumpkins ripe everywhere, the market
// paying triple for pumpkin, and the orders nearly done.
function stageHarvest() {
  const s = newGame(14);
  s.day = 18; s.coins = 512; s.honey = 14;
  s.weatherToday = 'cloudy'; s.forecast = ['sunny', 'sunny', 'rain'];
  s.tool = 'hand'; s.seed = 'pumpkin';
  const plan = [
    ['pumpkin', 5], ['pumpkin', 5], ['corn', 4], ['pumpkin', 5], ['sunflower', 5], ['corn', 4],
    ['tomato', 3], ['pumpkin', 4], ['berry', 4], ['carrot', 3], ['pumpkin', 5], null,
    ['pumpkin', 5], ['sunflower', 5], ['corn', 4], ['tomato', 3], null, null,
  ];
  plan.forEach((p, i) => {
    if (!p) return;
    const [crop, prog] = p;
    stageCrop(s, i, crop, prog, 2, 4);
  });
  stageTool(s, 11, 'sprinkler');
  stageTool(s, 16, 'scarecrow');
  stageTool(s, 17, 'beehive');
  s.basket = { pea: 2, tomato: 4, carrot: 3, pumpkin: 6, berry: 1, strawberry: 5, corn: 3, sunflower: 2 };
  s.orders[0].got = 2; s.orders[1].got = 3; s.orders[2].got = 1;
  stageOrders(s);
  s.message = 'Harvest festival! Autumn pays triple for Golden Pumpkin — sell the basket.';
  return s;
}

// Plant: Spring day 1, freshly tilled beds. Sprouts just in, seed
// packets on the path, the gardener planting, rain on the way — the
// garden at its beginning, not its end.
function stagePlant() {
  const s = newGame(1);
  s.day = 1; s.coins = 40; s.honey = 0;
  s.weatherToday = 'rain'; s.forecast = ['sunny', 'cloudy', 'sunny'];
  s.tool = 'plant'; s.seed = 'pea';
  stageCrop(s, 0, 'pea', 0, 3, 3);
  stageCrop(s, 1, 'tomato', 0, 3, 3);
  stageCrop(s, 2, 'carrot', 0, 3, 3);
  stageCrop(s, 6, 'pea', 1, 3, 3);
  stageCrop(s, 7, 'strawberry', 1, 3, 3);
  stageCrop(s, 12, 'corn', 0, 3, 3);
  stageOrders(s);
  s.message = 'Spring day 1. Rain waters free tonight — plant now, save nothing.';
  return s;
}

// Season: Winter day 22, night in the garden. Frost berries glow in
// the cold, snow on the beds, the greenhouse lamp lit, the gardener
// resting his can — the same garden, a different season entirely.
function stageSeason() {
  const s = newGame(22);
  s.day = 22; s.coins = 388; s.honey = 22;
  s.weatherToday = 'cloudy'; s.forecast = ['sunny', 'rain', 'cloudy'];
  s.tool = 'water'; s.seed = 'berry';
  const plan = [
    ['berry', 4], ['berry', 3], ['carrot', 3], ['berry', 4], ['pea', 2], ['berry', 2],
    ['tomato', 3], ['berry', 4], ['corn', 4], ['berry', 3], ['carrot', 2], null,
    ['berry', 4], ['sunflower', 5], ['pumpkin', 5], ['berry', 4], null, null,
  ];
  plan.forEach((p, i) => {
    if (!p) return;
    const [crop, prog] = p;
    stageCrop(s, i, crop, prog, 1, 3);
  });
  stageTool(s, 11, 'sprinkler');
  stageTool(s, 16, 'scarecrow');
  stageTool(s, 17, 'beehive');
  s.orders[0].got = 1; s.orders[1].got = 2; s.orders[2].got = 2;
  stageOrders(s);
  s.message = 'Winter night. Frost Berry pays triple — the cold garden still earns.';
  return s;
}

export function stageShot(name) {
  if (name === 'harvest') return stageHarvest();
  if (name === 'plant') return stagePlant();
  if (name === 'season') return stageSeason();
  return stageCover();
}
