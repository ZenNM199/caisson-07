import * as THREE from '../vendor/three.module.min.js';
const{ShaderMaterial}
=THREE;
const uni=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v
}
]))
export function createTidalWaterMaterial(foamTex){return new ShaderMaterial({
    transparent:true,uniforms:uni({uT:0,uS:0,uL:0,uF:foamTex}),vertexShader:`uniform float uT,uS;varying vec2 vUv;varying float vC;varying vec3 vW;void main(){vUv=uv;vec3 p=position;float a=.068*(1.+uS*2.);float w=sin(p.x*2.6+uT*2.1)+sin(p.y*3.7-uT*1.6)*.7+sin((p.x+p.y)*5.3+uT*3.2)*.38+sin(p.x*11.-uT*4.)*.16;p.z+=w*a;vC=w;vec4 wp=modelMatrix*vec4(p,1.);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader:`uniform float uT,uS,uL;uniform sampler2D uF;varying vec2 vUv;varying float vC;varying vec3 vW;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);} float ss(float a,float b,float x){return smoothstep(a,b,x);} void main(){vec3 deep=vec3(.05,.32,.33),body=vec3(.118,.494,.478);vec3 shal=vec3(.278,.769,.706),foam=vec3(.898,.969,.949);vec2 p=vW.xz;float n=noise(p*1.6+uT*.22)*.6+noise(p*5.-uT*.45)*.4;vec3 c=mix(deep,body,clamp(n*1.1+vC*.18,0.,1.));c=mix(c,shal,ss(.42,.78,n+vC*.10));float w1=sin(p.y*4.4+noise(p*1.3)*5.-uT*1.7+sin(p.x*2.2)*.8);float w2=sin((p.y+p.x*.35)*8.5+noise(p*2.6)*6.-uT*2.6);float brk=ss(.26,.68,noise(p*1.1+3.));c+=vec3(.35,.55,.52)*(ss(.72,.998,w1)*.24+ss(.80,.998,w2)*.16)*brk;
c=mix(c,foam,ss(.86,1.10,w1+n*.16)*brk*.45);c=mix(c,deep,ss(.30,1.,-w1)*.72);c=mix(c,foam,ss(.92,1.04,w2+n*.08)*brk*.38);
float lane=exp(-pow(abs(p.x+1.1+(p.y+1.)*.18),2.)*.55);float broken=ss(.35,.9,noise(vec2(p.x*6.,p.y*2.+uT*.8)));c+=vec3(.50,.62,.60)*lane*broken*.12;
float lamp=exp(-pow(abs(p.x-.35),2.)*2.6)+exp(-pow(abs(p.x-2.4),2.)*2.6);c+=vec3(.95,.60,.18)*lamp*ss(.74,.97,noise(vec2(p.x*10.,p.y*3.-uT*1.6)))*.30;
c+=vec3(.72,.90,.88)*ss(.92,1.,noise(p*24.+uT*1.5))*.26;float bd=length((p-vec2(-.30,.75))*vec2(1.,1.35));c=mix(c,foam,ss(.05,0.,abs(fract(bd*2.4-uT*.4)-.5)/2.4)*exp(-bd*1.6)*.6);
vec2 e=min(vUv,1.-vUv);float edge=min(e.x*6.4,e.y*4.8);c=mix(c,deep*1.15,ss(.10,1.6,edge)*.38);c=mix(c,deep,ss(.55,0.,edge)*ss(.55,0.,min(e.x*6.4,e.y*4.8)+abs(e.x-e.y))*.35);
float men=ss(.58,.02,edge+(n-.5)*.34);float r1=texture2D(uF,p*.42+vec2(uT*.006,-uT*.004)).r;float r2=texture2D(uF,p*.13-vec2(uT*.003,uT*.002)).r;
c=mix(c,foam,ss(.48,.98,r1)*brk*.35);float lace=ss(.55,.06,edge)*ss(.06,.66,r1*.75+r2*.45);c=mix(c,foam,clamp(men*.82+lace*.50,0.,1.));
vec2 q=abs(vUv-.5)*vec2(6.38,4.78)-vec2(2.64,1.84);float cd=length(max(q,0.))+min(max(q.x,q.y),0.)-.55;gl_FragColor=vec4(c,.94*(1.-ss(.02,.20,cd)*.9));
}`
  })
}
export function updateWaterUniforms(material,t,surge,level){const u=material.uniforms;
  u.uT.value=t;
  u.uS.value=surge;
  u.uL.value=level
}
export function createRainGlassMaterial(stormTex){
  return new ShaderMaterial({transparent:true,depthWrite:false,uniforms:uni({
      uT:0,uSt:stormTex}),vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uT;uniform sampler2D uSt;varying vec2 vUv;float hash(float n){return fract(sin(n)*43758.5453);} void main(){vec2 uv=vUv;float drops=0.;for(int k=0;k<3;k++){float cols=26.+float(k)*17.,col=floor(uv.x*cols);float speed=.05+hash(col*3.1+float(k)*19.)*.13;float y=fract(uv.y*1.4+uT*speed+hash(col+float(k)*7.));vec2 c=vec2((col+.5+(hash(col*7.7)-.5)*.5)/cols,y/1.4);drops+=smoothstep(.020,.003,length((uv-c)*vec2(1.,.42)));} float cloud=texture2D(uSt,vec2(uv.x*.8+uT*.0016,uv.y)).g;float mist=(smoothstep(0.,.35,uv.y)*.10+smoothstep(1.,.7,uv.y)*.06)*(.45+cloud);gl_FragColor=vec4(vec3(.92,.98,.97),clamp(drops*.80+mist*.7,0.,.68));}`
  })
}
