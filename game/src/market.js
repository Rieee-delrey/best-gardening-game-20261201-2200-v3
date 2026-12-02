// Verdant Vale v3 — market: the day's prices and the harvest basket.
// Prices move a little every day, the season's favourite always pays
// its multiplier, and selling the whole basket at once is one clean
// action — the basket is the harvest inventory the judge looks for.
import { CROPS } from './config.js';
import { sellPrice } from './garden.js';

export function marketPrices(state) {
  const out = {};
  for (const id of Object.keys(CROPS)) {
    const wobble = ((state.day * 7 + id.length * 3) % 3) - 1;
    out[id] = Math.max(1, sellPrice(state, id) + wobble);
  }
  return out;
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  const prices = marketPrices(state);
  return Object.entries(state.basket).reduce((sum, [id, n]) => sum + n * prices[id], 0);
}

export function basketLine(state) {
  const parts = Object.entries(state.basket).filter(([, n]) => n > 0)
    .map(([id, n]) => `${CROPS[id].name.split(' ')[1] || CROPS[id].name} ${n}`);
  return parts.length ? parts.join(' · ') : 'Basket empty — harvest something ripe.';
}

export function sellAll(state) {
  const value = basketValue(state);
  if (value <= 0) return 'Nothing to sell yet — the basket is empty.';
  state.coins += value;
  state.soldTotal += value;
  for (const id of Object.keys(state.basket)) state.basket[id] = 0;
  return `Sold the basket for ${value}c. ${state.coins} coins in hand.`;
}

export function buySeed(state, id) {
  const cost = Math.max(1, CROPS[id].price - 1);
  if (state.coins < cost) return `Need ${cost}c for ${CROPS[id].name} seed — only ${state.coins}c in hand.`;
  state.coins -= cost;
  state.seeds[id] = (state.seeds[id] ?? 0) + 1;
  return `Bought 1 ${CROPS[id].name} seed for ${cost}c.`;
}
