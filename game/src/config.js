// Verdant Vale v3 — config: every fixed fact about the garden.
// Eight crops on different schedules, eight tools, four seasons with a
// favourite crop each, a three-day weather forecast, and the market's
// prices. A crop's schedule is its whole game: fast peas pay little,
// slow pumpkins pay big, and the season's favourite pays double, so the
// real choice is what to plant now against what the season rewards.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const BEDS = 3;
export const PLOTS_PER_BED = 6;
export const TOTAL_DAYS = 28;
export const DAYS_PER_SEASON = 7;
export const FERTILITY_MAX = 5;
export const MOISTURE_MAX = 3;

export const SEASONS = [
  { id: 'spring', name: 'Spring', fav: 'pea', mult: 2, sky: '#8ecb7a', tint: null, blurb: 'Spring favours Sprout Pea' },
  { id: 'summer', name: 'Summer', fav: 'tomato', mult: 2, sky: '#69a84f', tint: null, blurb: 'Summer favours Sun Tomato' },
  { id: 'autumn', name: 'Autumn', fav: 'pumpkin', mult: 3, sky: '#c98a4b', tint: null, blurb: 'Autumn favours Golden Pumpkin x3' },
  { id: 'winter', name: 'Winter', fav: 'berry', mult: 3, sky: '#aebfd0', tint: 'rgba(174,191,208,0.28)', blurb: 'Winter favours Frost Berry x3' },
];

// Each crop: nights to ripen, base sell price, and the colours that make
// it recognisable at every stage, even shrunk to a contact sheet.
export const CROPS = {
  pea: { name: 'Sprout Pea', nights: 2, price: 3, leaf: '#4e9a3d', fruit: '#7ed957', stage: 'vine pods', icon: '🫛' },
  tomato: { name: 'Sun Tomato', nights: 3, price: 5, leaf: '#3f8a37', fruit: '#e23b2e', stage: 'red rounds', icon: '🍅' },
  carrot: { name: 'Moon Carrot', nights: 3, price: 6, leaf: '#5da24a', fruit: '#ff8c2e', stage: 'orange roots', icon: '🥕' },
  corn: { name: 'Tall Corn', nights: 4, price: 7, leaf: '#6fae4e', fruit: '#ffd23e', stage: 'yellow cobs', icon: '🌽' },
  berry: { name: 'Frost Berry', nights: 4, price: 8, leaf: '#3d6b8e', fruit: '#4a7de0', stage: 'blue clusters', icon: '🫐' },
  strawberry: { name: 'Red Strawberry', nights: 2, price: 4, leaf: '#4c9a44', fruit: '#ef2d4e', stage: 'red hearts', icon: '🍓' },
  sunflower: { name: 'Big Sunflower', nights: 5, price: 9, leaf: '#5c9a45', fruit: '#ffc93e', stage: 'yellow faces', icon: '🌻' },
  pumpkin: { name: 'Golden Pumpkin', nights: 5, price: 10, leaf: '#4a8a3d', fruit: '#ff9d1f', stage: 'orange orbs', icon: '🎃' },
};
export const CROP_ORDER = ['pea', 'tomato', 'carrot', 'pumpkin', 'berry', 'strawberry', 'corn', 'sunflower'];

export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1' },
  { id: 'water', name: 'Watering Can', key: '2' },
  { id: 'hand', name: 'Hand', key: '3' },
  { id: 'compost', name: 'Compost', key: '4' },
  { id: 'shovel', name: 'Shovel', key: '5' },
  { id: 'sprinkler', name: 'Sprinkler', key: '6' },
  { id: 'scarecrow', name: 'Scarecrow', key: '7' },
  { id: 'beehive', name: 'Beehive', key: '8' },
];

export const VILLAGERS = [
  { id: 'priya', name: 'Priya', color: '#e2725b', wants: ['strawberry', 'tomato'] },
  { id: 'tomas', name: 'Tomas', color: '#4a7de0', wants: ['tomato', 'corn'] },
  { id: 'lila', name: 'Lila', color: '#8e5fc0', wants: ['corn', 'pumpkin'] },
];

export const WEATHERS = {
  sunny: { label: 'Sunny', dries: 1 },
  rain: { label: 'Rain', dries: -2 },
  cloudy: { label: 'Cloudy', dries: 0 },
  heat: { label: 'Heatwave', dries: 2 },
};
