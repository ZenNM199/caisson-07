import{ITEMS,itemById}
from './inventorySystem.js';
import{hintSt}
from './hintDirector.js';
import{gradeOf}
from './puzzleGraph.js'
import{tideName}
from './tideSimulation.js';
import{
  P,dialFace,manometerFace,drawTideChartMatrix as matrixF,drawBarographPaper,hatchFace,floorFace,logFace,text,cap,
  mono,disc,rect,pen,lin,plate,beginPath,lineTo,moveTo,strokePath,fillPath,arcPath,ellipsePath,strokeRect,fillRect,
  setFill,fade,rep,line,ring,roundRect,translateCtx,saveCtx,restoreCtx}
from './textureAtlas.js'
const el=(tag,cls,html='')=>{const e=document.createElement(tag);
  if(cls) e.className=cls;
  e.innerHTML=html;
  return e};
export function fmtTime(ms){
  const s=Math.max(0,Math.floor(ms/1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
const div=(cls,html)=>el('div',cls,html);
const set=(e,s)=>{e.innerHTML=s;
  return e};
const add=(e,...kids)=>{e.append(...kids)
  return e};
const html=(e,s)=>e.insertAdjacentHTML('beforeend',s);
const css=(e,s)=>{e.style.cssText=s;
  return e};
const canvas=(w,h)=>{const c=document.createElement('canvas')
  c.width=w;
  c.height=h;
  return c};
function face(w,h,fn,dw,dh){
  const c=canvas(w,h);
  c.className='face';
  c.style.width=(dw||w)+'px'
  c.style.height=(dh||h)+'px';
  fn(c.getContext('2d'),w,h);
  return c
}
function btn(label,act,cls='',arg){const b=el('button',cls,label);
  b.dataset.act=act;
  if(arg!=null) b.dataset.arg=arg;
  return b
}
export function itemIcon(g,id,w=160,h=140){
  g.clearRect(0,0,w,h);
  saveCtx(g);
  translateCtx(g,w/2,h/2);
  const brass=lin(g,-40,-50,40,50,[0,'#f4d488',.55,P.br,1,P.sd])
  g.shadowColor='#000000b2';
  g.shadowBlur=8;
  g.shadowOffsetY=5;
  if(id=='pin'){
    g.rotate(-.6);
    rect(g,brass,-58,-9,92,18);
    fillRect(g,30,-24,34,48)
    rect(g,'#5d471c',40,-13,14,26);
    disc(g,-62,0,17,brass);
    disc(g,-62,0,8,P.sl)
  } else if(id=='tube'){
    g.rotate(-.35);
    const cu=lin(g,0,-26,0,26,[0,'#e8a878',.5,'#a96a3f',1,'#6a3d22']);
    setFill(g,cu);
    beginPath(g);
    roundRect(g,-64,-25,112,50,24)
    fillPath(g);
    rect(g,brass,42,-29,24,58);
    pen(g,'#5d471c',3);
    rep(5,i=>{beginPath(g);moveTo(g,46+i*5,-29);lineTo(g,46+i*5,29);strokePath(g)
    });
    rect(g,P.vd,-64,-25,16,50)
    rect(g,'#ffe6bebf',-58,-18,96,8)
  } else if(id=='card'){
    g.rotate(-.08);
    rect(g,'#2c3e3a',-66,-44,132,88);
    pen(g,P.br,4);
    strokeRect(g,-66,-44,132,88);
    setFill(g,fade(P.ch,.65))
    for(let r=0;r<5;r++) for(let c=0;c<9;c++){if((r*7+c*3)%4==0) continue;
      disc(g,-52+c*13,-30+r*15,3.2)}
    rect(g,P.ik,-26,-14,24,30);
    fillRect(g,4,-14,24,30);
    pen(g,P.am,4);
    strokeRect(g,-26,-14,24,30);
    strokeRect(g,4,-14,24,30)
  } else if(id=='wt'){
    g.scale(1.45,1.22);
    const st=lin(g,-40,0,40,0,[0,'#5a7370',.45,'#c8d8ce',1,P.sl]);
    setFill(g,st);
    beginPath(g);
    moveTo(g,-42,52);
    lineTo(g,-30,-6)
    lineTo(g,30,-6);
    lineTo(g,42,52);
    fillPath(g);
    fillRect(g,-12,-22,24,18);
    pen(g,brass,9);
    beginPath(g);
    arcPath(g,0,-38,17,0,7);
    strokePath(g);
    rect(g,P.ik,-34,12,68,32)
    mono(g,'200g',0,29,28,'#9fd3c2')
  } else if(id=='ckey'||id=='bkey'){
    g.scale(1.22,1.22);
    g.rotate(-.5);
    pen(g,brass,id=='bkey'?13:10);
    beginPath(g);
    arcPath(g,-40,0,26,0,7);
    strokePath(g);
    rect(g,brass,-16,-6,82,12)
    fillRect(g,38,4,12,24);
    fillRect(g,58,4,12,id=='bkey'?32:18);
    if(id=='bkey'){disc(g,-40,0,13,P.ru);
      mono(g,'9',-40,1,24,'#fff0e8')}
    else{pen(g,P.sl,4);
      beginPath(g);
      moveTo(g,-40,8);
      lineTo(g,-28,-12);
      strokePath(g)}
  }
  restoreCtx(g)
}
export function renderTopStatusPanels(root,S,shot){
  set(root,'');
  if(shot!='escape'){
    const t=div('panel caisson-title',`<h1>CAISSON <b>07</b></h1><div class="tagline">FLOOD THE ROOM TO ESCAPE</div>
<div class="scope"><b>1</b> CHAMBER · <b>3</b> LOCKS · <b>3</b> TIDE LEVELS · <b>6</b> INTERLOCKED TOOLS</div>`);
    if(S.stn) t.style.display='none';
    add(root,t)
  }
  const locks=[['LOCK 1 SLUICE',S.lock1],['LOCK 2 KEYPAD',S.lock2],['LOCK 3 BULKHEAD',S.lock3]];
  const s=div('panel lock-strip')
  s.innerHTML=locks.map(([n,o])=>`<div class="lock ${o ? 'open' : ''}"><span class="dot"></span>${n}<span class="st">${o ? 'OPEN' : 'LOCKED'}</span></div>`).join('')
  + `<div class="tide"><span class="lab">TIDE</span>
<span class="val">${S.lvl.toFixed(1)}M</span>
<span class="tbar"><i style="width:${S.lvl / 3 * 100}%"></i></span>
</div>
<div class="mono" style="font-size:12.5px;color:#88ABA5;margin-top:3px">${tideName(S.lvl)} · RANGE 0.0–3.0M · STORM RISING</div>`;
  if(S.stn||shot=='escape') s.style.display='none';
  add(root,s);
  if(!S.stn&&shot!='escape'){
    add(root,div('panel hint',`<b>1–6</b> STATIONS · <b>CLICK</b> MACHINES · <b>J</b> NOTES · <b>H</b> HINT · <b>ESC</b> ROOM`))
  }
  const m=div('panel','');
  m.id='message';
  add(root,m);
  return m
}
export function renderInventoryTray(root,S,go){
  root.className='panel'+(S.stn?' compact' :'');
  set(root,'');
  add(root,div('inv',`TOOLS<small>${S.items.length} / 6 FOUND</small>`))
  ITEMS.map((item,i)=>{
    const have=S.items.includes(item.id);const slot=div('slot'+(have?'' :' empty')+(S.sel==item.id?' sel' :'')+(S._pop==item.id?' pop' :''))
    slot.innerHTML=`<span class="num">0${i + 1}</span>`
    + (S.used.includes(item.id)?'<span class="used">FITTED</span>' :have?'<span class="used held">HELD</span>' :'')
    + `<span class="nm">${have ? item.name : 'EMPTY'}</span>`;if(have){
      const c=canvas(160,140);itemIcon(c.getContext('2d'),item.id)
      add(slot,c);slot.title=item.name+' — click to select, I to inspect';slot.onclick=()=>go('sel',item.id);slot.ondblclick=()=>go('inspect',
      item.id)
    }
    add(root,slot)
  });
  const hs=hintSt(S);
  const side=div('side');
  const notes=btn('[J] NOTES','notebook','small');
  const hint=btn(`<span class="lamp ${hs.open ? 'on' : ''}"></span> [H] HINT ${hs.open ? 'READY' : '· 90S'}`,'hint',
  'small')
  add(side,notes,hint);
  if(S.esc&&S.free) add(side,btn('DEBRIEF','debrief','small amber'));
  S._pop=null;
  add(root,side);
  root.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.act,b.dataset.arg))
}
function wire(root,go){
  root.querySelectorAll('button[data-act]').forEach(b=>b.onclick=(e)=>{
    e.stopPropagation();go(b.dataset.act,b.dataset.arg)})
}
const row=(style,...kids)=>{const r=div('row');
  if(style) css(r,style);
  add(r,...kids);
  return r};
const mach=s=>{const d=div('panel mach')
  if(s) css(d,s);
  return d};
const home=(label='◀ WHOLE ROOM')=>btn(label,'overview');
export function stationPanel(root,S,go,store){
  const st=S.stn
  if(!st) return;
  const has=id=>S.items.includes(id);
  const hs=hintSt(S);
  if(st==3){
    add(root,div('panel ban',S.mano&&S.cardIn
    ?'LOCK 2 · CLUE CHAIN: <b>MANO 47</b> + <b>CARD 29</b>' :'LOCK 2 · TELEGRAPH KEYPAD'));
    add(root,div('dim'));
    const p=div('stn')
    css(p,'left:176px;top:66px;width:928px;padding:0;display:flex;gap:14px;align-items:flex-start');
    const left=mach('padding:10px')
    add(left,face(560,760,(g,w,h)=>manometerFace(g,w,h,S.spec),270,366));
    const mid=mach('padding:7px 11px;width:258px');
    mid.innerHTML=`<h2 style="font-size:23px;letter-spacing:1px;color:#F2A93B;text-align:center;white-space:nowrap">TELEGRAPH KEYPAD</h2>
<div style="background:#0a1214;border:3px solid #C99944;margin:6px 4px 10px;padding:2px 0 6px;display:flex;
font-family:'IBM Plex Mono',monospace;font-weight:700;font-size:60px;line-height:1.25;color:${S.lock2 ? '#9fd3c2' : '#ffb45e'};
text-shadow:0 0 26px rgba(242,169,59,.85)">${[...(S.kp + '····').slice(0, 4)].map((ch,i)=>`<span style="flex:1;text-align:center;${i?'border-left:2px solid rgba(201,153,68,.45)':''}">${ch=='·'?'<span style="display:inline-block;transform:translateY(-7px)">·</span>':ch}</span>`).join('')}</div>`;
    const grid=div('keys');
    ['1','2','3','4','5','6','7','8','9','CLR','0','SEND'].map(k=>{const b=btn(k,'key',k=='SEND'?'send' :k=='CLR'?'clr' :'',
      k);add(grid,b)
    });
    add(mid,grid);
    html(mid,`<div class="sub" style="text-align:center;margin-top:12px;font-size:15px;white-space:nowrap">${S.lock2
? 'RELAY OPEN · ROOF VANE <b style="color:#9fd3c2;font-size:20px">W</b>'
: 'TYPE 0–9 · ENTER SENDS<br>WRONG CODES NEVER LOCK'}</div>`);
    if(S.lock2&&!has('bkey')){
      const r=div('row');
      r.style.justifyContent='center';
      add(r,btn('TAKE BYPASS KEY','t-bkey','teal'));
      add(mid,r)
    }
    const right=mach('padding:10px');
    const haveCard=has('card');
    add(right,S.cardIn?face(640,560,(g,w,h)=>matrixF(g,w,h,true),300,263):face(640,560,(g,w,h)=>{
      plate(g,4,4,w-8,h-8,'#24383c')
      if(haveCard){
        cap(g,'PUNCH CARD',w/2,70,46,P.am,5);saveCtx(g);translateCtx(g,150,150);g.scale(2.1,2.1);itemIcon(g,'card');restoreCtx(g);mono(g,'TWO WINDOWS · NO NUMBERS YET',w/2,h-70,28,P.ch)
      }
      else{
        cap(g,'RELAY BOX',w/2,70,46,P.am,5);pen(g,P.br,6);strokeRect(g,w*.22,h*.26,w*.56,h*.42);cap(g,'SEALED',w/2,h*.47,58,P.ch,4)
        mono(g,'FOUR DIGITS · TWO SOURCES',w/2,h-70,28,P.ch)}
    },300,263));
    html(right,`<div class="sub" style="padding:4px 6px;font-size:15px">${S.cardIn
? 'CARD OVER MATRIX · 2 WINDOWS'
: haveCard ? 'The matrix it masks hangs by the storm window [5].'
: 'Chalk says a card. The room has not given you one yet.'}</div>`);
    const rb=div('row');
    add(rb,home('◀ WHOLE ROOM [ESC]'));
    add(right,rb);
    add(p,left,mid,right);
    add(root,p);
    wire(root,go);
    return
  }
  if(st==6){
    add(root,div('panel ban',`LOCK 3 · BULKHEAD &nbsp;<span class="g">${S.lvl >= 3 ? '3.0M SEAL READY' : 'SEAL DRY'}</span>`))
    add(root,div('dim'));
    const p=div('stn');
    css(p,'left:193px;top:64px;width:894px;padding:0;display:flex;gap:14px;align-items:flex-start')
    const left=mach('padding:8px;display:flex;gap:14px');
    const hf=face(760,760,(g,w,h)=>hatchFace(g,w,h,S.rings,S.esc),360,360)
    hf.classList.add('hatch-face');
    add(left,hf);
    const ctl=el('div');
    ctl.style.width='230px';
    ctl.innerHTML=`<h2 style="font-size:24px;letter-spacing:2px;color:#F2A93B">FOUR TUMBLERS</h2>
<div class="sub">${S.plate ? '4,000 combinations. The room knows.'
: 'Unlabelled iron. The keeper engraved the names somewhere dry.'}<br>W/S ring · A/D turn</div>`;
    const names=[['A','SEA−WELL'],['B','BARO DRIFT'],['C','BEACON'],['D','VANE']]
    .map(([k,n])=>[k,S.plate?n :'· · ·']);
    const rings=div('rings');
    names.forEach(([k,n],i)=>{const r=div('ring'+(S.ring==i?' act' :''))
      r.innerHTML=`<div class="rl"><b>${k}</b><br>${n}</div>`;add(r,btn('◀','ring','',`${i},-1`));add(r,div('rv',String(S.rings[i])))
      add(r,btn('▶','ring','',`${i},1`));add(rings,r)
    });
    add(ctl,rings);
    const wr=div('row');
    wr.style.marginTop='14px';
    const wheel=btn('TURN THE WHEEL','wheel',S.lvl>=3?'teal' :'red')
    css(wheel,'font-size:19px;padding:11px 18px;width:100%');
    add(wr,wheel);
    add(ctl,wr);
    add(left,ctl);
    const right=mach('padding:9px 11px;width:252px')
    add(right,face(420,400,(g,w,h)=>{
      plate(g,4,4,w-8,h-8,'#1d3236');cap(g,'SEAL PRESSURE',w/2,40,36,P.am,3);const x=70,y0=80,y1=330
      setFill(g,P.ik);beginPath(g);roundRect(g,x,y0,62,y1-y0,30);fillPath(g);const fh=(y1-y0-12)*S.lvl/3;const gr=lin(g,x,0,x+62,0,[0,'#0e3a44',.42,P.wa,.58,P.sh,1,'#0c323c'])
      setFill(g,gr);beginPath(g);roundRect(g,x+6,y1-6-fh,50,fh,22);fillPath(g);setFill(g,P.fo);beginPath(g);ellipsePath(g,x+31,y1-6-fh,25,7,0,0,7);fillPath(g);pen(g,P.br,5);beginPath(g)
      roundRect(g,x,y0,62,y1-y0,30);strokePath(g);[[3,'3.0M'],[1.8,'1.8M'],[0,'0.0M']].forEach(([v,l])=>{
        const y=y1-6-(y1-y0-12)*v/3;rect(g,v==3?P.ru:P.ho,x+68,y-3,26,6)
        text(g,l,x+104,y,25,v==3?'#ff8a70' :P.ch,'left')
      });cap(g,S.lvl.toFixed(1)+'M',302,140,76,P.sh,1);cap(g,tideName(S.lvl),302,192,24,P.ch,1);cap(g,S.lvl>=3?'SEAL READY' :'SEAL DRY',302,246,28,S.lvl>=3?'#9fd3c2' :'#ff8a70',1);
      [S.lock1,S.lock2,S.lvl>=3].map((o,i)=>{
        setFill(g,o?P.vd:P.ru);g.shadowColor=g.fillStyle;g.shadowBlur=20;disc(g,258+i*56,322,18)
        g.shadowBlur=0;pen(g,P.br,4);strokePath(g)
      });['1','2','SEAL'].forEach((l,i)=>mono(g,l,258+i*56,368,19,P.ho));rect(g,'#ffffff59',x+12,y0+14,7,y1-y0-28);rect(g,P.br,x-6,y0-10,74,14);fillRect(g,x-6,y1-2,74,14)
    },252,240));
    html(right,`<div style="border:2px solid #C99944;background:#101B1E;padding:9px 12px;margin-top:10px">
<div style="font-size:19px;letter-spacing:1.5px;color:#F2A93B;white-space:nowrap"><span class="lamp ${hs.open ? 'on' : ''}"></span> STALL MONITOR</div>
<div style="color:#DCE7E1;line-height:1.32;margin-top:3px;white-space:nowrap">
<span style="font-size:16px;letter-spacing:.5px">HINTS UNLOCK ONLY AFTER</span><br>
<span style="font-size:16px;letter-spacing:0"><b style="color:#F2A93B">90s STALL</b> OR <b style="color:#F2A93B">5 WRONG TRIES</b></span></div>
<div class="mono" style="font-size:11px;color:#88ABA5;margin-top:3px">${hs.open ? 'HINT READY [H]' : 'INTERKOM DARK WHILE YOU MOVE'}</div></div>`);
    const rb=div('row');
    rb.style.marginTop='12px';
    add(rb,home('◀ WHOLE ROOM [ESC]'));
    add(right,rb);
    add(p,left,right);
    add(root,p);
    wire(root,go);
    return
  }
  const p=div('panel stn');
  const side=st==1||st==5?'right:26px' :'left:26px';
  css(p,`${side};top:86px;width:430px`);
  if(st==1){
    p.innerHTML=`<h2>LOCK 1 · SLUICE VALVE</h2>
<div class="sub">${S.log ? 'Keeper log: <b style="color:#F2A93B">0</b> dry · <b style="color:#F2A93B">5</b> half-flood · <b style="color:#F2A93B">9</b> high tide.'
: 'Twelve notches, three worn bright. The tide staff in the well is stencilled <b style="color:#ff8a70">1.8M · V-5</b>.'}
Only marked detents move the sea; the well always drains again.</div>`;
    const c=face(440,440,(g,w,h)=>dialFace(g,w,h,S.nch),252,252);
    c.style.margin='0 auto';
    c.classList.add('dial-face');
    add(p,c);
    html(p,`<div class="mono" style="text-align:center;font-size:18.5px;white-space:nowrap;color:#47C4B4;margin:4px 0 10px">
NOTCH ${S.nch} · TIDE ${S.lvl.toFixed(1)}M ${S.pinIn ? '' : '· <span style="color:#ff8a70">HUB EMPTY</span>'}
${S.bypassIn ? '· <span style="color:#9fd3c2">BYPASS IN</span>' : ''}</div>`);
    add(p,row('justify-content:center',btn('◀ A','dial','','-1'),btn('D ▶','dial','','1'),btn('PULL LEVER [SPACE]','lever','amber')));
    const r2=div('row');
    r2.style.marginTop='10px';
    if(!S.pinIn&&has('pin')) add(r2,btn('FIT CRANK PIN','f-pin','teal'));
    if(!S.bypassIn&&has('bkey')) add(r2,btn('INSERT BYPASS KEY','f-byp','teal'));
    add(r2,home());
    add(p,r2)
  } else if(st==2){
    p.innerHTML=`<h2>SURVEYOR DESK</h2>
<div class="sub">Keeper Voss left mid-sentence. Log, balance, rolled charts${has('pin') ? ' — the pin is yours now.' : ' — and a squared brass pin worn bright.'}</div>`;
    add(p,face(760,520,logFace,394,270));
    const r=row('margin-top:12px');
    if(!has('pin')) add(r,btn('TAKE CRANK PIN','t-pin','amber'));
    add(r,btn('READ LOG','r-log'));
    if(!S.weightIn&&has('wt')) add(r,btn('200g ON BALANCE','p-wt','teal'));
    if(S.drawer&&!has('ckey')) add(r,btn('TAKE CABINET KEY','t-ckey','teal'));
    add(r,home('◀ ROOM'));
    add(p,r);
    if(S.weightIn) html(p,`<div class="sub" style="color:#9fd3c2">Beam down, counterweight tripped — the hidden drawer is open.</div>`)
  } else if(st==4){p.innerHTML=`<h2>CISTERN WELL · ${S.lvl.toFixed(1)}M</h2>
<div class="sub">${S.lvl < .1
? 'Dry iron, salt lines, and a plate engraved where only a patient keeper reads it.'
: S.lvl < 2.9 ? has('tube') ? 'Half-flood. The gauge buoy rides the swell alone.' : 'Half-flood. The gauge buoy rides the swell; something copper turns slowly by the rail.'
: 'High tide indoors. The catwalks are shoreline now.'}</div>`;
    if(S.lvl<.1) add(p,face(1024,470,floorFace,394,181));
    const r=row('margin-top:12px');
    if(S.lvl<.1) add(r,btn('READ FLOOR PLATE','r-plate','amber'));
    if(S.lvl>=1.8&&!has('tube')) add(r,btn('TAKE FLOAT TUBE','t-float','teal'));
    if(has('tube')&&!S.floatOp) add(r,btn('INSPECT FLOAT TUBE','inspect','amber','tube'));
    add(r,home());
    add(p,r)
  } else if(st==5){
    p.innerHTML=`<h2>STORM WINDOW</h2>
<div class="sub">${S.sea
? '420 metres of North Sea. Tide pole <b style="color:#ff8a70;font-size:18px">7M</b>, lighthouse flashing <b style="color:#F2A93B;font-size:18px">3×</b> a cycle — scenery, until it is arithmetic.'
: '420 metres of North Sea beyond the glass: a tide pole, rocks, a lighthouse keeping its own rhythm. Look properly.'}</div>`;
    const rowEl=el('div');
    css(rowEl,'display:flex;gap:10px');
    add(rowEl,face(540,640,(g,w,h)=>drawBarographPaper(g,w,h,S.baro),192,228));
    add(rowEl,face(640,560,(g,w,h)=>matrixF(g,w,h,S.cardIn),192,168));
    add(p,rowEl);
    const r=row('margin-top:12px');
    add(r,btn('OBSERVE SEA','obs','amber'));
    if(!S.cardIn&&has('card')) add(r,btn('LAY PUNCH CARD','a-card','teal'));
    if(!S.baro&&has('ckey')) add(r,btn('OPEN BAROGRAPH','o-baro','teal'));
    add(r,home('◀ ROOM'));
    add(p,r)
  }
  add(root,p);
  wire(root,go)
}
export function openInspectModal(root,S,id,go,store){
  const item=itemById(id);
  if(!item) return;
  set(root,'');
  const wrap=div('wrap')
  const m=div('panel inspect-modal');
  set(m,`<h2>${item.name}</h2>`);
  const c=canvas(520,300);
  css(c,'width:520px;height:300px;margin:6px auto;display:block;background:radial-gradient(ellipse at 50% 65%,#3A5556,#101B1E 75%);border:1.5px solid #C99944')
  const g=c.getContext('2d');
  if(id=='card'&&S.cardIn) drawTideChartMatrix(g,520,300,true)
  else{saveCtx(g);
    translateCtx(g,76,-11);
    g.scale(2.3,2.3);
    itemIcon(g,id,160,140);
    restoreCtx(g)}
  add(m,c);
  html(m,`<p>${item.desc}</p>`);
  if(id=='tube'&&!S.floatOp)
  html(m,`<p style="color:#F2A93B">Cap thread: ${store.capTurns} / 2 turns. It wants both hands.</p>`);
  if(id=='tube'&&S.floatOp)
  html(m,`<p style="color:#9fd3c2">Opened: PUNCH CARD + 200g WEIGHT.</p>`);
  const r=div('row');
  if(id=='tube'&&!S.floatOp) add(r,btn('UNSCREW THE CAP','unscrew','amber'))
  add(r,btn('CLOSE [ESC]','close'));
  add(m,r);
  add(wrap,m);
  add(root,wrap);
  wire(root,go)
}
export function openFieldNotebook(root,S,go){
  set(root,'');
  const wrap=div('wrap');
  const m=div('notes');
  m.innerHTML=`<h2>FIELD NOTEBOOK</h2>
<div class="mono" style="font-size:13px;color:#7D5D27;margin-bottom:10px">ONLY WHAT YOUR OWN EYES HAVE SEEN · ELAPSED ${fmtTime(performance.now() - S.start)}</div>
<ul>${S.notes.length ? S.notes.map(n => `<li>· ${n}</li>`).join('')
: '<li>Nothing observed yet. Look at the room.</li>'}</ul>`;
  const r=row('margin-top:16px');
  add(r,btn('CLOSE [J]','close'));
  add(m,r);
  add(wrap,m);
  add(root,wrap);
  wire(root,go)
}
export function renderEscapeDebrief(root,S,go){
  set(root,'');
  if(!S.esc||S.free) return;
  const grade=gradeOf(S);
  const c=div('debrief-card')
  const flow=[['SLUICE V-5','1.8M HALF-FLOOD','b'],['MANO 47 + CARD 29','KEYPAD 4729','a'],['BYPASS · NOTCH 9',
  '3.0M HIGH TIDE','b'],['7−3 · DRIFT · BEACON · VANE','4 · 7 · 3 · W','a']]
  .map(([k,v,tag])=>'<div><span>'+k+'</span>'+(tag=='b'?'<b>'+v+'</b>':'<span class="a">'+v+'</span>')+'</div>').join('');
  c.innerHTML=`
<div class="badge"><div class="grade"><span>${grade}</span></div>
<div><div style="font-size:15.5px;letter-spacing:1px;color:#F2A93B;white-space:nowrap">GRADE ${grade} · KEEPER'S SEAL</div>
<h2>CAISSON 07<br><b>ESCAPED</b></h2></div></div>
<div class="stats"><b>3/3</b> LOCKS · <b>${S.hints}</b> HINTS · <b>${S.wrong}</b> WRONG
<br><span style="font-size:16px;color:#88ABA5">STORM WINDOW HELD · S = 0 HINTS INSIDE 10:00</span></div>
<div class="flow">${flow}</div>
<div class="mono" style="font-size:14.5px;color:#B9CFC9;line-height:1.6;margin-bottom:16px">
You did not find a key. You raised the sea three metres indoors,
and the room, understood, let you out.</div>`;
  const r=div('row');
  add(r,btn('FREE INSPECT','free','teal'),btn('SPEEDRUN REPLAY','replay','amber'),btn('PLAY AGAIN','replay'));
  add(c,r);
  add(root,c);
  wire(root,go)
}
