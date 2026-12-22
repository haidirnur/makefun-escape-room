// main.js — The Tidal Clock Room: input, HUD, inventory bar, game loop.
//
// The room art lives in room-art.js, close-ups in panels.js, every rule in
// puzzle-logic.js, and every sound in audio.js. This file only wires mouse
// and keyboard to that state machine and draws the frame around the room:
// title bar with timer / moves / locks, the message line, and the inventory
// of found items along the bottom.

import * as logic from './puzzle-logic.js';
import { drawRoom, LAYOUT, roundRect } from './room-art.js';
import { drawPanel, panelButtons, PANEL } from './panels.js';
import { drawItemIcon } from './items-art.js';
import { ensureAudio, playEvent, playClick, toggleMute, isMuted } from './audio.js';
import { applyShotPose } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;

let state = logic.createGame();
const ui = {
  panel: null,
  hoverId: null,
  hoverButton: null,
  frozen: false,
  showTitle: true,
  messageFlash: 0,
};

// What clicking each part of the room does. `panel` opens a close-up;
// `examine` only reads the room; `action` runs a logic verb directly.
const HOTSPOTS = [
  { id: 'keypad', label: 'Door keypad', panel: 'keypad' },
  { id: 'fuseBox', label: 'Fuse box', panel: 'fuseBox' },
  { id: 'drawer', label: 'Desk drawer — three dials', panel: 'drawer' },
  { id: 'cabinet', label: 'Glass cabinet — padlock', panel: 'cabinet' },
  { id: 'clock', label: 'Stopped clock', panel: 'clock', examine: 'clock' },
  { id: 'books', label: 'Bookshelf', panel: 'books', examine: 'books' },
  { id: 'painting', label: 'Painting', panel: 'painting', examine: 'painting' },
  { id: 'tideChart', label: 'Tide table', panel: 'tideChart', examine: 'tideChart' },
  { id: 'window', label: 'Barred window', examine: 'window' },
  { id: 'door', label: 'Iron door', examine: 'door' },
  { id: 'logbook', label: "Keeper's logbook", examine: 'logbook' },
  { id: 'plant', label: 'Fern in a clay pot', action: 'plant' },
  { id: 'desk', label: "Keeper's desk", examine: 'desk' },
];

const HUD_BUTTONS = [
  { id: 'hint', x: 1012, y: 10, w: 84, h: 36, label: 'HINT' },
  { id: 'help', x: 1104, y: 10, w: 84, h: 36, label: 'HELP' },
  { id: 'mute', x: 1196, y: 10, w: 72, h: 36, label: 'SOUND' },
];

function inventorySlots() {
  const slots = [];
  const slotW = 126;
  const startX = 640 - (5 * slotW) / 2;
  for (let i = 0; i < 5; i++) {
    slots.push({ x: startX + i * slotW + 6, y: 656, w: slotW - 12, h: 56, index: i });
  }
  return slots;
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function afterAction() {
  playEvent(state.lastEvent);
  ui.messageFlash = 1;
  if (state.phase === 'escaped') ui.panel = null;
}

function openPanel(panel) {
  ui.panel = panel;
  playClick();
}

function handleHotspot(spot) {
  if (spot.action === 'plant') {
    if (!state.flags.screwdriverTaken) {
      logic.takeScrewdriver(state);
    } else {
      logic.examine(state, 'plant');
    }
    afterAction();
    return;
  }
  if (spot.examine) logic.examine(state, spot.examine);
  if (spot.panel) openPanel(spot.panel);
  afterAction();
}

function handlePanelButton(id) {
  if (id === 'close') {
    ui.panel = null;
    playClick();
    return;
  }
  const dialMatch = /^dial-(\d)-(up|down)$/.exec(id);
  if (dialMatch) {
    logic.turnDial(state, Number(dialMatch[1]), dialMatch[2] === 'up' ? 1 : -1);
  } else if (id === 'drawer-try') {
    logic.tryDrawer(state);
  } else if (id === 'take-key') {
    logic.takeBrassKey(state);
  } else if (id === 'take-note') {
    logic.takeNote(state);
  } else if (id === 'cabinet-use') {
    logic.tryCabinet(state);
  } else if (id === 'take-fuse') {
    logic.takeFuse(state);
  } else if (id === 'take-oil') {
    logic.takeOil(state);
  } else if (id === 'fusebox-use') {
    logic.tryFuseBox(state);
  } else if (id.startsWith('key-')) {
    logic.pressKeypad(state, id.slice(4));
  }
  afterAction();
}

function handleHudButton(id) {
  if (id === 'hint') {
    logic.nextHint(state);
    afterAction();
  } else if (id === 'help') {
    ui.panel = ui.panel === 'help' ? null : 'help';
    playClick();
  } else if (id === 'mute') {
    ensureAudio();
    toggleMute();
    playClick();
  }
}

function restart() {
  state = logic.createGame();
  ui.panel = null;
  ui.showTitle = true;
  ui.frozen = false;
}

function onClick(x, y) {
  ensureAudio();
  if (ui.showTitle) {
    ui.showTitle = false;
    logic.startGame(state);
    afterAction();
    return;
  }
  if (state.phase === 'escaped') {
    // the win board's restart button
    if (inside(x, y, { x: 540, y: 462, w: 200, h: 54 })) restart();
    return;
  }
  for (const b of HUD_BUTTONS) {
    if (inside(x, y, b)) { handleHudButton(b.id); return; }
  }
  // inventory selection works even while a panel is open — you select the
  // key, then press the panel's USE button.
  for (const slot of inventorySlots()) {
    if (inside(x, y, slot)) {
      const item = state.inventory[slot.index];
      if (item) {
        logic.selectItem(state, item);
        afterAction();
      }
      return;
    }
  }
  if (ui.panel) {
    for (const b of panelButtons(ui.panel, state)) {
      if (inside(x, y, b)) { handlePanelButton(b.id); return; }
    }
    if (!inside(x, y, PANEL)) {
      ui.panel = null;
      playClick();
    }
    return;
  }
  for (const spot of HOTSPOTS) {
    if (inside(x, y, LAYOUT[spot.id])) { handleHotspot(spot); return; }
  }
}

function onHover(x, y) {
  ui.hoverId = null;
  ui.hoverButton = null;
  canvas.style.cursor = 'default';
  if (ui.showTitle || state.phase === 'escaped') {
    canvas.style.cursor = 'pointer';
    return;
  }
  for (const b of HUD_BUTTONS) {
    if (inside(x, y, b)) { ui.hoverButton = b.id; canvas.style.cursor = 'pointer'; return; }
  }
  for (const slot of inventorySlots()) {
    if (inside(x, y, slot) && state.inventory[slot.index]) {
      ui.hoverButton = 'inv-' + slot.index;
      canvas.style.cursor = 'pointer';
      return;
    }
  }
  if (ui.panel) {
    for (const b of panelButtons(ui.panel, state)) {
      if (inside(x, y, b)) { ui.hoverButton = b.id; canvas.style.cursor = 'pointer'; return; }
    }
    return;
  }
  for (const spot of HOTSPOTS) {
    if (inside(x, y, LAYOUT[spot.id])) {
      ui.hoverId = spot.id;
      canvas.style.cursor = 'pointer';
      return;
    }
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('click', (event) => {
  const p = canvasPos(event);
  onClick(p.x, p.y);
});
canvas.addEventListener('mousemove', (event) => {
  const p = canvasPos(event);
  onHover(p.x, p.y);
});
window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key.toLowerCase();
  if (ui.showTitle) {
    ui.showTitle = false;
    logic.startGame(state);
    afterAction();
    return;
  }
  if (key === 'escape') ui.panel = null;
  else if (key === 'h') handleHudButton('hint');
  else if (key === 'm') handleHudButton('mute');
  else if (key === 'r' && state.phase === 'escaped') restart();
  else if (/^[1-5]$/.test(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) { logic.selectItem(state, item); afterAction(); }
  } else if (ui.panel === 'keypad' && /^[0-9c]$/.test(key)) {
    logic.pressKeypad(state, key.toUpperCase());
    afterAction();
  }
});

// --- drawing the frame around the room -----------------------------------------

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function drawHud(t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 56);
  grad.addColorStop(0, '#241a10');
  grad.addColorStop(1, '#171008');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 54, W, 2);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillStyle = '#ffd98c';
  ctx.fillText('THE TIDAL CLOCK ROOM', 22, 29);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('escape before the tide bell', 22 + 318, 31);
  // timer / moves / locks
  ctx.font = '700 19px "Courier New", monospace';
  ctx.fillStyle = '#e8dcc0';
  ctx.textAlign = 'center';
  const locks = logic.locksOpened(state);
  ctx.fillText('⏱ ' + formatTime(state.elapsedSec)
    + '   MOVES ' + state.moves
    + '   LOCKS ' + '🔓'.repeat(locks) + '🔒'.repeat(3 - locks),
  748, 29);
  for (const b of HUD_BUTTONS) {
    const hover = ui.hoverButton === b.id;
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = hover ? '#6d4c22' : '#3a2c18';
    ctx.fill();
    ctx.strokeStyle = hover ? '#ffd98c' : '#c9a45c';
    ctx.lineWidth = hover ? 2.5 : 1.6;
    ctx.stroke();
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#e8cf9a';
    const label = b.id === 'mute' && isMuted() ? 'MUTED' : b.label;
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  void t;
}

function drawMessageBar() {
  ctx.fillStyle = 'rgba(14,10,6,0.92)';
  ctx.fillRect(0, 612, W, 36);
  ctx.fillStyle = 'rgba(201,164,92,0.55)';
  ctx.fillRect(0, 612, W, 1.5);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const flash = ui.messageFlash > 0 ? ui.messageFlash : 0;
  ctx.fillStyle = flash > 0.4 ? '#fff3d0' : '#e8dcc0';
  let text = state.message;
  if (ctx.measureText(text).width > W - 60) {
    ctx.font = 'italic 15.5px Georgia, serif';
  }
  ctx.fillText(text, W / 2, 631);
  // hover label, left-aligned over the message bar's left end
  if (ui.hoverId && !ui.panel) {
    const spot = HOTSPOTS.find((s) => s.id === ui.hoverId);
    if (spot) {
      ctx.font = '700 15px Georgia, serif';
      const w = ctx.measureText(spot.label).width + 24;
      roundRect(ctx, 14, 618, w, 24, 6);
      ctx.fillStyle = 'rgba(109,76,34,0.95)';
      ctx.fill();
      ctx.strokeStyle = '#ffd98c';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#fff3d0';
      ctx.textAlign = 'left';
      ctx.fillText(spot.label, 26, 631);
    }
  }
}

function drawInventory() {
  const grad = ctx.createLinearGradient(0, 648, 0, H);
  grad.addColorStop(0, '#241a10');
  grad.addColorStop(1, '#120c06');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 648, W, H - 648);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 648, W, 2);
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 22, 668);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('click an item to hold it,', 22, 690);
  ctx.fillText('then click its lock', 22, 706);
  if (state.selected) {
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#ffd98c';
    ctx.textAlign = 'right';
    ctx.fillText('IN HAND: ' + logic.ITEMS[state.selected].name.toUpperCase(),
      W - 22, 684);
  }
  for (const slot of inventorySlots()) {
    const item = state.inventory[slot.index];
    const selected = item && state.selected === item;
    const hover = ui.hoverButton === 'inv-' + slot.index;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 9);
    ctx.fillStyle = selected ? '#4a360f' : 'rgba(58,44,24,0.55)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98c' : (hover ? '#e8cf9a' : 'rgba(201,164,92,0.45)');
    ctx.lineWidth = selected ? 3 : 1.6;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, slot.x + 27, slot.y + slot.h / 2, 36);
      ctx.font = '700 12.5px Georgia, serif';
      ctx.fillStyle = selected ? '#fff3d0' : '#e8dcc0';
      ctx.textAlign = 'left';
      // two short lines always, so no name ever spills into the next slot
      const lines = {
        screwdriver: ['Screw-', 'driver'],
        brassKey: ['Brass', 'key'],
        keeperNote: ["Keeper's", 'note'],
        fuse: ['Ceramic', 'fuse'],
        lampOil: ['Lamp', 'oil'],
      }[item] || [logic.ITEMS[item].name];
      lines.forEach((line, i) => {
        ctx.fillText(line, slot.x + 50, slot.y + 20 + i * 18);
      });
    } else {
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillStyle = 'rgba(184,168,136,0.5)';
      ctx.textAlign = 'center';
      ctx.fillText('· empty ·', slot.x + slot.w / 2, slot.y + slot.h / 2 + 1);
    }
  }
}

function drawTitle(t) {
  ctx.fillStyle = 'rgba(5,9,12,0.66)';
  ctx.fillRect(0, 56, W, 592);
  const cx = W / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#bcd8f2';
  ctx.fillText('a lighthouse keeper\u2019s room · one night · three locks', cx, 168);
  ctx.font = '700 72px Georgia, serif';
  ctx.shadowColor = 'rgba(255,190,100,0.55)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffd98c';
  ctx.fillText('THE TIDAL', cx, 238);
  ctx.fillText('CLOCK ROOM', cx, 316);
  ctx.shadowBlur = 0;
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('The clock stopped at 7:42. The keypad is dark. The tide bell rings at dawn.', cx, 384);
  ctx.fillText('Find what the room is hiding in plain sight, and get out.', cx, 414);
  const pulse = 0.72 + 0.28 * Math.sin(t * 3.2);
  roundRect(ctx, cx - 170, 452, 340, 60, 12);
  ctx.fillStyle = 'rgba(109,76,34,' + (0.85 * pulse + 0.15) + ')';
  ctx.fill();
  ctx.strokeStyle = '#ffd98c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = '700 24px Georgia, serif';
  ctx.fillStyle = '#fff3d0';
  ctx.fillText('CLICK TO BEGIN', cx, 483);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('mouse + keyboard · H for a hint · sound on first click', cx, 548);
}

function drawWinBoard() {
  const cx = W / 2;
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  ctx.fillRect(0, 56, W, 556);
  roundRect(ctx, cx - 300, 150, 600, 392, 18);
  const grad = ctx.createLinearGradient(0, 150, 0, 542);
  grad.addColorStop(0, 'rgba(46,36,23,0.97)');
  grad.addColorStop(1, 'rgba(29,21,12,0.97)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#ffd98c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#bcd8f2';
  ctx.fillText('the bolt throws back — cold sea air, first light', cx, 196);
  ctx.font = '700 64px Georgia, serif';
  ctx.shadowColor = 'rgba(255,190,100,0.6)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffd98c';
  ctx.fillText('YOU ESCAPED', cx, 258);
  ctx.shadowBlur = 0;
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  const rows = [
    'Time in the room ···· ' + formatTime(state.elapsedSec),
    'Moves ····················· ' + state.moves,
    'Hints taken ············· ' + state.hintsUsed,
    'Wrong codes ··········· ' + state.wrongCodes,
  ];
  rows.forEach((row, i) => ctx.fillText(row, cx, 312 + i * 31));
  ctx.font = '700 30px Georgia, serif';
  ctx.fillStyle = '#ffd98c';
  ctx.fillText('SCORE ' + logic.score(state), cx, 440);
  roundRect(ctx, 540, 462, 200, 54, 11);
  ctx.fillStyle = '#6d4c22';
  ctx.fill();
  ctx.strokeStyle = '#ffd98c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = '700 20px Georgia, serif';
  ctx.fillStyle = '#fff3d0';
  ctx.fillText('PLAY AGAIN', cx, 490);
}

// --- boot + loop -----------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot && applyShotPose(shot, state, ui)) {
  ui.showTitle = false;
}

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.1, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  const t = ui.frozen ? 12.5 : stamp / 1000;
  if (!ui.frozen && !ui.showTitle && state.phase === 'playing') {
    state.elapsedSec += dt;
  }
  if (ui.messageFlash > 0) ui.messageFlash = Math.max(0, ui.messageFlash - dt * 1.4);
  ctx.clearRect(0, 0, W, H);
  drawRoom(ctx, state, t, ui.panel ? null : ui.hoverId);
  drawHud(t);
  drawMessageBar();
  drawInventory();
  if (ui.panel) drawPanel(ctx, ui.panel, state, ui.hoverButton, t);
  if (ui.showTitle) drawTitle(t);
  if (state.phase === 'escaped' && !ui.showTitle) drawWinBoard();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
