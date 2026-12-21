// Stall-gated hints. The interkom stays dark while you are moving; it wakes
// only after 90 seconds without progress or 5 wrong tries on a lock.
import { phaseOf } from './puzzleGraph.js';
const TIERS = [
  ['The keeper left his work on the surveyor desk, east side.',
   'A brass pin on the desk answers the empty hub of the west sluice. The pilaster already says where to stop.',
   'Fit the CRANK PIN, turn the sluice dial to notch 5 — the 1.8M · V-5 stencil — and pull the lever.'],
  ['Half-flood moved two things at once: the well, and the east wall.',
   'What floated up in the cistern can be unscrewed in your hands. What the pipes pushed open carries a number.',
   'Take the FLOAT TUBE, inspect it and unscrew the cap twice. Then read the manometer behind the specimen glass.'],
  ['The keypad code lives in two places, never on one paper.',
   'Chalk on the east wall: KEYPAD = MANO + CARD. The card belongs on the tide matrix by the storm window.',
   'Manometer 47, then the two punched windows isolate 29. Send 4729.'],
  ['The barograph glass by the storm window is still locked, and the sea outside is worth a look.',
   '200 grams drops a drawer; the key inside fits the barograph glass by the window. Look outside while you are there.',
   'Weigh the 200g WEIGHT, open the barograph with the CABINET KEY, and note the sea pole and the beacon.'],
  ['The bulkhead is a pressure door. Dry, it is only iron.',
   'Bypass key, notch 9, full tide. The floor plate names the four rings: sea minus well, drift, beacon, vane.',
   'Flood to 3.0M. Sea pole 7 minus well 3 gives A. Drift, beacon flashes and the vane give the rest.'],
  ['You are out. Free inspect keeps the room alive.', '', ''],
];
export function createStallHintDirector(state) { return { state }; }
export function hintStatus(state, now = performance.now()) {
  const stall = (now - state.lastProgressAt) / 1000;
  const sinceHint = state.lastHintAt ? (now - state.lastHintAt) / 1000 : 999;
  const unlocked = (stall >= 90 || state.failures >= 5) && state.hintTier < 3;
  return { stall: Math.floor(stall), unlocked: unlocked && sinceHint >= 45, gated: unlocked, wait: Math.max(0, Math.ceil(45 - sinceHint)) };
}
export function recordProgressMilestone(state, now = performance.now()) {
  state.lastProgressAt = now; state.failures = 0; state.hintTier = 0;
}
export function recordLockMistake(state) { state.failures += 1; }
export function requestTieredHint(state, now = performance.now()) {
  const st = hintStatus(state, now);
  if (!st.unlocked || state.hintTier >= 3) return null; // three tiers, never a fourth charge
  const tier = Math.min(2, state.hintTier);
  state.hintTier += 1; state.hintsUsed += 1; state.lastHintAt = now;
  return { tier: tier + 1, text: TIERS[phaseOf(state)][tier] };
}
