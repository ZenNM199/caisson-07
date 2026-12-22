import * as THREE from '../vendor/three.module.min.js';
const{Mesh,BoxGeometry,MeshBasicMaterial,Raycaster,Vector2}
=THREE
import{INTERACTIVE_HOTSPOTS,STATION_CAMERAS}
from './roomLayout.js';
const on=(e,ev,fn)=>e.addEventListener(ev,fn)
export function makeHotspots(sc){
  const meshes=[];
  for(const h of INTERACTIVE_HOTSPOTS){const m=new Mesh(new BoxGeometry(...h.addBox),new MeshBasicMaterial({
      visible:false}))
    m.position.set(...h.setPosition);
    m.userData.stn=h.stn;
    sc.add(m);
    meshes.push(m)
  }
  return meshes
}
let aim=null;
export function raycastInteractiveMesh(cam,meshes,nx,ny){
  aim=aim||cam.clone();
  const c=STATION_CAMERAS[0];
  aim.position.set(c.setPosition[0]+nx*.35,c.setPosition[1]-ny*.16,c.setPosition[2])
  aim.fov=c.fov;
  aim.aspect=cam.aspect;
  aim.updateProjectionMatrix();
  aim.lookAt(...c.look);
  aim.rotateY(-nx*6*Math.PI/180);
  aim.rotateX(ny*3*Math.PI/180)
  aim.updateMatrixWorld();
  const ray=new Raycaster();
  ray.setFromCamera(new Vector2(nx,ny),aim);
  const hit=ray.intersectObjects(meshes,false)[0]
  return hit?hit.object.userData.stn:0
}
export function handleDialDrag(el,onStep){
  let down=null;
  on(el,'pointerdown',e=>{down=e.target.closest?.('.dial-face,.rings,.hatch-face')?e.clientX:null
  })
  on(el,'pointermove',e=>{
    if(down==null) return;if(Math.abs(e.clientX-down)>34){onStep(e.clientX>down?1 :-1);down=e.clientX
    }
  });
  on(window,'pointerup',()=>{down=null})
}
export function handleKeyboardShortcuts(e,s,go){
  const k=e.key;
  if(k=='Escape') return go('esc-key');
  if(s.modal){if(k.toLowerCase()=='j'&&s.modal=='notes') go('notebook')
    return}
  if(k >= '1'&&k <= '6'&&s.stn!=3) return go('stn',k);
  if(k=='0'&&s.stn!=3) return go('overview');
  if(s.stn==3&&/^[0-9]$/.test(k)) return go('key',k)
  if(s.stn==3&&k=='Backspace') return go('key','BS');
  if(s.stn==3&&k=='Enter') return go('key','SEND');
  const low=k.toLowerCase()
  const keys={
    a:['turn','-1'],arrowleft:['turn','-1'],d:['turn','1'],arrowright:['turn','1'],w:['r-focus','-1'],arrowup:['r-focus',
    '-1'],s:['r-focus','1'],arrowdown:['r-focus','1'],i:['insp-sel'],j:['notebook'],h:['hint'],m:['mute']
  }
  if(k==' '){e.preventDefault();
    return go('space')}
  const hit=keys[low];
  if(hit) return go(...hit)
}
export function attachRoomInput(stage,cam,meshes,s,go,director,onHover){
  const toNdc=e=>{
    const r=stage.getBoundingClientRect()
    return [((e.clientX-r.left)/r.width)*2-1,-(((e.clientY-r.top)/r.height)*2-1),(e.clientX-r.left)/r.width*1280,
    (e.clientY-r.top)/r.height*800]
  };
  on(stage,'pointermove',e=>{
    const [nx,ny,px,py]=toNdc(e);director.mouse.x=nx;director.mouse.y=ny;if(!s.stn&&e.target.tagName=='CANVAS')
    onHover(raycastInteractiveMesh(cam,meshes,nx,ny),px,py)
    else onHover(0,px,py)
  });
  on(stage,'click',e=>{
    go('audio');if(s.modal||s.stn||e.target.tagName!='CANVAS') return;const [nx,ny]=toNdc(e);const st=raycastInteractiveMesh(cam,
    meshes,nx,ny)
    if(st) go('stn',String(st))
  });
  on(stage,'contextmenu',e=>{e.preventDefault();if(!s.modal) go('overview')
  });
  on(window,'keydown',e=>{go('audio');handleKeyboardShortcuts(e,s,go)})
  handleDialDrag(stage,dir=>{if(s.stn==1||s.stn==6) go('turn',String(dir))
  })
}
