const link=(a,b)=>a.connect(b);
const gain=(ctx,v)=>{const g=ctx.createGain();
  g.gain.value=v;
  return g};
const filt=(ctx,type,freq,q)=>{
  const f=ctx.createBiquadFilter()
  f.type=type;
  f.frequency.value=freq;
  if(q) f.Q.value=q;
  return f};
const osc=(ctx,freq,type)=>{const o=ctx.createOscillator()
  o.frequency.value=freq;
  if(type) o.type=type;
  return o};
const noiseSrc=(ctx,secs,bright,loop)=>{
  const s=ctx.createBufferSource()
  s.buffer=noiseBuffer(ctx,secs,bright);
  s.loop=!!loop;
  return s};
const ramp=(p,v,t)=>p.exponentialRampToValueAtTime(v,t);
export function createProceduralAudio(){const A={ctx:null,mast:null,muted:false
  }
  A.unlock=()=>{if(A.ctx){if(A.ctx.state=='suspended') A.ctx.resume();
      return}
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C) return;
    A.ctx=new C();
    A.mast=gain(A.ctx,.8);
    link(A.mast,A.ctx.destination);
    ambience(A)
  };
  A.toggleMute=()=>{A.muted=!A.muted;
    if(A.mast) A.mast.gain.value=A.muted?0 :.8;
    return A.muted};
  return A
}
function noiseBuffer(ctx,secs=2,bright=false){
  const b=ctx.createBuffer(1,ctx.sampleRate*secs,ctx.sampleRate);
  const d=b.getChannelData(0)
  let last=0;
  for(let i=0;i<d.length;i++){const w=Math.random()*2-1;
    last=(last+.02*w)/1.02;
    d[i]=bright?w*.7:last*3.2}
  return b
}
function ambience(A){
  const ctx=A.ctx,g=gain(ctx,.5);
  const sea=noiseSrc(ctx,4,0,1),hum=osc(ctx,52),rain=noiseSrc(ctx,3,1,1),lfo=osc(ctx,.09)
  link(sea,filt(ctx,'bandpass',95,1.8)).connect(g).connect(A.mast);
  link(hum,gain(ctx,.035)).connect(A.mast);
  link(rain,filt(ctx,'highpass',3200)).connect(gain(ctx,.05)).connect(A.mast)
  link(lfo,gain(ctx,.18)).connect(g.gain);
  [sea,hum,rain,lfo].map(n=>n.start())
}
function tone(A,freq,dur,type='sine',vol=.2,when=0,slide=0){
  if(!A.ctx||A.muted) return;
  const t=A.ctx.currentTime+when,o=osc(A.ctx,freq,type),g=gain(A.ctx,vol)
  if(slide) ramp(o.frequency,slide,t+dur);
  ramp(g.gain,.0001,t+dur);
  if(type=='sawtooth') link(o,filt(A.ctx,'lowpass',620)).connect(g)
  else link(o,g);
  link(g,A.mast);
  o.start(t);
  o.stop(t+dur+.05)
}
function burst(A,freq,dur,vol=.25,type='bandpass',when=0){
  if(!A.ctx||A.muted) return;
  const t=A.ctx.currentTime+when,s=noiseSrc(A.ctx,.5,1)
  const f=filt(A.ctx,type,freq,2.2),g=gain(A.ctx,vol);
  ramp(g.gain,.0001,t+dur);
  link(s,f).connect(g).connect(A.mast);
  s.start(t)
  s.stop(t+dur+.05)
}
export function playBrassDetent(A){burst(A,1800,.022,.5);
  tone(A,640,.055,'triangle',.14)}
export function playKeypadTone(A){tone(A,520,.048,'sine',.16);
  tone(A,780,.048,'sine',.11);
  burst(A,2400,.03,.2)}
export function playPickup(A){tone(A,660,.14,'triangle',.14);
  tone(A,990,.2,'sine',.1,.05)}
export function playLever(A){burst(A,300,.3,.5,'lowpass');
  tone(A,98,.35,'triangle',.2,.02,73)}
export function playTideSurge(A){
  if(!A.ctx||A.muted) return;
  const t=A.ctx.currentTime,s=noiseSrc(A.ctx,2.4),f=filt(A.ctx,'lowpass',180)
  f.frequency.setValueAtTime(180,t);
  f.frequency.linearRampToValueAtTime(920,t+.8);
  f.frequency.linearRampToValueAtTime(260,t+1.8)
  const g=gain(A.ctx,.001);
  ramp(g.gain,.85,t+.5);
  ramp(g.gain,.001,t+2.1);
  link(s,f).connect(g).connect(A.mast);
  s.start(t);
  s.stop(t+2.3)
}
export function playLockVerdict(A,ok){
  if(ok){
    [330,495,660].forEach((f,i)=>tone(A,f,.5,'triangle',.16,i*.09));
    burst(A,1500,.12,.3,'bandpass',.02)}
  else tone(A,140,.4,'sawtooth',.08,0,95)
}
export function playInterkomBell(A){tone(A,1120,.42,'sine',.14);
  tone(A,1120,.42,'sine',.12,.28)}
export function playBulkhead(A){for(let i=0;i<6;i++){burst(A,220,.25,.6,'lowpass',i*.13);
    tone(A,82,.3,'triangle',.2,i*.13)}
  burst(A,500,1.6,.35,'lowpass',.8);
  tone(A,65,1.8,'sine',.18,.8,49);
  [262,392,523,784].forEach((f,i)=>tone(A,f,1.4,'triangle',.1,1.2+i*.14))
}
