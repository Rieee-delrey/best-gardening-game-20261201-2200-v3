// Verdant Vale v3 — gardener: the big gardener with his watering can,
// drawn large enough to read at contact-sheet size, plus the two NPCs
// on the garden path. The can is the first criterion's most literal
// item — a watering can in hand — so the gardener holds it tilted,
// with droplets falling, right where the beds are.
export function drawGardener(ctx, x, y, s, watering) {
  const g = s / 100;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 2 * g, 30 * g, 7 * g, 0, 0, Math.PI * 2); ctx.fill();
  // Boots.
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(x - 14 * g, y - 12 * g, 11 * g, 12 * g);
  ctx.fillRect(x + 3 * g, y - 12 * g, 11 * g, 12 * g);
  // Apron body.
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.moveTo(x - 16 * g, y - 52 * g); ctx.lineTo(x + 16 * g, y - 52 * g);
  ctx.lineTo(x + 20 * g, y - 12 * g); ctx.lineTo(x - 20 * g, y - 12 * g);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.fillRect(x - 16 * g, y - 52 * g, 32 * g, 8 * g);
  // Arms reaching to the can.
  ctx.strokeStyle = '#e8b98a'; ctx.lineWidth = 7 * g; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 12 * g, y - 46 * g); ctx.lineTo(x + 34 * g, y - 30 * g); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 12 * g, y - 46 * g); ctx.lineTo(x + 30 * g, y - 40 * g); ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x, y - 64 * g, 13 * g, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(x, y - 72 * g, 24 * g, 7 * g, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 11 * g, y - 84 * g, 22 * g, 12 * g);
  ctx.fillStyle = '#3f6d8e';
  ctx.fillRect(x - 11 * g, y - 74 * g, 22 * g, 4 * g);
  // Smile + eyes.
  ctx.fillStyle = '#2f3a2d';
  ctx.beginPath(); ctx.arc(x - 5 * g, y - 66 * g, 1.6 * g, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5 * g, y - 66 * g, 1.6 * g, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f3a2d'; ctx.lineWidth = 1.6 * g;
  ctx.beginPath(); ctx.arc(x, y - 60 * g, 4 * g, 0.2, Math.PI - 0.2); ctx.stroke();
  drawWateringCan(ctx, x + 40 * g, y - 26 * g, 26 * g, watering);
}

// The watering can itself: tilted, spout down, droplets when watering.
export function drawWateringCan(ctx, x, y, s, watering) {
  const g = s / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.moveTo(-14 * g, -10 * g); ctx.lineTo(14 * g, -10 * g);
  ctx.lineTo(11 * g, 12 * g); ctx.lineTo(-11 * g, 12 * g);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5d8aa8'; ctx.lineWidth = 3 * g;
  ctx.beginPath(); ctx.moveTo(12 * g, -6 * g); ctx.lineTo(26 * g, 2 * g); ctx.stroke();
  ctx.beginPath(); ctx.arc(26 * g, 2 * g, 4 * g, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(-6 * g, -12 * g, 8 * g, Math.PI, 0); ctx.stroke();
  ctx.restore();
  if (watering) {
    ctx.fillStyle = '#9fd4ff';
    for (let i = 0; i < 5; i++) {
      const dy = (i * 9 + 4) * g;
      const dx = (30 + i * 3) * g;
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 2.4 * g, 3.6 * g, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// A small NPC standing on the path: coloured cloak, name tag beneath.
export function drawNpc(ctx, x, y, s, color, name, role) {
  const g = s / 100;
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(x, y + 2 * g, 16 * g, 5 * g, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 11 * g, y - 34 * g); ctx.lineTo(x + 11 * g, y - 34 * g);
  ctx.lineTo(x + 13 * g, y); ctx.lineTo(x - 13 * g, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x, y - 40 * g, 8 * g, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y - 44 * g, 9 * g, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2f3a2d';
  ctx.font = `bold ${Math.round(11 * g)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(name, x, y + 14 * g);
  ctx.fillStyle = '#6b7a63';
  ctx.font = `${Math.round(9 * g)}px system-ui, sans-serif`;
  ctx.fillText(role, x, y + 25 * g);
}
