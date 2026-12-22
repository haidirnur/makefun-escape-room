// puzzle-logic.js — the pure escape-room state machine for The Tidal Clock Room.
//
// No DOM, no canvas, no audio: every rule of the room lives here so the whole
// solve chain can be exercised headlessly (see the smoke test) and so the
// renderer only ever draws what this module says is true.
//
// The chain, in order:
//   1. A screwdriver hides in the plant pot (free pickup, teaches inventory).
//   2. LOCK ONE — the desk drawer's three dials. The wall clock stopped at
//      7:42, hidden in plain sight; the dials want 7-4-2. Inside: a brass key
//      and the keeper's note.
//   3. LOCK TWO — the glass cabinet's padlock takes the brass key. Inside: a
//      ceramic fuse (and a jar of lamp oil, a red herring you may carry).
//   4. The fuse box beside the door is screwed shut: screwdriver opens it,
//      the fuse powers the door keypad.
//   5. LOCK THREE — the door keypad wants four digits. Four book spines on
//      the shelf are picked out in gilt Roman numerals: III · V · I · IX,
//      read left to right as 3-5-1-9.
//   6. The bolt throws, the door opens, you escape before the tide bell.

export const DRAWER_CODE = [7, 4, 2];
export const KEYPAD_CODE = '3519';
export const CLOCK_TIME = '7:42';
export const BOOK_NUMERALS = ['III', 'V', 'I', 'IX'];

export const ITEMS = {
  screwdriver: {
    name: 'Screwdriver',
    blurb: 'A flat-head screwdriver, still gritty with potting soil.',
  },
  brassKey: {
    name: 'Brass key',
    blurb: 'Heavy, warm from the drawer. A wave is stamped on its bow.',
  },
  keeperNote: {
    name: "Keeper's note",
    blurb: '"Fuse blew again. Spare is locked in the glass cabinet. '
      + 'Door pad wants the shelf numbers, gilt ones, left to right. — E."',
  },
  fuse: {
    name: 'Ceramic fuse',
    blurb: 'A fat ceramic fuse, its wire bright and unbroken.',
  },
  lampOil: {
    name: 'Lamp oil',
    blurb: 'A corked jar of lamp oil. Smells of paraffin and patience.',
  },
};

export function createGame() {
  return {
    phase: 'title', // title -> playing -> escaped
    inventory: [],
    selected: null,
    flags: {
      screwdriverTaken: false,
      drawerOpen: false,
      brassKeyTaken: false,
      noteTaken: false,
      cabinetOpen: false,
      fuseTaken: false,
      oilTaken: false,
      fuseBoxOpen: false,
      fuseInstalled: false,
      keypadUnlocked: false,
      doorOpen: false,
    },
    dials: [0, 0, 0],
    keypadEntry: '',
    moves: 0,
    hintsUsed: 0,
    wrongCodes: 0,
    elapsedSec: 0,
    message: 'The tide bell will ring at dawn. Get out before it does.',
    lastEvent: null, // 'pickup' | 'unlock' | 'denied' | 'power' | 'escape' | ...
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

function say(state, message, event = null) {
  state.message = message;
  state.lastEvent = event;
  return state;
}

function countMove(state) {
  state.moves += 1;
}

export function startGame(state) {
  if (state.phase === 'title') {
    state.phase = 'playing';
    say(state, 'Locked in the clock room. The clock stopped at ' + CLOCK_TIME
      + ' — or is it telling you something?', 'start');
  }
  return state;
}

export function selectItem(state, item) {
  state.selected = state.selected === item ? null : item;
  if (state.selected) {
    say(state, ITEMS[item].name + ' in hand. ' + ITEMS[item].blurb, 'select');
  }
  return state;
}

function pickup(state, item, flag, message) {
  if (state.flags[flag]) return say(state, 'Nothing more there.', 'denied');
  state.flags[flag] = true;
  state.inventory.push(item);
  countMove(state);
  return say(state, message, 'pickup');
}

// --- free pickups -----------------------------------------------------------

export function takeScrewdriver(state) {
  return pickup(state, 'screwdriver', 'screwdriverTaken',
    'You fish a screwdriver out of the plant pot. Someone hid it in plain sight.');
}

export function takeBrassKey(state) {
  if (!state.flags.drawerOpen) return say(state, 'The drawer is locked fast.', 'denied');
  return pickup(state, 'brassKey', 'brassKeyTaken',
    'A brass key with a wave stamped on its bow. It feels made for the cabinet.');
}

export function takeNote(state) {
  if (!state.flags.drawerOpen) return say(state, 'The drawer is locked fast.', 'denied');
  return pickup(state, 'keeperNote', 'noteTaken', ITEMS.keeperNote.blurb);
}

export function takeFuse(state) {
  if (!state.flags.cabinetOpen) return say(state, 'Behind locked glass, a ceramic fuse glints.', 'denied');
  return pickup(state, 'fuse', 'fuseTaken',
    'You take the ceramic fuse. The door keypad has been dark all night…');
}

export function takeOil(state) {
  if (!state.flags.cabinetOpen) return say(state, 'Behind locked glass, a jar of lamp oil.', 'denied');
  return pickup(state, 'lampOil', 'oilTaken',
    'Lamp oil. Probably useless. You take it anyway — escape rooms reward that.');
}

// --- lock one: the drawer dials ---------------------------------------------

export function turnDial(state, index, delta) {
  if (state.flags.drawerOpen) return say(state, 'The drawer stands open.', 'denied');
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  countMove(state);
  return say(state, 'The dial clicks to ' + state.dials[index] + '.', 'dial');
}

export function tryDrawer(state) {
  if (state.flags.drawerOpen) return say(state, 'Already open.', 'denied');
  countMove(state);
  const right = state.dials.every((d, i) => d === DRAWER_CODE[i]);
  if (!right) {
    state.wrongCodes += 1;
    return say(state, 'The drawer rattles but holds. '
      + state.dials.join('-') + ' is not it. What in this room keeps a number?', 'denied');
  }
  state.flags.drawerOpen = true;
  return say(state, 'CLUNK. The dials line up and the drawer slides open: '
    + 'a brass key and a folded note.', 'unlock');
}

// --- lock two: the cabinet padlock ------------------------------------------

export function tryCabinet(state) {
  if (state.flags.cabinetOpen) return say(state, 'The cabinet stands open.', 'denied');
  countMove(state);
  if (!hasItem(state, 'brassKey')) {
    return say(state, 'A padlock with a wave stamped on it. You need its key.', 'denied');
  }
  if (state.selected !== 'brassKey') {
    return say(state, 'The padlock wants the brass key — select it in your '
      + 'inventory first, then use it here.', 'denied');
  }
  state.flags.cabinetOpen = true;
  state.selected = null;
  return say(state, 'The brass key turns like it was oiled yesterday. '
    + 'Inside: a ceramic fuse and a jar of lamp oil.', 'unlock');
}

// --- the fuse box ------------------------------------------------------------

export function tryFuseBox(state) {
  if (state.flags.fuseInstalled) {
    return say(state, 'The new fuse hums faintly. The keypad has power.', 'power');
  }
  countMove(state);
  if (!state.flags.fuseBoxOpen) {
    if (!hasItem(state, 'screwdriver')) {
      return say(state, 'The fuse box cover is screwed shut, and the keypad '
        + 'beside it is dark. You need a screwdriver.', 'denied');
    }
    if (state.selected !== 'screwdriver') {
      return say(state, 'Four flat-head screws. Select the screwdriver, then use it here.', 'denied');
    }
    state.flags.fuseBoxOpen = true;
    state.selected = null;
    return say(state, 'The cover comes away. One fuse is blackened and split — '
      + 'that is why the keypad is dead.', 'unlock');
  }
  if (!hasItem(state, 'fuse')) {
    return say(state, 'An empty, blackened socket. You need a sound fuse.', 'denied');
  }
  if (state.selected !== 'fuse') {
    return say(state, 'Select the ceramic fuse, then seat it in the socket.', 'denied');
  }
  state.flags.fuseInstalled = true;
  state.inventory = state.inventory.filter((i) => i !== 'fuse');
  state.selected = null;
  return say(state, 'The fuse seats with a click and the door keypad wakes, '
    + 'its digits glowing amber. Now: four numbers.', 'power');
}

// --- lock three: the door keypad ---------------------------------------------

export function pressKeypad(state, digit) {
  if (state.flags.keypadUnlocked) return say(state, 'The bolt is already thrown.', 'denied');
  if (!state.flags.fuseInstalled) {
    return say(state, 'The keypad is dark. No power, no code.', 'denied');
  }
  if (digit === 'C') {
    state.keypadEntry = '';
    return say(state, 'Entry cleared.', 'dial');
  }
  if (state.keypadEntry.length >= 4) return state;
  state.keypadEntry += digit;
  countMove(state);
  if (state.keypadEntry.length < 4) {
    return say(state, 'Keypad: ' + state.keypadEntry.padEnd(4, '·'), 'dial');
  }
  if (state.keypadEntry === KEYPAD_CODE) {
    state.flags.keypadUnlocked = true;
    state.flags.doorOpen = true;
    state.phase = 'escaped';
    return say(state, 'The bolt throws back and cold sea air rushes in. '
      + 'You are out, with the tide bell still silent.', 'escape');
  }
  state.wrongCodes += 1;
  const tried = state.keypadEntry;
  state.keypadEntry = '';
  return say(state, 'BZZT. ' + tried + ' is wrong and the pad resets. '
    + 'Four gilt numbers, left to right — where would a keeper shelve them?', 'denied');
}

// --- examining the room -------------------------------------------------------

export const EXAMINATIONS = {
  clock: 'The wall clock stopped at ' + CLOCK_TIME + '. Its second hand is '
    + 'pinned, deliberate as a finger pointing. Three numbers, if you read '
    + 'the hour and both minute digits.',
  books: 'Tide tables, almanacs, a shelf of salt-swollen novels. Four spines '
    + 'are picked out in gilt Roman numerals, left to right: '
    + BOOK_NUMERALS.join(' · ') + '. The rest are plain.',
  painting: 'A painting of this very room, decades ago. The clock in the '
    + 'painting shows the same stopped time, and someone has painted the '
    + 'drawer a fraction open.',
  tideChart: 'The tide chart is pinned crooked. Low water 04:17, high water '
    + '10:03. A pencilled arrow points from the chart to the bookshelf.',
  window: 'Moonlight on black water. The harbour wall is forty feet below; '
    + 'the window is barred besides. The door is the way out.',
  door: 'A riveted iron door. Beside it, an amber keypad and a fuse box. '
    + 'Three locks between you and the dawn, and this is the last.',
  desk: 'The keeper\u2019s desk: logbook, cold tea, and one locked drawer '
    + 'with three brass dials.',
  cabinet: 'A glass-fronted cabinet. A ceramic fuse and a jar of lamp oil '
    + 'wait behind a wave-stamped padlock.',
  plant: 'A stubborn fern in a clay pot. The soil has been disturbed recently.',
  logbook: '"Wind NE, sea moderate. Clock stopped again at the same minute. '
    + 'I leave it — it reminds me what this room runs on."',
};

export function examine(state, thing) {
  const text = EXAMINATIONS[thing];
  if (!text) return state;
  countMove(state);
  return say(state, text, 'examine');
}

// --- hints, in the order the room stalls --------------------------------------

export function nextHint(state) {
  const f = state.flags;
  let hint;
  if (!f.screwdriverTaken) {
    hint = 'Something in this room is hidden in plain sight, in soil. '
      + 'Check the plant pot.';
  } else if (!f.drawerOpen) {
    hint = 'The drawer wants three numbers. The room\u2019s biggest number-'
      + 'keeper is on the wall, stopped at ' + CLOCK_TIME + '.';
  } else if (!f.brassKeyTaken || !f.noteTaken) {
    hint = 'Take everything the drawer was hiding — and read the note.';
  } else if (!f.cabinetOpen) {
    hint = 'Select the brass key in your inventory, then click the cabinet padlock.';
  } else if (!f.fuseTaken) {
    hint = 'The cabinet was guarding a fuse. Take it.';
  } else if (!f.fuseBoxOpen) {
    hint = 'The keypad is dark for a reason. Select the screwdriver and '
      + 'open the fuse box beside the door.';
  } else if (!f.fuseInstalled) {
    hint = 'Select the ceramic fuse and seat it in the open fuse box.';
  } else if (!f.keypadUnlocked) {
    hint = 'Four digits, gilt, left to right: the Roman numerals on the '
      + 'bookshelf read ' + BOOK_NUMERALS.join(' · ') + '.';
  } else {
    hint = 'You are already out. Breathe the sea air.';
  }
  state.hintsUsed += 1;
  return say(state, 'Hint: ' + hint, 'hint');
}

// --- scoring -------------------------------------------------------------------

export function score(state) {
  const base = 1000;
  const timePenalty = Math.min(400, Math.floor(state.elapsedSec / 6));
  const movePenalty = Math.min(250, state.moves * 2);
  const hintPenalty = state.hintsUsed * 60;
  const wrongPenalty = state.wrongCodes * 25;
  return Math.max(50, base - timePenalty - movePenalty - hintPenalty - wrongPenalty);
}

export function locksOpened(state) {
  const f = state.flags;
  return (f.drawerOpen ? 1 : 0) + (f.cabinetOpen ? 1 : 0)
    + (f.keypadUnlocked ? 1 : 0);
}
