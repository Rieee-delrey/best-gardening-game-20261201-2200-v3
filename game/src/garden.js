// Verdant Vale v3 — garden rules: planting, watering, the night's
// growth, harvest, and the soil that carries between days. A crop grows
// overnight only when its soil is wet and rich; a dry plot stalls and a
// poor plot creeps. Rain waters free, heat dries the beds out, sprinklers
// water their neighbours every night, and scarecrows keep the aphids off.
import { CROPS, MOISTURE_MAX, FERTILITY_MAX, WEATHERS, TOTAL_DAYS, DAYS_PER_SEASON } from './config.js';
import { isRipe, seasonOf } from './state.js';

export function sellPrice(state, cropId) {
  const season = seasonOf(state.day);
  const base = CROPS[cropId].price;
  return season.fav === cropId ? base * season.mult : base;
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (plot.crop || plot.sprinkler || plot.scarecrow || plot.beehive) return 'That plot is taken.';
  const id = state.seed;
  if ((state.seeds[id] ?? 0) <= 0) return `No ${CROPS[id].name} seeds left — BUY more.`;
  state.seeds[id] -= 1;
  plot.crop = id; plot.progress = 0; plot.aphids = false;
  return `${CROPS[id].name} planted. Water it tonight and it will grow.`;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) return 'Nothing to water here — plant a seed first.';
  plot.moisture = MOISTURE_MAX;
  return `${CROPS[plot.crop].name} watered. Wet soil grows overnight.`;
}

export function compostPlot(state, index) {
  const plot = state.plots[index];
  if (plot.fertility >= FERTILITY_MAX) return 'This soil is already rich.';
  plot.fertility = Math.min(FERTILITY_MAX, plot.fertility + 2);
  return 'Compost dug in. Rich soil feeds every crop on this plot.';
}

export function shovelPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop && !plot.sprinkler && !plot.scarecrow && !plot.beehive) return 'Nothing to clear here.';
  plot.crop = null; plot.progress = 0; plot.sprinkler = false; plot.scarecrow = false; plot.beehive = false;
  return 'Plot cleared, ready for a new planting.';
}

export function placeTool(state, index, kind) {
  const plot = state.plots[index];
  if (plot.crop || plot.sprinkler || plot.scarecrow || plot.beehive) return 'That plot is taken.';
  plot[kind] = true;
  return kind === 'sprinkler' ? 'Sprinkler placed. It waters its neighbours every night.'
    : kind === 'scarecrow' ? 'Scarecrow up. No aphids will touch this bed.'
    : 'Beehive placed. Flowering crops nearby pay honey each night.';
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) return 'Nothing grows here yet.';
  if (!isRipe(plot)) return `${CROPS[plot.crop].name} is not ripe yet — ${plot.progress}/${CROPS[plot.crop].nights} nights.`;
  const id = plot.crop;
  state.basket[id] = (state.basket[id] ?? 0) + 1;
  state.harvestedToday += 1;
  state.streak += 1;
  plot.crop = null; plot.progress = 0; plot.aphids = false;
  const bonus = state.streak === 3 ? 5 : state.streak === 6 ? 12 : state.streak === 9 ? 20 : 0;
  if (bonus) state.coins += bonus;
  for (const o of state.orders) {
    if (!o.paid && o.crop === id && o.got < o.need) o.got += 1;
  }
  return bonus
    ? `${CROPS[id].name} harvested! Streak ${state.streak} pays a ${bonus}c bonus.`
    : `${CROPS[id].name} harvested into the basket.`;
}

function neighbours(index) {
  const out = [];
  const bed = Math.floor(index / 6), col = index % 6;
  for (const dc of [-1, 1]) {
    const c = col + dc;
    if (c >= 0 && c < 6) out.push(bed * 6 + c);
  }
  return out;
}

// One night passes: sprinklers water, bees pay honey, crops grow on wet
// rich soil, aphids strike unguarded beds, the weather dries or wets.
export function endDay(state) {
  if (state.day >= TOTAL_DAYS) return 'The 28-day year is done. Your garden keeps its story.';
  const w = WEATHERS[state.weatherToday];
  for (const plot of state.plots) {
    if (plot.sprinkler) {
      for (const n of neighbours(state.plots.indexOf(plot))) state.plots[n].moisture = MOISTURE_MAX;
      plot.moisture = MOISTURE_MAX;
    }
  }
  let honey = 0;
  for (const plot of state.plots) {
    if (!plot.beehive) continue;
    for (const n of [...neighbours(state.plots.indexOf(plot)), state.plots.indexOf(plot)]) {
      const p = state.plots[n];
      if (p.crop && CROPS[p.crop].nights >= 3 && p.progress >= 1) honey += 2;
    }
  }
  if (honey) state.honey += honey;
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (plot.crop) {
      const wet = plot.moisture > 0;
      const rich = plot.fertility >= 3;
      if (wet && rich) plot.progress += 1;
      else if (wet || rich) plot.progress += plot.progress < 1 ? 1 : 0;
      if (!plot.scarecrow && !state.plots.slice(Math.floor(i / 6) * 6, Math.floor(i / 6) * 6 + 6).some((p) => p.scarecrow)) {
        if ((i * 7 + state.day) % 11 === 0) plot.aphids = true;
      }
      if (plot.aphids) plot.progress = Math.max(0, plot.progress - 1);
    }
    plot.moisture = Math.max(0, Math.min(MOISTURE_MAX, plot.moisture + w.dries * -1 + (plot.sprinkler ? 1 : 0)));
    plot.moisture = Math.max(0, plot.moisture);
  }
  state.day += 1;
  state.streak = 0;
  state.harvestedToday = 0;
  const idx = (state.day - 1) % state.weather.length;
  state.weatherToday = state.weather[idx];
  state.forecast = [1, 2, 3].map((k) => state.weather[(idx + k) % state.weather.length]);
  const season = seasonOf(state.day);
  state.message = state.day % DAYS_PER_SEASON === 1
    ? `${season.name} begins — ${season.blurb}.`
    : `Day ${state.day}. ${WEATHERS[state.weatherToday].label} today${honey ? `, bees paid ${honey} honey` : ''}.`;
  return state.message;
}
