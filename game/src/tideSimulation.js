const{min,max,sin,pow,PI}
=Math;
export const NOTCH_LEVELS={0:0.0,5:1.8,9:3.0};
export function tideName(level){if(level<0.05) return 'DRY'
  if(level<2.85) return 'HALF-FLOOD';
  return 'HIGH TIDE'
}
export function createTideController(st){return{st,shw:st.lvl,from:st.lvl,to:st.lvl,t0:0,surge:0
  }
}
export function commandSluiceNotch(tide,nch,now=performance.now()){
  const s=tide.st;
  if(!s.pinIn) return 'The hub is empty. The dial needs its crank pin.'
  if(nch>5&&!s.bypassIn) return 'A safety stop blocks notches 6–11. It wants a bypass key.';
  if(!(nch in NOTCH_LEVELS)) return `Notch ${nch} has no detent. The gate shudders, settles, and the sea stays at ${s.lvl.toFixed(1)}M.`
  tide.from=tide.shw;
  tide.to=NOTCH_LEVELS[nch];
  tide.t0=now+480;
  s.nch=nch;
  s.lvl=tide.to;
  if(s.lvl>=1.8){s.lock1=true;
    s.spec=true}
  return null
}
export function stepWaterLevel(tide,now=performance.now()){
  const k=min(1,max(0,(now-tide.t0)/1800));
  const e=k<0.5?2*k*k:1-pow(-2*k+2,2)/2
  tide.shw=tide.from+(tide.to-tide.from)*e;
  tide.surge=(k>0&&k<1)?sin(k*PI):0;
  return tide.shw
}
export function computeBuoyElevation(waterY,t){const base=min(2.95,max(0.25,waterY-0.12));
  return base+(waterY>0.1?sin(t*2.4)*0.035:0)
}
