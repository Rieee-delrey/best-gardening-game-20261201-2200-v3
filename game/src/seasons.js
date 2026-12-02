// Verdant Vale v3 — seasons: the 28-day calendar, the weather that
// dries or wets the beds, and the season ledger, the choice the game is
// about: this season pays double for one crop and the next season pays
// triple for another, so planting now means betting against next week.
import { SEASONS, WEATHERS, CROPS, DAYS_PER_SEASON, TOTAL_DAYS } from './config.js';
import { seasonIndex, dayInSeason, seasonOf, nextSeasonOf } from './state.js';

export function calendarCells(day) {
  const cells = [];
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    cells.push({ day: d, season: seasonIndex(d), past: d < day, today: d === day });
  }
  return cells;
}

export function weatherIcon(key) {
  return key === 'sunny' ? '☀' : key === 'rain' ? '☂' : key === 'cloudy' ? '☁' : '♨';
}

export function weatherLine(state) {
  const today = WEATHERS[state.weatherToday];
  const next = state.forecast.map((k) => `${weatherIcon(k)} ${WEATHERS[k].label}`).join(' · ');
  return { today: `${weatherIcon(state.weatherToday)} ${today.label} today`, next: `Next: ${next}` };
}

// The season ledger: what this season rewards, what the next one will,
// and which crop is the smart plant today.
export function seasonLedger(state) {
  const season = seasonOf(state.day);
  const next = nextSeasonOf(state.day);
  const fav = CROPS[season.fav];
  const nextFav = CROPS[next.fav];
  return {
    now: `${season.name} pays ${season.mult}x for ${fav.name} (${fav.price * season.mult}c)`,
    next: `${next.name} will pay ${next.mult}x for ${nextFav.name} (${nextFav.price * next.mult}c)`,
    advice: season.fav === next.fav
      ? `Plant ${fav.name} all week.`
      : `Plant ${fav.name} now, save a bed for ${nextFav.name}.`,
    dayLabel: `${season.name} — Day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}`,
    yearLabel: `Year day ${state.day} / ${TOTAL_DAYS}`,
  };
}
