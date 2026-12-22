import{give,has,progress}
from './puzzleGraph.js'
export const ITEMS=[
['pin','CRANK PIN','pin',0,'A squared brass pin, polished bright where hands have turned it for thirty years. It fits a sluice hub.'],
['tube','FLOAT TUBE','tube',1,'A sealed copper survey tube. Something card-stiff and something heavy shift inside when you tilt it.'],
['card','PUNCH CARD','card',0,'Oilcloth card, two square windows punched through a grid of tide figures. A mask, not a message.'],
['wt','200g WEIGHT','wt',0,'Calibration weight, stamped 200g, verdigris in the numerals. Exact enough to trip a counterbalanced drawer.'],
['ckey','CABINET KEY','key',0,'Small glass-cabinet key on a tarred string. The bow is stamped with a barometer needle.'],
['bkey','BYPASS KEY','bypass',0,'Heavy relay-box key, still warm. Teeth cut for a safety stop that guards high water.'],
].map(([id,name,iconKey,canUnscrew,desc])=>({id,name,iconKey,canUnscrew:!!canUnscrew,desc
}));
export const itemById=id=>ITEMS.find(i=>i.id==id)
export function createInventoryStore(st){return{st,capTurns:0}
}
export function collectRoomItem(s,id){if(has(s,id)) return false;
  give(s,id);
  progress(s,'item:'+id);
  return true
}
export function selectInventorySlot(s,id){s.sel=s.sel==id?null:id;
  return s.sel
}
export function inspectAndDisassembleItem(store,id){const s=store.st;
  if(id!='tube'||s.floatOp) return{opened:s.floatOp,turns:store.capTurns
  }
  store.capTurns+=1;
  if(store.capTurns>=2){
    s.floatOp=true;
    ['card','wt'].map(id=>give(s,id));
    progress(s,'float-open');
    return{opened:true,turns:2,found:['card','wt']}
  }
  return{opened:false,turns:store.capTurns}
}
