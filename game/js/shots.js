// shots.js — deterministic screenshot poses (?shot=cover|dial|keypad|escape).
//
// Each pose drives the real puzzle-logic state machine through the genuine
// solve chain, then freezes the clock, so a screenshot is a true render of
// the game's own code in a state a player can actually reach — never a
// composite. Without ?shot=, the game starts normally at the title.

import * as logic from './puzzle-logic.js';

function solveToDrawer(state) {
  logic.startGame(state);
  logic.takeScrewdriver(state);
  logic.examine(state, 'clock');
  logic.turnDial(state, 0, 7);
  logic.turnDial(state, 1, 4);
  logic.turnDial(state, 2, 2);
  logic.tryDrawer(state);
  logic.takeBrassKey(state);
  logic.takeNote(state);
}

function solveToCabinet(state) {
  solveToDrawer(state);
  logic.selectItem(state, 'brassKey');
  logic.tryCabinet(state);
  logic.takeFuse(state);
  logic.takeOil(state);
}

function solveToKeypad(state) {
  solveToCabinet(state);
  logic.selectItem(state, 'screwdriver');
  logic.tryFuseBox(state);
  logic.selectItem(state, 'fuse');
  logic.tryFuseBox(state);
  logic.examine(state, 'books');
}

export const SHOT_POSES = {
  // The whole room mid-escape: two locks open, keypad lit, full inventory.
  cover(state, ui) {
    solveToKeypad(state);
    state.elapsedSec = 214;
    state.message = 'The keypad glows amber. Four gilt numbers, '
      + 'left to right — the shelf has been telling you all along.';
    ui.panel = null;
    ui.hoverId = 'keypad';
    ui.frozen = true;
  },
  // Lock one up close: the drawer dials at 7-4-0, one click from open.
  dial(state, ui) {
    logic.startGame(state);
    logic.takeScrewdriver(state);
    logic.examine(state, 'clock');
    logic.turnDial(state, 0, 7);
    logic.turnDial(state, 1, 4);
    state.elapsedSec = 96;
    state.message = 'The clock stopped at 7:42. Two dials agree with it already…';
    ui.panel = 'drawer';
    ui.frozen = true;
  },
  // Lock three up close: powered keypad, half the code entered.
  keypad(state, ui) {
    solveToKeypad(state);
    logic.pressKeypad(state, '3');
    logic.pressKeypad(state, '5');
    state.elapsedSec = 268;
    state.message = 'III · V · … the gilt spines read left to right.';
    ui.panel = 'keypad';
    ui.frozen = true;
  },
  // Out: the iron door open on the dawn, score on the board.
  escape(state, ui) {
    solveToKeypad(state);
    for (const d of logic.KEYPAD_CODE) logic.pressKeypad(state, d);
    state.elapsedSec = 312;
    ui.panel = null;
    ui.frozen = true;
  },
};

export function applyShotPose(name, state, ui) {
  const pose = SHOT_POSES[name];
  if (!pose) return false;
  pose(state, ui);
  return true;
}
