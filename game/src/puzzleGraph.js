// CAISSON 07: single-room 3D tidal escape game — 3 locks, 3 water levels, 6 tools, deterministic solver, stall-gated hints (90s / 5 fails).
import { createTideController, commandSluiceNotch } from './tideSimulation.js';
// The room is one machine. Every code is assembled from two places in it,
// the well can always be drained again, and no tool is ever consumed away.

export const CANONICAL_STEPS = [
  'read floor plate', 'take crank pin', 'sluice notch 5', 'take float tube',
  'unscrew float tube', 'read manometer 47', 'punch card isolates 29',
  'keypad 4729', '200g on balance', 'barograph drift 7',
  'bypass notch 9', 'bulkhead 4-7-3-W',
];

export function createPuzzleState(now = performance.now()) {
  return {
    startedAt: now, escapedAt: 0, water: 0, notch: 0, dialNotch: 0,
    items: [], usedItems: [], selectedItem: null,
    pinInstalled: false, bypassInstalled: false, floatOpened: false,
    specimenOpen: false, manometerSeen: false, cardApplied: false,
    weightPlaced: false, drawerOpen: false, barographOpen: false,
    plateSeen: false, logSeen: false, seaSeen: false, beaconSeen: false,
    keypad: '', lock1: false, lock2: false, lock3: false, vaneLive: false,
    rings: [0, 0, 0, 'N'], activeRing: 0, notes: [], failures: 0,
    wrongTotal: 0, hintsUsed: 0, hintTier: 0, lastProgressAt: now,
    lastHintAt: 0, escaped: false, freeInspect: false, message: '',
    station: 0, milestones: [],
  };
}

export function note(state, text) {
  if (!state.notes.includes(text) && state.notes.length < 8) state.notes.push(text);
}
export function progress(state, name, now = performance.now()) {
  if (state.milestones.includes(name)) return; // repeats never reset the stall clock
  state.milestones.push(name);
  state.lastProgressAt = now; state.failures = 0; state.hintTier = 0;
}
export function has(state, id) { return state.items.includes(id); }
export function give(state, id) { if (!has(state, id)) state.items.push(id); }
export function markUsed(state, id) {
  if (!state.usedItems.includes(id)) state.usedItems.push(id);
}

const SOCKETS = {
  'crank-pin': 'sluice', 'float-tube': 'hands', 'punch-card': 'tide-matrix',
  'weight-200': 'balance', 'cabinet-key': 'barograph', 'bypass-key': 'sluice-bypass',
};

export function applyItemToTarget(state, item, target) {
  if (SOCKETS[item] !== target) return { ok: false, why: 'That tool has no socket here.' };
  if (item === 'crank-pin') { state.pinInstalled = true; markUsed(state, item); progress(state, 'pin'); return { ok: true, why: 'The crank pin seats with a heavy brass clunk.' }; }
  if (item === 'bypass-key') { state.bypassInstalled = true; markUsed(state, item); progress(state, 'bypass'); return { ok: true, why: 'Bypass key turned. Notches 6–11 are free.' }; }
  if (item === 'punch-card') {
    state.cardApplied = true; note(state, 'Punch-card windows on the tide matrix: 29');
    progress(state, 'card'); return { ok: true, why: 'Two punched windows isolate 29.' };
  }
  if (item === 'weight-200') {
    state.weightPlaced = true; state.drawerOpen = true; markUsed(state, item);
    progress(state, 'balance'); return { ok: true, why: 'The beam sinks. A hidden drawer drops open.' };
  }
  if (item === 'cabinet-key') {
    state.barographOpen = true; markUsed(state, item);
    note(state, 'Barograph vernier: DRIFT 7'); progress(state, 'barograph');
    return { ok: true, why: 'Glass open. The vernier reads DRIFT: 7.' };
  }
  return { ok: false, why: 'Inspect it in your hands.' };
}

export function submitKeypadCode(state) {
  if (state.lock2) return { ok: true, why: 'The relay box is already open.' };
  if (state.keypad === '4729') {
    state.lock2 = true; state.vaneLive = true; progress(state, 'lock2');
    note(state, 'Roof vane, live again: W');
    return { ok: true, why: 'Relays fire in sequence. The vane swings to W.' };
  }
  state.failures += 1; state.wrongTotal += 1; // caller clears after the 400 ms buzz
  return { ok: false, why: 'Solenoid buzz. The line resets — nothing locks for good.' };
}

export function submitBulkheadCombination(state) {
  if (state.water < 3.0) {
    state.failures += 1; state.wrongTotal += 1;
    return { ok: false, why: 'The wheel will not move. The seal needs 3.0M of sea behind it.' };
  }
  const [a, b, c, d] = state.rings;
  if (a === 4 && b === 7 && c === 3 && d === 'W') {
    state.lock3 = true; state.escaped = true; state.escapedAt = performance.now();
    progress(state, 'escape');
    return { ok: true, why: 'Six bolts draw back. Storm light pours in.' };
  }
  state.failures += 1; state.wrongTotal += 1;
  return { ok: false, why: 'Tumblers grind and refuse. Read the room again.' };
}

export function phaseOf(state) {
  if (state.escaped) return 5;
  if (state.lock2 && state.barographOpen) return 4;
  if (state.lock2) return 3; // card laid but keypad unsent is still the keypad phase
  if (state.floatOpened) return 2;
  if (state.lock1) return 1;
  return 0;
}

export function gradeOf(state) {
  const secs = ((state.escapedAt || performance.now()) - state.startedAt) / 1000;
  if (state.hintsUsed === 0 && secs <= 600 && state.wrongTotal <= 3) return 'S';
  if (state.hintsUsed <= 1 && secs <= 900) return 'A';
  if (state.hintsUsed <= 3) return 'B';
  return 'C';
}

// Canonical graph + every named dead end, on a scratch state.
export function verifySolvabilityGraph() {
  const s = createPuzzleState(0), tide = createTideController(s), checks = [];
  const ok = (name, v) => checks.push({ name, pass: !!v });
  ok('no pin, no sea', !!commandSluiceNotch(tide, 5, 0));
  give(s, 'crank-pin'); ok('pin socket', applyItemToTarget(s, 'crank-pin', 'sluice').ok);
  ok('notch 9 stopped without bypass', !!commandSluiceNotch(tide, 9, 0) && s.water === 0);
  ok('half-flood by lever', !commandSluiceNotch(tide, 5, 0) && s.water === 1.8 && s.specimenOpen);
  give(s, 'float-tube'); give(s, 'punch-card'); give(s, 'weight-200'); s.floatOpened = true;
  ok('card', applyItemToTarget(s, 'punch-card', 'tide-matrix').ok);
  for (let i = 0; i < 6; i++) { s.keypad = '1111'; submitKeypadCode(s); s.keypad = ''; }
  ok('wrong codes never lock', !s.lock2);
  s.keypad = '4729'; ok('lock2 after failures', submitKeypadCode(s).ok);
  give(s, 'bypass-key');
  ok('balance', applyItemToTarget(s, 'weight-200', 'balance').ok);
  give(s, 'cabinet-key');
  ok('barograph', applyItemToTarget(s, 'cabinet-key', 'barograph').ok);
  ok('bypass', applyItemToTarget(s, 'bypass-key', 'sluice-bypass').ok);
  ok('high tide by lever', !commandSluiceNotch(tide, 9, 0) && s.water === 3.0);
  ok('always drainable', !commandSluiceNotch(tide, 0, 0) && s.water === 0);
  s.rings = [4, 7, 3, 'W'];
  ok('dry seal refused', !submitBulkheadCombination(s).ok);
  ok('reflood', !commandSluiceNotch(tide, 9, 0) && s.water === 3.0);
  ok('final needs room', submitBulkheadCombination(s).ok);
  ok('tools kept', s.items.length === 6);
  ok('wrong socket refused', !applyItemToTarget(s, 'punch-card', 'balance').ok);
  ok('notch 3 refused, sea stays', !!commandSluiceNotch(tide, 3, 0) && s.water === 3.0);
  ok('notch 8 refused, sea stays', !!commandSluiceNotch(tide, 8, 0) && s.water === 3.0);
  ok('only 0/5/9 move the sea', [1,2,3,4,6,7,8,10,11].every(n => !!commandSluiceNotch(tide, n, 0)));
  ok('card fits matrix only', !applyItemToTarget(s, 'punch-card', 'keypad').ok);
  return { pass: checks.every(c => c.pass), checks };
}
