const now=()=>performance.now();
const{min,max,pow,sign}
=Math;
export const FEEL={
  pickupMs:220,detentMs:180,overshootDeg:3.5,snapMs:45,keyDownMs:65,keyUpMs:95,leverMs:340,valveDelayMs:140,floodMs:1800,
  boltMs:130,wheelMs:1400,doorMs:1600,
};
export function createSluiceDial(s){return{st:s,shw:s.nch,from:s.nch,to:s.nch,t0:0
  }
}
export function createTelegraphKeypad(s){return{st:s,pressed:null,t0:0}
}
export function pressTelegraphKey(mech,key){mech.pressed=key;
  mech.t0=now()}
export function stepKeypadKey(mech,t=now()){
  const e=t-mech.t0;
  if(!mech.pressed||e>FEEL.keyDownMs+FEEL.keyUpMs) return 0
  return e<FEEL.keyDownMs?e/FEEL.keyDownMs:1-(e-FEEL.keyDownMs)/FEEL.keyUpMs
}
export function createBulkheadTumbler(s){return{st:s,door:0,doorT0:0,wheel:0
  }
}
export function turnDial(dial,nch){dial.from=dial.shw;
  dial.to=nch;
  dial.t0=now();
  dial.st.nch=nch
}
export function stepDetentAnimations(dial,t=now()){
  const e=t-dial.t0,total=FEEL.detentMs+FEEL.snapMs;
  if(e>=total){dial.shw=dial.to;
    return dial.shw}
  const over=FEEL.overshootDeg/30*sign(dial.to-dial.from||1);
  if(t<FEEL.detentMs){const k=t/FEEL.detentMs,e=1-pow(1-k,3);
    dial.shw=dial.from+(dial.to+over-dial.from)*e
  } else{const k=(e-FEEL.detentMs)/FEEL.snapMs;
    dial.shw=dial.to+over*(1-k)
  }
  return dial.shw
}
export function stepBulkheadDoor(tum,t=now()){
  if(!tum.st.esc) return 0;
  if(!tum.doorT0) tum.doorT0=t;
  const e=t-tum.doorT0
  tum.elapsed=e;
  tum.wheel=min(1,max(0,(e-FEEL.boltMs*6)/FEEL.wheelMs));
  const k=min(1,max(0,(e-FEEL.boltMs*6-FEEL.wheelMs)/FEEL.doorMs))
  tum.door=1-pow(1-k,3);
  return tum.door
}
export const RING_ALPHABETS=['0123456789','0123456789','0123456789','NESW'];
export function turnRing(s,index,dir){
  const a=RING_ALPHABETS[index]
  const cur=a.indexOf(String(s.rings[index]));
  const next=a[(cur+dir+a.length)%a.length];
  s.rings[index]=index==3?next:Number(next)
  return s.rings[index]
}
