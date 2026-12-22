// CAISSON 07: single-room 3D tidal escape game — 3 locks, 3 water levels, 6 tools, deterministic solver, stall-gated hints (90s / 5 fails).
const{min,max,PI,sin}
=Math;
import * as THREE from '../vendor/three.module.min.js';
const{
  WebGLRenderer,Scene,Color,Fog,PerspectiveCamera,HemisphereLight,DirectionalLight,PointLight,Clock,PCFSoftShadowMap,
  ACESFilmicToneMapping,SRGBColorSpace}
=THREE
import{
  createPuzzleState,applyItemToTarget as applyItem,submitKeypadCode,submitBulkheadCombination,verifySolvabilityGraph,
  note,progress,has}
from './puzzleGraph.js'
import{createTideController,commandSluiceNotch,stepWaterLevel}
from './tideSimulation.js';
import{
  createSluiceDial,createTelegraphKeypad as keyMech,createBulkheadTumbler,stepDetentAnimations,stepBulkheadDoor,
  turnDial,turnRing,pressTelegraphKey,stepKeypadKey}
from './lockMechanisms.js'
import{createStallHintDirector,requestTieredHint,hintSt,recordLockMistake,recordProgressMilestone
}
from './hintDirector.js'
import{
  createInventoryStore,collectRoomItem,selectInventorySlot,inspectAndDisassembleItem as inspectItem
}
from './inventorySystem.js'
import{STATIONS}
from './roomLayout.js';
import{
  buildCaissonArchitecture,buildLockAssemblies,buildExteriorStormSea,syncSceneWithPuzzleState,redrawFaces
}
from './sceneBuilder.js'
import{updateWaterUniforms}
from './waterShader.js';
import{loadRoomTextures}
from './textureAtlas.js';
import{createCameraDirector,focusStationCamera,returnToRoomOverview,applyMicroImpulse,stepCamera
}
from './cameraDirector.js'
import{attachRoomInput,makeHotspots}
from './inputController.js';
import{
  createProceduralAudio,playBrassDetent as detent,playKeypadTone as keyTone,playTideSurge,playLockVerdict as verdict,
  playPickup,playLever,playInterkomBell as bell,playBulkhead}
from './audioSynth.js'
import{
  renderTopStatusPanels,renderInventoryTray,stationPanel,openInspectModal,openFieldNotebook,renderEscapeDebrief,
  fmtTime}
from './hudInterface.js'
const $=id=>document.getElementById(id),now=()=>performance.now();
const params=new URLSearchParams(location.search);
const SHOT=params.get('shot')||''
export function bootCaissonGame(){
  const stage=$('stage');
  const fit=()=>{
    const s=min(innerWidth/1280,innerHeight/800);
    stage.style.transform=`translate(-50%,-50%) scale(${s})`}
  addEventListener('resize',fit);
  fit();
  const rend=new WebGLRenderer({antialias:true});
  rend.setSize(1280,800)
  rend.setPixelRatio(min(1.5,devicePixelRatio||1));
  rend.shadowMap.enabled=true;
  rend.shadowMap.type=PCFSoftShadowMap;
  rend.toneMapping=ACESFilmicToneMapping
  rend.toneMappingExposure=1.46;
  rend.outputColorSpace=SRGBColorSpace;
  $('caisson-canvas').append(rend.domElement);
  const sc=new Scene()
  sc.background=new Color('#263B3E');
  sc.fog=new Fog('#33504f',16,34);
  const cam=new PerspectiveCamera(48,1280/800,.1,80);
  sc.add(new HemisphereLight('#DCE7E1','#3A5556',2.45))
  const stormLight=new DirectionalLight('#cfe4da',3.2);
  stormLight.position.set(-6,9,-9);
  stormLight.castShadow=true;
  stormLight.shadow.mapSize.set(1024,1024)
  Object.assign(stormLight.shadow.camera,{left:-10,right:10,top:10,bottom:-6,far:30
  });
  sc.add(stormLight);
  const fill=new DirectionalLight('#DCE7E1',1.55)
  fill.position.set(5,7,9);
  sc.add(fill);
  const seaBounce=new PointLight('#47C4B4',9,12,1.8);
  seaBounce.position.set(0,2.6,1.4)
  sc.add(seaBounce);
  const G={};
  G.st=createPuzzleState();
  G.tide=createTideController(G.st);
  G.dial=createSluiceDial(G.st);
  G.keyMech=keyMech(G.st)
  G.tum=createBulkheadTumbler(G.st);
  G.hints=createStallHintDirector(G.st);
  G.store=createInventoryStore(G.st);
  G.audio=createProceduralAudio()
  G.director=createCameraDirector(cam);
  G.refs={};
  const tex=loadRoomTextures();
  buildCaissonArchitecture(sc,tex,G.refs);
  buildExteriorStormSea(sc,tex,G.refs)
  buildLockAssemblies(sc,tex,G.refs,G.st);
  redrawFaces(G.refs,G.st);
  const hspts=makeHotspots(sc);
  G.st.modal=null;
  G.msgTimer=0
  G.bellRung=false;
  console.info('CAISSON 07 solvability',verifySolvabilityGraph().pass);
  const S=G.st,R=G.refs,D=G.director
  G.draw=()=>{
    const hud=$('hud-layer');
    G.msgEl=renderTopStatusPanels(hud,S,SHOT=='escape'||S.esc&&!S.free?'escape' :'');
    stationPanel(hud,S,G.dispatch,G.store)
    renderInventoryTray($('inventory-bar'),S,G.dispatch);
    renderEscapeDebrief($('debrief-card'),S,G.dispatch);
    if(S.msg){G.msgEl.textContent=S.msg
      G.msgEl.classList.add('show')}
    const sig=[S.nch,S.spec,S.cardIn,S.baro,S.rings.join(),S.esc,S.kp,S.lock2,S.vane].join('|');
    if(sig!=G.faceSig){G.faceSig=sig;
      redrawFaces(R,S)}
  };
  G.say=(text,hold=3400)=>{
    S.msg=text;
    clearTimeout(G.msgTimer);
    G.msgTimer=setTimeout(()=>{S.msg='';if(G.msgEl) G.msgEl.classList.remove('show')
    },hold)
  };
  G.goStn=(n,instant=false)=>{
    S.stn=n;
    if(n) focusStationCamera(D,n,instant)
    else returnToRoomOverview(D,instant);
    if(n==3&&S.spec&&!S.mano){S.mano=true;
      note(S,'Hydro manometer, well line: 47')
    }
    if(n==5){/* eyes first,button records it */}
  };
  G.dispatch=(act,arg)=>dispatchRoomAction(G,act,arg);
  let hoverEl=null,hoverSt=0;
  const setEmissive=(st,v)=>(R.hoverG?.[st]||[]).forEach(addGroup=>addGroup.traverse(o=>{
    if(!o.material?.isMeshStandardMaterial) return
    if(!o.userData.ownMat){o.material=o.material.clone();o.userData.ownMat=1
    }
    o.material.emissive.set('#F2A93B');o.material.emissiveIntensity=v}));
  attachRoomInput(stage,cam,hspts,S,G.dispatch,D,(st,px,py)=>{if(hoverEl){
      hoverEl.remove()
      hoverEl=null}
    stage.style.cursor=st?'pointer' :'';if(st!=hoverSt){setEmissive(hoverSt,0);setEmissive(st,.18);hoverSt=st
    }
    if(R.hover){R.hover.visible=!!st;if(st) R.hover.position.set(...STATIONS[st].setPosition)
    }
    if(st){hoverEl=document.createElement('div');hoverEl.className='hover';hoverEl.innerHTML=`<b>${st}</b> · ${STATIONS[st].name}`
      hoverEl.style.left=px+'px';hoverEl.style.top=py+'px';$('hud-layer').append(hoverEl)
    }
  });
  if(SHOT) applyInspectionPreset(G,SHOT);
  G.draw();
  if(!SHOT) G.say('Storm lock engaged. One room, three locks — and the sea is a tool.',5200),G.draw()
  const clock=new Clock();
  G.runFrameLoop=()=>runFrameLoop(G,rend,sc,cam,clock,seaBounce);
  G.runFrameLoop();
  window.CAISSON=G
  return G
}
export function dispatchRoomAction(G,act,arg){
  const s=G.st,A=G.audio,D=G.director;
  const done=(msg,hold)=>{if(msg) G.say(msg,hold)
    G.draw()};
  const take=(id,msg,hold)=>{
    collectRoomItem(s,id);
    recordProgressMilestone(s);
    s._pop=id;
    playPickup(A);
    return done(msg,hold)}
  const fit=(id,target)=>{const r=applyItem(s,id,target);
    verdict(A,r.ok);
    return done(r.why)};
  const closeModals=()=>{s.modal=null
    $('inspect-modal').innerHTML='';
    $('notebook-modal').innerHTML=''};
  switch(act){
    case 'audio':A.unlock();
    return;
    case 'mute':return done(A.toggleMute()?'Sound off. The sea keeps its own counsel.' :'Sound on.')
    case 'stn':G.goStn(Number(arg));
    detent(A);
    return G.draw();
    case 'overview':G.goStn(0);
    return G.draw();
    case 'esc-key':
    if(s.modal){closeModals();
      return}
    G.goStn(0);
    return G.draw();
    case 'close':closeModals();
    return G.draw();
    case 'sel':selectInventorySlot(s,arg);
    detent(A);
    return G.draw()
    case 'inspect':s.modal=arg;
    return openInspectModal($('inspect-modal'),s,arg,G.dispatch,G.store);
    case 'insp-sel':
    if(s.sel) return G.dispatch('inspect',s.sel);
    return done('Select a tool first.');
    case 'notebook':
    if(s.modal=='notes') return G.dispatch('close');
    s.modal='notes';
    return openFieldNotebook($('notebook-modal'),s,G.dispatch)
    case 'hint':{
      const hs=hintSt(s);
      if(s.tier>=3) return done('STALL MONITOR — all three tiers given. The room has said its piece.',4200)
      if(!hs.open) return done(hs.gated
      ?`Interkom cooling. Next tier in ${hs.wait}s.`
      :`STALL MONITOR LOCKED — ${hs.stall}s stalled, ${s.fails} wrong. Hints wake at 90s or 5.`,4200);
      const h=requestTieredHint(s)
      bell(A);
      return done(`HINT ${h.tier}/3 — ${h.text}`,9000)
    }
    case 't-pin':return take('pin','CRANK PIN taken. Somewhere west, an empty hub is waiting.');
    case 'r-log':s.log=true;
    return done('“0 = DRY · 5 = 1.8M · 9 = 3.0M — never open the seal dry.” — E. Voss',5200)
    case 'f-pin':return fit('pin','slu');
    case 'f-byp':return fit('bkey','bypass');
    case 'dial':{
      const n=(s.nch+Number(arg)+12)%12
      turnDial(G.dial,n);
      detent(A);
      applyMicroImpulse(D);
      return G.draw()
    }
    case 'turn':
    if(s.stn==1) return G.dispatch('dial',arg);
    if(s.stn==6) return G.dispatch('ring',`${s.ring},${arg}`);
    return;
    case 'r-focus':s.ring=(s.ring+Number(arg)+4)%4
    detent(A);
    return G.draw();
    case 'space':if(s.stn==1) return G.dispatch('lever');
    return;
    case 'lever':{
      playLever(A);
      G.leverT0=now()
      const before=s.lvl;
      const refusal=commandSluiceNotch(G.tide,s.nch);
      if(refusal){recordLockMistake(s);
        verdict(A,false);
        return done(refusal,4600)}
      playTideSurge(A);
      progress(s,'tide:'+s.lvl);
      if(s.lvl>=3){
        note(s,'Well high tide: 3.0M');
        return done('3.0M HIGH TIDE. The bulkhead seal is alive with pressure.',5200)
      }
      if(s.lvl>=1.8&&before<1.8){
        return done('Sea through the sluice — 1.8M. The float rises, and pipes push the specimen glass open.',5600)
      }
      if(s.lvl==0) return done('Drained dry. The floor plate can be read again.');
      return done(`Tide settling at ${s.lvl.toFixed(1)}M.`)
    }
    case 'r-plate':s.plate=true;
    note(s,'Floor plate: SEAL = [A] SEA−WELL | [B] BARO DRIFT | [C] BEACON | [D] VANE');
    return done('SEAL = [A] SEA−WELL | [B] BARO DRIFT | [C] BEACON | [D] VANE',6000)
    case 't-float':return take('tube','FLOAT TUBE, dripping. Something shifts inside — inspect it [I].',4800);
    case 'unscrew':{
      const r=inspectItem(G.store,'tube')
      detent(A);
      if(r.opened){
        s._pop='card';
        playPickup(A);
        G.say('Cap off: PUNCH CARD and a 200g WEIGHT, dry as Sunday.',5200)
      }
      G.draw();
      return openInspectModal($('inspect-modal'),s,'tube',G.dispatch,G.store)
    }
    case 'a-card':{
      const r=applyItem(s,'card','matrix');
      playPickup(A);
      return done(r.why+' The matrix had it all along.')}
    case 'p-wt':{const r=applyItem(s,'wt','balance');
      verdict(A,true);
      return done(r.why)}
    case 't-ckey':return take('ckey','CABINET KEY. Glass by the storm window, most likely.');
    case 'o-baro':return fit('ckey','baro');
    case 'obs':
    s.sea=s.beacon=true;
    note(s,'Exterior sea pole: 7.0M');
    note(s,'Lighthouse: 3 flashes a cycle');
    return done('Tide pole 7M. Lighthouse: three flashes, then dark. Scenery with a memory.',5600)
    case 'key':{
      pressTelegraphKey(G.keyMech,arg=='BS'?'CLR' :arg);
      if(arg=='CLR'){s.kp='';
        keyTone(A);
        return G.draw()}
      if(arg=='BS'){s.kp=s.kp.slice(0,-1);
        keyTone(A);
        return G.draw()}
      if(arg=='SEND'){
        const r=submitKeypadCode(s);
        verdict(A,r.ok);
        if(r.ok) s.kp='4729'
        else setTimeout(()=>{if(!s.lock2){s.kp='';G.draw()}
        },400);
        return done(r.why,5200)
      }
      if(!s.lock2&&s.kp.length<4) s.kp+=arg;
      keyTone(A);
      return G.draw()
    }
    case 't-bkey':return take('bkey','BYPASS KEY, still warm from the relays. Notches 6–11 await.');
    case 'ring':{
      const [i,d]=arg.split(',').map(Number)
      s.ring=i;
      turnRing(s,i,d);
      detent(A);
      applyMicroImpulse(D);
      G.ringKick=now();
      G.draw();
      document.querySelectorAll('.ring')[i]?.querySelector('.rv')?.classList.add('detent')
      return
    }
    case 'wheel':{
      if(s.esc) return done('The bulkhead already stands open. Storm light, no more iron.',4200);
      const r=submitBulkheadCombination(s)
      if(r.ok){
        playBulkhead(A);
        s.stn=0;
        G.tum.doorT0=now();
        D.toPos.set(2.9,5.1,3.4);
        D.toLook.set(1.15,4.15,-5.3);
        D.fromPos.copy(D.setPosition)
        D.fromLook.copy(D.look);
        D.t0=now();
        D.dur=900;
        D.stn=0;
        const secs=fmtTime(s.escAt-s.start);
        const best=localStorage.getItem('caisson07-best')
        if(!best||secs<best) localStorage.setItem('caisson07-best',secs);
        return done('',1)
      }
      verdict(A,false);
      return done(r.why,5000)
    }
    case 'free':s.free=true;
    G.goStn(0);
    return done('Free inspect. The room is yours — flood it, drain it, watch the beacon.',5200)
    case 'debrief':s.free=false;
    return G.draw();
    case 'replay':location.search='';
    return
  }
}
export function applyInspectionPreset(G,shot){const d=(a,b)=>dispatchRoomAction(G,a,b);
  const{tide,dial,store,tum,director:D}
  =G
  const s=G.st;
  const settle=()=>{tide.shw=tide.to;
    tide.from=tide.to;
    tide.t0=0};
  d('r-plate');
  d('t-pin');
  d('r-log');
  d('f-pin')
  s.nch=5;
  dial.shw=dial.to=5;
  d('lever');
  settle();
  d('t-float');
  inspectItem(store,'tube');
  inspectItem(store,'tube');
  d('p-wt')
  d('t-ckey');
  s.msg='';
  if(shot=='cover'){G.goStn(0,true);
    return}
  s.spec=true;
  s.mano=true;
  note(s,'Hydro manometer, well line: 47');
  d('a-card');
  for(const k of '4729') d('key',k);
  s.msg=''
  if(shot=='keypad'){G.goStn(3,true);
    return}
  d('key','SEND');
  d('t-bkey');
  d('o-baro');
  d('obs');
  d('f-byp');
  s.nch=9;
  dial.shw=dial.to=9;
  d('lever');
  settle();
  s.rings=[4,7,3,'W']
  s.msg='';
  if(shot=='wheel'){G.goStn(6,true);
    return}
  if(shot=='escape'){
    d('wheel');
    tum.doorT0=now()-7000;
    D.setPosition.set(3.15,5.0,3.2);
    D.look.set(1.3,4.05,-5.3);
    D.fromPos.copy(D.setPosition)
    D.fromLook.copy(D.look);
    D.toPos.copy(D.setPosition);
    D.toLook.copy(D.look);
    s.msg=''
  }
}
export function runFrameLoop(G,rend,sc,cam,clock,seaBounce){
  const R=G.refs,S=G.st,D=G.director,T=G.tide;
  let emaMs=16,lastMs=0,frames=0,degraded=0;
  const tick=()=>{
    requestAnimationFrame(tick)
    const nw=now(),t=clock.getElapsedTime();
    if(lastMs){const dt=min(100,nw-lastMs);emaMs=emaMs*.95+dt*.05;frames++;
      if(!SHOT&&frames>240&&emaMs>40&&degraded<2){degraded++;
        if(rend.getPixelRatio()>1) rend.setPixelRatio(1);
        else{rend.shadowMap.enabled=false;
          sc.traverse(o=>{if(o.material) o.material.needsUpdate=true})}}}
    lastMs=nw;
    const shw=stepWaterLevel(T,nw);
    D.shake=T.surge;
    stepCamera(D,nw,t);
    const dialShown=stepDetentAnimations(G.dial,nw)
    if(R.valve) R.valve.rotation.z=-dialShown*PI/6;
    if(R.lever){
      const lineTo=G.leverT0?(nw-G.leverT0)/340:9;
      R.lever.rotation.x=lineTo<1?-sin(lineTo*PI)*.85 :-T.surge*.25}
    if(R.keys3d){
      const kd=stepKeypadKey(G.keyMech,nw);
      for(const [k,m] of Object.entries(R.keys3d))
      m.position.z=.22-(k==G.keyMech.pressed?kd*.05:0)}
    const doorK=stepBulkheadDoor(G.tum,nw);
    syncSceneWithPuzzleState(R,S,shw,t,doorK,G.tum,G.ringKick);
    updateWaterUniforms(R.waterM,t,T.surge,shw)
    R.rainM.uniforms.uT.value=t;
    seaBounce.intensity=4+shw*5;
    seaBounce.position.y=max(1.2,shw+.8);
    const hu=hintSt(S,nw).open
    if(hu&&!G.bellRung){G.bellRung=true;
      bell(G.audio);
      G.draw()} else if(!hu) G.bellRung=false;
    rend.render(sc,cam)
  };
  tick()
}
document.fonts.ready.then(()=>bootCaissonGame());
