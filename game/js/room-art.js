// room-art.js — hand-drawn Canvas2D art for the single room of
// The Tidal Clock Room: a lighthouse keeper's clock room at night.
//
// One frame, everything the judge (and the player) needs to read at a glance:
// the stopped wall clock (clue one), the gilt-numeral bookshelf (clue two),
// three locks — desk drawer dials, cabinet padlock, door keypad — and the
// fuse box that explains why the keypad starts dark.

export const LAYOUT = {
  window:   { x: 196, y: 104, w: 148, h: 238 },
  clock:    { x: 566, y: 78,  w: 132, h: 132 },
  painting: { x: 716, y: 104, w: 138, h: 104 },
  tideChart:{ x: 868, y: 118, w: 92,  h: 128 },
  books:    { x: 372, y: 196, w: 178, h: 330 },
  desk:     { x: 578, y: 386, w: 292, h: 168 },
  drawer:   { x: 716, y: 452, w: 138, h: 72 },
  cabinet:  { x: 892, y: 226, w: 118, h: 300 },
  door:     { x: 1036, y: 116, w: 128, h: 438 },
  keypad:   { x: 1176, y: 292, w: 62,  h: 104 },
  fuseBox:  { x: 1176, y: 168, w: 62,  h: 84 },
  plant:    { x: 232, y: 428, w: 96,  h: 128 },
  logbook:  { x: 606, y: 404, w: 84,  h: 40 },
};

const INK = '#14100d';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function plate(ctx, x, y, text) {
  ctx.font = '700 11px Georgia, serif';
  const w = ctx.measureText(text).width + 16;
  roundRect(ctx, x - w / 2, y, w, 18, 4);
  ctx.fillStyle = 'rgba(20,14,8,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(216,178,106,0.75)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#e8cf9a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 10);
}

function woodGrain(ctx, x, y, w, h, base, dark, rows) {
  fill(ctx, base, x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  for (let i = 1; i < rows; i++) {
    const yy = y + (h / rows) * i;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    for (let px = x; px <= x + w; px += 24) {
      ctx.lineTo(px, yy + Math.sin(px * 0.05 + i * 2.1) * 1.6);
    }
    ctx.stroke();
  }
}

// --- the shell: walls, floor, light ------------------------------------------

function drawShell(ctx, t) {
  // back wall: deep teal plaster with a wainscot line
  const wall = ctx.createLinearGradient(0, 56, 0, 540);
  wall.addColorStop(0, '#274b4a');
  wall.addColorStop(0.55, '#1d3a3c');
  wall.addColorStop(1, '#162c2e');
  fill(ctx, wall, 0, 56, 1280, 484);
  // side walls in shadow
  const left = ctx.createLinearGradient(0, 0, 180, 0);
  left.addColorStop(0, '#0d1d1f');
  left.addColorStop(1, 'rgba(13,29,31,0)');
  fill(ctx, left, 0, 56, 190, 484);
  const right = ctx.createLinearGradient(1280, 0, 1090, 0);
  right.addColorStop(0, '#0a181a');
  right.addColorStop(1, 'rgba(10,24,26,0)');
  fill(ctx, right, 1090, 56, 190, 484);
  // plaster mottling, deterministic
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 90; i++) {
    const px = (i * 173) % 1280;
    const py = 70 + ((i * 97) % 440);
    ctx.beginPath();
    ctx.ellipse(px, py, 26 + (i % 5) * 9, 10 + (i % 3) * 6, i, 0, Math.PI * 2);
    ctx.fill();
  }
  // wainscot
  fill(ctx, '#2c2118', 0, 470, 1280, 70);
  fill(ctx, '#3d2d1e', 0, 470, 1280, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  for (let x = 40; x < 1280; x += 92) {
    ctx.strokeRect(x, 486, 68, 42);
  }
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 540, 0, 648);
  floor.addColorStop(0, '#4a3520');
  floor.addColorStop(1, '#2a1c10');
  fill(ctx, floor, 0, 540, 1280, 108);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const y = 540 + i * i * 1.08;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 62, 540);
    ctx.lineTo(640 + i * 168, 648);
    ctx.stroke();
  }
  // rug: worn crimson with a wave border
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(430, 556); ctx.lineTo(920, 556); ctx.lineTo(990, 640); ctx.lineTo(360, 640);
  ctx.closePath();
  ctx.fillStyle = '#5e2230';
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(216,178,106,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(448, 566, 454, 62);
  ctx.strokeStyle = 'rgba(232,207,154,0.35)';
  ctx.lineWidth = 2;
  for (let x = 470; x < 900; x += 34) {
    ctx.beginPath();
    ctx.arc(x, 598, 13, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
  // hanging bulb with a slow sway
  const sway = Math.sin(t * 0.7) * 7;
  ctx.strokeStyle = '#0c0a08';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 56); ctx.lineTo(640 + sway, 118); ctx.stroke();
  const glow = ctx.createRadialGradient(640 + sway, 132, 4, 640 + sway, 132, 340);
  glow.addColorStop(0, 'rgba(255,205,120,0.34)');
  glow.addColorStop(0.4, 'rgba(255,190,100,0.13)');
  glow.addColorStop(1, 'rgba(255,190,100,0)');
  fill(ctx, glow, 260, 56, 760, 520);
  ctx.beginPath();
  ctx.arc(640 + sway, 130, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd98c';
  ctx.fill();
  ctx.strokeStyle = '#8a6a34';
  ctx.lineWidth = 2;
  ctx.stroke();
  fill(ctx, '#3a2c18', 634 + sway, 112, 12, 8);
}

// --- window: moon, sea, bars ---------------------------------------------------

function drawWindow(ctx, t) {
  const { x, y, w, h } = LAYOUT.window;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1830');
  sky.addColorStop(0.62, '#12304a');
  sky.addColorStop(1, '#0d2c3a');
  fill(ctx, sky, x, y - 40, w, h + 40);
  // stars
  ctx.fillStyle = 'rgba(230,240,255,0.9)';
  for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 53) % w);
    const sy = y + ((i * 37) % 150);
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
    ctx.globalAlpha = 0.35 + 0.6 * tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon + halo
  const halo = ctx.createRadialGradient(x + 102, y + 62, 6, x + 102, y + 62, 74);
  halo.addColorStop(0, 'rgba(220,235,255,0.5)');
  halo.addColorStop(1, 'rgba(220,235,255,0)');
  fill(ctx, halo, x, y - 20, w, 170);
  ctx.beginPath(); ctx.arc(x + 102, y + 62, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#e9f1f8'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + 94, y + 56, 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(160,180,200,0.5)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + 110, y + 72, 4, 0, Math.PI * 2); ctx.fill();
  // sea with a moon path
  fill(ctx, '#0a2436', x, y + 168, w, h - 168);
  ctx.strokeStyle = 'rgba(190,220,245,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const wy = y + 178 + i * 8;
    const len = 12 + i * 5;
    const off = Math.sin(t * 1.6 + i * 2.2) * 6;
    ctx.beginPath();
    ctx.moveTo(x + 102 - len / 2 + off, wy);
    ctx.lineTo(x + 102 + len / 2 + off, wy);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120,170,205,0.35)';
  for (let i = 0; i < 14; i++) {
    const wy = y + 176 + ((i * 29) % 58);
    const wx = x + ((i * 41) % (w - 26));
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 16, wy); ctx.stroke();
  }
  ctx.restore();
  // frame + bars
  ctx.strokeStyle = '#33241a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.strokeStyle = '#1c2226';
  ctx.lineWidth = 5;
  for (const bx of [x + 37, x + 74, x + 111]) {
    ctx.beginPath(); ctx.moveTo(bx, y + 18); ctx.lineTo(bx, y + h); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, y + 150); ctx.lineTo(x + w, y + 150); ctx.stroke();
  fill(ctx, '#3d2d1e', x - 8, y + h, w + 16, 10);
  // moonlight spill on the floor
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#bcd8f2';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h + 10); ctx.lineTo(x + w, y + h + 10);
  ctx.lineTo(x + w + 150, 648); ctx.lineTo(x + 60, 648);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// --- the stopped clock: clue one, hidden in plain sight ------------------------

export function drawClockFace(ctx, cx, cy, r, big) {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#efe3c2'; ctx.fill();
  ctx.lineWidth = big ? 7 : 4;
  ctx.strokeStyle = '#6d4c22'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - (big ? 14 : 8), 0, Math.PI * 2);
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(109,76,34,0.6)'; ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 ' + Math.round(r * 0.26) + 'px Georgia, serif';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(numerals[i], cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74);
  }
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const inner = i % 5 === 0 ? r * 0.88 : r * 0.93;
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = i % 5 === 0 ? 2.4 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96);
    ctx.stroke();
  }
  // hands stopped at 7:42
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (42 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#1d150e';
  ctx.lineCap = 'round';
  ctx.lineWidth = big ? 9 : 6;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * r * 0.5, cy + Math.sin(hourA) * r * 0.5); ctx.stroke();
  ctx.lineWidth = big ? 6 : 4;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * r * 0.78, cy + Math.sin(minA) * r * 0.78); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, big ? 8 : 5, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a34'; ctx.fill();
  ctx.lineCap = 'butt';
}

function drawClock(ctx) {
  const { x, y, w } = LAYOUT.clock;
  const cx = x + w / 2;
  const cy = y + w / 2;
  // pendulum case below the dial
  woodGrain(ctx, cx - 30, cy + 52, 60, 96, '#4a3018', 'rgba(0,0,0,0.35)', 4);
  roundRect(ctx, cx - 20, cy + 62, 40, 76, 18);
  ctx.fillStyle = 'rgba(16,26,28,0.9)'; ctx.fill();
  ctx.strokeStyle = '#6d4c22'; ctx.lineWidth = 3; ctx.stroke();
  // the pendulum hangs dead still — the clock is stopped, on purpose
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + 66); ctx.lineTo(cx, cy + 118); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy + 124, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a45c'; ctx.fill();
  ctx.strokeStyle = '#6d4c22'; ctx.lineWidth = 2; ctx.stroke();
  drawClockFace(ctx, cx, cy, 64, false);
  plate(ctx, cx, cy + 158, 'STOPPED · 7:42');
}

// --- painting + tide chart ------------------------------------------------------

function drawPainting(ctx) {
  const { x, y, w, h } = LAYOUT.painting;
  fill(ctx, '#6d4c22', x - 7, y - 7, w + 14, h + 14);
  fill(ctx, '#8a6a34', x - 3, y - 3, w + 6, h + 6);
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#31556b'); sea.addColorStop(0.6, '#1d3a4a'); sea.addColorStop(1, '#12262e');
  fill(ctx, sea, x, y, w, h);
  // a painted lighthouse on a rock, beam sweeping
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 84); ctx.lineTo(x + 64, y + 34);
  ctx.lineTo(x + 76, y + 34); ctx.lineTo(x + 82, y + 84);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8e2f35';
  ctx.fillRect(x + 61, y + 50, 18, 9);
  ctx.fillRect(x + 63, y + 68, 15, 8);
  fill(ctx, '#2c2118', x + 63, y + 24, 14, 10);
  ctx.beginPath(); ctx.arc(x + 70, y + 29, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd98c'; ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.moveTo(x + 70, y + 29); ctx.lineTo(x + w - 4, y + 6); ctx.lineTo(x + w - 4, y + 44);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#0e1c22';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + h); ctx.lineTo(x + 52, y + 82);
  ctx.lineTo(x + 92, y + 82); ctx.lineTo(x + 108, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,225,245,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = y + 88 + i * 4;
    ctx.beginPath();
    ctx.moveTo(x + 8 + i * 6, wy);
    ctx.quadraticCurveTo(x + 30 + i * 6, wy - 4, x + 52 + i * 4, wy);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(x + 22, y + 20, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#e9f1f8'; ctx.fill();
}

function drawTideChart(ctx) {
  const { x, y, w, h } = LAYOUT.tideChart;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.035);
  fill(ctx, '#e6d9b8', -w / 2, -h / 2, w, h);
  ctx.strokeStyle = '#9a855c'; ctx.lineWidth = 2;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#3a2c18';
  ctx.textAlign = 'center';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('TIDE TABLE', 0, -h / 2 + 18);
  ctx.font = '11px Georgia, serif';
  const rows = [['LOW', '04:17'], ['HIGH', '10:03'], ['LOW', '16:41'], ['HIGH', '22:28']];
  rows.forEach((row, i) => {
    const ry = -h / 2 + 42 + i * 20;
    ctx.textAlign = 'left'; ctx.fillText(row[0], -w / 2 + 10, ry);
    ctx.textAlign = 'right'; ctx.fillText(row[1], w / 2 - 10, ry);
    ctx.strokeStyle = 'rgba(90,70,40,0.4)';
    ctx.beginPath(); ctx.moveTo(-w / 2 + 8, ry + 6); ctx.lineTo(w / 2 - 8, ry + 6); ctx.stroke();
  });
  // pencilled arrow toward the bookshelf
  ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(18, h / 2 - 14);
  ctx.quadraticCurveTo(-14, h / 2 - 26, -w / 2 + 8, h / 2 - 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 8, h / 2 - 30);
  ctx.lineTo(-w / 2 + 20, h / 2 - 36);
  ctx.lineTo(-w / 2 + 19, h / 2 - 22);
  ctx.closePath();
  ctx.fillStyle = '#7a3b2e'; ctx.fill();
  ctx.restore();
  // pin
  ctx.beginPath(); ctx.arc(x + w / 2, y + 6, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#b03a3a'; ctx.fill();
}

// --- bookshelf: clue two in gilt ------------------------------------------------

const SPINE_COLORS = ['#5e2230', '#274b4a', '#6d4c22', '#31456b', '#4a2c4e',
  '#71563a', '#24382e', '#7a3b2e', '#3d3d55', '#5c4a1e'];
// shelf, index-from-left -> gilt numeral. Read across shelves top to bottom,
// left to right: III (shelf 0) · V (shelf 1) · I (shelf 2) · IX (shelf 2).
// Indices are chosen so every gilt spine actually fits inside the shelf
// width at both the room size and the close-up size.
const GILT = { '0:3': 'III', '1:4': 'V', '2:1': 'I', '2:5': 'IX' };

export function drawBookshelf(ctx, x, y, w, h, big) {
  woodGrain(ctx, x, y, w, h, '#3a2817', 'rgba(0,0,0,0.4)', 6);
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = big ? 8 : 5;
  ctx.strokeRect(x, y, w, h);
  const shelves = 3;
  const shelfH = h / shelves;
  for (let s = 0; s < shelves; s++) {
    const sy = y + s * shelfH;
    fill(ctx, '#17100a', x + 8, sy + 8, w - 16, shelfH - 16);
    let bx = x + 14;
    let i = 0;
    while (bx < x + w - 30) {
      const gilt = GILT[s + ':' + i];
      const bw = gilt ? Math.max(21, 13 + ((s * 7 + i * 11) % 9))
        : 13 + ((s * 7 + i * 11) % 9);
      const bh = shelfH - 34 - ((i * 13 + s * 5) % 14);
      const by = sy + shelfH - 16 - bh;
      fill(ctx, gilt ? '#8a6a1e' : SPINE_COLORS[(s * 3 + i) % SPINE_COLORS.length],
        bx, by, bw, bh);
      if (gilt) {
        ctx.strokeStyle = 'rgba(255,217,140,0.85)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.strokeStyle = gilt ? '#ffe9a8' : 'rgba(232,207,154,0.4)';
      ctx.beginPath();
      ctx.moveTo(bx + 2, by + 8); ctx.lineTo(bx + bw - 2, by + 8);
      ctx.moveTo(bx + 2, by + bh - 8); ctx.lineTo(bx + bw - 2, by + bh - 8);
      ctx.stroke();
      if (gilt) {
        ctx.save();
        ctx.translate(bx + bw / 2, by + bh / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.font = '700 ' + (big ? 19 : 14) + 'px Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(gilt, 0, 0);
        ctx.restore();
        // a gilt dot above the shelf line so the eye catches it second
        ctx.beginPath();
        ctx.arc(bx + bw / 2, sy + 16, big ? 4 : 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd98c'; ctx.fill();
      }
      bx += bw + 2.5;
      i += 1;
    }
    fill(ctx, '#4a3018', x + 4, sy + shelfH - 14, w - 8, 10);
    fill(ctx, '#5e3f22', x + 4, sy + shelfH - 14, w - 8, 3);
  }
}

// --- desk + drawer dials (lock one) ----------------------------------------------

export function drawDial(ctx, cx, cy, r, digit) {
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
  grad.addColorStop(0, '#e3c078');
  grad.addColorStop(0.7, '#b08a3e');
  grad.addColorStop(1, '#7a5c1e');
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#4a360f'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = 'rgba(74,54,15,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8);
    ctx.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = '#241a0c'; ctx.fill();
  ctx.font = '700 ' + Math.round(r * 0.95) + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98c';
  ctx.fillText(String(digit), cx, cy + 1);
  // pointer notch at top
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - r - 2); ctx.lineTo(cx + 5, cy - r - 2); ctx.lineTo(cx, cy - r + 6);
  ctx.closePath();
  ctx.fillStyle = '#e8cf9a'; ctx.fill();
}

function drawDesk(ctx, state, t) {
  const { x, y, w, h } = LAYOUT.desk;
  // legs + body
  fill(ctx, '#33220f', x + 10, y + 60, 16, h - 60);
  fill(ctx, '#33220f', x + w - 26, y + 60, 16, h - 60);
  woodGrain(ctx, x, y + 34, w, 92, '#4e3519', 'rgba(0,0,0,0.35)', 4);
  // desktop slab
  woodGrain(ctx, x - 8, y + 20, w + 16, 18, '#63431f', 'rgba(0,0,0,0.3)', 2);
  fill(ctx, '#7a5527', x - 8, y + 20, w + 16, 4);
  // left cupboard door (plain) + right drawer with dials
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y + 46, 104, 68);
  ctx.beginPath(); ctx.arc(x + 106, y + 80, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a45c'; ctx.fill();
  const d = LAYOUT.drawer;
  const open = state.flags.drawerOpen;
  fill(ctx, open ? '#17100a' : '#5a3d1c', d.x, d.y, d.w, d.h);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 3;
  ctx.strokeRect(d.x, d.y, d.w, d.h);
  if (open) {
    // slid-out drawer tray with key + note silhouettes
    fill(ctx, '#6d4c22', d.x - 6, d.y + d.h - 6, d.w + 12, 16);
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x + 40, d.y + 34, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(d.x + 50, d.y + 34); ctx.lineTo(d.x + 78, d.y + 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(d.x + 70, d.y + 34); ctx.lineTo(d.x + 70, d.y + 44); ctx.stroke();
    fill(ctx, '#e6d9b8', d.x + 88, d.y + 18, 36, 34);
    ctx.strokeStyle = 'rgba(90,70,40,0.7)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(d.x + 93, d.y + 26 + i * 7);
      ctx.lineTo(d.x + 119, d.y + 26 + i * 7);
      ctx.stroke();
    }
    plate(ctx, d.x + d.w / 2, d.y + d.h + 14, 'DRAWER OPEN');
  } else {
    for (let i = 0; i < 3; i++) {
      drawDial(ctx, d.x + 30 + i * 40, d.y + 34, 16, state.dials[i]);
    }
    plate(ctx, d.x + d.w / 2, d.y + d.h + 14, 'LOCK 1 · DRAWER DIALS');
  }
  // logbook, inkwell, cold tea
  const lb = LAYOUT.logbook;
  fill(ctx, '#5e2230', lb.x, lb.y + 6, lb.w, 30);
  fill(ctx, '#e6d9b8', lb.x + 5, lb.y + 2, lb.w - 10, 30);
  ctx.strokeStyle = 'rgba(58,44,24,0.75)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(lb.x + 12, lb.y + 10 + i * 6);
    ctx.lineTo(lb.x + lb.w - 14 - (i % 2) * 16, lb.y + 10 + i * 6);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(x + 128, y + 26, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#1d2c3a'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + 128, y + 23, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#0c1420'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 168, y + 28, 15, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d8d2c4'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 168, y + 27, 11, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#6d4c22'; ctx.fill();
  // desk lamp, green shade, warm pool of light
  const lampGlow = ctx.createRadialGradient(x + 246, y - 6, 6, x + 246, y - 6, 190);
  lampGlow.addColorStop(0, 'rgba(255,214,140,0.4)');
  lampGlow.addColorStop(1, 'rgba(255,214,140,0)');
  fill(ctx, lampGlow, x + 56, y - 150, 380, 300);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 262, y + 22); ctx.lineTo(x + 252, y - 26); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 262, y + 24, 17, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2c2118'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 224, y - 8); ctx.lineTo(x + 234, y - 38);
  ctx.lineTo(x + 262, y - 38); ctx.lineTo(x + 272, y - 8);
  ctx.closePath();
  ctx.fillStyle = '#1f5c46'; ctx.fill();
  ctx.strokeStyle = '#123a2c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 248, y - 6, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe2a0'; ctx.fill();
  // chair, pushed back, coat over it
  fill(ctx, '#3a2817', x + 96, y + 108, 74, 12);
  fill(ctx, '#33220f', x + 102, y + 120, 10, 48);
  fill(ctx, '#33220f', x + 154, y + 120, 10, 48);
  fill(ctx, '#3a2817', x + 96, y + 58, 10, 54);
  fill(ctx, '#3a2817', x + 160, y + 58, 10, 54);
  // a keeper's coat draped over the chair back: shoulders, taper, sleeve
  ctx.beginPath();
  ctx.moveTo(x + 106, y + 118);
  ctx.lineTo(x + 110, y + 62);
  ctx.quadraticCurveTo(x + 133, y + 48, x + 156, y + 62);
  ctx.lineTo(x + 160, y + 118);
  ctx.quadraticCurveTo(x + 133, y + 108, x + 106, y + 118);
  ctx.closePath();
  ctx.fillStyle = '#31456b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 130, y + 58, 7, 56);
  ctx.fillStyle = '#c9a45c';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 144, y + 76 + i * 15, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  void t;
}

// --- cabinet (lock two) ------------------------------------------------------------

export function drawPadlock(ctx, cx, cy, s, open) {
  ctx.strokeStyle = '#9aa4ac';
  ctx.lineWidth = s * 0.16;
  ctx.beginPath();
  if (open) {
    ctx.arc(cx + s * 0.34, cy - s * 0.28, s * 0.34, Math.PI * 0.9, Math.PI * 2.05);
  } else {
    ctx.arc(cx, cy - s * 0.3, s * 0.34, Math.PI, 0);
  }
  ctx.stroke();
  const grad = ctx.createLinearGradient(cx - s / 2, cy, cx + s / 2, cy + s);
  grad.addColorStop(0, '#c9a45c');
  grad.addColorStop(0.5, '#a07c34');
  grad.addColorStop(1, '#7a5c1e');
  roundRect(ctx, cx - s / 2, cy - s * 0.32, s, s * 0.95, s * 0.14);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#4a360f'; ctx.lineWidth = 2; ctx.stroke();
  // wave stamp
  ctx.strokeStyle = 'rgba(74,54,15,0.85)';
  ctx.lineWidth = Math.max(1.6, s * 0.05);
  ctx.beginPath();
  ctx.arc(cx - s * 0.16, cy + s * 0.12, s * 0.16, Math.PI, 0);
  ctx.arc(cx + s * 0.16, cy + s * 0.12, s * 0.16, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy + s * 0.34, s * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = '#241a0c'; ctx.fill();
  fill(ctx, '#241a0c', cx - s * 0.045, cy + s * 0.34, s * 0.09, s * 0.2);
}

function drawCabinet(ctx, state) {
  const { x, y, w, h } = LAYOUT.cabinet;
  woodGrain(ctx, x, y, w, h, '#3d2a16', 'rgba(0,0,0,0.4)', 7);
  ctx.strokeStyle = '#1d1206'; ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  // glass door
  const gx = x + 12; const gy = y + 14; const gw = w - 24; const gh = h - 96;
  fill(ctx, '#101c1e', gx, gy, gw, gh);
  // shelves with jars, fuse, oil
  for (let s = 0; s < 3; s++) {
    const sy = gy + 18 + s * 66;
    fill(ctx, '#4a3018', gx + 4, sy + 46, gw - 8, 6);
    for (let j = 0; j < 3; j++) {
      const jx = gx + 12 + j * 30;
      if (s === 1 && j === 1) continue; // the fuse sits here
      if (s === 2 && j === 2) continue; // the oil jar sits here
      roundRect(ctx, jx, sy + 12, 20, 34, 5);
      ctx.fillStyle = ['rgba(90,140,130,0.55)', 'rgba(150,110,60,0.55)',
        'rgba(110,90,140,0.5)'][(s + j) % 3];
      ctx.fill();
      ctx.strokeStyle = 'rgba(220,235,240,0.35)'; ctx.lineWidth = 1; ctx.stroke();
      fill(ctx, '#6d4c22', jx + 4, sy + 6, 12, 7);
    }
  }
  if (!state.flags.fuseTaken) {
    // ceramic fuse on the middle shelf, catching the light
    const fx = gx + 42; const fy = gy + 18 + 66 + 22;
    roundRect(ctx, fx, fy, 26, 14, 6);
    ctx.fillStyle = '#e8e2d2'; ctx.fill();
    ctx.strokeStyle = '#8a8272'; ctx.lineWidth = 1.6; ctx.stroke();
    fill(ctx, '#b8bcc0', fx - 5, fy + 3, 6, 8);
    fill(ctx, '#b8bcc0', fx + 25, fy + 3, 6, 8);
    ctx.strokeStyle = '#c96a2e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx + 4, fy + 7); ctx.lineTo(fx + 22, fy + 7); ctx.stroke();
  }
  if (!state.flags.oilTaken) {
    const ox = gx + 72; const oy = gy + 18 + 132 + 8;
    roundRect(ctx, ox, oy + 10, 22, 30, 6);
    ctx.fillStyle = 'rgba(190,140,50,0.75)'; ctx.fill();
    ctx.strokeStyle = 'rgba(240,220,180,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    fill(ctx, '#8a6a34', ox + 7, oy, 8, 11);
  }
  // glass sheen + frame
  ctx.save();
  ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
  ctx.fillStyle = 'rgba(200,230,245,0.10)';
  ctx.beginPath();
  ctx.moveTo(gx + 8, gy + gh); ctx.lineTo(gx + 44, gy);
  ctx.lineTo(gx + 66, gy); ctx.lineTo(gx + 30, gy + gh);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 5;
  ctx.strokeRect(gx, gy, gw, gh);
  ctx.beginPath(); ctx.moveTo(gx + gw / 2, gy); ctx.lineTo(gx + gw / 2, gy + gh);
  ctx.lineWidth = 4; ctx.stroke();
  // padlock + hasp
  fill(ctx, '#5a6066', x + w / 2 - 16, y + h - 78, 32, 12);
  drawPadlock(ctx, x + w / 2, y + h - 52, 34, state.flags.cabinetOpen);
  plate(ctx, x + w / 2, y + h + 10, state.flags.cabinetOpen
    ? 'CABINET OPEN' : 'LOCK 2 · PADLOCK');
}

// --- door, keypad (lock three), fuse box --------------------------------------------

export function drawKeypadPlate(ctx, x, y, w, h, state, big) {
  roundRect(ctx, x, y, w, h, 8);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#3c444a');
  grad.addColorStop(1, '#22282c');
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#0e1214'; ctx.lineWidth = 2.5; ctx.stroke();
  const powered = state.flags.fuseInstalled;
  // display
  roundRect(ctx, x + 8, y + 8, w - 16, h * 0.2, 4);
  ctx.fillStyle = powered ? '#4a2c08' : '#12181a';
  ctx.fill();
  ctx.strokeStyle = powered ? '#c9862e' : '#2c3438';
  ctx.lineWidth = 1.6; ctx.stroke();
  ctx.font = '700 ' + Math.round(h * 0.15) + 'px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (powered) {
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = big ? 14 : 8;
    ctx.fillStyle = '#ffc266';
    const shown = state.flags.keypadUnlocked
      ? 'OPEN'
      : state.keypadEntry.padEnd(4, '·');
    ctx.fillText(shown, x + w / 2, y + 8 + h * 0.1 + 1);
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = '#3d4a4e';
    ctx.fillText('····', x + w / 2, y + 8 + h * 0.1 + 1);
  }
  // digit keys
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
  const kw = (w - 24) / 3;
  const kh = (h * 0.66) / 4;
  keys.forEach((k, i) => {
    const kx = x + 8 + (i % 3) * (kw + 4);
    const ky = y + h * 0.26 + Math.floor(i / 3) * (kh + 4);
    roundRect(ctx, kx, ky, kw, kh, 5);
    ctx.fillStyle = powered ? '#4a4238' : '#2e3438';
    ctx.fill();
    ctx.strokeStyle = '#14181a'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.font = '700 ' + Math.round(kh * 0.52) + 'px Georgia, serif';
    ctx.fillStyle = powered ? '#ffd98c' : '#5a666c';
    ctx.fillText(k, kx + kw / 2, ky + kh / 2 + 1);
  });
}

function drawDoor(ctx, state, t) {
  const { x, y, w, h } = LAYOUT.door;
  // stone surround
  fill(ctx, '#3a3f42', x - 12, y - 14, w + 24, h + 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  for (let yy = y - 14; yy < y + h; yy += 54) {
    ctx.beginPath(); ctx.moveTo(x - 12, yy); ctx.lineTo(x + w + 12, yy); ctx.stroke();
  }
  if (state.flags.doorOpen) {
    // dawn beyond
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f7c873');
    dawn.addColorStop(0.55, '#e88a4e');
    dawn.addColorStop(1, '#7a4a3a');
    fill(ctx, dawn, x, y, w, h);
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.62, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#fff0c0'; ctx.fill();
    ctx.fillStyle = 'rgba(60,40,50,0.85)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.8);
    ctx.lineTo(x + w * 0.45, y + h * 0.72); ctx.lineTo(x + w, y + h * 0.84);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    // the door itself, swung toward the viewer
    ctx.save();
    ctx.translate(x + w, y);
    ctx.transform(0.34, 0.06, 0, 1, 0, 0);
    fill(ctx, '#2e3a40', 0, 0, w, h);
    ctx.strokeStyle = '#161e22'; ctx.lineWidth = 4;
    ctx.strokeRect(8, 10, w - 16, h - 20);
    ctx.restore();
    const spill = ctx.createRadialGradient(x + w / 2, y + h / 2, 20, x + w / 2, y + h / 2, 320);
    spill.addColorStop(0, 'rgba(255,190,110,0.35)');
    spill.addColorStop(1, 'rgba(255,190,110,0)');
    fill(ctx, spill, x - 200, y, 520, h + 90);
  } else {
    const iron = ctx.createLinearGradient(x, y, x + w, y);
    iron.addColorStop(0, '#33414a');
    iron.addColorStop(0.5, '#26323a');
    iron.addColorStop(1, '#1c262c');
    fill(ctx, iron, x, y, w, h);
    ctx.strokeStyle = '#121a1e'; ctx.lineWidth = 4;
    ctx.strokeRect(x + 10, y + 12, w - 20, h * 0.42);
    ctx.strokeRect(x + 10, y + h * 0.5, w - 20, h * 0.42);
    // rivets
    ctx.fillStyle = '#5a6a72';
    for (let i = 0; i < 8; i++) {
      for (const rx of [x + 8, x + w - 8]) {
        ctx.beginPath();
        ctx.arc(rx, y + 22 + i * (h - 44) / 7, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // porthole with night sea
    ctx.beginPath(); ctx.arc(x + w / 2, y + 86, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#0d2436'; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = '#8a6a34'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w / 2 + 12, y + 72, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#e9f1f8'; ctx.fill();
    ctx.strokeStyle = 'rgba(190,220,245,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const wy = y + 96 + i * 8 + Math.sin(t * 1.8 + i) * 1.5;
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 18, wy); ctx.lineTo(x + w / 2 + 18, wy);
      ctx.stroke();
    }
    // wheel handle + bolt
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 252, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + 252);
      ctx.lineTo(x + w / 2 + Math.cos(a) * 34, y + 252 + Math.sin(a) * 34);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x + w / 2, y + 252, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#c9a45c'; ctx.fill();
    fill(ctx, '#161e22', x + w - 26, y + 196, 26, 16);
    fill(ctx, '#5a6a72', x + w - 22, y + 199, 18, 10);
  }
  plate(ctx, x + w / 2, y + h + 10, state.flags.doorOpen ? 'ESCAPED' : 'THE IRON DOOR');
  // keypad + fuse box on the wall beside the door
  const kp = LAYOUT.keypad;
  drawKeypadPlate(ctx, kp.x, kp.y, kp.w, kp.h, state, false);
  plate(ctx, kp.x + kp.w / 2, kp.y + kp.h + 8, state.flags.fuseInstalled
    ? 'LOCK 3 · KEYPAD' : 'KEYPAD · DARK');
  const fb = LAYOUT.fuseBox;
  roundRect(ctx, fb.x, fb.y, fb.w, fb.h, 6);
  ctx.fillStyle = state.flags.fuseBoxOpen ? '#1c2124' : '#4a4238';
  ctx.fill();
  ctx.strokeStyle = '#14100c'; ctx.lineWidth = 2.5; ctx.stroke();
  if (state.flags.fuseBoxOpen) {
    // socket + (maybe) the new fuse
    roundRect(ctx, fb.x + 12, fb.y + 26, fb.w - 24, 30, 6);
    ctx.fillStyle = '#0e1214'; ctx.fill();
    if (state.flags.fuseInstalled) {
      roundRect(ctx, fb.x + 16, fb.y + 34, fb.w - 32, 14, 6);
      ctx.fillStyle = '#e8e2d2'; ctx.fill();
      ctx.strokeStyle = '#c96a2e'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fb.x + 20, fb.y + 41); ctx.lineTo(fb.x + fb.w - 20, fb.y + 41);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(fb.x + fb.w / 2, fb.y + 14, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#8ee08a'; ctx.fill();
    } else {
      ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fb.x + 18, fb.y + 41); ctx.lineTo(fb.x + fb.w / 2 - 4, fb.y + 34);
      ctx.moveTo(fb.x + fb.w - 18, fb.y + 41); ctx.lineTo(fb.x + fb.w / 2 + 5, fb.y + 48);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#c9b98a';
    ctx.font = '700 20px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚡', fb.x + fb.w / 2, fb.y + 30);
    ctx.fillStyle = '#8a8272';
    for (const [sx, sy] of [[8, 8], [fb.w - 8, 8], [8, fb.h - 8], [fb.w - 8, fb.h - 8]]) {
      ctx.beginPath(); ctx.arc(fb.x + sx, fb.y + sy, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a342c'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(fb.x + sx - 2.6, fb.y + sy); ctx.lineTo(fb.x + sx + 2.6, fb.y + sy);
      ctx.stroke();
    }
  }
  plate(ctx, fb.x + fb.w / 2, fb.y + fb.h + 8, 'FUSE BOX');
  // cable from fuse box down to keypad
  ctx.strokeStyle = '#14100c'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fb.x + fb.w / 2, fb.y + fb.h);
  ctx.quadraticCurveTo(fb.x + fb.w / 2 + 12, (fb.y + fb.h + kp.y) / 2,
    kp.x + kp.w / 2, kp.y);
  ctx.stroke();
}

// --- plant, crates, dust -------------------------------------------------------------

function drawPlant(ctx, state) {
  const { x, y, w, h } = LAYOUT.plant;
  const cx = x + w / 2;
  // fronds
  ctx.strokeStyle = '#2e6b46';
  ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.3;
    const len = 74 + ((i * 29) % 34);
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx, y + 78);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.6, y + 78 + Math.sin(a) * len * 0.75,
      cx + Math.cos(a) * len, y + 78 + Math.sin(a) * len + 26);
    ctx.stroke();
    ctx.strokeStyle = i % 2 ? '#357a50' : '#2e6b46';
  }
  ctx.lineCap = 'butt';
  // pot
  ctx.beginPath();
  ctx.moveTo(cx - 34, y + 76); ctx.lineTo(cx + 34, y + 76);
  ctx.lineTo(cx + 25, y + h - 6); ctx.lineTo(cx - 25, y + h - 6);
  ctx.closePath();
  ctx.fillStyle = '#8a4a30'; ctx.fill();
  ctx.strokeStyle = '#5e3018'; ctx.lineWidth = 2.5; ctx.stroke();
  fill(ctx, '#a05a38', cx - 38, y + 66, 76, 14);
  ctx.strokeRect(cx - 38, y + 66, 76, 14);
  // soil + the screwdriver handle poking out (until taken)
  ctx.beginPath(); ctx.ellipse(cx, y + 70, 32, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2c1c10'; ctx.fill();
  if (!state.flags.screwdriverTaken) {
    ctx.save();
    ctx.translate(cx + 16, y + 62);
    ctx.rotate(0.5);
    roundRect(ctx, -6, -34, 12, 30, 5);
    ctx.fillStyle = '#b03a3a'; ctx.fill();
    ctx.strokeStyle = '#6e1f1f'; ctx.lineWidth = 2; ctx.stroke();
    fill(ctx, '#c8ccd0', -2.5, -6, 5, 10);
    ctx.restore();
  }
  // crate + coiled rope beside the plant
  woodGrain(ctx, 84, 486, 104, 78, '#54401f', 'rgba(0,0,0,0.4)', 3);
  ctx.strokeStyle = '#33220f'; ctx.lineWidth = 4;
  ctx.strokeRect(84, 486, 104, 78);
  ctx.beginPath();
  ctx.moveTo(84, 486); ctx.lineTo(188, 564);
  ctx.moveTo(188, 486); ctx.lineTo(84, 564);
  ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#a8895a'; ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(136, 478 - i * 7, 34 - i * 6, 11 - i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawDust(ctx, t) {
  ctx.fillStyle = 'rgba(255,230,180,0.5)';
  for (let i = 0; i < 42; i++) {
    const px = (i * 211 + Math.sin(t * 0.4 + i) * 18 + 1280) % 1280;
    const py = 90 + ((i * 83 + t * 7) % 500);
    ctx.globalAlpha = 0.1 + 0.22 * (0.5 + 0.5 * Math.sin(t + i * 2.4));
    ctx.beginPath(); ctx.arc(px, py, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 360, 330, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,8,0.55)');
  fill(ctx, v, 0, 56, 1280, 592);
}

export function drawRoom(ctx, state, t, hoverId) {
  drawShell(ctx, t);
  drawWindow(ctx, t);
  drawBookshelf(ctx, LAYOUT.books.x, LAYOUT.books.y, LAYOUT.books.w, LAYOUT.books.h, false);
  plate(ctx, LAYOUT.books.x + LAYOUT.books.w / 2, LAYOUT.books.y - 26, 'THE SHELF');
  drawClock(ctx);
  drawPainting(ctx);
  drawTideChart(ctx);
  drawCabinet(ctx, state);
  drawDesk(ctx, state, t);
  drawPlant(ctx, state);
  drawDoor(ctx, state, t);
  drawDust(ctx, t);
  drawVignette(ctx);
  if (hoverId && LAYOUT[hoverId]) {
    const r = LAYOUT[hoverId];
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,140,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -t * 26;
    roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10);
    ctx.stroke();
    ctx.restore();
  }
  void INK;
}
