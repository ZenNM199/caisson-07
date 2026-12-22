import * as THREE from '../vendor/three.module.min.js';
const{CanvasTexture,TextureLoader,SRGBColorSpace:SRGB,RepeatWrapping}
=THREE
export const P={
  st:'#B9CFC9',ho:'#88ABA5',fg:'#DCE7E1',sl:'#263B3E',wt:'#3A5556',ch:'#C8C2B0',wa:'#1E7E7A',sh:'#47C4B4',fo:'#E5F7F2',
  br:'#C99944',sd:'#7D5D27',vd:'#4C9A86',am:'#F2A93B',ru:'#C94B34',ik:'#101B1E'
}
export const beginPath=g=>g.beginPath(),lineTo=(g,x,y)=>g.lineTo(x,y),moveTo=(g,x,y)=>g.moveTo(x,y),strokePath=g=>g.stroke(),
fillPath=g=>g.fill(),arcPath=(g,...a)=>g.arc(...a),ellipsePath=(g,...a)=>g.ellipse(...a),strokeRect=(g,...a)=>g.strokeRect(...a),
fillRect=(g,...a)=>g.fillRect(...a),setFill=(g,c)=>{g.fillStyle=c}
export const roundRect=(g,...a)=>g.roundRect(...a),translateCtx=(g,x,y)=>g.translate(x,y),saveCtx=g=>g.save(),restoreCtx=g=>g.restore();
export const fade=(hex,a)=>{const n=parseInt(hex.slice(1),16)
  return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`};
export const rep=(n,fn)=>{for(let i=0;i<n;i++) fn(i)};
export const frame=(g,c,w,...a)=>{pen(g,c,w)
  strokeRect(g,...a)};
const vgrad=(g,h,stops)=>lin(g,0,0,0,h,stops);
const hgrad=(g,w,stops)=>lin(g,0,0,w,0,stops);
export const ring=(g,cx,centerY,r,c,w)=>{pen(g,c,w)
  beginPath(g);
  arcPath(g,cx,centerY,r,0,7);
  strokePath(g)};
export function line(g,color,width,pts){
  pen(g,color,width);
  beginPath(g);
  pts.forEach(([x,y],i)=>i?lineTo(g,x,y):moveTo(g,x,y))
  strokePath(g)}
const{PI,sin,cos,max,min,floor,pow}
=Math;
let seed=7;
export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
export function reseed(n=7){seed=n}
function makeCanvas(w,h,fn){
  const c=document.createElement('canvas');
  c.width=w;
  c.height=h;
  fn(c.getContext('2d'),w,h);
  return c
}
export function canvasTexture(w,h,fn){const t=new CanvasTexture(makeCanvas(w,h,fn));
  t.colorSpace=SRGB;
  t.anisotropy=8;
  return t
}
export function loadRoomTextures(){const L=new TextureLoader();
  const out={};
  for(const n of ['steel','concrete','tile','wood','brass','floorplate','storm','foam']){
    const o=L.load(`./assets/textures/${n}.png`)
    o.colorSpace=SRGB;
    o.wrapS=o.wrapT=RepeatWrapping;
    o.anisotropy=8;
    out[n=='brass'?'brs':n]=o
  }
  return out
}
function rivets(g,x,y,w,h,step=46,r=6){
  const dot=(cx,centerY)=>{
    disc(g,cx,centerY+2,r,'#142326');
    disc(g,cx-1,centerY-1,r*.72,'#9db8b0')
    disc(g,cx-2,centerY-3,r*.3,'#e8f2ec')};
  for(let i=x+16;i<x+w-8;i+=step){dot(i,y+14);
    dot(i,y+h-14)}
  for(let i=y+16;i<y+h-8;i+=step){dot(x+14,i);
    dot(x+w-14,i)}
}
export function plate(g,x,y,w,h,fill=P.sl,edge=P.br){
  rect(g,'#00000073',x+8,y+12,w,h);
  const gr=lin(g,x,y,x,y+h,[0,fill,.5,fill,1,'#16262a'])
  rect(g,gr,x,y,w,h);
  rep(80,i=>{setFill(g,i%2?fade(P.fg,.05) :'#00000014');fillRect(g,x+4+(i*67)%max(1,w-8),y+4,1.6,h-8)
  });
  const sh=lin(g,x,y,x+w*.7,y+h,[0,'#fff0c824',.45,'#fff0c800',1,'#00000038'])
  rect(g,sh,x,y,w,h);
  pen(g,edge,5);
  strokeRect(g,x+3,y+3,w-6,h-6);
  pen(g,fade(P.fg,.35),2);
  strokeRect(g,x+11,y+11,w-22,h-22);
  rivets(g,x,y,w,h,58,5)
}
export function text(g,s,x,y,size,color=P.ch,align='center',font='Oswald',weight=700,spacing=0){
  setFill(g,color);
  g.textAlign=align
  g.textBaseline='middle';
  g.font=`${weight} ${size}px ${font}, sans-serif`;
  try{g.letterSpacing=spacing+'px'} catch(e){/* older canvas */}
  const m=g.measureText(s),dx=align=='center'?(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2
    :align=='left'?m.actualBoundingBoxLeft:-m.actualBoundingBoxRight;
  g.fillText(s,x+dx,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  try{g.letterSpacing='0px'} catch(e){/* noop */}
}
export const cap=(g,s,x,y,n,c,sp=3)=>text(g,s,x,y,n,c,'center','Oswald',700,sp);
export const mono=(g,s,x,y,n,c)=>text(g,s,x,y,n,c,'center','IBM Plex Mono')
export function disc(g,x,y,r,fill){if(fill!=null) setFill(g,fill);
  beginPath(g);
  arcPath(g,x,y,r,0,7);
  fillPath(g)
}
export function rect(g,fill,x,y,w,h){setFill(g,fill);
  fillRect(g,x,y,w,h)}
export function pen(g,color,width){g.strokeStyle=color;
  g.lineWidth=width}
export function lin(g,x0,y0,x1,y1,list){return stops(g.createLinearGradient(x0,y0,x1,y1),list)
}
export function radial(g,x0,y0,r0,x1,y1,r1,list){return stops(g.createRadialGradient(x0,y0,r0,x1,y1,r1),list)
}
export function stops(gr,list){for(let i=0;i<list.length;i+=2) gr.addColorStop(list[i],list[i+1]);
  return gr}
export function wear(g,w,h,n=500,dark=true){rep(n,i=>{setFill(g,dark&&rnd()<.6?`rgba(16,27,30,${.05 + rnd() * .16})` :`rgba(220,231,225,${.04 + rnd() * .1})`)
    beginPath(g);ellipsePath(g,rnd()*w,rnd()*h,2+rnd()*26,1+rnd()*7,rnd()*3,0,7);fillPath(g)
  });
  rep(46,i=>{const x=rnd()*w,y=rnd()*h*.7;rect(g,`rgba(38,59,62,${.06 + rnd() * .14})`,x,y,2+rnd()*7,40+rnd()*220)
  })
}
export function readBox(g,x,y,w,h,value,size,color='#ffb45e',frame=P.br,frameW=5){
  rect(g,P.ik,x,y,w,h);
  pen(g,frame,frameW)
  strokeRect(g,x,y,w,h);
  const chars=[...value],cell=w/chars.length;
  pen(g,fade(frame,.45),2);
  chars.forEach((ch,i)=>{
    if(i){beginPath(g);moveTo(g,x+cell*i,y+6);lineTo(g,x+cell*i,y+h-6);strokePath(g)}
    text(g,ch,x+cell*(i+.5),y+h/2,min(size,h*.80),color)
  })
}
function ticks(g,cx,centerY,r,count,hotFrom){
  for(let i=0;i<=count;i++){
    const a=PI*.75+i/count*PI*1.5;
    pen(g,i>hotFrom?P.ru:P.sl,i%5?3:7)
    beginPath(g);
    moveTo(g,cx+cos(a)*r*.68,centerY+sin(a)*r*.68);
    lineTo(g,cx+cos(a)*r*.80,centerY+sin(a)*r*.80);
    strokePath(g)}
}
export function brass(g,cx,centerY,r,inner='#e9dfc4'){
  const gr=radial(g,cx-r*.35,centerY-r*.4,r*.1,cx,centerY,r,[0,'#f4d488',.55,P.br,.85,P.sd,1,'#4c3a17'])
  disc(g,cx+6,centerY+10,r,'#00000080');
  disc(g,cx,centerY,r,gr);
  disc(g,cx,centerY,r*.84,inner);
  pen(g,fade(P.sd,.8),3);
  beginPath(g);
  arcPath(g,cx,centerY,r*.84,0,7)
  strokePath(g);
  rep(12,i=>{const a=i/12*PI*2;disc(g,cx+cos(a)*r*.93,centerY+sin(a)*r*.93,r*.035+2,'#5d471c')
  });
  setFill(g,'#ffffff38');
  beginPath(g)
  ellipsePath(g,cx-r*.34,centerY-r*.44,r*.36,r*.13,-.65,0,7);
  fillPath(g);
  pen(g,fade(P.ik,.35),r*.05);
  beginPath(g);
  arcPath(g,cx,centerY,r*.81,.4,2.4);
  strokePath(g)
}
export function storm(g,w,h,beam=1,clues=true){
  reseed(19);
  const sky=vgrad(g,h*.58,[0,'#46666a',.30,'#7fa39c',.66,P.st,.88,P.fg,1,P.ho])
  rect(g,sky,0,0,w,h*.58);
  rep(210,i=>{
    const y=rnd()*h*.46,x=rnd()*w,r=40+rnd()*190;setFill(g,rnd()<.42?`rgba(246,248,240,${.10 + rnd() * .28})` :`rgba(24,44,50,${.22 + rnd() * .34})`)
    beginPath(g);ellipsePath(g,x,y,r,r*(.13+rnd()*.12),-.06,0,7);fillPath(g)
  });
  rep(30,i=>{
    const y=h*(.04+rnd()*.40),x=rnd()*w,len=w*(.18+rnd()*.4),t=5+rnd()*15;setFill(g,`rgba(20,38,44,${.20 + rnd() * .26})`)
    beginPath(g);ellipsePath(g,x,y,len,t,-.035,0,7);fillPath(g);setFill(g,`rgba(238,242,226,${.16 + rnd() * .2})`);beginPath(g);ellipsePath(g,
    x-len*.08,y+t*.95,len*.82,t*.38,-.035,0,7)
    fillPath(g)
  });
  rep(9,i=>{
    const x=w*(.06+i*.11)+rnd()*40,y=h*(.30+rnd()*.12);setFill(g,`rgba(70,98,100,${.10 + rnd() * .10})`);beginPath(g);moveTo(g,
    x,y)
    lineTo(g,x+w*.07,y);lineTo(g,x+w*.035,h*.58);lineTo(g,x-w*.045,h*.58);fillPath(g)
  });
  const glow=radial(g,w*.68,h*.2,10,w*.68,h*.2,w*.55,[0,'#ffecbe61',.25,'#f2d7a029',1,'#f2d7a000']);
  rect(g,glow,0,0,w,h*.6)
  setFill(g,'#5f7d7c');
  beginPath(g);
  moveTo(g,0,h*.56);
  for(let x=0;x<=w*.46;x+=18) lineTo(g,x,h*.56-sin(x/w*9)*h*.028-rnd()*8);
  lineTo(g,w*.46,h*.58)
  lineTo(g,0,h*.58);
  fillPath(g);
  const lx=w*(clues?.84 :.78),ly=h*.575;
  setFill(g,'#33494c');
  beginPath(g);
  moveTo(g,lx-w*.17,ly);
  lineTo(g,lx-w*.07,ly-h*.045)
  lineTo(g,lx+w*.02,ly-h*.06);
  lineTo(g,lx+w*.13,ly-h*.03);
  lineTo(g,lx+w*.19,ly);
  fillPath(g);
  const tw=w*.135,th=h*.30,ty=ly-h*.05;
  rect(g,fade(P.ik,.35),lx-tw/2+8,ty-th,tw,th)
  rep(5,i=>{
    setFill(g,i%2?P.ru :'#f0ead8');const yy=ty-th*(i+1)/5,ww=tw*(1-i*.07);beginPath(g);moveTo(g,lx-ww/2-3,yy+th/5);lineTo(g,
    lx-ww/2,yy)
    lineTo(g,lx+ww/2,yy);lineTo(g,lx+ww/2+3,yy+th/5);fillPath(g)});
  rect(g,P.ik,lx-tw*.72,ty-th-h*.018,tw*1.44,h*.014);
  rect(g,'#2b3d40',lx-tw*.42,ty-th-h*.062,tw*.84,h*.046)
  rect(g,'#ffe2a0',lx-tw*.34,ty-th-h*.060,tw*.68,h*.042);
  setFill(g,P.ru);
  beginPath(g);
  moveTo(g,lx-tw*.6,ty-th-h*.062);
  lineTo(g,lx,ty-th-h*.105)
  lineTo(g,lx+tw*.6,ty-th-h*.062);
  fillPath(g);
  {
    const sh=lin(g,lx-tw/2,0,lx+tw/2,0,[0,fade(P.ik,.42),.38,'#fff0c824',1,fade(P.ik,.48)])
    rect(g,sh,lx-tw/2,ty-th,tw,th);
    setFill(g,P.ik);
    for(let i=0;i<3;i++) fillRect(g,lx-7,ty-th*(.78-i*.26),14,24)}
  if(beam>0){const bg=lin(g,lx,0,lx-w*.72,0,[0,`rgba(255,205,110,${.98 * beam})`,1,'#ffcd6e00']);
    setFill(g,bg);
    beginPath(g);
    moveTo(g,lx,ty-th-h*.04)
    lineTo(g,lx-w*.74,ty-th-h*.17);
    lineTo(g,lx-w*.74,ty-th+h*.075);
    fillPath(g);
    const cg=radial(g,lx,ty-th-h*.04,2,lx,ty-th-h*.04,w*.12,[0,'#ffe6aaff',1,'#ffc86400'])
    disc(g,lx,ty-th-h*.04,w*.12,cg)
  }
  const sea=lin(g,0,h*.57,0,h,[0,'#4c8a84',.3,'#1e6266',1,'#0e3a44']);
  rect(g,sea,0,h*.57,w,h*.43);
  const mist=lin(g,0,h*.48,0,h*.66,[0,fade(P.fg,0),.55,fade(P.fg,.18),1,fade(P.fg,0)])
  rect(g,mist,0,h*.48,w,h*.18);
  rep(15,row=>{
    const y=h*.58+pow(row/15,1.6)*h*.40,t=3+row*3.4;rep(7,i=>{const x=rnd()*w,len=w*(.10+rnd()*.16+row*.012)
      setFill(g,`rgba(8,34,42,${.22 + rnd() * .2})`);beginPath(g);ellipsePath(g,x,y+t*.7,len,t,-.02,0,7);fillPath(g);setFill(g,`rgba(96,168,158,${.14 + rnd() * .16})`)
      beginPath(g);ellipsePath(g,x,y,len*.9,t*.62,-.02,0,7);fillPath(g)
    })
  });
  rep(56,row=>{
    const y=h*.575+pow(row/56,1.7)*h*.42,amp=2+row*.55;rep(26,i=>{
      const x=rnd()*w,len=18+rnd()*(30+row*4);g.strokeStyle=rnd()<.55?`rgba(235,250,246,${.38 + rnd() * .62})` :`rgba(16,45,52,${.3 + rnd() * .4})`
      g.lineWidth=1+row*.09;beginPath(g);for(let s=0;s<=8;s++){const px=x+len*s/8,py=y+sin(s*1.4+row)*amp*.4;s?lineTo(g,px,py):moveTo(g,px,py)
      }
      strokePath(g)
    })
  });
  for(const [rx,ry,rs] of [[.13,.72,1],[.58,.79,1.3],[.9,.7,.8],[.34,.88,1.6],[.76,.92,1.2]]){
    const x=rx*w,y=ry*h,s=rs*w*.09
    setFill(g,fade(P.fo,.9));
    beginPath(g);
    ellipsePath(g,x,y+s*.18,s*1.35,s*.3,0,0,7);
    fillPath(g);
    setFill(g,'#1d3236');
    beginPath(g);
    moveTo(g,x-s,y+s*.2);
    lineTo(g,x-s*.55,y-s*.55)
    lineTo(g,x-s*.1,y-s*.8);
    lineTo(g,x+s*.45,y-s*.5);
    lineTo(g,x+s,y+s*.2);
    fillPath(g);
    setFill(g,fade(P.st,.55));
    beginPath(g);
    moveTo(g,x-s*.1,y-s*.8);
    lineTo(g,x+s*.45,y-s*.5)
    lineTo(g,x+s*.1,y-s*.1);
    lineTo(g,x-s*.3,y-s*.25);
    fillPath(g);
    rep(40,i=>{setFill(g,`rgba(240,250,246,${.5 + rnd() * .5})`);disc(g,x+(rnd()-.5)*s*2.4,y+s*.1+rnd()*s*.3,1+rnd()*4)
    })
  }
  if(!clues) return;
  const px=w*.33,pw=w*.065,top=h*.22,bot=h*.99;
  rect(g,fade(P.ik,.4),px-pw/2+12,top,pw,bot-top);
  rep(8,i=>{
    const y=top+(bot-top)*i/8
    rect(g,i%2?'#22383c' :'#e9e2cc',px-pw/2,y,pw,(bot-top)/8);rect(g,fade(P.vd,.35),px-pw/2,y+(bot-top)/8-10,pw,
    10)});
  pen(g,P.ik,5)
  strokeRect(g,px-pw/2,top,pw,bot-top);
  setFill(g,P.ru);
  beginPath(g);
  moveTo(g,px-pw*.75,top);
  lineTo(g,px,top-h*.045);
  lineTo(g,px+pw*.75,top);
  fillPath(g);
  for(let i=0;i<=7;i++){const y=top+(bot-top)*i/8;
    rect(g,P.ru,px+pw/2,y-3,w*.035,6)}
  rep(160,i=>{setFill(g,`rgba(240,250,246,${.4 + rnd() * .6})`);disc(g,px+(rnd()-.5)*w*.3,h*.93+(rnd()-.5)*h*.1,
    1+rnd()*6)});
  pen(g,'#ebf7f429',2)
  rep(120,i=>{const x=rnd()*w,y=rnd()*h;beginPath(g);moveTo(g,x,y);lineTo(g,x-13,y+34);strokePath(g)
  })
  /* 7M board is a real mesh (sceneBuilder) so rain/beam cannot repaint it */
}
export function drawTidePilasterTexture(g,w,h){
  reseed(31);
  const gr=hgrad(g,w,[0,'#4a554c',.45,'#c9c3ae',1,'#556052']);
  rect(g,gr,0,0,w,h)
  rect(g,P.sl,0,0,26,h);
  fillRect(g,w-26,0,26,h);
  rep(26,i=>{setFill(g,`rgba(30,80,80,${.10 + rnd() * .2})`);fillRect(g,rnd()*w,h*.45+rnd()*h*.5,3+rnd()*9,60+rnd()*240)
  })
  wear(g,w,h,200);
  const Y=L=>(3.55-L)/3.65*h;
  for(let i=0;i<=36;i++){
    const y=Y(i/10);
    setFill(g,i%6?fade(P.sl,.7):P.sl);
    fillRect(g,w*.07,y-2,i%6?w*.15:w*.26,i%6?4:7)}
  for(const [L,label,col,centerY,fs] of [[3.0,'3.0M',P.ru,Y(3.0)-h*.045,w*.30],[1.8,'1.8M · V-5',P.ru,Y(2.66),
  w*.19],[0,'0.0M · DRY',P.sl,Y(2.28),w*.19]]){
    rect(g,col,0,Y(L)-7,w,14)
    setFill(g,'#eee7d0f7');
    fillRect(g,w*.03,centerY-h*.046,w*.94,h*.092);
    pen(g,col,11);
    strokeRect(g,w*.03,centerY-h*.046,w*.94,h*.092);
    text(g,label,w*.50,centerY,fs,col)
  }
}
export function dialFace(g,w,h,nch=5){
  reseed(41);
  g.clearRect(0,0,w,h);
  const cx=w/2,centerY=h/2,r=min(w,h)*.47;
  brass(g,cx,centerY,r,'#e7dcc0')
  rep(12,i=>{
    const a=-PI/2+i*PI/6,hot=[0,5,9].includes(i);pen(g,hot?P.ru:P.ik,hot?12:7);beginPath(g);moveTo(g,cx+cos(a)*r*.75,
    centerY+sin(a)*r*.75)
    lineTo(g,cx+cos(a)*r*.82,centerY+sin(a)*r*.82);strokePath(g);text(g,String(i),cx+cos(a)*r*.60,centerY+sin(a)*r*.60,
    r*.27,hot?'#a8321f' :P.ik)
  });
  cap(g,'SLUICE',cx,centerY-r*.365,r*.115,P.sl,3);
  text(g,'NORTH SEA · 1928',cx,centerY+r*.34,r*.078,P.sl);
  const a=-PI/2+nch*PI/6;
  saveCtx(g)
  translateCtx(g,cx,centerY);
  g.rotate(a+PI/2);
  setFill(g,P.ru);
  beginPath(g);
  moveTo(g,-r*.05,r*.1);
  lineTo(g,0,-r*.78);
  lineTo(g,r*.05,r*.1);
  fillPath(g);
  restoreCtx(g);
  const gr=radial(g,cx-8,centerY-10,4,cx,centerY,r*.17,[0,'#f4d488',1,P.sd])
  disc(g,cx,centerY,r*.16,gr);
  pen(g,'#4c3a17',4);
  strokePath(g)
}
export function manometerFace(g,w,h,open=true){
  reseed(53);
  plate(g,4,4,w-8,h-8,'#2e4a4c');
  cap(g,'HYDRO MANOMETER',w/2,h*.075,w*.09,P.am,2)
  const cx=w/2,centerY=h*.44,r=w*.40;
  brass(g,cx,centerY,r,open?'#efe4c8' :'#33494c');
  if(open){
    ticks(g,cx,centerY,r,20,15);
    for(const [v,f] of [[0,0],[20,.25],[40,.5],[60,.75],[80,1]]){
      const a=PI*.75+f*PI*1.5
      text(g,String(v),cx+cos(a)*r*.55,centerY+sin(a)*r*.55,r*.15,P.sl)
    }
    const a=PI*.75+47/80*PI*1.5;
    saveCtx(g);
    translateCtx(g,cx,centerY);
    g.rotate(a+PI/2);
    setFill(g,P.ru);
    beginPath(g);
    moveTo(g,-7,r*.14);
    lineTo(g,0,-r*.74);
    lineTo(g,7,r*.14)
    fillPath(g);
    restoreCtx(g);
    disc(g,cx,centerY,r*.1,P.ik);
    readBox(g,cx-r*.52,centerY+r*.26,r*1.04,r*.72,'47',r*.67);
    text(g,'kPa',cx-r*.30,centerY+r*.12,r*.115,P.sd);text(g,'WELL LINE',cx+r*.32,centerY+r*.12,r*.115,P.sd)
  } else{
    cap(g,'SEALED',cx,centerY,r*.22,P.ch,4);
    text(g,'BY PIPE PRESSURE',cx,centerY+r*.24,r*.1,P.ho)
  }
  {
    const pg=lin(g,cx-16,0,cx+16,0,[0,'#5d3a22',.45,'#d89a5e',1,'#4c2c18']);
    rect(g,pg,cx-15,centerY+r*.92,30,h*.13);
    rect(g,P.br,cx-34,centerY+r*.92,68,16)
    fillRect(g,cx-34,h*.845,68,14);
    setFill(g,'#ffffff33');
    beginPath(g);
    ellipsePath(g,cx-r*.38,centerY-r*.42,r*.34,r*.13,-.7,0,7);
    fillPath(g)}
  saveCtx(g);
  translateCtx(g,w/2,h*.895);
  mono(g,'KEYPAD = MANO + CARD',0,0,w*.074,'#f0f4e8f2');
  restoreCtx(g);
  wear(g,w,h,120)
}
export function drawTideChartMatrix(g,w,h,card=false){
  reseed(67);
  rect(g,'#a8946c',0,0,w,h);
  pen(g,P.sd,10);
  strokeRect(g,6,6,w-12,h-12)
  cap(g,'TIDE MATRIX · OCT 1928',w/2,h*.06,w*.084,'#1d3236',1);
  pen(g,fade(P.sl,.5),2);
  rep(7,i=>{
    beginPath(g);for(let x=0;x<=w;x+=14){const y=h*.94-i*9+sin(x/60+i)*7
      x?lineTo(g,x,y):moveTo(g,x,y)}
    strokePath(g)});
  const cols=6,rows=5,x0=w*.07,y0=h*.12,cw=w*.86/cols,ch=h*.66/rows;
  const hot=new Set(['2,2','3,2'])
  for(let r=0;r<rows;r++) rep(cols,c=>{
    const x=x0+c*cw,y=y0+r*ch,isHot=hot.has(c+','+r);setFill(g,(r+c)%2?'#163032f5' :'#263e3cf5')
    fillRect(g,x,y,cw-2,ch-2);pen(g,fade(P.sl,.55),1.5);strokeRect(g,x,y,cw-2,ch-2);const v=isHot?(c==2?'2' :'9'):rnd()<.45?String(1+floor(rnd()*9)):String(10+floor(rnd()*89))
    text(g,v,x+cw/2,y+ch/2,isHot&&card?ch*.76:ch*.78,isHot&&card?'#ff7a5c' :'#eef6ee')
  });
  if(card){
    saveCtx(g);
    beginPath(g);
    g.rect(w*.213,h*.252,w*.573,h*.396);
    for(const c of [2,3]){const x=x0+c*cw,y=y0+2*ch;
      g.rect(x+3,y+3,cw-8,ch-8)}
    setFill(g,'#baa476f7');
    g.fill('evenodd');
    restoreCtx(g);
    pen(g,P.sd,5);
    strokeRect(g,w*.213,h*.252,w*.573,h*.396);
    for(const c of [2,3]){const x=x0+c*cw,y=y0+2*ch
      pen(g,P.am,11);
      strokeRect(g,x+3,y+3,cw-8,ch-8)}
    rect(g,'#baa476',w*.33,h*.272,w*.34,h*.06);cap(g,'PUNCH CARD',w/2,h*.304,w*.052,'#7e2b1d',3);
    rect(g,'#baa476',w*.24,h*.58,w*.52,h*.058);mono(g,'CAISSON 07 · TIDE MASK',w/2,h*.612,22,P.sd);
    pen(g,'#7e2b1d8c',2)
    strokeRect(g,w*.23,h*.35,w*.54,h*.22);
    for(let r2=0;r2<5;r2++)for(let c2=0;c2<16;c2++){
      if(r2>=1&&r2<=3&&c2>3&&c2<13) continue;
      disc(g,w*.23+c2*w*.034,h*(.27+r2*.075),3.6,fade(P.ik,.55))}
    readBox(g,w*.34,h*.795,w*.32,h*.19,'29',h*.15,'#ffb45e',P.am,6)
  }
  wear(g,w,h,160)
}
export function drawBarographPaper(g,w,h,open=true){
  reseed(71);
  plate(g,4,4,w-8,h-8,'#4a3a22',P.br);
  cap(g,'BAROGRAPH',w/2,h*.07,w*.105,P.am,5)
  const x=w*.09,y=h*.15,ww=w*.82,hh=h*.58;
  rect(g,'#c3ad7f',x,y,ww,hh);
  pen(g,'#7e2b1d8c',1.5);
  for(let i=0;i<=24;i++){beginPath(g)
    moveTo(g,x+ww*i/24,y);
    lineTo(g,x+ww*i/24,y+hh);
    strokePath(g)}
  for(let i=0;i<=12;i++){beginPath(g);
    moveTo(g,x,y+hh*i/12);
    lineTo(g,x+ww,y+hh*i/12);
    strokePath(g)}
  pen(g,'#16262a',8);
  beginPath(g);
  for(let i=0;i<=100;i++){
    const t=i/100;
    const yy=y+hh*(.28+t*.48+sin(t*17)*.05+sin(t*47)*.018);
    i?lineTo(g,x+ww*t,yy):moveTo(g,x,yy)}
  strokePath(g)
  pen(g,P.ru,6);
  beginPath(g);
  for(let i=0;i<=100;i++){
    const t=i/100;
    const yy=y+hh*(.80-t*.34+sin(t*23+2)*.04);
    i?lineTo(g,x+ww*t,yy):moveTo(g,x,yy)}
  strokePath(g)
  if(!open){
    rect(g,fade(P.st,.30),x,y,ww,hh);
    setFill(g,'#ffffff59');
    beginPath(g);
    moveTo(g,x+ww*.1,y+hh);
    lineTo(g,x+ww*.45,y);
    lineTo(g,x+ww*.62,y)
    lineTo(g,x+ww*.28,y+hh);
    fillPath(g);
    cap(g,'LOCKED GLASS',w/2,h*.86,w*.095,P.ch,3)
  } else{readBox(g,w*.16,h*.78,w*.68,h*.16,'DRIFT: 7',w*.13,'#ffb45e',P.br,4)
  }
}
export function floorFace(g,w,h){
  reseed(83);
  rect(g,'#2c4447',0,0,w,h);
  plate(g,10,10,w-20,h-20,'#33504f','#8fa8a0');
  cap(g,'SEAL =',w/2,h*.16,h*.15,P.am,3)
  const rows=[['A','SEA−WELL'],['B','BARO DRIFT'],['C','BEACON'],['D','VANE']];
  rows.map(([k,v],i)=>{
    const x=w*(.125+i*.25),y=h*.55
    brass(g,x,y-h*.08,h*.15,'#20363a');text(g,k,x,y-h*.08,h*.17,P.am);mono(g,v,x,y+h*.17,h*.076,'#e9e2cc')
  });
  wear(g,w,h,400)
}
export function keyFace(g,w,h,entry='',open=false,vane=false){
  reseed(97);
  plate(g,4,4,w-8,h-8,'#24383c');
  cap(g,'TELEGRAPH · LOCK 2',w*.42,h*.055,w*.072,P.am,1)
  rect(g,'#0a1214',w*.12,h*.10,w*.76,h*.15);
  pen(g,P.br,6);
  strokeRect(g,w*.12,h*.10,w*.76,h*.15);
  const nixie=open?'#9fd3c2' :'#ffb45e'
  g.shadowColor=P.am;
  g.shadowBlur=26;
  rep(4,i=>{
    const x=w*(.215+i*.19);if(entry[i]) text(g,entry[i],x,h*.178,w*.17,nixie)
    else rect(g,nixie,x-w*.046,h*.170,w*.092,h*.016)});
  g.shadowBlur=0;
  const vx=w*.85,vy=h*.055;
  disc(g,vx,vy,w*.062,P.ik);
  pen(g,P.br,4)
  strokePath(g);
  text(g,vane?'W' :'—',vx,vy,w*.085,vane?'#9fd3c2' :P.ho);
  wear(g,w,h,90)
}
export function hatchFace(g,w,h,rings=[0,0,0,'N'],open=false){
  reseed(103);
  g.clearRect(0,0,w,h);
  const cx=w/2,centerY=h/2,R=min(w,h)*.49
  const gr=radial(g,cx-R*.3,centerY-R*.35,R*.1,cx,centerY,R,[0,'#7d9c94',.55,'#466a68',.88,'#27444a',1,
  '#162a2e']);
  disc(g,cx,centerY,R,gr)
  g.strokeStyle=fade(P.ik,.8);
  for(const f of [.97,.86,.70]){g.lineWidth=f>.9?10:5;
    beginPath(g);
    arcPath(g,cx,centerY,R*f,0,7);
    strokePath(g)}
  pen(g,fade(P.st,.35),2);
  for(const f of [.94,.83]){beginPath(g);
    arcPath(g,cx,centerY,R*f,0,7);
    strokePath(g)}
  rep(36,i=>{
    const a=i/36*PI*2;const x=cx+cos(a)*R*.915,y=centerY+sin(a)*R*.915;disc(g,x,y+3,R*.026,P.ik);disc(g,x-2,
    y-2,R*.019,'#a9c2b8')})
  rep(6,i=>{
    const a=i/6*PI*2+.26;saveCtx(g);translateCtx(g,cx,centerY);g.rotate(a);const addBox=open?R*.58:R*.70;rect(g,
    '#16262a',addBox,-R*.055,R*.24,R*.11)
    const bg=lin(g,0,-R*.05,0,R*.05,[0,'#d8e4da',.45,'#7e9791',1,'#33494c']);rect(g,bg,addBox+4,-R*.042,R*.22,R*.084);rect(g,
    P.ru,addBox+R*.19,-R*.042,R*.03,R*.084)
    restoreCtx(g)});
  const labels=['A','B','C','D'];
  const alphabets=['0123456789','0123456789','0123456789','NESW'];
  rep(4,k=>{
    const rOut=R*(.66-k*.115),rIn=rOut-R*.098
    const rg=radial(g,cx-rOut*.3,centerY-rOut*.3,rIn*.4,cx,centerY,rOut,k%2?[0,'#e3bc6c',.6,'#b98a3c',1,
    '#6d501f']:[0,'#f4d488',.6,P.br,1,P.sd])
    setFill(g,rg);beginPath(g);arcPath(g,cx,centerY,rOut,0,7);arcPath(g,cx,centerY,rIn,0,7,true);fillPath(g);if(g.createConicGradient){
      const cg=g.createConicGradient(-.7+k*.35,cx,centerY)
      stops(cg,[0,'#fff2cd66',.16,'#4c3a176b',.38,'#fff0c814',.56,'#261c0a80',.79,'#ffe6b442',1,'#fff2cd66']);setFill(g,
      cg);beginPath(g);arcPath(g,cx,centerY,rOut,0,7)
      arcPath(g,cx,centerY,rIn,0,7,true);fillPath(g)
    }
    for(const f of [.22,.5,.78]){
      pen(g,f==.5?'#4c3a1759' :'#fff0c847',2);beginPath(g);arcPath(g,cx,centerY,rIn+(rOut-rIn)*f,0,7);strokePath(g)
    }
    pen(g,'#382a10a6',3);rep(72,i=>{
      const a=i/72*PI*2;beginPath(g);moveTo(g,cx+cos(a)*(rOut-R*.016),centerY+sin(a)*(rOut-R*.016));lineTo(g,cx+cos(a)*rOut,centerY+sin(a)*rOut)
      strokePath(g)});pen(g,'#00000080',7);beginPath(g);arcPath(g,cx,centerY+5,rOut,.3,2.8);strokePath(g);pen(g,
    '#fff0c8bf',3);beginPath(g);arcPath(g,cx,centerY,rOut-2,3.6,5.6)
    strokePath(g);pen(g,'#4c3a17',3);beginPath(g);arcPath(g,cx,centerY,rOut,0,7);strokePath(g);beginPath(g);arcPath(g,
    cx,centerY,rIn,0,7);strokePath(g);const alpha=alphabets[k],cur=alpha.indexOf(String(rings[k]))
    rep(alpha.length,i=>{
      const a=-PI/2+(i-cur)/alpha.length*PI*2;const roundRect=(rOut+rIn)/2;saveCtx(g);translateCtx(g,cx+cos(a)*roundRect,centerY+sin(a)*roundRect)
      g.rotate(a+PI/2);text(g,alpha[i],0,0,R*.12,i==cur?P.ik :'#1e1608cc');restoreCtx(g);pen(g,'#4c3a17b2',2);const ta=a+PI/alpha.length
      beginPath(g);moveTo(g,cx+cos(ta)*rIn,centerY+sin(ta)*rIn);lineTo(g,cx+cos(ta)*rOut,centerY+sin(ta)*rOut);strokePath(g)
    })
  });
  pen(g,fade(P.am,.95),13);
  beginPath(g);
  arcPath(g,cx,centerY,R*.985,0,7);
  strokePath(g);
  setFill(g,'#0d1619f0');
  beginPath(g);
  roundRect(g,cx-R*.40,centerY-R*.98,R*.80,R*.86,16)
  fillPath(g);
  pen(g,P.am,7);
  beginPath(g);
  roundRect(g,cx-R*.40,centerY-R*.98,R*.80,R*.86,16);
  strokePath(g);
  g.shadowColor=fade(P.am,.85);
  g.shadowBlur=8;
  rings.map((v,k)=>{
    const y=centerY-R*(.88-k*.21)
    rect(g,fade(P.am,.24),cx-R*.33,y-R*.092,R*.66,R*.185);pen(g,fade(P.am,.5),3);beginPath(g);moveTo(g,cx-R*.02,y-R*.092);lineTo(g,cx-R*.02,y+R*.092);strokePath(g);text(g,'ABCD'[k],cx-R*.175,y,R*.13,'#a8c8c0');text(g,String(v)=='0'||v=='N'?'?':String(v),
    cx+R*.155,y,R*.19,'#ffd98a')})
  g.shadowBlur=0;
  setFill(g,P.ru);
  beginPath(g);
  moveTo(g,cx-R*.055,centerY-R*.995);
  lineTo(g,cx+R*.055,centerY-R*.995);
  lineTo(g,cx,centerY-R*.925);
  fillPath(g);
  brass(g,cx,centerY,R*.14,'#2e4a4c')
  text(g,'07',cx,centerY,R*.11,P.am);
  setFill(g,'#0d1619f5');
  beginPath(g);
  roundRect(g,cx-R*.58,centerY+R*.44,R*1.16,R*.34,12);
  fillPath(g);
  pen(g,P.br,5);
  beginPath(g)
  roundRect(g,cx-R*.58,centerY+R*.44,R*1.16,R*.34,12);
  strokePath(g);
  cap(g,'BULKHEAD 07',cx,centerY+R*.555,R*.13,'#f0ead6fa',3);
  cap(g,'NO DRY OPENING',cx,centerY+R*.705,R*.14,'#ff8a70',3)
  wear(g,w,h,240)
}
export function signFace(g,w,h,lines,accent=P.am){
  plate(g,4,4,w-8,h-8,'#1d3236');
  lines.forEach((l,i)=>text(g,l[0],w/2,h*(i+.5)/lines.length,l[1]||h*.3,l[2]||accent,'center',l[3]||'Oswald',700,
  l[4]||3))
}
export function logFace(g,w,h){
  reseed(109);
  rect(g,'#5a4030',0,0,w,h);
  rect(g,'#e9dfc4',w*.04,h*.05,w*.44,h*.9);
  rect(g,'#efe5cb',w*.52,h*.05,w*.44,h*.9)
  cap(g,'KEEPER LOG',w*.26,h*.14,h*.085,P.sl,3);
  text(g,'OCTOBER 1928',w*.26,h*.23,h*.062,P.sd);
  pen(g,fade(P.sl,.55),2);
  rep(9,i=>{
    const y=h*.32+i*h*.07
    beginPath(g);moveTo(g,w*.08,y);for(let x=0;x<=20;x++) lineTo(g,w*.08+x*w*.018,y+sin(x*2.4+i)*4);strokePath(g)
  });
  cap(g,'SLUICE TABLE',w*.74,h*.15,h*.075,P.sl,2)
  const rows=[['0','DRY'],['5','1.8M'],['9','3.0M']];
  rows.map(([a,b],i)=>{
    const y=h*(.30+i*.16);setFill(g,i==1?fade(P.ru,.18):fade(P.ho,.2))
    fillRect(g,w*.56,y-h*.065,w*.36,h*.13);mono(g,a,w*.62,y,h*.11,P.ru);text(g,'= '+b,w*.685,y,h*.09,P.sl,'left','IBM Plex Mono')
  });
  mono(g,'never open the seal dry',w*.74,h*.84,h*.042,P.ru)
  mono(g,'— E. Voss',w*.74,h*.92,h*.062,P.sd)
}
export function chartFace(g,w,h){
  reseed(127);
  rect(g,'#66573c',0,0,w,h);
  pen(g,P.sd,12);
  strokeRect(g,8,8,w-16,h-16);
    rect(g,'#224648f5',w*.05,h*.13,w*.9,h*.52);
  setFill(g,'#63522f');
  beginPath(g);
  moveTo(g,w*.05,h*.13);
  for(let i=0;i<=20;i++) lineTo(g,w*.05+w*.9*i/20,h*.13+h*.16+sin(i*1.7)*h*.07+rnd()*14)
  lineTo(g,w*.95,h*.13);
  fillPath(g);
  pen(g,P.sl,3);
  strokePath(g);
  rect(g,fade(P.ik,.92),w*.05,h*.155,w*.42,h*.105);cap(g,'NORTH SEA',w*.26,h*.21,w*.082,'#f4ecd4',2);
  for(let i=0;i<22;i++) mono(g,String(3+floor(rnd()*40)),w*.08+rnd()*w*.84,h*.36+rnd()*h*.26,w*.030,'#a0c8c06b')
  rep(4,k=>{pen(g,`rgba(30,90,100,${.7 - k * .12})`,2.5);beginPath(g);for(let x=0;x<=40;x++){
      const px=w*.05+w*.9*x/40;const py=h*(.40+k*.06)+sin(x/4+k)*h*.035
      x?lineTo(g,px,py):moveTo(g,px,py)}
    strokePath(g)});
  const cx=w*.84,centerY=h*.26;
  rep(16,i=>{
    const a=i/16*PI*2,r=i%4?w*.045:w*.075;setFill(g,i%2?P.sd:P.sl)
    beginPath(g);moveTo(g,cx,centerY);lineTo(g,cx+cos(a-.1)*r*.3,centerY+sin(a-.1)*r*.3);lineTo(g,cx+cos(a)*r,
    centerY+sin(a)*r);fillPath(g)});
  text(g,'N',cx,centerY-w*.095,w*.04,P.ru)
  pen(g,P.ru,5);
  beginPath(g);
  arcPath(g,w*.42,h*.42,w*.045,0,7);
  strokePath(g);
  text(g,'07',w*.42,h*.42,w*.045,P.ru);
  rect(g,'#6b5c3c',w*.05,h*.70,w*.9,h*.24)
  pen(g,fade(P.sl,.6),1.5);
  for(let i=0;i<=24;i++){beginPath(g);
    moveTo(g,w*.05+w*.9*i/24,h*.70);
    lineTo(g,w*.05+w*.9*i/24,h*.94);
    strokePath(g)}
  pen(g,P.sh,9);
  beginPath(g);
  for(let i=0;i<=100;i++){
    const t=i/100;
    const y=h*.82-sin(t*PI*4-.6)*h*.085;
    i?lineTo(g,w*.05+w*.9*t,y):moveTo(g,w*.05,y)}
  strokePath(g)
  rect(g,fade(P.ik,.96),w*.30,h*.685,w*.44,h*.105);
  cap(g,'SPRING TIDE',w*.52,h*.738,w*.076,'#ffb45e',2);
  wear(g,w,h,140)
}
