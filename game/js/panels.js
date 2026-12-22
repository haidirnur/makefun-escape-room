// panels.js — zoom / examine panels for The Tidal Clock Room.
//
// Clicking a hotspot in the room opens one of these close-ups over the room:
// the stopped clock, the gilt bookshelf, the drawer dials, the cabinet
// padlock, the fuse box, and the door keypad. Each panel declares its own
// buttons; main.js hit-tests them and routes the ids back into puzzle-logic.

import { roundRect, drawClockFace, drawBookshelf, drawDial, drawPadlock,
  drawKeypadPlate } from './room-art.js';
import { drawItemIcon } from './items-art.js';
import { ITEMS } from './puzzle-logic.js';

export const PANEL = { x: 330, y: 92, w: 620, h: 452 };

const TITLES = {
  clock: 'THE STOPPED CLOCK',
  books: 'THE BOOKSHELF',
  drawer: 'LOCK 1 · THE DESK DRAWER',
  cabinet: 'LOCK 2 · THE GLASS CABINET',
  fuseBox: 'THE FUSE BOX',
  keypad: 'LOCK 3 · THE DOOR KEYPAD',
  painting: 'THE PAINTING',
  tideChart: 'THE TIDE TABLE',
  help: 'HOW TO ESCAPE',
};

export function panelButtons(panel, state) {
  const p = PANEL;
  const buttons = [{ id: 'close', x: p.x + p.w - 52, y: p.y + 12, w: 40, h: 40, label: '✕' }];
  if (panel === 'drawer' && !state.flags.drawerOpen) {
    for (let i = 0; i < 3; i++) {
      const cx = p.x + 170 + i * 140;
      buttons.push({ id: 'dial-' + i + '-up', x: cx - 34, y: p.y + 136, w: 68, h: 38, label: '▲' });
      buttons.push({ id: 'dial-' + i + '-down', x: cx - 34, y: p.y + 302, w: 68, h: 38, label: '▼' });
    }
    buttons.push({ id: 'drawer-try', x: p.x + p.w / 2 - 110, y: p.y + 368, w: 220, h: 52, label: 'PULL THE DRAWER' });
  }
  if (panel === 'drawer' && state.flags.drawerOpen) {
    if (!state.flags.brassKeyTaken) {
      buttons.push({ id: 'take-key', x: p.x + 120, y: p.y + 330, w: 170, h: 52, label: 'TAKE BRASS KEY' });
    }
    if (!state.flags.noteTaken) {
      buttons.push({ id: 'take-note', x: p.x + 330, y: p.y + 330, w: 170, h: 52, label: "TAKE THE NOTE" });
    }
  }
  if (panel === 'cabinet' && !state.flags.cabinetOpen) {
    buttons.push({ id: 'cabinet-use', x: p.x + p.w / 2 - 130, y: p.y + 356, w: 260, h: 54, label: 'USE THE SELECTED KEY' });
  }
  if (panel === 'cabinet' && state.flags.cabinetOpen) {
    if (!state.flags.fuseTaken) {
      buttons.push({ id: 'take-fuse', x: p.x + 110, y: p.y + 340, w: 180, h: 52, label: 'TAKE THE FUSE' });
    }
    if (!state.flags.oilTaken) {
      buttons.push({ id: 'take-oil', x: p.x + 330, y: p.y + 340, w: 180, h: 52, label: 'TAKE LAMP OIL' });
    }
  }
  if (panel === 'fuseBox' && !state.flags.fuseInstalled) {
    buttons.push({
      id: 'fusebox-use',
      x: p.x + p.w / 2 - 140, y: p.y + 356, w: 280, h: 54,
      label: state.flags.fuseBoxOpen ? 'SEAT THE SELECTED FUSE' : 'UNSCREW WITH SELECTED TOOL',
    });
  }
  if (panel === 'keypad' && state.flags.fuseInstalled && !state.flags.keypadUnlocked) {
    const kx0 = p.x + p.w / 2 - 138;
    const ky0 = p.y + 128;
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0'];
    keys.forEach((k, i) => {
      buttons.push({
        id: 'key-' + k,
        x: kx0 + (i % 3) * 96, y: ky0 + Math.floor(i / 3) * 72,
        w: 84, h: 60, label: k,
      });
    });
  }
  return buttons;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function caption(ctx, text, y) {
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  wrapText(ctx, text, PANEL.x + PANEL.w / 2, y, PANEL.w - 110, 26);
}

function drawButton(ctx, b, hoverId) {
  const hover = hoverId === b.id;
  roundRect(ctx, b.x, b.y, b.w, b.h, 9);
  const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  if (hover) {
    grad.addColorStop(0, '#8a6a34');
    grad.addColorStop(1, '#6d4c22');
  } else {
    grad.addColorStop(0, '#4a3a22');
    grad.addColorStop(1, '#332612');
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = hover ? '#ffd98c' : '#c9a45c';
  ctx.lineWidth = hover ? 3 : 2;
  ctx.stroke();
  ctx.font = '700 ' + (b.label.length > 3 ? 16 : 22) + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = hover ? '#fff3d0' : '#e8cf9a';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

export function drawPanel(ctx, panel, state, hoverId, t) {
  const p = PANEL;
  // dim the room behind
  ctx.fillStyle = 'rgba(6,10,12,0.62)';
  ctx.fillRect(0, 56, 1280, 592);
  // panel body: dark wood + brass rim
  roundRect(ctx, p.x, p.y, p.w, p.h, 16);
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, '#2e2417');
  grad.addColorStop(1, '#1d150c');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRect(ctx, p.x + 9, p.y + 9, p.w - 18, p.h - 18, 12);
  ctx.strokeStyle = 'rgba(201,164,92,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // title
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98c';
  ctx.fillText(TITLES[panel] || '', p.x + p.w / 2, p.y + 36);
  ctx.strokeStyle = 'rgba(201,164,92,0.5)';
  ctx.beginPath();
  ctx.moveTo(p.x + 90, p.y + 58);
  ctx.lineTo(p.x + p.w - 90, p.y + 58);
  ctx.stroke();

  if (panel === 'clock') {
    drawClockFace(ctx, p.x + p.w / 2, p.y + 216, 128, true);
    caption(ctx, 'Stopped at 7:42 — hour, then both minute digits. '
      + 'Three numbers, kept in plain sight.', p.y + 392);
  } else if (panel === 'books') {
    drawBookshelf(ctx, p.x + 90, p.y + 76, p.w - 180, 268, true);
    caption(ctx, 'Four spines are picked out in gilt Roman numerals. '
      + 'Read them shelf by shelf, left to right.', p.y + 392);
  } else if (panel === 'drawer') {
    if (!state.flags.drawerOpen) {
      for (let i = 0; i < 3; i++) {
        drawDial(ctx, p.x + 170 + i * 140, p.y + 238, 54, state.dials[i]);
      }
      caption(ctx, 'Three brass dials. The room keeps the number somewhere '
        + 'you can see it — what stopped, and when?', p.y + 90);
    } else {
      // open drawer tray, close up
      roundRect(ctx, p.x + 70, p.y + 120, p.w - 140, 180, 12);
      ctx.fillStyle = '#17100a';
      ctx.fill();
      ctx.strokeStyle = '#6d4c22';
      ctx.lineWidth = 4;
      ctx.stroke();
      if (!state.flags.brassKeyTaken) {
        drawItemIcon(ctx, 'brassKey', p.x + 205, p.y + 208, 92);
        ctx.font = '700 16px Georgia, serif';
        ctx.fillStyle = '#e8cf9a';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS.brassKey.name.toUpperCase(), p.x + 205, p.y + 282);
      }
      if (!state.flags.noteTaken) {
        drawItemIcon(ctx, 'keeperNote', p.x + 415, p.y + 208, 84);
        ctx.font = '700 16px Georgia, serif';
        ctx.fillStyle = '#e8cf9a';
        ctx.textAlign = 'center';
        ctx.fillText("KEEPER'S NOTE", p.x + 415, p.y + 282);
      }
      if (state.flags.brassKeyTaken && state.flags.noteTaken) {
        caption(ctx, 'Empty now, but for dust and a smell of paraffin.', p.y + 210);
      }
    }
  } else if (panel === 'cabinet') {
    if (!state.flags.cabinetOpen) {
      drawPadlock(ctx, p.x + p.w / 2, p.y + 190, 150, false);
      caption(ctx, 'A wave is stamped on the padlock — the same wave as on '
        + 'a certain brass key. Select the key below, then use it.', p.y + 316);
    } else {
      drawPadlock(ctx, p.x + p.w / 2, p.y + 104, 64, true);
      if (!state.flags.fuseTaken) {
        drawItemIcon(ctx, 'fuse', p.x + 200, p.y + 232, 96);
        ctx.font = '700 16px Georgia, serif';
        ctx.fillStyle = '#e8cf9a';
        ctx.textAlign = 'center';
        ctx.fillText('CERAMIC FUSE', p.x + 200, p.y + 306);
      }
      if (!state.flags.oilTaken) {
        drawItemIcon(ctx, 'lampOil', p.x + 420, p.y + 232, 84);
        ctx.font = '700 16px Georgia, serif';
        ctx.fillStyle = '#e8cf9a';
        ctx.textAlign = 'center';
        ctx.fillText('LAMP OIL', p.x + 420, p.y + 306);
      }
      if (state.flags.fuseTaken && state.flags.oilTaken) {
        caption(ctx, 'Jars of things that keep a lighthouse lit. '
          + 'Nothing else you need.', p.y + 232);
      }
    }
  } else if (panel === 'fuseBox') {
    const bx = p.x + p.w / 2 - 110;
    const by = p.y + 92;
    roundRect(ctx, bx, by, 220, 220, 14);
    ctx.fillStyle = state.flags.fuseBoxOpen ? '#14181a' : '#4a4238';
    ctx.fill();
    ctx.strokeStyle = '#0e0a06';
    ctx.lineWidth = 4;
    ctx.stroke();
    if (!state.flags.fuseBoxOpen) {
      ctx.font = '700 64px Georgia, serif';
      ctx.fillStyle = '#c9b98a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡', p.x + p.w / 2, by + 92);
      ctx.fillStyle = '#8a8272';
      for (const [sx, sy] of [[22, 22], [198, 22], [22, 198], [198, 198]]) {
        ctx.beginPath();
        ctx.arc(bx + sx, by + sy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3a342c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx + sx - 7, by + sy);
        ctx.lineTo(bx + sx + 7, by + sy);
        ctx.stroke();
      }
      caption(ctx, 'Screwed shut with four flat-head screws. '
        + 'The keypad will stay dark until this is mended.', p.y + 336);
    } else if (!state.flags.fuseInstalled) {
      roundRect(ctx, bx + 34, by + 74, 152, 72, 12);
      ctx.fillStyle = '#0a0e10';
      ctx.fill();
      ctx.strokeStyle = '#3a2c1c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bx + 52, by + 110);
      ctx.lineTo(bx + 102, by + 92);
      ctx.moveTo(bx + 168, by + 110);
      ctx.lineTo(bx + 120, by + 128);
      ctx.stroke();
      caption(ctx, 'The old fuse is blackened and split. '
        + 'Seat a sound one and the keypad wakes.', p.y + 336);
    } else {
      roundRect(ctx, bx + 34, by + 74, 152, 72, 12);
      ctx.fillStyle = '#0a0e10';
      ctx.fill();
      drawItemIcon(ctx, 'fuse', p.x + p.w / 2, by + 110, 110);
      ctx.beginPath();
      ctx.arc(p.x + p.w / 2, by + 40, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#8ee08a';
      ctx.shadowColor = '#8ee08a';
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.shadowBlur = 0;
      caption(ctx, 'Power hums through the new fuse. '
        + 'The door keypad is awake — four digits.', p.y + 336);
    }
  } else if (panel === 'keypad') {
    if (!state.flags.fuseInstalled) {
      drawKeypadPlate(ctx, p.x + p.w / 2 - 84, p.y + 84, 168, 252, state, true);
      caption(ctx, 'Dark and silent. No power, no code — '
        + 'the fuse box beside the door is where to look.', p.y + 392);
    } else {
      // display strip, then the digit buttons are drawn as buttons below
      roundRect(ctx, p.x + p.w / 2 - 138, p.y + 76, 276, 42, 8);
      ctx.fillStyle = '#2a1a08';
      ctx.fill();
      ctx.strokeStyle = '#c9862e';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '700 30px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ffc266';
      ctx.fillText(state.keypadEntry.padEnd(4, '·'), p.x + p.w / 2, p.y + 98);
      ctx.shadowBlur = 0;
      caption(ctx, 'Four gilt numbers, left to right. '
        + 'A wrong code buzzes and resets.', p.y + 424);
    }
  } else if (panel === 'painting') {
    caption(ctx, 'This room, decades ago: the same stopped clock, '
      + 'the drawer painted a fraction open. Someone left you a map '
      + 'disguised as art.', p.y + 210);
    drawClockFace(ctx, p.x + p.w / 2, p.y + 300, 62, false);
  } else if (panel === 'tideChart') {
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#e8dcc0';
    ctx.textAlign = 'center';
    const rows = ['LOW WATER ···· 04:17', 'HIGH WATER ··· 10:03',
      'LOW WATER ···· 16:41', 'HIGH WATER ··· 22:28'];
    rows.forEach((row, i) => ctx.fillText(row, p.x + p.w / 2, p.y + 150 + i * 42));
    caption(ctx, 'A pencilled arrow points from the chart to the bookshelf. '
      + 'The keeper wanted the shelf read.', p.y + 360);
  } else if (panel === 'help') {
    ctx.font = '19px Georgia, serif';
    ctx.fillStyle = '#e8dcc0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lines = [
      '• Click anything in the room to examine it up close.',
      '• Click a found item in the inventory bar to hold it,',
      '   then click where it belongs (a lock, the fuse box).',
      '• Three locks: drawer dials, cabinet padlock, door keypad.',
      '• Every code is written somewhere in plain sight.',
      '• Keys: H hint · M mute · Esc close panel · 1–5 select item.',
      '• Escape before the tide bell. Fewer hints, higher score.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, p.x + 66, p.y + 118 + i * 40));
  }

  for (const b of panelButtons(panel, state)) {
    if (panel === 'keypad' && b.id.startsWith('key-')) {
      // keypad keys get the amber keypad look
      const hover = hoverId === b.id;
      roundRect(ctx, b.x, b.y, b.w, b.h, 9);
      ctx.fillStyle = hover ? '#6d5636' : '#4a4238';
      ctx.fill();
      ctx.strokeStyle = hover ? '#ffd98c' : '#14181a';
      ctx.lineWidth = hover ? 3 : 2;
      ctx.stroke();
      ctx.font = '700 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffd98c';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    } else {
      drawButton(ctx, b, hoverId);
    }
  }
  void t;
}
