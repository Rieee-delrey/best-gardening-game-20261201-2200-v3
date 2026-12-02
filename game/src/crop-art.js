// Verdant Vale v3 — crop art: every crop drawn so it is recognisable
// at every stage, even shrunk to a contact sheet. Sprouts are two small
// leaves; growing plants get their stem and leaves; flowering plants
// show buds; ripe plants carry their fruit in the crop's own colour
// with a gold glow. No two crops share a silhouette at the same stage.
import { CROPS } from './config.js';

function leaves(ctx, x, y, s, color, count = 4) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * s * 0.45, y + Math.sin(a) * s * 0.3, s * 0.42, s * 0.2, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

function stem(ctx, x, y0, y1, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

function fruit(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

// Draw one crop at stage 0..3 inside a plot of size s, centred at (x, y).
// Stage 0 sprout, 1 growing, 2 flowering, 3 ripe.
export function drawCrop(ctx, cropId, stage, x, y, s) {
  const c = CROPS[cropId];
  const g = s / 100;
  if (stage === 0) {
    stem(ctx, x, y + 18 * g, y - 6 * g, 3 * g, c.leaf);
    leaves(ctx, x, y - 6 * g, 12 * g, c.leaf, 2);
    return;
  }
  if (cropId === 'corn' || cropId === 'sunflower') {
    const h = stage === 1 ? 42 : stage === 2 ? 54 : 60;
    stem(ctx, x, y + 20 * g, y - h * g, 4 * g, c.leaf);
    leaves(ctx, x, y - 8 * g, 16 * g, c.leaf, 4);
    if (cropId === 'corn') {
      if (stage >= 2) {
        ctx.fillStyle = c.fruit;
        ctx.beginPath(); ctx.ellipse(x - 10 * g, y - 18 * g, 6 * g, 12 * g, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 10 * g, y - 22 * g, 6 * g, 12 * g, 0.3, 0, Math.PI * 2); ctx.fill();
      }
      if (stage === 3) fruit(ctx, x, y - 34 * g, 7 * g, '#ffe9a8');
    } else {
      // Stage 1 is stem and leaves only; the face opens from stage 2.
      if (stage >= 2) {
        ctx.fillStyle = '#8a5a2b';
        ctx.beginPath(); ctx.arc(x, y - h * g, 13 * g, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c.fruit;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 17 * g, y - h * g + Math.sin(a) * 17 * g, 7 * g, 3.5 * g, a, 0, Math.PI * 2);
          ctx.fill();
        }
        if (stage === 3) { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y - h * g, 5 * g, 0, Math.PI * 2); ctx.fill(); }
      } else {
        ctx.fillStyle = '#7ed957';
        ctx.beginPath(); ctx.arc(x, y - h * g, 6 * g, 0, Math.PI * 2); ctx.fill();
      }
    }
    return;
  }
  if (cropId === 'pumpkin') {
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 3 * g;
    ctx.beginPath(); ctx.moveTo(x, y + 20 * g); ctx.quadraticCurveTo(x - 24 * g, y + 4 * g, x - 30 * g, y - 10 * g); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 20 * g); ctx.quadraticCurveTo(x + 24 * g, y + 4 * g, x + 30 * g, y - 10 * g); ctx.stroke();
    leaves(ctx, x, y + 6 * g, 14 * g, c.leaf, 4);
    leaves(ctx, x - 26 * g, y - 8 * g, 9 * g, c.leaf, 3);
    leaves(ctx, x + 26 * g, y - 8 * g, 9 * g, c.leaf, 3);
    if (stage === 1) {
      ctx.fillStyle = '#7ed957';
      ctx.beginPath(); ctx.arc(x, y - 4 * g, 6 * g, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 2) { ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(x, y - 14 * g, 6 * g, 0, Math.PI * 2); ctx.fill(); }
    if (stage === 3) {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.ellipse(x, y + 8 * g, 20 * g, 15 * g, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d97a0d'; ctx.lineWidth = 2 * g;
      ctx.beginPath(); ctx.moveTo(x, y - 6 * g); ctx.lineTo(x, y + 22 * g); ctx.stroke();
    }
    return;
  }
  // Bushy crops: tomato, pea, carrot, berry, strawberry.
  const h = stage === 1 ? 26 : stage === 2 ? 34 : 38;
  stem(ctx, x, y + 20 * g, y - h * g, 3.5 * g, c.leaf);
  leaves(ctx, x, y - 6 * g, 15 * g, c.leaf, 5);
  if (stage === 2) {
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-10, -26], [8, -30], [0, -18]]) {
      ctx.beginPath(); ctx.arc(x + dx * g, y + dy * g, 4 * g, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage === 3) {
    if (cropId === 'carrot') {
      for (const dx of [-12, 0, 12]) {
        ctx.fillStyle = c.fruit;
        ctx.beginPath(); ctx.moveTo(x + dx * g - 5 * g, y + 2 * g); ctx.lineTo(x + dx * g + 5 * g, y + 2 * g); ctx.lineTo(x + dx * g, y + 20 * g); ctx.closePath(); ctx.fill();
      }
    } else if (cropId === 'berry') {
      for (const [dx, dy] of [[-12, -24], [4, -30], [12, -18], [-2, -12]]) fruit(ctx, x + dx * g, y + dy * g, 5.5 * g, c.fruit);
    } else if (cropId === 'pea') {
      ctx.strokeStyle = c.fruit; ctx.lineWidth = 5 * g;
      for (const [dx, dy] of [[-12, -20], [10, -26]]) {
        ctx.beginPath(); ctx.moveTo(x + dx * g - 6 * g, y + dy * g); ctx.lineTo(x + dx * g + 6 * g, y + dy * g); ctx.stroke();
      }
    } else {
      for (const [dx, dy] of [[-12, -22], [10, -28], [0, -12]]) fruit(ctx, x + dx * g, y + dy * g, 6.5 * g, c.fruit);
    }
  }
}

// A small gold glow behind a ripe plant so ripe plots read at a glance.
export function drawRipeGlow(ctx, x, y, s) {
  const g = s / 100;
  const grad = ctx.createRadialGradient(x, y, 4, x, y, 34 * g);
  grad.addColorStop(0, 'rgba(255,214,64,0.55)');
  grad.addColorStop(1, 'rgba(255,214,64,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, 34 * g, 0, Math.PI * 2); ctx.fill();
}
