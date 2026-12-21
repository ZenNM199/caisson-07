// Tide physics: one sluice dial, three honest levels, buoyancy and the
// hydraulic signals that make distant parts of the room answer each other.

// Only the three marked detents move the sea: 0 dry, 5 half-flood, 9 high
// tide. Every other notch shudders and settles — V-5 must be read, not guessed.
export const NOTCH_LEVELS = { 0: 0.0, 5: 1.8, 9: 3.0 };

export function tideName(level) {
  if (level < 0.05) return 'DRY';
  if (level < 2.85) return 'HALF-FLOOD';
  return 'HIGH TIDE';
}
export function createTideController(state) {
  return { state, shown: state.water, from: state.water, to: state.water, t0: 0, surge: 0 };
}

// Returns a refusal string, or null when the sea is actually moving.
export function commandSluiceNotch(tide, notch, now = performance.now()) {
  const s = tide.state;
  if (!s.pinInstalled) return 'The hub is empty. The dial needs its crank pin.';
  if (notch > 5 && !s.bypassInstalled) return 'A safety stop blocks notches 6–11. It wants a bypass key.';
  if (!(notch in NOTCH_LEVELS)) return `Notch ${notch} has no detent. The gate shudders, settles, and the sea stays at ${s.water.toFixed(1)}M.`;
  tide.from = tide.shown; tide.to = NOTCH_LEVELS[notch]; tide.t0 = now + 340 + 140; // lever travel, then valve delay
  s.notch = notch; s.water = tide.to;
  if (s.water >= 1.8) { s.lock1 = true; s.specimenOpen = true; }
  if (s.water < 0.05 && notch === 0) s.lock1 = s.lock1; // a solved lock stays solved
  return null;
}

export function stepWaterLevel(tide, now = performance.now()) {
  const k = Math.min(1, Math.max(0, (now - tide.t0) / 1800));
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  tide.shown = tide.from + (tide.to - tide.from) * e;
  tide.surge = (k > 0 && k < 1) ? Math.sin(k * Math.PI) : 0;
  return tide.shown;
}

export function computeBuoyElevation(waterY, t) {
  const base = Math.min(2.95, Math.max(0.25, waterY - 0.12));
  return base + (waterY > 0.1 ? Math.sin(t * 2.4) * 0.035 : 0);
}
