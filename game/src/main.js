// CAISSON 07: single-room 3D tidal escape game — 3 locks, 3 water levels, 6 tools, deterministic solver, stall-gated hints (90s / 5 fails).
import * as THREE from '../vendor/three.module.min.js';
import { createPuzzleState, applyItemToTarget, submitKeypadCode, submitBulkheadCombination,
  verifySolvabilityGraph, note, progress, has } from './puzzleGraph.js';
import { createTideController, commandSluiceNotch, stepWaterLevel } from './tideSimulation.js';
import { createSluiceDial, createTelegraphKeypad, createBulkheadTumbler,
  stepDetentAnimations, stepBulkheadDoor, turnDial, turnRing,
  pressTelegraphKey, stepKeypadKey } from './lockMechanisms.js';
import { createStallHintDirector, requestTieredHint, hintStatus } from './hintDirector.js';
import { createInventoryStore, collectRoomItem, selectInventorySlot,
  inspectAndDisassembleItem } from './inventorySystem.js';
import { STATIONS } from './roomLayout.js';
import { buildCaissonArchitecture, buildLockAssemblies, buildExteriorStormSea,
  syncSceneWithPuzzleState, redrawDynamicFaces } from './sceneBuilder.js';
import { updateWaterUniforms } from './waterShader.js';
import { loadRoomTextures } from './textureAtlas.js';
import { createCameraDirector, focusStationCamera, returnToRoomOverview,
  applyMicroImpulse, stepCamera } from './cameraDirector.js';
import { attachRoomInput, makeHotspots } from './inputController.js';
import { createProceduralAudio, playBrassDetent, playKeypadTone, playTideSurge,
  playLockVerdict, playPickup, playLever, playInterkomBell, playBulkhead } from './audioSynth.js';
import { renderTopStatusPanels, renderInventoryTray, renderStationPanel,
  openInspectModal, openFieldNotebook, renderEscapeDebrief, fmtTime } from './hudInterface.js';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
export function bootCaissonGame() {
  const stage = $('stage');
  const fit = () => { const s = Math.min(innerWidth / 1280, innerHeight / 800);
    stage.style.transform = `translate(-50%,-50%) scale(${s})`; };
  addEventListener('resize', fit); fit(); setInterval(fit, 500); // a missed resize must never strand the room off-screen
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1280, 800); renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.38;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  $('caisson-canvas').append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#263B3E');
  scene.fog = new THREE.Fog('#33504f', 16, 34);
  const camera = new THREE.PerspectiveCamera(48, 1280 / 800, .1, 80);
  scene.add(new THREE.HemisphereLight('#DCE7E1', '#3A5556', 1.85));
  const stormLight = new THREE.DirectionalLight('#cfe4da', 3.2);
  stormLight.position.set(-6, 9, -9); stormLight.castShadow = true;
  stormLight.shadow.mapSize.set(1024, 1024);
  Object.assign(stormLight.shadow.camera, { left: -10, right: 10, top: 10, bottom: -6, far: 30 });
  scene.add(stormLight);
  const fill = new THREE.DirectionalLight('#ffe0b0', 1.15); fill.position.set(5, 7, 9); scene.add(fill);
  const seaBounce = new THREE.PointLight('#47C4B4', 14, 12, 1.8);
  seaBounce.position.set(0, 2.6, 1.4); scene.add(seaBounce);
  const G = {};
  G.state = createPuzzleState();
  G.tide = createTideController(G.state);
  G.dial = createSluiceDial(G.state);
  G.keypadMech = createTelegraphKeypad(G.state);
  G.tumbler = createBulkheadTumbler(G.state);
  G.hints = createStallHintDirector(G.state);
  G.store = createInventoryStore(G.state);
  G.audio = createProceduralAudio();
  G.director = createCameraDirector(camera);
  G.refs = {};
  const tex = loadRoomTextures();
  buildCaissonArchitecture(scene, tex, G.refs);
  buildExteriorStormSea(scene, tex, G.refs);
  buildLockAssemblies(scene, tex, G.refs, G.state);
  redrawDynamicFaces(G.refs, G.state);
  const hotspots = makeHotspots(scene);
  G.state.modal = null; G.msgTimer = 0; G.bellRung = false;
  console.info('CAISSON 07 solvability', verifySolvabilityGraph().pass);
  G.render = () => {
    const hud = $('hud-layer');
    G.msgEl = renderTopStatusPanels(hud, G.state, SHOT === 'escape' || G.state.escaped && !G.state.freeInspect ? 'escape' : '');
    renderStationPanel(hud, G.state, G.dispatch, G.store);
    renderInventoryTray($('inventory-bar'), G.state, G.dispatch);
    renderEscapeDebrief($('debrief-card'), G.state, G.dispatch);
    if (G.state.message) { G.msgEl.textContent = G.state.message; G.msgEl.classList.add('show'); }
    const sig = [G.state.dialNotch, G.state.specimenOpen, G.state.cardApplied,
      G.state.barographOpen, G.state.rings.join(), G.state.escaped, G.state.keypad,
      G.state.lock2, G.state.vaneLive].join('|');
    if (sig !== G.faceSig) { G.faceSig = sig; redrawDynamicFaces(G.refs, G.state); }
  };
  G.say = (text, hold = 3400) => {
    G.state.message = text;
    clearTimeout(G.msgTimer);
    G.msgTimer = setTimeout(() => { G.state.message = '';
      if (G.msgEl) G.msgEl.classList.remove('show'); }, hold);
  };
  G.goStation = (n, instant = false) => {
    G.state.station = n;
    if (n) focusStationCamera(G.director, n, instant);
    else returnToRoomOverview(G.director, instant);
    if (n === 3 && G.state.specimenOpen && !G.state.manometerSeen) {
      G.state.manometerSeen = true; note(G.state, 'Hydro manometer, well line: 47');
    }
    if (n === 5) { /* eyes first, button records it */ }
  };
  G.dispatch = (act, arg) => dispatchRoomAction(G, act, arg);
  let hoverEl = null, hoverSt = 0;
  const setEmissive = (st, v) => (G.refs.hoverSets?.[st] || []).forEach(grp => grp.traverse(o => {
    if (!o.material?.isMeshStandardMaterial) return;
    if (!o.userData.ownMat) { o.material = o.material.clone(); o.userData.ownMat = 1; }
    o.material.emissive.set('#F2A93B'); o.material.emissiveIntensity = v; }));
  attachRoomInput(stage, camera, hotspots, G.state, G.dispatch, G.director, (st, px, py) => {
    if (hoverEl) { hoverEl.remove(); hoverEl = null; }
    stage.style.cursor = st ? 'pointer' : '';
    if (st !== hoverSt) { setEmissive(hoverSt, 0); setEmissive(st, .18); hoverSt = st; } // design hover
    if (G.refs.hoverGlow) { G.refs.hoverGlow.visible = !!st;
      if (st) G.refs.hoverGlow.position.set(...STATIONS[st].pos); }
    if (st) {
      hoverEl = document.createElement('div'); hoverEl.className = 'hotlabel';
      hoverEl.innerHTML = `<b>${st}</b> · ${STATIONS[st].name}`;
      hoverEl.style.left = px + 'px'; hoverEl.style.top = py + 'px';
      $('hud-layer').append(hoverEl);
    }
  });
  if (SHOT) applyInspectionPreset(G, SHOT);
  G.render();
  if (!SHOT) G.say('Storm lock engaged. One room, three locks — and the sea is a tool.', 5200), G.render();
  const clock = new THREE.Clock();
  G.runFrameLoop = () => runFrameLoop(G, renderer, scene, camera, clock, seaBounce);
  G.runFrameLoop();
  window.CAISSON = G;
  return G;
}
export function dispatchRoomAction(G, act, arg) {
  const s = G.state, A = G.audio;
  const done = (msg, hold) => { if (msg) G.say(msg, hold); G.render(); }; // hold matters: a 9 s hint read in 3.4 s is no hint
  switch (act) {
    case 'unlock-audio': A.unlock(); return;
    case 'mute': return done(A.toggleMute() ? 'Sound off. The sea keeps its own counsel.' : 'Sound on.');
    case 'station': G.goStation(Number(arg)); playBrassDetent(A); return G.render();
    case 'overview': G.goStation(0); return G.render();
    case 'escape-key':
      if (s.modal) { s.modal = null; $('inspect-modal').innerHTML = ''; $('notebook-modal').innerHTML = ''; return; }
      G.goStation(0); return G.render();
    case 'close-modal': s.modal = null; $('inspect-modal').innerHTML = ''; $('notebook-modal').innerHTML = ''; return G.render();
    case 'select-item': selectInventorySlot(s, arg); playBrassDetent(A); return G.render();
    case 'inspect': s.modal = arg; return openInspectModal($('inspect-modal'), s, arg, G.dispatch, G.store);
    case 'inspect-selected':
      if (s.selectedItem) return G.dispatch('inspect', s.selectedItem);
      return done('Select a tool first.');
    case 'notebook':
      if (s.modal === 'notes') return G.dispatch('close-modal');
      s.modal = 'notes'; return openFieldNotebook($('notebook-modal'), s, G.dispatch);
    case 'hint': {
      const hs = hintStatus(s);
      if (s.hintTier >= 3) return done('STALL MONITOR — all three tiers given. The room has said its piece.', 4200);
      if (!hs.unlocked) return done(hs.gated
        ? `Interkom cooling. Next tier in ${hs.wait}s.`
        : `STALL MONITOR LOCKED — ${hs.stall}s stalled, ${s.failures} wrong. Hints wake at 90s or 5.`, 4200);
      const h = requestTieredHint(s); playInterkomBell(A);
      return done(`HINT ${h.tier}/3 — ${h.text}`, 9000);
    }
    case 'take-pin': collectRoomItem(s, 'crank-pin'); s._pop = 'crank-pin'; playPickup(A);
      return done('CRANK PIN taken. Somewhere west, an empty hub is waiting.');
    case 'read-log': s.logSeen = true; // log stays on the desk; notebook seats are for observed clues
      return done('“0 = DRY · 5 = 1.8M · 9 = 3.0M — never open the seal dry.” — E. Voss', 5200);
    case 'fit-pin': { const r = applyItemToTarget(s, 'crank-pin', 'sluice'); playLockVerdict(A, r.ok); return done(r.why); }
    case 'fit-bypass': { const r = applyItemToTarget(s, 'bypass-key', 'sluice-bypass'); playLockVerdict(A, r.ok); return done(r.why); }
    case 'dial': {
      const n = (s.dialNotch + Number(arg) + 12) % 12;
      turnDial(G.dial, n); playBrassDetent(A); applyMicroImpulse(G.director); return G.render();
    }
    case 'turn-active':
      if (s.station === 1) return G.dispatch('dial', arg);
      if (s.station === 6) return G.dispatch('ring', `${s.activeRing},${arg}`);
      return;
    case 'ring-focus': s.activeRing = (s.activeRing + Number(arg) + 4) % 4; playBrassDetent(A); return G.render();
    case 'space': if (s.station === 1) return G.dispatch('lever'); return;
    case 'lever': {
      playLever(A); G.leverT0 = performance.now();
      const before = s.water;
      const refusal = commandSluiceNotch(G.tide, s.dialNotch);
      if (refusal) { s.failures += 1; playLockVerdict(A, false); return done(refusal, 4600); }
      playTideSurge(A); progress(s, 'tide:' + s.water);
      // high tide first: dry straight to notch 9 is 3.0M, never a half-flood
      if (s.water >= 3) { note(s, 'Well high tide: 3.0M'); return done('3.0M HIGH TIDE. The bulkhead seal is alive with pressure.', 5200); }
      if (s.water >= 1.8 && before < 1.8) {
        return done('Sea through the sluice — 1.8M. The float rises, and pipes push the specimen glass open.', 5600);
      }
      if (s.water === 0) return done('Drained dry. The floor plate can be read again.');
      return done(`Tide settling at ${s.water.toFixed(1)}M.`);
    }
    case 'read-plate': s.plateSeen = true;
      note(s, 'Floor plate: SEAL = [A] SEA−WELL | [B] BARO DRIFT | [C] BEACON | [D] VANE');
      return done('SEAL = [A] SEA−WELL | [B] BARO DRIFT | [C] BEACON | [D] VANE', 6000);
    case 'take-float': collectRoomItem(s, 'float-tube'); s._pop = 'float-tube'; playPickup(A);
      return done('FLOAT TUBE, dripping. Something shifts inside — inspect it [I].', 4800);
    case 'unscrew': {
      const r = inspectAndDisassembleItem(G.store, 'float-tube'); playBrassDetent(A);
      if (r.opened) { s._pop = 'punch-card'; playPickup(A); G.say('Cap off: PUNCH CARD and a 200g WEIGHT, dry as Sunday.', 5200); }
      G.render(); return openInspectModal($('inspect-modal'), s, 'float-tube', G.dispatch, G.store);
    }
    case 'apply-card': { const r = applyItemToTarget(s, 'punch-card', 'tide-matrix'); playPickup(A); return done(r.why + ' The matrix had it all along.'); }
    case 'place-weight': { const r = applyItemToTarget(s, 'weight-200', 'balance'); playLockVerdict(A, true); return done(r.why); }
    case 'take-cabinet': collectRoomItem(s, 'cabinet-key'); s._pop = 'cabinet-key'; playPickup(A);
      return done('CABINET KEY. Glass by the storm window, most likely.');
    case 'open-baro': { const r = applyItemToTarget(s, 'cabinet-key', 'barograph'); playLockVerdict(A, r.ok); return done(r.why); }
    case 'observe-sea':
      s.seaSeen = s.beaconSeen = true;
      note(s, 'Exterior sea pole: 7.0M'); note(s, 'Lighthouse: 3 flashes a cycle');
      return done('Tide pole 7M. Lighthouse: three flashes, then dark. Scenery with a memory.', 5600);
    case 'key': {
      pressTelegraphKey(G.keypadMech, arg === 'BS' ? 'CLR' : arg);
      if (arg === 'CLR') { s.keypad = ''; playKeypadTone(A); return G.render(); }
      if (arg === 'BS') { s.keypad = s.keypad.slice(0, -1); playKeypadTone(A); return G.render(); }
      if (arg === 'SEND') {
        const r = submitKeypadCode(s); playLockVerdict(A, r.ok);
        if (r.ok) s.keypad = '4729';
        else setTimeout(() => { if (!s.lock2) { s.keypad = ''; G.render(); } }, 400);
        return done(r.why, 5200);
      }
      if (!s.lock2 && s.keypad.length < 4) s.keypad += arg;
      playKeypadTone(A); return G.render();
    }
    case 'take-bypass': collectRoomItem(s, 'bypass-key'); s._pop = 'bypass-key'; playPickup(A);
      return done('BYPASS KEY, still warm from the relays. Notches 6–11 await.');
    case 'ring': {
      const [i, d] = arg.split(',').map(Number);
      s.activeRing = i; turnRing(s, i, d); playBrassDetent(A); applyMicroImpulse(G.director);
      G.ringKick = performance.now(); G.render();
      document.querySelectorAll('.ring-row')[i]?.querySelector('.rv')?.classList.add('detent');
      return;
    }
    case 'wheel': {
      if (s.escaped) return done('The bulkhead already stands open. Storm light, no more iron.', 4200);
      const r = submitBulkheadCombination(s);
      if (r.ok) {
        playBulkhead(A); s.station = 0; G.tumbler.doorT0 = performance.now();
        G.director.toPos.set(2.9, 5.1, 3.4); G.director.toLook.set(1.15, 4.15, -5.3);
        G.director.fromPos.copy(G.director.pos); G.director.fromLook.copy(G.director.look);
        G.director.t0 = performance.now(); G.director.dur = 900; G.director.station = 0;
        const secs = fmtTime(s.escapedAt - s.startedAt);
        const best = localStorage.getItem('caisson07-best');
        if (!best || secs < best) localStorage.setItem('caisson07-best', secs);
        return done('', 1);
      }
      playLockVerdict(A, false); return done(r.why, 5000);
    }
    case 'free-inspect': s.freeInspect = true; G.goStation(0);
      return done('Free inspect. The room is yours — flood it, drain it, watch the beacon.', 5200);
    case 'debrief': s.freeInspect = false; return G.render();
    case 'replay': location.search = ''; return;
  }
}
// Screenshot states: the player's own dispatch actions, in order.
export function applyInspectionPreset(G, shot) {
  const d = (a, b) => dispatchRoomAction(G, a, b);
  const s = G.state;
  const settle = () => { G.tide.shown = G.tide.to; G.tide.from = G.tide.to; G.tide.t0 = 0; };
  // steps 1-5 + 9: plate, pin, half-flood, float, card+weight, balance
  d('read-plate'); d('take-pin'); d('read-log'); d('fit-pin');
  s.dialNotch = 5; G.dial.shown = G.dial.to = 5; d('lever'); settle();
  d('take-float');
  inspectAndDisassembleItem(G.store, 'float-tube');
  inspectAndDisassembleItem(G.store, 'float-tube');
  d('place-weight'); d('take-cabinet');
  s.message = '';
  if (shot === 'cover') { G.goStation(0, true); return; }
  // steps 6-8: manometer, card, code entered
  s.specimenOpen = true; s.manometerSeen = true; note(s, 'Hydro manometer, well line: 47');
  d('apply-card');
  for (const k of '4729') d('key', k);
  s.message = '';
  if (shot === 'keypad') { G.goStation(3, true); return; }
  d('key', 'SEND'); d('take-bypass'); d('open-baro'); d('observe-sea');
  d('fit-bypass'); s.dialNotch = 9; G.dial.shown = G.dial.to = 9; d('lever'); settle();
  s.rings = [4, 7, 3, 'W']; s.message = '';
  if (shot === 'wheel') { G.goStation(6, true); return; }
  if (shot === 'escape') {
    d('wheel');
    G.tumbler.doorT0 = performance.now() - 7000; // door travel finished
    G.director.pos.set(2.9, 5.1, 3.4); G.director.look.set(1.15, 4.15, -5.3);
    G.director.fromPos.copy(G.director.pos); G.director.fromLook.copy(G.director.look);
    G.director.toPos.copy(G.director.pos); G.director.toLook.copy(G.director.look);
    s.message = '';
  }
}
export function runFrameLoop(G, renderer, scene, camera, clock, seaBounce) {
  const tick = () => {
    requestAnimationFrame(tick);
    const now = performance.now(), t = clock.getElapsedTime();
    const shown = stepWaterLevel(G.tide, now);
    G.director.shake = G.tide.surge;
    stepCamera(G.director, now, t);
    const dialShown = stepDetentAnimations(G.dial, now);
    if (G.refs.valveWheel) G.refs.valveWheel.rotation.z = -dialShown * Math.PI / 6;
    if (G.refs.lever) { const lt = G.leverT0 ? (now - G.leverT0) / 340 : 9;
      G.refs.lever.rotation.x = lt < 1 ? -Math.sin(lt * Math.PI) * .85 : -G.tide.surge * .25; }
    if (G.refs.keyMeshes) { const kd = stepKeypadKey(G.keypadMech, now);
      for (const [k, m] of Object.entries(G.refs.keyMeshes))
        m.position.z = .22 - (k === G.keypadMech.pressed ? kd * .05 : 0); }
    const doorK = stepBulkheadDoor(G.tumbler, now);
    syncSceneWithPuzzleState(G.refs, G.state, shown, t, doorK, G.tumbler, G.ringKick);
    updateWaterUniforms(G.refs.waterMat, t, G.tide.surge, shown);
    G.refs.rainMat.uniforms.uTime.value = t;
    seaBounce.intensity = 4 + shown * 5;
    seaBounce.position.y = Math.max(1.2, shown + .8);
    const hu = hintStatus(G.state, now).unlocked;
    if (hu && !G.bellRung) { G.bellRung = true; playInterkomBell(G.audio); G.render(); } else if (!hu) G.bellRung = false;
    renderer.render(scene, camera);
  };
  tick();
}
document.fonts.ready.then(() => bootCaissonGame());
