// Mouse and keyboard, both complete: click the machines or drive the whole
// room from the keys, drag dials, right-click home.
import * as THREE from '../vendor/three.module.min.js';
import { INTERACTIVE_HOTSPOTS, STATION_CAMERAS } from './roomLayout.js';
export function makeHotspots(scene) {
  const meshes = [];
  for (const h of INTERACTIVE_HOTSPOTS) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...h.box),
      new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(...h.pos); m.userData.station = h.station;
    scene.add(m); meshes.push(m);
  }
  return meshes;
}
let aim = null;
export function raycastInteractiveMesh(camera, meshes, nx, ny) {
  // Aim from the settled overview pose with this pointer's parallax applied
  // now, never from a frame still in transit: a click during the 320 ms
  // return, or before a slow frame renders the parallax, must land on the
  // machine the player is pointing at, the same one every time.
  aim = aim || camera.clone();
  const c = STATION_CAMERAS[0];
  aim.position.set(c.pos[0] + nx * .35, c.pos[1] - ny * .16, c.pos[2]);
  aim.fov = c.fov; aim.aspect = camera.aspect; aim.updateProjectionMatrix();
  aim.lookAt(...c.look);
  aim.rotateY(-nx * 6 * Math.PI / 180); aim.rotateX(ny * 3 * Math.PI / 180);
  aim.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(nx, ny), aim);
  const hit = ray.intersectObjects(meshes, false)[0];
  return hit ? hit.object.userData.station : 0;
}
export function handleDialDrag(el, onStep) {
  let down = null;
  el.addEventListener('pointerdown', e => { // drag lives on the dial and tumblers, nowhere else
    down = e.target.closest?.('.dial-face,.ring-ctl,.hatch-face') ? e.clientX : null; });
  el.addEventListener('pointermove', e => {
    if (down === null) return;
    if (Math.abs(e.clientX - down) > 34) { onStep(e.clientX > down ? 1 : -1); down = e.clientX; }
  });
  addEventListener('pointerup', () => { down = null; });
}
export function handleKeyboardShortcuts(e, state, dispatch) {
  const k = e.key;
  if (k === 'Escape') return dispatch('escape-key');
  if (state.modal) { if (k.toLowerCase() === 'j' && state.modal === 'notes') dispatch('notebook'); return; } // modal holds the room
  if (k >= '1' && k <= '6' && state.station !== 3) return dispatch('station', k);
  if (k === '0' && state.station !== 3) return dispatch('overview');
  if (state.station === 3 && /^[0-9]$/.test(k)) return dispatch('key', k);
  if (state.station === 3 && k === 'Backspace') return dispatch('key', 'BS');
  if (state.station === 3 && k === 'Enter') return dispatch('key', 'SEND');
  const low = k.toLowerCase();
  if (low === 'a' || k === 'ArrowLeft') return dispatch('turn-active', '-1');
  if (low === 'd' || k === 'ArrowRight') return dispatch('turn-active', '1');
  if (low === 'w' || k === 'ArrowUp') return dispatch('ring-focus', '-1');
  if (low === 's' || k === 'ArrowDown') return dispatch('ring-focus', '1');
  if (k === ' ') { e.preventDefault(); return dispatch('space'); }
  if (low === 'i') return dispatch('inspect-selected');
  if (low === 'j') return dispatch('notebook');
  if (low === 'h') return dispatch('hint');
  if (low === 'm') return dispatch('mute');
}
export function attachRoomInput(stage, camera, meshes, state, dispatch, director, onHover) {
  const toNdc = e => {
    const r = stage.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1),
      (e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 800];
  };
  stage.addEventListener('pointermove', e => {
    const [nx, ny, px, py] = toNdc(e);
    director.mouse.x = nx; director.mouse.y = ny;
    if (!state.station && e.target.tagName === 'CANVAS')
      onHover(raycastInteractiveMesh(camera, meshes, nx, ny), px, py);
    else onHover(0, px, py);
  });
  stage.addEventListener('click', e => {
    dispatch('unlock-audio');
    if (state.modal || state.station || e.target.tagName !== 'CANVAS') return;
    const [nx, ny] = toNdc(e);
    const st = raycastInteractiveMesh(camera, meshes, nx, ny);
    if (st) dispatch('station', String(st));
  });
  stage.addEventListener('contextmenu', e => { e.preventDefault(); if (!state.modal) dispatch('overview'); });
  addEventListener('keydown', e => { dispatch('unlock-audio'); handleKeyboardShortcuts(e, state, dispatch); });
  handleDialDrag(stage, dir => { if (state.station === 1 || state.station === 6) dispatch('turn-active', String(dir)); });
}
