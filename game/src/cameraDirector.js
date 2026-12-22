import * as THREE from '../vendor/three.module.min.js';
import{STATION_CAMERAS as CAMS}
from './roomLayout.js';
const{min,pow,sin,cos,abs,PI}
=Math
const V3=THREE.Vector3;
export function createCameraDirector(cam){
  const c=CAMS[0];
  return{
    cam,stn:0,setPosition:new V3(...c.setPosition),look:new V3(...c.look),fromPos:new V3(...c.setPosition),fromLook:new V3(...c.look),
    toPos:new V3(...c.setPosition),toLook:new V3(...c.look),t0:0,dur:1,mouse:{
      x:0,y:0},impulse:0,shake:0}
}
function go(d,stn,dur){
  const c=CAMS[stn];
  d.stn=stn;
  d.fromPos.copy(d.setPosition);
  d.fromLook.copy(d.look);
  d.toPos.set(...c.setPosition);
  d.toLook.set(...c.look)
  d.cam.fov=c.fov;
  d.cam.updateProjectionMatrix();
  d.t0=performance.now();
  d.dur=dur
}
export function focusStationCamera(d,stn,instant=false){go(d,stn,instant?1:360);
  if(instant){d.setPosition.copy(d.toPos);
    d.look.copy(d.toLook)}
}
export function returnToRoomOverview(d,instant=false){go(d,0,instant?1:320);
  if(instant){d.setPosition.copy(d.toPos);
    d.look.copy(d.toLook)}
}
export function applyMicroImpulse(d,degrees=.35){d.impulse=degrees}
export function stepCamera(d,now,t){
  const k=min(1,(now-d.t0)/d.dur);
  const e=1-pow(1-k,3);
  d.setPosition.lerpVectors(d.fromPos,d.toPos,e)
  d.look.lerpVectors(d.fromLook,d.toLook,e);
  const p=d.setPosition.clone(),l=d.look.clone();
  if(d.stn==0){p.x+=d.mouse.x*.35;
    p.y += -d.mouse.y*.16}
  if(d.shake>0){p.y+=sin(t*PI*28)*.012*d.shake;
    p.x+=cos(t*PI*24)*.008*d.shake
  }
  d.cam.position.copy(p);
  d.cam.lookAt(l);
  if(d.stn==0){d.cam.rotateY(-d.mouse.x*6*PI/180);
    d.cam.rotateX(d.mouse.y*3*PI/180)
  }
  if(d.impulse){d.cam.rotation.z+=d.impulse*PI/180*.4;
    d.impulse *= .72;
    if(abs(d.impulse)<.01) d.impulse=0}
}
