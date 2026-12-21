// One chamber, measured. 14 x 11 x 8.8 metres of riveted steel and chalk
// plaster, three floor levels, and 420 metres of storm sea beyond the glass.
export const ROOM_DIMENSIONS = {
  width: 14.0, depth: 11.0, height: 8.8,
  well: { x: [-3.2, 3.2], z: [-1.2, 3.6], floorY: 0.0 },
  catwalkY: 2.2, balconyY: 3.4,
  window: { w: 4.2, h: 5.4, y: [2.4, 7.8] },
  vista: { poleZ: -18, rocksZ: -90, lighthouseZ: -260, horizonZ: -420 },
};
export const STATIONS = {
  1: { name: 'LOCK 1 · SLUICE VALVE', pos: [-5.6, 3.35, 0.2], size: [1.1, 1.5, 0.5] },
  2: { name: 'SURVEYOR DESK', pos: [5.1, 2.75, 1.4], size: [2.1, 1.1, 1.0] },
  3: { name: 'LOCK 2 · TELEGRAPH KEYPAD', pos: [5.5, 3.45, -1.6], size: [0.9, 1.3, 0.4] },
  4: { name: 'CISTERN WELL', pos: [0.0, 0.1, 0.9], size: [6.4, 2.2, 4.8] },
  5: { name: 'STORM WINDOW · BAROGRAPH', pos: [-3.2, 4.3, -5.3], size: [4.2, 5.4, 0.4] },
  6: { name: 'LOCK 3 · BULKHEAD', pos: [0.0, 4.85, -5.2], size: [2.6, 2.8, 0.6] },
};
export const STATION_CAMERAS = {
  0: { pos: [0, 5.35, 9.6], look: [0, 3.05, -2.8], fov: 50 },
  1: { pos: [-3.4, 3.7, 2.6], look: [-5.6, 3.2, -0.4], fov: 46 },
  2: { pos: [3.0, 3.6, 3.4], look: [5.3, 2.8, 0.8], fov: 46 },
  3: { pos: [-.6, 5.0, 5.6], look: [2.6, 3.2, -3.0], fov: 50 }, // room + water stay alive round the close-ups
  4: { pos: [0, 5.4, 5.2], look: [0, 0.6, 0.4], fov: 50 },
  5: { pos: [0.4, 4.8, 0.6], look: [-3.5, 4.5, -5.4], fov: 48 },
  6: { pos: [0, 5.6, 4.6], look: [0, 3.6, -5.0], fov: 50 }, // flooded floor visible under the bulkhead
};
export const INTERACTIVE_HOTSPOTS = [
  ...Object.entries(STATIONS).map(([n, s]) => ({
    station: Number(n), pos: s.pos,
    box: [Math.max(1.4, s.size[0]), Math.max(1.6, s.size[1]), 1.2],
  })),
  { station: 3, pos: [4.72, 4.72, -5.0], box: [1.5, 2.0, 1.0] }, // manometer 47 itself
  { station: 1, pos: [-2.52, 2.7, -0.92], box: [1.4, 3.6, 0.9] }, // tide staff in the well
  { station: 6, pos: [2.35, 4.6, -5.1], box: [.9, 1.3, .8] },    // stall interkom
  { station: 5, pos: [-6.0, 3.7, -3.8], box: [1.3, 1.6, 1.0] },  // barograph cabinet
  { station: 4, pos: [0, 1.3, 1.2], box: [6.4, 2.6, 4.8] }, // the water itself, up to high tide
  { station: 1, pos: [-5.35, 3.7, .55], box: [1.9, 2.6, 1.2] }, // wheel, sign and pedestal
  { station: 6, pos: [.35, 2.9, -2.42], box: [2.6, .8, .6] }, // LOCK 3 board + manifold
];
export const CLUE_PLAQUES = {
  pilaster: '1.8M · V-5',
  floorPlate: 'SEAL = [A] SEA−WELL | [B] BARO DRIFT | [C] BEACON | [D] VANE',
  chalk: 'KEYPAD = MANO + CARD',
  log: '0 = DRY · 5 = 1.8M · 9 = 3.0M — never open the seal dry. — E. Voss, keeper',
  interkom: 'STALL MONITOR · HINTS UNLOCK ONLY AFTER 90s STALL OR 5 WRONG TRIES',
};
export const PALETTE = {
  storm: '#B9CFC9', horizon: '#88ABA5', fog: '#DCE7E1',
  steel: '#263B3E', wetWall: '#3A5556', chalk: '#C8C2B0',
  water: '#1E7E7A', shallow: '#47C4B4', foam: '#E5F7F2',
  brass: '#C99944', brassShade: '#7D5D27', verdigris: '#4C9A86',
  amber: '#F2A93B', rust: '#C94B34', panel: '#101B1E',
};
