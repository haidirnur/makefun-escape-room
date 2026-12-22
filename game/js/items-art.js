// items-art.js — vector icons for the inventory bar and zoom panels.
// Every item the player can carry is drawn here, in the same brass-and-ink
// style as the room, so the inventory reads at a glance in a screenshot.

export function drawScrewdriver(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.7);
  // shaft + flat tip
  ctx.fillStyle = '#c8ccd0';
  ctx.fillRect(-s * 0.07, -s * 0.62, s * 0.14, s * 0.52);
  ctx.fillStyle = '#9aa4ac';
  ctx.fillRect(-s * 0.1, -s * 0.72, s * 0.2, s * 0.12);
  // collar
  ctx.fillStyle = '#8a6a34';
  ctx.fillRect(-s * 0.13, -s * 0.12, s * 0.26, s * 0.1);
  // red handle with grip ridges
  ctx.beginPath();
  ctx.roundRect(-s * 0.17, -s * 0.02, s * 0.34, s * 0.66, s * 0.14);
  ctx.fillStyle = '#b03a3a';
  ctx.fill();
  ctx.strokeStyle = '#6e1f1f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,200,190,0.55)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, s * (0.12 + i * 0.16));
    ctx.lineTo(s * 0.1, s * (0.12 + i * 0.16));
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBrassKey(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.5);
  ctx.strokeStyle = '#c9a45c';
  ctx.lineCap = 'round';
  // bow (ring) with wave stamp
  ctx.lineWidth = s * 0.13;
  ctx.beginPath();
  ctx.arc(-s * 0.34, 0, s * 0.26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a34';
  ctx.lineWidth = s * 0.05;
  ctx.beginPath();
  ctx.arc(-s * 0.42, s * 0.02, s * 0.09, Math.PI, 0);
  ctx.arc(-s * 0.25, s * 0.02, s * 0.09, Math.PI, 0);
  ctx.stroke();
  // shaft
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = s * 0.13;
  ctx.beginPath();
  ctx.moveTo(-s * 0.1, 0);
  ctx.lineTo(s * 0.58, 0);
  ctx.stroke();
  // collar + teeth
  ctx.lineWidth = s * 0.2;
  ctx.beginPath();
  ctx.moveTo(s * 0.18, -s * 0.12);
  ctx.lineTo(s * 0.18, s * 0.12);
  ctx.stroke();
  ctx.lineWidth = s * 0.11;
  ctx.beginPath();
  ctx.moveTo(s * 0.42, 0); ctx.lineTo(s * 0.42, s * 0.24);
  ctx.moveTo(s * 0.58, 0); ctx.lineTo(s * 0.58, s * 0.32);
  ctx.stroke();
  ctx.restore();
}

export function drawNote(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);
  ctx.beginPath();
  ctx.roundRect(-s * 0.42, -s * 0.52, s * 0.84, s * 1.04, 4);
  ctx.fillStyle = '#e6d9b8';
  ctx.fill();
  ctx.strokeStyle = '#9a855c';
  ctx.lineWidth = 2;
  ctx.stroke();
  // folded corner
  ctx.beginPath();
  ctx.moveTo(s * 0.42, -s * 0.52);
  ctx.lineTo(s * 0.42, -s * 0.3);
  ctx.lineTo(s * 0.2, -s * 0.52);
  ctx.closePath();
  ctx.fillStyle = '#cbb98e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,44,24,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const w = s * (0.62 - (i % 3) * 0.12);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.3 + i * s * 0.17);
    ctx.lineTo(-s * 0.3 + w, -s * 0.3 + i * s * 0.17);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFuse(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.35);
  // metal end caps
  ctx.fillStyle = '#b8bcc0';
  ctx.fillRect(-s * 0.62, -s * 0.17, s * 0.18, s * 0.34);
  ctx.fillRect(s * 0.44, -s * 0.17, s * 0.18, s * 0.34);
  ctx.strokeStyle = '#6a7076';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-s * 0.62, -s * 0.17, s * 0.18, s * 0.34);
  ctx.strokeRect(s * 0.44, -s * 0.17, s * 0.18, s * 0.34);
  // ceramic body
  ctx.beginPath();
  ctx.roundRect(-s * 0.46, -s * 0.24, s * 0.92, s * 0.48, s * 0.16);
  ctx.fillStyle = '#e8e2d2';
  ctx.fill();
  ctx.strokeStyle = '#8a8272';
  ctx.lineWidth = 2;
  ctx.stroke();
  // the bright unbroken wire, seen through a glass window
  ctx.beginPath();
  ctx.roundRect(-s * 0.34, -s * 0.11, s * 0.68, s * 0.22, s * 0.1);
  ctx.fillStyle = 'rgba(160,200,215,0.5)';
  ctx.fill();
  ctx.strokeStyle = '#c96a2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, 0);
  ctx.lineTo(s * 0.34, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawOilJar(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  // jar body
  ctx.beginPath();
  ctx.roundRect(-s * 0.34, -s * 0.28, s * 0.68, s * 0.82, s * 0.16);
  ctx.fillStyle = 'rgba(190,140,50,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#7a5c1e';
  ctx.lineWidth = 2;
  ctx.stroke();
  // oil level + highlight
  ctx.fillStyle = 'rgba(240,200,110,0.55)';
  ctx.fillRect(-s * 0.28, -s * 0.05, s * 0.56, s * 0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-s * 0.24, -s * 0.2, s * 0.1, s * 0.62);
  // neck + cork
  ctx.fillStyle = 'rgba(190,140,50,0.9)';
  ctx.fillRect(-s * 0.15, -s * 0.44, s * 0.3, s * 0.18);
  ctx.beginPath();
  ctx.roundRect(-s * 0.17, -s * 0.62, s * 0.34, s * 0.22, 4);
  ctx.fillStyle = '#a8895a';
  ctx.fill();
  ctx.strokeStyle = '#6d5636';
  ctx.stroke();
  ctx.restore();
}

const ICONS = {
  screwdriver: drawScrewdriver,
  brassKey: drawBrassKey,
  keeperNote: drawNote,
  fuse: drawFuse,
  lampOil: drawOilJar,
};

export function drawItemIcon(ctx, item, cx, cy, size) {
  const draw = ICONS[item];
  if (draw) draw(ctx, cx, cy, size);
}
