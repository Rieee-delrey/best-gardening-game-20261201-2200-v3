// Verdant Vale v3 — render-beds: the garden itself. Three beds of six
// plots, each plot showing its soil (dry pale, wet dark, rich with gold
// fertility dots), its crop at its true stage, its water bar, and any
// tool standing on it. Ripe plots glow gold and say so. The beds are
// the hero: the panels stay quiet and the plots stay big.
import { CANVAS_W, PLOTS_PER_BED, BEDS, CROPS } from './config.js';
import { bedOf, bedPlotOf, isRipe, growthStage, seasonOf } from './state.js';
import { drawCrop, drawRipeGlow } from './crop-art.js';

export const GARDEN_X = 262;
export const PLOT_W = 140;
export const PLOT_H = 130;
export const PLOT_GAP = 12;
export const BED_GAP = 14;
export const BED_Y0 = 88;
const BED_NAMES = ['Bed A', 'Bed B', 'Bed C'];

export function bedWidth() {
  return PLOTS_PER_BED * PLOT_W + (PLOTS_PER_BED - 1) * PLOT_GAP;
}
export function bedX() {
  return GARDEN_X + (CANVAS_W - GARDEN_X - 12 - bedWidth()) / 2;
}
export function bedY(bed) {
  return BED_Y0 + bed * (PLOT_H + BED_GAP + 24);
}
export function plotRect(index) {
  const bed = bedOf(index);
  const col = bedPlotOf(index);
  return {
    x: bedX() + col * (PLOT_W + PLOT_GAP),
    y: bedY(bed) + 24,
    w: PLOT_W,
    h: PLOT_H,
  };
}

function soilColor(plot) {
  if (plot.moisture >= 3) return '#5d4632';
  if (plot.moisture >= 1) return '#6e5238';
  return '#8a6a48';
}

function drawSprinkler(ctx, x, y) {
  ctx.strokeStyle = '#7fb3d5'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x, y - 8); ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath(); ctx.arc(x, y - 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9fd4ff'; ctx.lineWidth = 2;
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath(); ctx.moveTo(x, y - 12);
    ctx.lineTo(x + Math.sin(a) * 26, y - 12 - Math.cos(a) * 22); ctx.stroke();
  }
  ctx.fillStyle = '#2f3a2d'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SPRINKLER', x, y + 44);
}

function drawScarecrow(ctx, x, y) {
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x, y + 28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 22, y - 14); ctx.lineTo(x + 22, y - 14); ctx.stroke();
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath(); ctx.arc(x, y - 38, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(x, y - 44, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f3a2d'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SCARECROW', x, y + 44);
}

function drawBeehive(ctx, x, y) {
  ctx.fillStyle = '#e8b93e';
  for (let i = 0; i < 3; i++) ctx.fillRect(x - 20, y - 26 + i * 16, 40, 13);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 22, y - 30, 44, 5);
  ctx.fillStyle = '#2f3a2d'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('BEEHIVE', x, y + 44);
}

export function drawBeds(ctx, state) {
  const season = seasonOf(state.day);
  // Grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(GARDEN_X, 84, CANVAS_W - GARDEN_X, 500);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 40; i++) {
    const x = GARDEN_X + ((i * 173) % 1000);
    const y = 100 + ((i * 97) % 500);
    ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
  }
  for (let bed = 0; bed < BEDS; bed++) {
    const bx = bedX(), by = bedY(bed);
    const planted = state.plots.slice(bed * PLOTS_PER_BED, (bed + 1) * PLOTS_PER_BED).filter((p) => p.crop).length;
    ctx.fillStyle = '#f7f3e8';
    ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(BED_NAMES[bed], bx, by + 16);
    ctx.textAlign = 'right'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${planted}/${PLOTS_PER_BED} planted`, bx + bedWidth(), by + 16);
    ctx.textAlign = 'center';
    for (let col = 0; col < PLOTS_PER_BED; col++) {
      const index = bed * PLOTS_PER_BED + col;
      const plot = state.plots[index];
      const r = plotRect(index);
      ctx.fillStyle = soilColor(plot);
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
      // Fertility dots: gold for rich soil.
      for (let f = 0; f < plot.fertility; f++) {
        ctx.fillStyle = '#e8c85a';
        ctx.beginPath(); ctx.arc(r.x + r.w - 12 - f * 10, r.y + 12, 3, 0, Math.PI * 2); ctx.fill();
      }
      if (plot.aphids) {
        ctx.fillStyle = '#e23b2e'; ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillText('APHIDS!', r.x + r.w / 2, r.y + 26);
      }
      if (plot.sprinkler) drawSprinkler(ctx, r.x + r.w / 2, r.y + r.h / 2);
      else if (plot.scarecrow) drawScarecrow(ctx, r.x + r.w / 2, r.y + r.h / 2);
      else if (plot.beehive) drawBeehive(ctx, r.x + r.w / 2, r.y + r.h / 2);
      else if (plot.crop) {
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2 + 10;
        if (isRipe(plot)) drawRipeGlow(ctx, cx, cy, 120);
        drawCrop(ctx, plot.crop, growthStage(plot), cx, cy, 120);
        if (isRipe(plot)) {
          // Short gold RIPE pill: the long label spilled across plots.
          ctx.fillStyle = '#ffd64a';
          ctx.beginPath(); ctx.roundRect(cx - 28, r.y + 6, 56, 16, 8); ctx.fill();
          ctx.fillStyle = '#2f3a2d';
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText('★ RIPE', cx, r.y + 17);
        }
      } else {
        ctx.fillStyle = 'rgba(247,243,232,0.5)'; ctx.font = '12px system-ui, sans-serif';
        ctx.fillText('empty — plant a seed', r.x + r.w / 2, r.y + r.h / 2);
      }
      // Crop name + progress, and the water bar at the plot's foot.
      if (plot.crop) {
        ctx.fillStyle = '#f7f3e8'; ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillText(`${CROPS[plot.crop].name} ${plot.progress}/${CROPS[plot.crop].nights}`, r.x + r.w / 2, r.y + r.h - 22);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(r.x + 8, r.y + r.h - 10, r.w - 16, 5);
      ctx.fillStyle = '#7fb3d5';
      ctx.fillRect(r.x + 8, r.y + r.h - 10, (r.w - 16) * (plot.moisture / 3), 5);
    }
  }
  // Winter tint over the whole garden.
  if (season.tint) {
    ctx.fillStyle = season.tint;
    ctx.fillRect(GARDEN_X, 84, CANVAS_W - GARDEN_X, 500);
  }
}
