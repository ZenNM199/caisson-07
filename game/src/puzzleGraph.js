// CAISSON 07: single-room 3D tidal escape game — 3 locks, 3 water levels, 6 tools, deterministic solver, stall-gated hints (90s / 5 fails).
const now=()=>performance.now();
import{createTideController,commandSluiceNotch as sluN}
from './tideSimulation.js';
export const CANONICAL_STEPS=['read floor plate','take crank pin','sluice notch 5','take float tube','unscrew float tube',
'read manometer 47','punch card isolates 29','keypad 4729','200g on balance','barograph drift 7','bypass notch 9',
'bulkhead 4-7-3-W',]
const FLAGS=('pinIn bypassIn floatOp spec mano '
+'cardIn weightIn drawer baro plate log sea '
+'beacon lock1 lock2 lock3 vane esc free').split(' ');
export function createPuzzleState(t=now()){
  return{
    start:t,escAt:0,lvl:0,nch:0,items:[],used:[],sel:null,kp:'',rings:[0,0,0,'N'],ring:0,notes:[],fails:0,wrong:0,
    hints:0,tier:0,progAt:t,hintAt:0,msg:'',stn:0,miles:[],...Object.fromEntries(FLAGS.map(f=>[f,false]))
  }
}
const fail=(s,why)=>{s.fails++;
  s.wrong++;
  return{ok:false,why}
};
export function note(s,text){if(!s.notes.includes(text)&&s.notes.length<8) s.notes.push(text)
}
export function progress(s,name,t=now()){if(s.miles.includes(name)) return;
  s.miles.push(name);
  s.progAt=t;
  s.fails=0;
  s.tier=0
}
export function has(s,id){return s.items.includes(id)}
export function give(s,id){if(!has(s,id)) s.items.push(id)}
export function markUsed(s,id){if(!s.used.includes(id)) s.used.push(id)
}
const SOCKETS={'pin':'slu','tube':'hands','card':'matrix','wt':'balance','ckey':'baro','bkey':'bypass',
};
export function applyItemToTarget(s,item,target){if(SOCKETS[item]!=target) return{
    ok:false,why:'That tool has no socket here.'}
  const use={
    'pin':[['pinIn'],'pin',0,'The crank pin seats with a heavy brass clunk.'],'bkey':[['bypassIn'],'bypass',0,'Bypass key turned. Notches 6–11 are free.'],
    'card':[['cardIn'],'card','Punch-card windows on the tide matrix: 29','Two punched windows isolate 29.'],'wt':[['weightIn',
    'drawer'],'balance',0,'The beam sinks. A hidden drawer drops open.'],'ckey':[['baro'],'baro','Barograph vernier: DRIFT 7',
    'Glass open. The vernier reads DRIFT: 7.'],
  }
  [item];
  if(use){
    use[0].forEach(f=>s[f]=true);
    if(item!='card') markUsed(s,item);
    if(use[2]) note(s,use[2]);
    progress(s,use[1]);
    return{ok:true,why:use[3]}
  }
  return{ok:false,why:'Inspect it in your hands.'}
}
export function submitKeypadCode(s){if(s.lock2) return{ok:true,why:'The relay box is already open.'
  };
  if(s.kp=='4729'){
    s.lock2=true
    s.vane=true;
    progress(s,'lock2');
    note(s,'Roof vane, live again: W');
    return{ok:true,why:'Relays fire in sequence. The vane swings to W.'
    }
  }
  return fail(s,'Solenoid buzz. The line resets — nothing locks for good.')
}
export function submitBulkheadCombination(s){
  if(s.lvl<3.0)
  return fail(s,'The wheel will not move. The seal needs 3.0M of sea behind it.');
  const [a,b,c,d]=s.rings;
  if(a==4&&b==7&&c==3&&d=='W'){
    s.lock3=true
    s.esc=true;
    s.escAt=now();
    progress(s,'escape');
    return{ok:true,why:'Six bolts draw back. Storm light pours in.'}
  }
  return fail(s,'Tumblers grind and refuse. Read the room again.')
}
export function phaseOf(s){
  if(s.esc) return 5;
  if(s.lock2&&s.baro) return 4;
  if(s.lock2) return 3;
  if(s.floatOp) return 2;
  if(s.lock1) return 1;
  return 0
}
export function gradeOf(s){
  const secs=((s.escAt||now())-s.start)/1000;
  if(s.hints==0&&secs<=600&&s.wrong<=3) return 'S';
  if(s.hints<=1&&secs<=900) return 'A'
  if(s.hints<=3) return 'B';
  return 'C'
}
export function verifySolvabilityGraph(){
  const s=createPuzzleState(0),tide=createTideController(s),checks=[];
  const ok=(name,v)=>checks.push({name,pass:!!v})
  ok('no pin, no sea',!!sluN(tide,5,0));
  give(s,'pin');
  ok('pin socket',applyItemToTarget(s,'pin','slu').ok);
  ok('nch 9 stopped without bypass',!!sluN(tide,9,0)&&s.lvl==0)
  ok('half-flood by lever',!sluN(tide,5,0)&&s.lvl==1.8&&s.spec);
  give(s,'tube');
  give(s,'card');
  give(s,'wt');
  s.floatOp=true
  ok('card',applyItemToTarget(s,'card','matrix').ok);
  for(let i=0;i<6;i++){s.kp='1111';
    submitKeypadCode(s);
    s.kp=''}
  ok('wrong codes never lock',!s.lock2);
  s.kp='4729';
  ok('lock2 after fails',submitKeypadCode(s).ok);
  give(s,'bkey');
  ok('balance',applyItemToTarget(s,'wt','balance').ok)
  give(s,'ckey');
  ok('baro',applyItemToTarget(s,'ckey','baro').ok);
  ok('bypass',applyItemToTarget(s,'bkey','bypass').ok);
  ok('high tide by lever',!sluN(tide,9,0)&&s.lvl==3.0)
  ok('always drainable',!sluN(tide,0,0)&&s.lvl==0);
  s.rings=[4,7,3,'W'];
  ok('dry seal refused',!submitBulkheadCombination(s).ok)
  ok('reflood',!sluN(tide,9,0)&&s.lvl==3.0);
  ok('final needs room',submitBulkheadCombination(s).ok);
  ok('tools kept',s.items.length==6)
  ok('wrong socket refused',!applyItemToTarget(s,'card','balance').ok);
  ok('nch 3 refused, sea stays',!!sluN(tide,3,0)&&s.lvl==3.0)
  ok('nch 8 refused, sea stays',!!sluN(tide,8,0)&&s.lvl==3.0);
  ok('only 0/5/9 move the sea',[1,2,3,4,6,7,8,10,11].every(n=>!!sluN(tide,n,0)))
  ok('card fits matrix only',!applyItemToTarget(s,'card','kp').ok);
  return{pass:checks.every(c=>c.pass),checks}
}
