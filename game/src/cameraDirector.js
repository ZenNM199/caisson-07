// Camera: one wide frame that holds the whole room, six close stations,
// a breath of mouse parallax, and the shudder of moving sea.
import * as THREE from '../vendor/three.module.min.js';
import { STATION_CAMERAS } from './roomLayout.js';

export function createCameraDirector(camera) {
  const c = STATION_CAMERAS[0];
  return { camera, station: 0,
    pos: new THREE.Vector3(...c.pos), look: new THREE.Vector3(...c.look),
    fromPos: new THREE.Vector3(...c.pos), fromLook: new THREE.Vector3(...c.look),
    toPos: new THREE.Vector3(...c.pos), toLook: new THREE.Vector3(...c.look),
    t0: 0, dur: 1, mouse: { x: 0, y: 0 }, impulse: 0, shake: 0 };
}
function go(d, station, dur) {
  const c = STATION_CAMERAS[station]; d.station = station;
  d.fromPos.copy(d.pos); d.fromLook.copy(d.look);
  d.toPos.set(...c.pos); d.toLook.set(...c.look);
  d.camera.fov = c.fov; d.camera.updateProjectionMatrix();
  d.t0 = performance.now(); d.dur = dur;
}
export function focusStationCamera(d, station, instant = false) {
  go(d, station, instant ? 1 : 360);
  if (instant) { d.pos.copy(d.toPos); d.look.copy(d.toLook); }
}
export function returnToRoomOverview(d, instant = false) {
  go(d, 0, instant ? 1 : 320);
  if (instant) { d.pos.copy(d.toPos); d.look.copy(d.toLook); }
}
export function applyMicroImpulse(d, degrees = .35) { d.impulse = degrees; }

export function stepCamera(d, now, t) {
  const k = Math.min(1, (now - d.t0) / d.dur);
  const e = 1 - Math.pow(1 - k, 3);
  d.pos.lerpVectors(d.fromPos, d.toPos, e);
  d.look.lerpVectors(d.fromLook, d.toLook, e);
  const p = d.pos.clone(), l = d.look.clone();
  if (d.station === 0) { p.x += d.mouse.x * .35; p.y += -d.mouse.y * .16; }
  if (d.shake > 0) { // 14 Hz flood shudder, 0.012 m
    p.y += Math.sin(t * Math.PI * 28) * .012 * d.shake;
    p.x += Math.cos(t * Math.PI * 24) * .008 * d.shake;
  }
  d.camera.position.copy(p); d.camera.lookAt(l);
  if (d.station === 0) { // true parallax: +-6 deg yaw, +-3 deg pitch
    d.camera.rotateY(-d.mouse.x * 6 * Math.PI / 180);
    d.camera.rotateX(d.mouse.y * 3 * Math.PI / 180);
  }
  if (d.impulse) { d.camera.rotation.z += d.impulse * Math.PI / 180 * .4; d.impulse *= .72;
    if (Math.abs(d.impulse) < .01) d.impulse = 0; }
}
