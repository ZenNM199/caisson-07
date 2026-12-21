// Six tools, all used, none thrown away. The float tube is the one item
// you open in your hands; the rest each have exactly one socket in the room.
import { give, has, progress } from './puzzleGraph.js';

export const ITEMS = [
  { id: 'crank-pin', name: 'CRANK PIN', iconKey: 'pin', canUnscrew: false,
    inspectDesc: 'A squared brass pin, polished bright where hands have turned it for thirty years. It fits a sluice hub.' },
  { id: 'float-tube', name: 'FLOAT TUBE', iconKey: 'tube', canUnscrew: true,
    inspectDesc: 'A sealed copper survey tube. Something card-stiff and something heavy shift inside when you tilt it.' },
  { id: 'punch-card', name: 'PUNCH CARD', iconKey: 'card', canUnscrew: false,
    inspectDesc: 'Oilcloth card, two square windows punched through a grid of tide figures. A mask, not a message.' },
  { id: 'weight-200', name: '200g WEIGHT', iconKey: 'weight', canUnscrew: false,
    inspectDesc: 'Calibration weight, stamped 200g, verdigris in the numerals. Exact enough to trip a counterbalanced drawer.' },
  { id: 'cabinet-key', name: 'CABINET KEY', iconKey: 'key', canUnscrew: false,
    inspectDesc: 'Small glass-cabinet key on a tarred string. The bow is stamped with a barometer needle.' },
  { id: 'bypass-key', name: 'BYPASS KEY', iconKey: 'bypass', canUnscrew: false,
    inspectDesc: 'Heavy relay-box key, still warm. Teeth cut for a safety stop that guards high water.' },
];
export const itemById = id => ITEMS.find(i => i.id === id);

export function createInventoryStore(state) { return { state, capTurns: 0 }; }
export function collectRoomItem(state, id) {
  if (has(state, id)) return false;
  give(state, id); progress(state, 'item:' + id); return true;
}
export function selectInventorySlot(state, id) {
  state.selectedItem = state.selectedItem === id ? null : id;
  return state.selectedItem;
}

// Two turns of the cap. Returns what fell out, or how far the thread got.
export function inspectAndDisassembleItem(store, id) {
  const s = store.state;
  if (id !== 'float-tube' || s.floatOpened) return { opened: s.floatOpened, turns: store.capTurns };
  store.capTurns += 1;
  if (store.capTurns >= 2) {
    s.floatOpened = true; give(s, 'punch-card'); give(s, 'weight-200');
    progress(s, 'float-open');
    return { opened: true, turns: 2, found: ['punch-card', 'weight-200'] };
  }
  return { opened: false, turns: store.capTurns };
}
