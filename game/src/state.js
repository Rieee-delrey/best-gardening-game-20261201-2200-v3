// Verdant Vale v3 — state: one game, one object, no hidden globals.
// A plot holds a crop, its growth, its water and its soil, so water and
// soil genuinely carry between days: a wet rich plot grows overnight,
// a dry poor one stalls. The day, the season and the weather all derive
// from the same counter, so the calendar on screen can never disagree
// with the garden.
import { BEDS, PLOTS_PER_BED, TOTAL_DAYS, DAYS_PER_SEASON, SEASONS, CROPS, VILLAGERS } from './config.js';

export function seasonIndex(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function seasonOf(day) {
  return SEASONS[seasonIndex(day)];
}
export function nextSeasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, seasonIndex(day) + 1)];
}
export function bedOf(index) {
  return Math.floor(index / PLOTS_PER_BED);
}
export function bedPlotOf(index) {
  return index % PLOTS_PER_BED;
}
export function isRipe(plot) {
  return !!plot.crop && plot.progress >= CROPS[plot.crop].nights;
}
export function growthStage(plot) {
  if (!plot.crop) return 0;
  const n = CROPS[plot.crop].nights;
  if (plot.progress >= n) return 3;
  if (plot.progress >= Math.ceil(n * 0.66)) return 2;
  if (plot.progress >= 1) return 1;
  return 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 20261201) {
  const rnd = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < BEDS * PLOTS_PER_BED; i++) {
    plots.push({ crop: null, progress: 0, moisture: 1, fertility: 3, aphids: false, sprinkler: false, scarecrow: false, beehive: false });
  }
  const seeds = {};
  for (const id of Object.keys(CROPS)) seeds[id] = 2;
  const basket = {};
  for (const id of Object.keys(CROPS)) basket[id] = 0;
  const orders = VILLAGERS.map((v, i) => ({
    villager: v.id, crop: v.wants[i % v.wants.length], need: 2 + i, got: 0, paid: false, reward: 0,
  }));
  const weather = ['sunny', 'rain', 'cloudy', 'sunny', 'heat', 'rain', 'cloudy'];
  return {
    day: 1, coins: 40, honey: 0, seeds, basket, plots, orders,
    tool: 'water', seed: 'tomato', message: 'Welcome to Verdant Vale. Plant a seed, water it, harvest when ripe.',
    weatherToday: weather[0], forecast: weather.slice(1, 4),
    streak: 0, harvestedToday: 0, soldTotal: 0, weather, rndSeed: seed,
    bees: Array.from({ length: 5 }, (_, i) => ({ x: rnd(), y: rnd(), p: i * 1.3 })),
    butterflies: Array.from({ length: 4 }, (_, i) => ({ x: rnd(), y: rnd(), p: i * 2.1 })),
  };
}
