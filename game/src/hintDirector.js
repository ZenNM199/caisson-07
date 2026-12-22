const now=()=>performance.now();
import{phaseOf}
from './puzzleGraph.js';
const TIERS=[['The keeper left his work on the surveyor desk, east side.','A brass pin on the desk answers the empty hub of the west sluice. The pilaster already says where to stop.',
'Fit the CRANK PIN, turn the sluice dial to notch 5 — the 1.8M · V-5 stencil — and pull the lever.'],
['Half-flood moved two things at once: the well, and the east wall.','What floated up in the cistern can be unscrewed in your hands. What the pipes pushed open carries a number.',
'Take the FLOAT TUBE, inspect it and unscrew the cap twice. Then read the manometer behind the specimen glass.'],
['The keypad code lives in two places, never on one paper.','Chalk on the east wall: KEYPAD = MANO + CARD. The card belongs on the tide matrix by the storm window.',
'Manometer 47, then the two punched windows isolate 29. Send 4729.'],
['The barograph glass by the storm window is still locked, and the sea outside is worth a look.','200 grams drops a drawer; the key inside fits the barograph glass by the window. Look outside while you are there.',
'Weigh the 200g WEIGHT, open the barograph with the CABINET KEY, and note the sea pole and the beacon.'],
['The bulkhead is a pressure door. Dry, it is only iron.','Bypass key, notch 9, full tide. The floor plate names the four rings: sea minus well, drift, beacon, vane.',
'Flood to 3.0M. Sea pole 7 minus well 3 gives A. Drift, beacon flashes and the vane give the rest.'],
['You are out. Free inspect keeps the room alive.','',''],]
export function createStallHintDirector(s){return{st:s}
}
export function hintSt(s,t=now()){
  const stall=(t-s.progAt)/1000;
  const sinceHint=s.hintAt?(t-s.hintAt)/1000:999;
  const open=(stall>=90||s.fails>=5)&&s.tier<3
  return{
    stall:Math.floor(stall),open:open&&sinceHint>=45,gated:open,wait:Math.max(0,Math.ceil(45-sinceHint))
  }
}
export function recordProgressMilestone(s,t=now()){s.progAt=t;
  s.fails=0;
  s.tier=0
}
export function recordLockMistake(s){s.fails+=1}
export function requestTieredHint(s,t=now()){
  const st=hintSt(s,t);
  if(!st.open||s.tier>=3) return null;
  const tier=Math.min(2,s.tier)
  s.tier+=1;
  s.hints+=1;
  s.hintAt=t;
  return{tier:tier+1,text:TIERS[phaseOf(s)][tier]}
}
