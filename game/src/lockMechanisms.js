// The weight of iron: 30-degree detents with overshoot, keypad keys that
// travel, a lever that takes effort, six bolts that leave one by one.

export const FEEL = {
  pickupMs: 220, detentMs: 180, overshootDeg: 3.5, snapMs: 45,
  keyDownMs: 65, keyUpMs: 95, leverMs: 340, valveDelayMs: 140,
  floodMs: 1800, boltMs: 130, wheelMs: 1400, doorMs: 1600,
};

export function createSluiceDial(state) {
  return { state, shown: state.dialNotch, from: state.dialNotch, to: state.dialNotch, t0: 0 };
}
export function createTelegraphKeypad(state) { return { state, pressed: null, t0: 0 }; }
export function pressTelegraphKey(mech, key) { mech.pressed = key; mech.t0 = performance.now(); }
// Brass key travel: 65 ms down, 95 ms spring back. Returns 0..1 depth.
export function stepKeypadKey(mech, now = performance.now()) {
  const t = now - mech.t0;
  if (!mech.pressed || t > FEEL.keyDownMs + FEEL.keyUpMs) return 0;
  return t < FEEL.keyDownMs ? t / FEEL.keyDownMs : 1 - (t - FEEL.keyDownMs) / FEEL.keyUpMs;
}
export function createBulkheadTumbler(state) {
  return { state, door: 0, doorT0: 0, wheel: 0 };
}
export function turnDial(dial, notch) {
  dial.from = dial.shown; dial.to = notch; dial.t0 = performance.now();
  dial.state.dialNotch = notch;
}
// 180 ms travel, +3.5° past the notch, 45 ms snap home.
export function stepDetentAnimations(dial, now = performance.now()) {
  const t = now - dial.t0, total = FEEL.detentMs + FEEL.snapMs;
  if (t >= total) { dial.shown = dial.to; return dial.shown; }
  const over = FEEL.overshootDeg / 30 * Math.sign(dial.to - dial.from || 1);
  if (t < FEEL.detentMs) {
    const k = t / FEEL.detentMs, e = 1 - Math.pow(1 - k, 3);
    dial.shown = dial.from + (dial.to + over - dial.from) * e;
  } else {
    const k = (t - FEEL.detentMs) / FEEL.snapMs;
    dial.shown = dial.to + over * (1 - k);
  }
  return dial.shown;
}
export function stepBulkheadDoor(tumbler, now = performance.now()) {
  if (!tumbler.state.escaped) return 0;
  if (!tumbler.doorT0) tumbler.doorT0 = now;
  const t = now - tumbler.doorT0; tumbler.elapsed = t;
  // in sequence, never overlapping: 6 bolts, then wheel, then the leaf
  tumbler.wheel = Math.min(1, Math.max(0, (t - FEEL.boltMs * 6) / FEEL.wheelMs));
  const k = Math.min(1, Math.max(0, (t - FEEL.boltMs * 6 - FEEL.wheelMs) / FEEL.doorMs));
  tumbler.door = 1 - Math.pow(1 - k, 3);
  return tumbler.door;
}
export const RING_ALPHABETS = ['0123456789', '0123456789', '0123456789', 'NESW'];
export function turnRing(state, index, dir) {
  const a = RING_ALPHABETS[index];
  const cur = a.indexOf(String(state.rings[index]));
  const next = a[(cur + dir + a.length) % a.length];
  state.rings[index] = index === 3 ? next : Number(next);
  return state.rings[index];
}
