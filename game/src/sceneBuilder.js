import * as THREE from '../vendor/three.module.min.js';
import{
  P,canvasTexture,storm,drawTidePilasterTexture,dialFace,manometerFace,drawTideChartMatrix,drawBarographPaper,floorFace,
  keyFace,hatchFace,signFace,logFace,chartFace,brass,text,cap,mono,disc,rect,pen,lin,radial,plate,wear,beginPath,
  lineTo,moveTo,strokePath,fillPath,arcPath,strokeRect,fillRect,setFill,fade,rep,frame,ring,roundRect,translateCtx,saveCtx,
  restoreCtx}
from './textureAtlas.js'
import{createTidalWaterMaterial,createRainGlassMaterial}
from './waterShader.js';
import{computeBuoyElevation as buoyY}
from './tideSimulation.js'
const{
  Mesh,Group,TorusGeometry,SphereGeometry,CircleGeometry:Circle,MeshBasicMaterial:Basic,BoxGeometry,CylinderGeometry:CylGeo,
  PlaneGeometry,MeshStandardMaterial,MeshPhysicalMaterial:Phys,CanvasTexture,Sprite,SpriteMaterial,PointLight,Shape,
  ShapeGeometry,DoubleSide,AdditiveBlending,SRGBColorSpace,Vector3}
=THREE
const{PI,sin,cos,abs,max,min,hypot,floor,round:rnd}
=Math;
const V3=(x,y,z)=>new Vector3(x,y,z);
function standardMaterial(color,rough=.82,metal=.18,map=null){return new MeshStandardMaterial({
    color,roughness:rough,metalness:metal,map})
}
function basicMaterial(map,transparent=false){return new Basic({map,transparent
  })
}
function addBox(par,w,h,d,m,x,y,z,ry=0){
  const o=new Mesh(new BoxGeometry(w,h,d),m);
  setPosition(o,x,y,z);
  setRotation(o,0,ry);
  o.castShadow=o.receiveShadow=true;
  par.add(o);
  return o
}
function addCylinder(par,r1,r2,h,m,x,y,z,seg=20){
  const o=new Mesh(new CylGeo(r1,r2,h,seg),m);
  setPosition(o,x,y,z);
  o.castShadow=o.receiveShadow=true;
  par.add(o);
  return o
}
function addPipe(par,a,b,r,m){
  const d=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=d.length();
  const o=new Mesh(new CylGeo(r,r,len,14),m)
  setPosition(o,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  o.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());
  o.castShadow=true
  par.add(o);
  for(const p of [a,b]){const j=makeSphere(m,r*1.45,14,10);
    setPosition(j,...p);
    par.add(j)}
  return o
}
function addPlane(par,w,h,m,x,y,z,ry=0,rx=0){
  const o=new Mesh(new PlaneGeometry(w,h),m);
  setPosition(o,x,y,z);
  setRotation(o,rx,ry,0);
  par.add(o);
  return o
}
function addGroup(par,x,y,z,ry=0,scale=1){
  const o=new Group();
  setPosition(o,x,y,z);
  setRotation(o,0,ry);
  o.scale.setScalar(scale);
  par.add(o);
  return o
}
function put(par,o,x,y,z){setPosition(o,x,y,z);
  par.add(o);
  return o}
const setPosition=(o,x,y,z)=>{o.position.set(x,y,z);
  return o};
const setRotation=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);
  return o};
const paint=(w,h,fn,translateCtx)=>basicMaterial(canvasTexture(w,h,fn),translateCtx)
const mesh=(geo,m)=>new Mesh(geo,m)
const tor=(m,...a)=>mesh(new TorusGeometry(...a),m);
const makeSphere=(m,...a)=>mesh(new SphereGeometry(...a),m);
const round=(m,...a)=>mesh(new Circle(...a),m)
function glow(list){
  return new Sprite(new SpriteMaterial({
    map:canvasTexture(128,128,(c)=>rect(c,radial(c,64,64,2,64,64,64,list),0,0,128,128)),transparent:true,depthWrite:false,
    blending:AdditiveBlending}))
}
function dynTex(w,h){
  const c=document.createElement('canvas');
  c.width=w;
  c.height=h;
  const t=new CanvasTexture(c);
  t.colorSpace=SRGBColorSpace
  t.anisotropy=8;
  return{c,g:c.getContext('2d'),t,w,h}
}
const dynM=(R,key,w,h)=>{R[key]=dynTex(w,h);
  return basicMaterial(R[key].t)};
const glowM=color=>new Basic({color})
const sign=(par,w,h,cw,ch,lines,x,y,z,ry=0)=>
addPlane(par,w,h,paint(cw,ch,(c,ww,hh)=>signFace(c,ww,hh,lines)),x,y,z,ry);
export function buildCaissonArchitecture(sc,tex,R){
  const g=new Group()
  sc.add(g);
  const B=(...a)=>addBox(g,...a),C=(...a)=>addCylinder(g,...a),Pp=(...a)=>addPipe(g,...a),Pl=(...a)=>addPlane(g,
  ...a);
  const st=standardMaterial('#39565a',.62,.45,tex.steel)
  const dk=standardMaterial(P.sl,.6,.5);
  const ir=standardMaterial('#1d3236',.55,.55);
  const br=standardMaterial(P.br,.36,.72,tex.brs);
  const cu=standardMaterial('#8f5f3d',.38,.85)
  const vd=standardMaterial(P.vd,.5,.4);
  const rs=standardMaterial(P.ru,.7,.25);
  R.mats={st:st,dk:dk,ir:ir,br:br,cu:cu,vd:vd,rs:rs};
  const backTex=canvasTexture(2048,1280,(c,w,h)=>{
    const gr=lin(c,0,0,0,h,[0,'#4e615c',.32,'#7e8c7c',.60,'#5d6f66',1,'#263f42'])
    rect(c,gr,0,0,w,h);pen(c,fade(P.sl,.45),3);for(let y=0;y<h*.66;y+=92){
      beginPath(c);moveTo(c,0,y);lineTo(c,w,y);strokePath(c);for(let x=(y/92%2)*140;x<w;x+=280){
        beginPath(c)
        moveTo(c,x,y);lineTo(c,x,y+92);strokePath(c)}
    }
    for(let y=h*.66;y<h;y+=64) for(let x=0;x<w;x+=64){
      const cols=['#1f5a5e','#276b66','#1a4a52','#2c7568',P.ch];setFill(c,cols[floor(abs(sin(x*12.9+y*7.7))*4.4)])
      beginPath(c);roundRect(c,x+3,y+3,58,58,7);fillPath(c);rect(c,fade(P.fo,.20),x+6,y+6,52,14)
    }
    rect(c,P.br,0,h*.655,w,10);rect(c,P.sl,0,h*.64,w,14);for(const [fy,col] of [[.60,fade(P.ru,.75)],[.76,fade(P.vd,.8)],
    [.88,fade(P.ik,.7)]]){
      pen(c,col,7)
      beginPath(c);for(let x=0;x<=w;x+=16){const y=h*fy+sin(x/90)*6;x?lineTo(c,x,y):moveTo(c,x,y)
      }
      strokePath(c)
    }
    for(let x=60;x<w;x+=342){
      rect(c,'#1424288c',x+26,0,34,h);rect(c,'#2c4447',x,0,30,h);rect(c,fade(P.br,.7),x+30,0,4,h);for(let y=30;y<h;y+=64){
        setFill(c,'#9db8b0')
        disc(c,x+15,y,6)}
    }
    rep(70,i=>{
      const x=(i*173)%w;setFill(c,i%3?'#26464633' :'#a050322e');fillRect(c,x,(i*97)%500,4+i%12,180+(i*53)%520)
    });wear(c,w,h,900)
  });
  Pl(14,8.8,basicMaterial(backTex),0,4.4,-5.5);
  tex.concrete.repeat.set(2,1);
  const sideM=standardMaterial('#b4c6ba',.88,.04,tex.concrete);
  Pl(11,8.8,sideM,-7,4.4,0,PI/2)
  Pl(11,8.8,sideM,7,4.4,0,-PI/2);
  const ceil=Pl(14,11,standardMaterial('#66766f',.9,.04,tex.concrete),0,8.8,0);
  setRotation(ceil,PI/2);
  for(const z of [-5.2,-2.6,0,2.6,5.0]){
    const rib=tor(ir,7.6,.13,10,42,PI)
    setPosition(rib,0,2.2,z);
    rib.scale.y=.88;
    g.add(rib);
    const rib2=tor(br,7.6,.05,8,42,PI);
    setPosition(rib2,0,2.2,z+.18);
    rib2.scale.y=.88;
    g.add(rib2)
  }
  for(const x of [-6.8,-3.4,3.4,6.8]) Pp([x,8.55,-5.4],[x,8.55,5.2],.07,cu);
  const floorTex=tex.floorplate;
  floorTex.repeat.set(1.05,1.05)
  const flr=standardMaterial('#2a3d3a',.72,.3,floorTex);
  const base=Pl(14,11,standardMaterial('#33504f',.8,.2,tex.tile),0,0,0);
  setRotation(base,-PI/2);
  const wellFloor=Pl(6.4,4.8,flr,0,.02,1.2)
  setRotation(wellFloor,-PI/2);
  R.floorP=Pl(3.4,1.55,paint(1024,470,floorFace),1.3,.06,1.15);
  setRotation(R.floorP,-PI/2);
  const wel=paint(1024,360,(c,w,h)=>{
    rect(c,'#1d3236',0,0,w,h)
    for(let y=0;y<h;y+=45) for(let x=0;x<w;x+=64){
      setFill(c,['#243f42','#2c4a4a','#1f3a3e','#33524c'][floor(abs(sin(x*9.1+y*5.3))*3.9)])
      beginPath(c);roundRect(c,x+3,y+3,58,39,6);fillPath(c);rect(c,fade(P.st,.14),x+6,y+6,52,9)
    }
    const gr=lin(c,0,0,0,h,[0,fade(P.fg,.16),1,'#0a282e9e']);rect(c,gr,0,0,w,h);for(const [fy,col,lw] of [[.18,
    fade(P.ru,.45),5],[.52,fade(P.fo,.80),7],[.80,'#4cc8b4a6',5]]){
      pen(c,col,lw)
      beginPath(c);for(let x=0;x<=w;x+=12){const y=h*fy+sin(x/70+fy*9)*5;x?lineTo(c,x,y):moveTo(c,x,y)
      }
      strokePath(c)}
    rep(130,i=>{setFill(c,`rgba(229,247,242,${.3+((i*37)%10)/16})`);disc(c,(i*167)%w,h*.5+((i*53)%40)-8,2+(i%5))
    })
  });
  B(6.7,2.2,.28,wel,0,1.1,-1.32);
  B(6.7,2.2,.28,wel,0,1.1,3.72);
  B(.28,2.2,5.3,wel,-3.32,1.1,1.2);
  B(.28,2.2,5.3,wel,3.32,1.1,1.2)
  for(const [w,d,x,z] of [[6.9,.42,0,-1.32],[6.9,.42,0,3.72],[.42,5.5,-3.32,1.2],[.42,5.5,3.32,1.2]])
  B(w,.12,d,dk,x,2.26,z);
  for(const [x,z] of [[-3.05,-1.05],[3.05,-1.05],[-3.05,3.45],[3.05,3.45]]){
    B(2.60,.46,.78,dk,x,2.12,z,x*z>0?.78 :-.78)
    B(2.60,.10,.82,st,x,2.38,z,x*z>0?.78 :-.78)}
  B(3.7,.18,8.6,flr,-5.15,2.2,.4);
  B(3.7,.18,8.6,flr,5.15,2.2,.4);
  B(7.0,.18,2.2,flr,0,2.2,4.7);
  B(14,.18,1.5,flr,0,2.2,-2.0)
  B(5.6,.2,2.2,flr,0,3.4,-4.4);
  B(5.6,.14,.18,br,0,3.42,-2.62);
  for(const x of [-2.6,-1.3,0,1.3,2.6]) C(.07,.09,3.4,ir,x,1.7,-2.75)
  for(const sx of [-1,1]) rep(5,i=>{
    C(.08,.1,2.2,ir,sx*3.7,1.1,-2.4+i*1.7);Pp([sx*3.7,.6,-2.4+i*1.7],[sx*4.6,2.1,-2.4+i*1.7],.045,ir)
  });
  for(let i=0;i<7;i++) B(.07,.03,2.1,br,-2.4+i*.8,3.52,-4.4);
  for(const x of [-2.78,2.78]){C(.11,.14,.55,ir,x,3.78,-2.95)
    const cap=makeSphere(br,.13,14,10);
    put(g,cap,x,4.08,-2.95)}
  for(const sx of [-1,1]){
    rep(6,i=>{
      B(1.15,.09,.42,i%2?flr:dk,sx*3.35,2.38+i*.19,-1.55-i*.30);B(1.15,.05,.06,br,sx*3.35,2.44+i*.19,-1.36-i*.30)
    });
    Pp([sx*2.82,3.25,-1.3],[sx*2.82,4.02,-2.62],.045,br);C(.04,.04,.95,br,sx*2.82,3.55,-2.62);
    Pp([sx*3.88,3.25,-1.3],[sx*3.88,4.02,-2.62],.045,br);C(.04,.04,.95,br,sx*3.88,3.55,-2.62);
    for(let i=0;i<4;i++) C(.035,.035,.95,ir,sx*2.82,2.8+i*.3,-1.4-i*.55)
  }
  const rail=(a,b,h=.92)=>{
    Pp([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.045,ir);
    Pp([a[0],a[1]+h*.55,a[2]],[b[0],b[1]+h*.55,b[2]],.028,br)
    const n=max(2,rnd(hypot(b[0]-a[0],b[2]-a[2])/.8));
    for(let i=0;i<=n;i++) C(.032,.032,h,ir,a[0]+(b[0]-a[0])*i/n,a[1]+h/2,a[2]+(b[2]-a[2])*i/n)
  };
  rail([-3.45,2.3,.1],[-3.45,2.3,3.6]);
  rail([3.45,2.3,-1.2],[3.45,2.3,3.6]);
  rail([-3.45,2.3,3.85],[-1.5,2.3,3.85],.8);
  rail([1.5,2.3,3.85],[3.45,2.3,3.85],.8)
  rail([-2.8,3.5,-2.65],[-2.8,3.5,-4.6],.85);
  rail([2.8,3.5,-2.65],[2.8,3.5,-4.6],.85);
  Pp([-5.6,2.55,-.6],[-5.6,2.55,-4.9],.11,cu)
  Pp([-5.6,2.55,-4.9],[5.4,2.55,-5.15],.11,cu);
  Pp([-5.35,2.85,-.6],[-5.35,2.85,-4.9],.07,vd);
  Pp([-5.35,2.85,-4.9],[5.4,2.85,-5.15],.07,vd)
  Pp([0,2.55,-5.1],[0,3.6,-5.15],.13,cu);
  Pp([5.4,2.55,-5.15],[5.9,2.55,-2.2],.09,cu);
  Pp([-6.7,7.6,-5.2],[6.7,7.6,-5.2],.09,cu)
  Pp([-6.7,7.25,-5.2],[6.7,7.25,-5.2],.06,br);
  for(const x of [-6.2,-2.0,2.2,6.2]){
    C(.16,.16,.3,br,x,2.55,-5.12).rotation.z=PI/2
    const vw=tor(rs,.22,.035,8,22);
    put(g,vw,x,3.0,-5.05);
    C(.035,.035,.3,br,x,2.8,-5.08)
  }
  R.glows=[];
  for(const [x,z] of [[-3.6,.6],[1.55,-3.8],[3.6,.6],[-5.4,-3.4],[5.4,-3.4]]){
    C(.02,.02,1.5,ir,x,8.05,z);
    const shade=C(.09,.42,.34,standardMaterial('#1f4a4a',.4,.6),x,7.2,z,24)
    shade.material.side=DoubleSide;
    const bulb=makeSphere(glowM('#ffd98a'),.15,18,14);
    put(g,bulb,x,7.02,z);
    const spr=glow([0,'#ffcd6ee6',1,'#ffb45000'])
    spr.scale.set(1.35,1.35,1);
    put(g,spr,x,7.02,z);
    R.glows.push(spr);
    const pt=new PointLight(P.am,11,11,1.7);
    put(g,pt,x,6.9,z)
  }
  const shaft=Pl(3.7,7.2,new Basic({
    transparent:true,opacity:.38,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,map:canvasTexture(128,256,(c)=>{
      const r=lin(c,0,0,128,0,[0,fade(P.st,0),.5,'#cde4da94',1,fade(P.st,0)])
      rect(c,r,0,0,128,256);c.globalCompositeOperation='destination-out';const f=lin(c,0,0,0,256,[0,'#00000000',1,'#000000eb'])
      rect(c,f,0,0,128,256)})}),-2.7,4.5,-2.7);
  setRotation(shaft,-1.02,0,.10);
  for(const [x,z,r] of [[-4.6,4.5,1.0],[4.4,4.8,1.2],[-5.3,1.4,.8],[5.6,-.6,.9],[0,-2.0,1.3]]){
    const pd=mesh(new Circle(r,26),new Basic({color:'#1d5652',transparent:true,opacity:.22,depthWrite:false
    }))
    setRotation(pd,-PI/2);
    pd.scale.y=.55;
    put(g,pd,x,2.31,z)}
  sign(g,1.5,.8,512,280,[['DANGER',86,P.ru],['HIGH WATER 3.0M',52,P.ch]],-6.9,5.6,2.2,PI/2);
  return g
}
export function buildExteriorStormSea(sc,tex,R){
  const g=new Group();
  sc.add(g);
  const B=(...a)=>addBox(g,...a),Pl=(...a)=>addPlane(g,...a)
  const{ir:ir,br:br,cu:cu}
  =R.mats;
  const shape=new Shape();
  shape.moveTo(-2.1,-2.7);
  shape.lineTo(-2.1,.6);
  shape.absarc(0,.6,2.1,PI,0,true)
  shape.lineTo(2.1,-2.7);
  shape.closePath();
  R.seaT=dynTex(1024,1320);
  storm(R.seaT.g,1024,1320,0);
  const geo=new ShapeGeometry(shape,28)
  {
    const uv=geo.attributes.uv,setPosition=geo.attributes.position;
    for(let i=0;i<uv.count;i++) uv.setXY(i,(setPosition.getX(i)+2.1)/4.2,(setPosition.getY(i)+2.7)/5.4)
  }
  const sea=mesh(geo,basicMaterial(R.seaT.t));
  put(g,sea,-3.5,5.1,-5.44);
  R.rainM=createRainGlassMaterial(tex.storm);
  const rain=mesh(geo.clone(),R.rainM)
  put(g,rain,-3.5,5.1,-5.36);
  /* 7M tide board: one real board bolted to the pole (pole right edge x=-4.08),
     in front of rain glass, identical in every shot/station */
  B(1.59,1.12,.06,ir,-3.30,5.82,-5.30);
  Pl(1.55,1.08,paint(620,432,(c,w,h)=>{
    rect(c,'#e9e2cc',0,0,w,h);pen(c,P.ik,10);strokeRect(c,6,6,w-12,h-12);
    text(c,'7M',w/2,h*.34,176,'#a8321f');
    rect(c,'#263B3E',30,h*.64,w-60,h*.23);cap(c,'SEA',w/2,h*.755,66,'#E5F7F2',12)
  }),-3.30,5.82,-5.26);
  addPipe(g,[-4.22,6.08,-5.30],[-4.04,6.08,-5.28],.028,ir);
  addPipe(g,[-4.22,5.48,-5.30],[-4.04,5.48,-5.28],.028,ir);
  const arch=tor(ir,2.16,.11,10,36,PI);
  put(g,arch,-3.5,5.7,-5.32);
  const arch2=tor(br,2.16,.045,8,36,PI)
  put(g,arch2,-3.5,5.7,-5.2);
  B(.2,3.4,.16,ir,-5.65,4.05,-5.32);
  B(.2,3.4,.16,ir,-1.35,4.05,-5.32);
  B(4.7,.2,.34,ir,-3.5,2.36,-5.28)
  B(4.7,.07,.4,br,-3.5,2.5,-5.28);
  for(const dx of [-1.98,1.98]) B(.07,3.6,.07,ir,-3.5+dx,4.3,-5.3);
  B(4.2,.06,.07,ir,-3.5,3.05,-5.3)
  for(const [x,y,r] of [[5.95,6.7,.58],[-6.45,7.6,.45]]){
    const ring=tor(br,r,.09,10,30);
    put(g,ring,x,y,-5.34);
    const glass=mesh(new Circle(r,30),basicMaterial(tex.storm))
    put(g,glass,x,y,-5.4)
  }
  R.beacon=glow([0,'#ffebb4ff',.35,fade(P.am,.55),1,fade(P.am,0)]);
  put(g,R.beacon,-2.07,6.80,-5.42);
  R.beamG=Pl(3.9,1.2,new Basic({
    transparent:true,depthWrite:false,side:DoubleSide,map:canvasTexture(256,96,(c)=>{
      const r=lin(c,256,0,0,0,[0,'#d66808fa',.55,'#e88212b8',1,fade(P.am,0)])
      setFill(c,r);beginPath(c);moveTo(c,256,48);lineTo(c,0,2);lineTo(c,0,94);fillPath(c)
    })}),-3.95,6.72,-5.42);
  setRotation(R.beamG,0,0,.06);
  return g
}
function gauge(g,R,x,y,z,ry){
  const gr=addGroup(g,x,y,z,ry);
  addBox(gr,1.72,1.20,.14,R.mats.dk,0,0,0);
  const face=canvasTexture(640,450,(c,w,h)=>{
    plate(c,4,4,w-8,h-8,'#24383c')
    cap(c,'PIPE PRESSURE',w/2,42,64,P.am,3);[[120,170,86,.7,'WELL'],[320,155,104,.45,'SEA'],[520,170,86,.85,'SEAL'],
    [200,360,62,.3,'AIR'],[440,360,62,.62,'PUMP']].forEach(([cx,centerY,r,f,lab])=>{
      brass(c,cx,centerY,r,'#efe4c8')
      for(let i=0;i<=10;i++){
        const a=PI*.75+i/10*PI*1.5;pen(c,i>7?P.ru:P.sl,4);beginPath(c);moveTo(c,cx+cos(a)*r*.66,centerY+sin(a)*r*.66);lineTo(c,cx+cos(a)*r*.79,centerY+sin(a)*r*.79)
        strokePath(c)}
      const a=PI*.75+f*PI*1.5;pen(c,P.ru,7);beginPath(c);moveTo(c,cx,centerY);lineTo(c,cx+cos(a)*r*.72,centerY+sin(a)*r*.72);strokePath(c);disc(c,cx,centerY,10,P.ik);cap(c,lab,cx,centerY+r*.52,44,P.sd,1)
    })
  });
  addPlane(gr,1.66,1.14,basicMaterial(face),0,0,.085);
  return gr
}
export function buildLockAssemblies(sc,tex,R,st){
  const g=new Group();
  sc.add(g);
  const B=(...a)=>addBox(g,...a),C=(...a)=>addCylinder(g,...a),Pp=(...a)=>addPipe(g,...a),Pl=(...a)=>addPlane(g,
  ...a)
  const{ir:ir,br:br,cu:cu,vd:vd,rs:rs,dk:dk}
  =R.mats;
  const wd=standardMaterial('#66503a',.94,.05,tex.wood);
  const steelP=standardMaterial(P.wt,.5,.5,tex.steel),teal=standardMaterial('#2e5a58',.5,.5,tex.steel),woodD=standardMaterial('#4a3a22',
  .7,.1)
  const slu=addGroup(g,-5.35,2.3,.55,.42);
  addBox(slu,1.25,.22,.95,ir,0,.11,0);
  const body=addBox(slu,1.05,1.5,.62,teal,0,.95,-.12);
  setRotation(body,-.06)
  addCylinder(slu,.30,.36,.5,cu,0,.35,-.35);
  const dial=round((()=>{const m=dynM(R,'dialT',512,512);m.transparent=true;return m
  })(),.52,36)
  put(slu,dial,-.08,1.55,.24);
  R.valve=addGroup(slu,-.08,1.55,.42);
  const rim=tor(rs,.62,.038,12,40);
  R.valve.add(rim);
  const rim2=tor(br,.62,.022,8,40)
  rim2.position.z=.05;
  R.valve.add(rim2);
  rep(6,i=>{
    const a=i/6*PI*2+.26;const sp=addCylinder(R.valve,.015,.015,.30,rs,cos(a)*.47,sin(a)*.47,0)
    setRotation(sp,0,0,a-PI/2);const knob=makeSphere(br,.06,14,10);setPosition(knob,cos(a)*.62,sin(a)*.62,.09);R.valve.add(knob)
  });
  addCylinder(R.valve,.11,.11,.18,br,0,0,0).rotation.x=PI/2
  R.lever=addGroup(slu,.62,.55,.25);
  const la=addCylinder(R.lever,.035,.045,1.05,br,0,.5,0);
  setRotation(la,0,0,-.18);
  const grip=makeSphere(standardMaterial(P.ru,.3,.2),.13,18,14)
  put(R.lever,grip,-.19,1.02,0);
  addBox(slu,.2,.5,.3,ir,.62,.35,.25);
  sign(slu,1.05,.3,640,190,[['LOCK 1 · SLUICE',72,P.am]],0,2.20,.1)
  Pp([-5.6,2.6,.1],[-5.6,2.55,-.6],.12,cu);
  Pp([-5.0,2.4,.9],[-3.6,1.2,1.2],.10,cu);
  const pil=addGroup(g,-1.95,0,-0.35,.08);
  for(const dx of [-.47,.47]) addCylinder(pil,.045,.055,3.8,ir,dx,1.8,-.08)
  addBox(pil,.98,3.72,.09,dk,0,1.725,-.05);
  addPlane(pil,.92,3.65,paint(420,1680,drawTidePilasterTexture),0,1.725,.005);
  addBox(pil,1.04,.11,.28,br,0,3.62,0)
  const tube=addCylinder(pil,.085,.085,3.3,new Phys({color:'#cfe8de',transparent:true,opacity:.30,roughness:.1,
    metalness:0}),.68,1.65,.06,18)
  R.sight=addCylinder(pil,.068,.068,1,glowM(P.wa),.68,.5,.06,14);
  addCylinder(pil,.13,.15,.2,br,.68,.02,.06);
  addCylinder(pil,.13,.11,.2,br,.68,3.36,.06)
  R.sightB=makeSphere(rs,.1,14,10);
  put(pil,R.sightB,.68,.1,.06);
  Pp([-2.42,.25,-1.02],[-3.6,.25,-.6],.06,cu);
  gauge(g,R,-5.80,4.88,-1.7,PI/2.4)
  const desk=addGroup(g,4.20,2.3,2.75,-.55);
  addBox(desk,2.3,.12,1.1,wd,0,.92,0);
  addBox(desk,2.15,.72,.95,standardMaterial('#7d968c',.6,.3,tex.steel),0,.48,-.04)
  for(const dx of [-.72,0,.72]){
    addBox(desk,.6,.5,.05,dk,dx,.5,.46);
    const hnd=tor(br,.09,.02,8,18,PI);
    setPosition(hnd,dx,.5,.52);
    setRotation(hnd,0,0,PI)
    desk.add(hnd)
  }
  R.drawer=addBox(desk,.62,.16,.7,wd,.72,.78,.45);
  R.drawer.visible=false;
  const log=addPlane(desk,1.05,.72,paint(760,520,logFace),-.58,1.0,.14)
  setRotation(log,-PI/2+.12,0,.08);
  const bal=addGroup(desk,.02,.98,-.20,.55,1.02);
  addCylinder(bal,.20,.26,.08,br,0,.04,0);
  addCylinder(bal,.028,.028,.78,br,0,.42,0)
  R.beam=addGroup(bal,0,.82,0);
  const beam=addCylinder(R.beam,.022,.022,1.05,br,0,0,0);
  setRotation(beam,0,0,PI/2);
  const fin=makeSphere(br,.07,14,10);
  fin.position.y=.12
  R.beam.add(fin);
  for(const sx of [-1,1]){
    for(const a of [-.5,.5]) addPipe(R.beam,[sx*.5,0,0],[sx*.5+a*.18,-.30,a*.1],.008,br)
    const pan=addCylinder(R.beam,.25,.13,.07,br,sx*.5,-.34,0,24);
    pan.material=br
  }
  R.deskW=addCylinder(bal,.09,.11,.16,dk,.5,.55,0);
  R.deskW.visible=false;
  addCylinder(desk,.13,.17,.06,br,.92,1.0,.38);
  addPipe(desk,[.92,1.0,.38],[.82,1.34,.30],.024,br)
  const dshade=addCylinder(desk,.055,.20,.19,standardMaterial('#1f6a58',.35,.5),.78,1.38,.28,22);
  setRotation(dshade,0,0,.5);
  const dbulb=makeSphere(glowM('#ffe0a0'),.075,14,10)
  put(desk,dbulb,.83,1.32,.27);
  const dpt=new PointLight(P.am,13,7,1.8);
  put(desk,dpt,.8,1.4,.3);
  addCylinder(desk,.07,.06,.13,standardMaterial(P.ru,.4,.1),.15,1.05,.38)
  rep(3,i=>{
    const roll=addCylinder(desk,.05,.05,.95,standardMaterial('#e3d9bd',.9,0),.35+i*.11,1.03+(i==1?.07:0),-.42);setRotation(roll,
    0,.15,PI/2)});
  R.pin3d=addGroup(desk,-.05,1.06,.35)
  const pinShaft=addCylinder(R.pin3d,.035,.035,.42,br,0,0,0);
  setRotation(pinShaft,0,0,PI/2.3);
  addBox(R.pin3d,.11,.11,.11,br,.17,.08,0);
  const stool=addGroup(g,4.2,2.3,2.9)
  addCylinder(stool,.34,.34,.08,wd,0,.68,0,22);
  rep(4,i=>{
    const a=i/4*PI*2+.4;addPipe(stool,[cos(a)*.26,.64,sin(a)*.26],[cos(a)*.34,0,sin(a)*.34],.03,ir)
  })
  const tel=addGroup(g,5.32,2.3,-2.62,-.06,1.26);
  addBox(tel,1.15,2.5,.5,steelP,0,1.25,-.1);
  const kface=addPlane(tel,1.02,1.56,dynM(R,'keyTex',560,860),0,1.62,.17)
  R.keys3d={};
  const keys=['1','2','3','4','5','6','7','8','9','CLR','0','SEND'];
  keys.map((k,i)=>{
    const col=i%3,row=floor(i/3)
    const key=addCylinder(tel,.132,.145,.07,k=='SEND'?standardMaterial('#1f7a5e',.35,.5):br,-.30+col*.30,1.80-row*.25,
    .22,20);setRotation(key,PI/2);const cap=mesh(new Circle(.128,20),paint(256,256,(c)=>{
      disc(c,128,128,124,k=='SEND'?'#14503e' :k=='CLR'?'#a83a28' :'#efe4c8')
      pen(c,P.sd,10);strokePath(c);text(c,k,128,128,k.length>3?110:k.length>1?128:160,k=='SEND'?'#eafff6' :k=='CLR'?'#fff0e8' :P.sl,'center','Oswald',700,k.length>1?1:0)
    }));put(tel,cap,-.30+col*.30,1.80-row*.25,.265);R.keys3d[k]=key
  });
  R.relay=addBox(tel,.86,.52,.06,standardMaterial('#4c3a22',.6,.4),0,.34,.18);
  sign(R.relay,.72,.30,512,220,[['RELAY BOX',76,P.ch]],0,.02,.04)
  addBox(tel,.5,.1,.3,wd,-.85,1.0,.1);
  addCylinder(tel,.05,.05,.22,cu,-.98,1.18,.1);
  addCylinder(tel,.05,.05,.22,cu,-.82,1.18,.1);
  addPipe(tel,[-1.05,1.3,.1],[-.65,1.42,.1],.02,br)
  const man=addGroup(g,4.42,4.72,-5.15,-.06,1.32);
  addBox(man,1.25,1.7,.34,steelP,0,0,-.08);
  addPlane(man,1.14,1.55,dynM(R,'manoT',560,760),0,0,.12)
  Pp([6.0,2.7,-3.6],[5.9,2.55,-2.2],.08,cu);
  gauge(g,R,5.72,5.08,.2,-PI/2.3);
  const chart=Pl(2.62,1.82,paint(1024,710,chartFace),2.55,6.22,-5.36)
  B(2.76,1.96,.08,woodD,2.55,6.22,-5.44);
  B(1.42,1.30,.1,woodD,3.01,4.52,-5.42);
  Pl(1.34,1.22,dynM(R,'matTex',640,560),3.01,4.52,-5.35)
  const baro=addGroup(g,-5.78,4.10,-3.85,.62);
  addBox(baro,1.05,.14,.6,wd,0,-.62,0);
  for(const dx of [-.45,.45]) addBox(baro,.09,1.15,.5,wd,dx,-1.2,0)
  addBox(baro,1.0,1.18,.42,standardMaterial('#4a3a22',.65,.15,tex.wood),0,0,-.06);
  addPlane(baro,.92,1.09,dynM(R,'baroT',540,640),0,0,.17);
  const bh=addGroup(g,-.12,4.85,-5.3)
  const frame=tor(ir,1.58,.17,14,48);
  bh.add(frame);
  const frame2=tor(br,1.58,.06,10,48);
  frame2.position.z=.14;
  bh.add(frame2)
  rep(20,i=>{
    const a=i/20*PI*2;const b=addCylinder(bh,.065,.065,.14,br,cos(a)*1.58,sin(a)*1.58,.16,10);setRotation(b,PI/2)
  });
  const beyond=mesh(new Circle(1.52,44),paint(760,760,(c,w,h)=>{
    storm(c,w,h,0,false)
    rect(c,fade(P.st,.14),0,0,w,h*.58);const gr=radial(c,w*.42,h*.26,30,w/2,h/2,w*.70,[0,'#fff6d685',.45,fade(P.fg,.24),1,fade(P.fg,0)])
    rect(c,gr,0,0,w,h);setFill(c,'#1d3236');beginPath(c);moveTo(c,w*.52,h);lineTo(c,w*.60,h*.55);lineTo(c,w*.72,h*.22);lineTo(c,w,0);lineTo(c,w,h);fillPath(c);setFill(c,fade(P.fg,.55))
    for(let i=0;i<26;i++) fillRect(c,w*.62+(i*67)%(w*.34),(i*113)%h,26+i%40,5);rect(c,'#2e4a4c',w*.18,h*.88,w*.64,h*.12);rect(c,P.am,w*.18,h*.88,w*.64,12)
    setFill(c,fade(P.ik,.55));fillRect(c,w*.565,h*.06,38,h*.84);fillRect(c,w*.745,h*.06,38,h*.84);setFill(c,P.ik);fillRect(c,w*.56,h*.06,28,h*.84);fillRect(c,w*.74,h*.06,28,h*.84)
    pen(c,P.ik,54);beginPath(c);moveTo(c,w*.56,h*.96);lineTo(c,w*.77,h*.06);strokePath(c);pen(c,P.ik,30);beginPath(c);moveTo(c,w*.76,h*.96);lineTo(c,w*.94,h*.06)
    strokePath(c);pen(c,P.am,14);beginPath(c);moveTo(c,w*.54,h*.82);lineTo(c,w*.75,h*.00);strokePath(c);rep(6,i=>{
      setFill(c,'#5d471c');fillRect(c,w*.56,h*(.14+i*.135)+10,w*.20,24)
      setFill(c,'#f0d488');fillRect(c,w*.56,h*(.14+i*.135),w*.20,23)});rep(5,i=>{
      setFill(c,P.ik);fillRect(c,w*.73,h*(.16+i*.17),w*.09,8)})
  }));
  beyond.position.z=-.12;
  bh.add(beyond);
  R.pivot=addGroup(bh,-1.52,0,.05);
  const door=mesh(new CylGeo(1.52,1.52,.16,48),dk)
  setRotation(door,PI/2);
  put(R.pivot,door,1.52,0,0);
  const face=round((()=>{const m=dynM(R,'hatchT',1024,1024);m.transparent=true;return m
  })(),1.52,48)
  put(R.pivot,face,1.52,0,.095);
  const inner=mesh(new Circle(1.52,48),paint(760,760,(c,w,h)=>{
    disc(c,380,380,378,radial(c,300,280,40,380,380,378,[0,'#1a2c2f',.6,'#122024',1,'#081214']))
    ring(c,380,380,350,P.br,10);pen(c,fade(P.ik,.8),6);for(const r of [290,210,130]){
      beginPath(c);arcPath(c,380,380,r,0,7);strokePath(c)}
    rep(12,i=>{
      const a=i/12*PI*2;saveCtx(c);translateCtx(c,380,380);c.rotate(a);rect(c,'#16262a',120,-22,185,44);rect(c,P.br,290,-22,18,44)
      restoreCtx(c)});brass(c,380,380,80,'#101e21');text(c,'07',380,380,50,'#a87424');cap(c,'CAISSON 07 · 1928',380,665,34,'#b8b09a',4)
    wear(c,w,h,180)
  },true));
  setPosition(inner,1.52,0,-.095);
  setRotation(inner,0,PI);
  R.pivot.add(inner);
  R.wheel=addGroup(R.pivot,1.52,0,.42);
  const hw=tor(ir,.36,.042,12,38)
  R.wheel.add(hw);
  rep(5,i=>{
    const a=i/5*PI*2+.31;const sp=addCylinder(R.wheel,.024,.024,.36,ir,cos(a)*.18,sin(a)*.18,0);setRotation(sp,
    0,0,a-PI/2)
    const knob=makeSphere(br,.06,14,10);setPosition(knob,cos(a)*.36,sin(a)*.36,.14);R.wheel.add(knob)
  });
  addCylinder(R.wheel,.12,.12,.2,br,0,0,0).rotation.x=PI/2
  R.bolts=[];
  rep(6,i=>{
    const a=i/6*PI*2+.26;const b=addBox(R.pivot,.42,.13,.1,standardMaterial('#a9c2b8',.3,.8),1.52+cos(a)*1.28,sin(a)*1.28,
    .14)
    setRotation(b,0,0,a);b.userData.a=a;R.bolts.push(b)});
  for(const y of [-.95,0,.95]){addCylinder(bh,.09,.09,.5,ir,-1.58,y,.08);
    addBox(bh,.5,.16,.1,ir,-1.35,y,.1)}
  R.lamps=[];
  addBox(bh,1.7,.34,.18,ir,0,1.98,.05);
  ['1','2','3'].forEach((n,i)=>{
    const x=-.55+i*.55;const ring=tor(br,.13,.035,8,22)
    put(bh,ring,x,1.98,.16);const bulb=makeSphere(glowM(P.ru),.115,18,14);put(bh,bulb,x,1.98,.17);R.lamps.push(bulb);addPlane(bh,
    .2,.2,paint(96,96,(c)=>{c.clearRect(0,0,96,96)
      text(c,n,48,48,62,P.am)},true),x,1.72,.16)
  });
  sign(g,2.35,.44,760,150,[['LOCK 3 · BULKHEAD',76,P.am]],.35,3.14,-2.42);
  for(const x of [-.65,1.35]) C(.035,.045,1.0,ir,x,2.62,-2.46)
  Pp([-2.7,2.42,-2.55],[2.7,2.42,-2.55],.075,cu);
  for(const x of [-2.1,-1.25,1.95,2.55]){const vw2=tor(br,.13,.028,8,20);
    put(g,vw2,x,2.72,-2.5)
    C(.03,.03,.3,br,x,2.52,-2.53)}
  for(const x of [-.9,1.6]){const lb=makeSphere(glowM(P.am),.085,14,10);
    put(g,lb,x,3.18,-2.42)}
  for(const [x,y] of [[.35,6.9],[4.72,5.9],[5.95,5.0]]){Pp([x,7.6,-5.15],[x,y,-5.15],.065,cu)
  }
  const ik=addGroup(g,2.0,4.6,-5.25);
  addBox(ik,.52,.85,.25,dk,0,0,0);
  addPlane(ik,.47,.79,dynM(R,'ikTex',360,560),0,0,.14);
  const horn=addCylinder(ik,.04,.15,.22,br,0,.54,.08,20)
  setRotation(horn,.7);
  R.waterM=createTidalWaterMaterial(tex.foam);
  R.lvl=mesh(new PlaneGeometry(6.38,4.78,72,54),R.waterM);
  setRotation(R.lvl,-PI/2)
  put(g,R.lvl,0,0,1.2);
  R.buoy=addGroup(g,-0.55,.3,.75,0,1.18);
  const bb=addCylinder(R.buoy,.36,.42,.12,standardMaterial(P.ru,.75,.3),0,-.05,0,24);
  addCylinder(R.buoy,.38,.38,.06,standardMaterial(P.sl,.7,.2),0,.02,0,24)
  addCylinder(R.buoy,.20,.30,.62,standardMaterial(P.br,.5,.6),0,.35,0,24);
  for(const [y,r] of [[.18,.29],[.52,.23]]){const bd=tor(rs,r,.035,8,26)
    setRotation(bd,PI/2);
    bd.position.y=y;
    R.buoy.add(bd)}
  const dome=makeSphere(standardMaterial(P.sd,.6,.5),.20,22,12);
  dome.scale.y=.18;
  dome.position.y=.65;
  R.buoy.add(dome);
  addCylinder(R.buoy,.028,.028,.20,ir,0,.78,0)
  const blamp=makeSphere(glowM(P.am),.105,16,12);
  blamp.position.y=.92;
  R.buoy.add(blamp);
  sign(R.buoy,.60,.24,420,170,[['TIDE GAUGE',74,P.ch]],0,.32,.30)
  R.tube=new Group();
  setPosition(R.tube,2.45,.3,.15);
  setRotation(R.tube,.2,.6,1.25);
  g.add(R.tube);
  [[.14,.14,.78,cu,0,0,0,22],[.16,.16,.14,br,0,.44,0,22],[.15,.12,.1,vd,0,-.42,0,22]].map(a=>addCylinder(R.tube,
  ...a))
  rep(3,i=>{const r=tor(br,.145,.02,6,22);setRotation(r,PI/2);r.position.y=-.25+i*.25;R.tube.add(r)
  });
  for(const dx of [-.22,.22]) Pp([2.9+dx,0,-1.05],[2.9+dx,3.1,-1.05],.035,ir)
  for(let i=0;i<9;i++) Pp([2.68,.3+i*.32,-1.05],[3.12,.3+i*.32,-1.05],.026,br);
  for(const [x,z] of [[-6.3,-.6],[6.2,3.1]]){
    rep(16,i=>{
      const link=tor(ir,.07,.018,6,12)
      setPosition(link,x+sin(i*.7)*.05,6.6-i*.13,z);setRotation(link,0,i%2?1.4:0);g.add(link)
    });
    const hook=tor(ir,.16,.035,8,18,4.2);
    setPosition(hook,x,4.35,z)
    setRotation(hook,0,0,2.4);
    g.add(hook)
  }
  const pump=addGroup(g,-6.14,2.3,-1.2,.5);
  addCylinder(pump,.42,.48,1.5,standardMaterial('#2e5a58',.45,.6,tex.steel),0,.75,0,24);
  addCylinder(pump,.2,.3,.4,br,0,1.7,0,18)
  const fly=tor(ir,.55,.06,10,34);
  setPosition(fly,.62,.85,0);
  setRotation(fly,0,PI/2);
  pump.add(fly);
  R.fly=fly;
  rep(6,i=>{
    const a=i/6*PI*2;const sp=addCylinder(fly,.03,.03,.55,ir,cos(a)*.27,sin(a)*.27,0)
    setRotation(sp,0,0,a-PI/2)});
  Pp([-6.35,4.2,-1.2],[-6.6,7.4,-2.2],.08,cu);
  rep(4,i=>{
    const x=6.14,z=3.4-i*.52;C(.21,.21,1.55,i%2?vd:standardMaterial('#6d5a3a',.5,.5),x,3.1,z,18)
    C(.07,.14,.22,br,x,3.98,z,12);const vw=tor(rs,.11,.025,6,16);setPosition(vw,x,4.16,z);setRotation(vw,PI/2);g.add(vw)
  });
  const crateM=standardMaterial('#8a6f4d',.85,0,tex.wood);
  [[-6.2,2.75,3.6,.9,.2],[-6.1,3.6,3.7,.7,-.15],[-5.2,2.65,4.1,.7,.5],[6.3,2.7,-4.7,.8,.1],[-6.3,2.7,-4.6,.8,.3]].forEach(([x,
  y,z,s,r])=>{
    const c=B(s,s*.82,s,crateM,x,y,z,r)
    B(s*1.04,.08,s*1.04,standardMaterial('#5a4030',.85,0),x,y+s*.38,z,r)
  });
  for(const [x,z,col] of [[-6.4,1.9,P.wt],[-5.8,2.5,'#9a4a34'],[6.5,4.6,P.sl]]){
    C(.34,.34,.95,standardMaterial(col,.55,.4),x,2.78,z,22)
    for(const y of [2.45,2.8,3.15]){const r=tor(ir,.35,.025,6,26);
      setRotation(r,PI/2);
      put(g,r,x,y,z)}
  }
  const shelf=addGroup(g,6.05,3.4,1.5,-PI/2);
  rep(3,s=>{
    addBox(shelf,1.9,.07,.42,wd,0,s*.78,0);rep(6,i=>{
      const hgt=.34+((i*37+s*13)%10)/38
      const jar=addCylinder(shelf,.085,.09,hgt,new Phys({
        color:['#1d3d38','#4f3c1c','#263e42','#45281c'][(i+s)%4],transparent:true,opacity:.97,roughness:.2
      }),-.78+i*.31,s*.78+hgt/2+.05,0,14)
      addCylinder(shelf,.07,.07,.06,br,-.78+i*.31,s*.78+hgt+.08,0,12)
    })
  });
  for(const dx of [-.95,.95]) addBox(shelf,.08,2.3,.42,wd,dx,.75,0);
  rep(4,i=>{
    const r=tor(standardMaterial('#57492e',.95,0),.34-i*.045,.042,8,28)
    setRotation(r,PI/2);put(g,r,-3.55,2.36+i*.07,2.45)});
  const life=addGroup(g,-5.95,5.4,-2.6,PI/2);
  life.add(tor(standardMaterial('#e9e2cc',.8,0),.46,.14,12,32))
  rep(4,i=>{
    const a=i/4*PI*2+.4;const seg=tor(rs,.46,.145,12,8,.7);setRotation(seg,0,0,a);life.add(seg)
  });
  const coat=addGroup(g,6.15,4.6,2.6,-PI/2)
  const coatBody=addCylinder(coat,.20,.34,1.25,standardMaterial('#a87c2e',.65,.05),0,-.5,0,16);
  coatBody.scale.z=.55;
  const sou=addCylinder(coat,.30,.36,.12,standardMaterial('#a87c2e',.65,.05),0,.28,0,18)
  sou.scale.z=.8;
  addCylinder(coat,.17,.19,.2,standardMaterial('#b57f24',.65,.05),0,.4,0,16);
  R.chain=[];
  rep(28,i=>{const l=tor(ir,.058,.026,6,12)
    setRotation(l,0,i%2?1.3:0);g.add(l);R.chain.push(l)});
  R.hover=new Sprite(new SpriteMaterial({
    map:canvasTexture(160,160,(c)=>{
      pen(c,fade(P.am,.95),7)
      beginPath(c);arcPath(c,80,80,68,0,7);strokePath(c);const r=radial(c,80,80,8,80,80,78,[0,fade(P.am,.28),1,fade(P.am,0)]);rect(c,r,0,0,160,160)
    }),transparent:true,depthWrite:false}))
  R.hover.scale.set(2.4,2.4,1);
  R.hover.visible=false;
  g.add(R.hover);
  R.hoverG={1:[slu,pil],2:[desk],3:[tel,man],4:[R.buoy,R.tube],5:[baro],6:[bh,ik]
  }
  return g
}
export function syncSceneWithPuzzleState(R,st,shw,t,doorK=0,tum={},ringKick=0){
  R.lvl.visible=shw>.03;
  R.lvl.position.y=max(.04,shw)
  const spread=shw>2.25?1+min(.55,(shw-2.25)*.8):1;
  R.lvl.scale.set(spread,shw>2.25?1.35:1,1);
  R.buoy.position.y=buoyY(shw,t)+.18
  setRotation(R.buoy,shw>.1?cos(t*1.3)*.05:0,0,shw>.1?sin(t*1.7)*.07:0);
  R.tube.visible=!st.items.includes('tube');
  R.tube.position.y=buoyY(shw,t+2)+.1
  setRotation(R.tube,.2,.6,1.25+(shw>.1?sin(t*2)*.1:0));
  const fill=max(.02,shw);
  R.sight.scale.y=fill;
  R.sight.position.y=fill/2;
  R.sightB.position.y=fill+.06
  const cols=[P.ru,P.vd];
  R.lamps[0].material.color.set(st.lock1?cols[1]:cols[0]);
  R.lamps[1].material.color.set(st.lock2?cols[1]:cols[0])
  R.lamps[2].material.color.set(st.lock3||st.lvl>=3?cols[1]:cols[0]);
  R.pin3d.visible=!st.items.includes('pin');
  R.drawer.visible=st.drawer
  R.deskW.visible=st.weightIn;
  setRotation(R.beam,0,0,st.weightIn?-.16:sin(t*.8)*.02);
  setRotation(R.relay,st.lock2?-1.9:0);
  R.relay.position.y=st.lock2?.12 :.34
  setRotation(R.pivot,0,-doorK*3.62);
  const kick=ringKick?max(0,1-(performance.now()-ringKick)/225):0;
  setRotation(R.wheel,0,0,-(tum.wheel||0)*5.2+sin(kick*PI)*.12);
  (R.bolts||[]).map((b,i)=>{
    const k=st.esc?min(1,max(0,((tum.elapsed||0)-i*130)/130)):0;const r=1.28-k*.34,a=b.userData.a
    setPosition(b,1.52+cos(a)*r,sin(a)*r,.14)});
  (R.chain||[]).map((l,i)=>{
    const k=i/27,a=R.buoy.position;setPosition(l,a.x-.3+(-1.80-a.x+.3)*k,a.y+.10+(shw*.5+.2-a.y-.10)*k-sin(k*PI)*.22,
    .75-k*1.05)})
  setRotation(R.fly,t*(shw>.1?.7 :.12),PI/2);
  const cyc=t%7.5;
  const flash=[0,1.5,3.0].some(s=>cyc>s&&cyc<s+1.05)?1:0;
  R.beacon.material.opacity=flash?1 :.12
  const bs=flash?1.12 :.45;
  R.beacon.scale.set(bs,bs,1);
  if(R.beamG) R.beamG.material.opacity=flash?.95:0
}
export function redrawFaces(R,st){const redo=(d,fn)=>{d.g.clearRect(0,0,d.w,d.h);
    fn(d.g,d.w,d.h);
    d.t.needsUpdate=true};
  redo(R.dialT,(g,w,h)=>dialFace(g,w,h,st.nch))
  redo(R.manoT,(g,w,h)=>manometerFace(g,w,h,st.spec));
  redo(R.matTex,(g,w,h)=>drawTideChartMatrix(g,w,h,st.cardIn));
  redo(R.baroT,(g,w,h)=>drawBarographPaper(g,w,h,st.baro))
  redo(R.hatchT,(g,w,h)=>hatchFace(g,w,h,st.rings,st.esc));
  redo(R.keyTex,(g,w,h)=>{
    keyFace(g,w,h,st.kp,st.lock2,st.vane);mono(g,st.lock2?'RELAY OPEN · VANE W' :'MANO + CARD',w/2,h*.955,34,st.lock2?'#9fd3c2' :P.ho)
  });
  redo(R.ikTex,(g,w,h)=>{
    plate(g,4,4,w-8,h-8,'#1d3236');cap(g,'STALL',w/2,58,52,P.am,4);cap(g,'MONITOR',w/2,112,52,P.am,4)
    rep(7,i=>{setFill(g,P.ik);beginPath(g);roundRect(g,55,165+i*30,w-110,13,7);fillPath(g)
    });const ready=st.hints>0||st.wrong>=5;disc(g,w/2,430,30,ready?P.vd:P.ru);pen(g,P.br,6);strokePath(g);mono(g,ready?'HINT READY':'HINT 90s',w/2,512,38,ready?'#9fd3c2':P.ch)
  })
}
