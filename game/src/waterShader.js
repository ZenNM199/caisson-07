// Tidal water: teal body, shallow reflections, a white meniscus where the
// sea meets iron, and rain running down the storm glass.
import * as THREE from '../vendor/three.module.min.js';
export function createTidalWaterMaterial(foamTex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: { value: 0 }, uSurge: { value: 0 }, uLevel: { value: 0 }, uFoam: { value: foamTex } },
    vertexShader: `
      uniform float uTime; uniform float uSurge;
      varying vec2 vUv; varying float vCrest; varying vec3 vW;
      void main(){
        vUv = uv; vec3 p = position;
        float a = 0.028 * (1.0 + uSurge * 2.0); // surge triples the sea
        float w = sin(p.x*2.6 + uTime*2.1) + sin(p.y*3.7 - uTime*1.6)*0.7
                + sin((p.x+p.y)*5.3 + uTime*3.2)*0.38 + sin(p.x*11.0 - uTime*4.0)*0.16;
        p.z += w * a; vCrest = w;
        vec4 wp = modelMatrix * vec4(p,1.0); vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform float uTime; uniform float uSurge; uniform float uLevel; uniform sampler2D uFoam;
      varying vec2 vUv; varying float vCrest; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){
        vec3 deep = vec3(0.035,0.255,0.285);
        vec3 body = vec3(0.075,0.465,0.465);
        vec3 shal = vec3(0.190,0.670,0.610);
        vec3 foam = vec3(0.898,0.969,0.949);
        vec2 p = vW.xz;
        float n = noise(p*1.6 + uTime*0.22) * 0.6 + noise(p*5.0 - uTime*0.45) * 0.4;
        vec3 col = mix(deep, body, clamp(n*1.1 + vCrest*0.13, 0.0, 1.0));
        col = mix(col, shal, smoothstep(0.62, 0.96, n + vCrest*0.08) * 0.85);
        // travelling wave faces: thin lit crests, not pool blobs
        float wave = sin(p.y*7.0 + noise(p*1.3)*5.0 - uTime*1.7 + sin(p.x*2.2)*0.8);
        float wave2 = sin((p.y+p.x*0.35)*13.0 + noise(p*2.6)*6.0 - uTime*2.6);
        float brk = smoothstep(0.30,0.72,noise(p*1.1+3.0));
        col += vec3(0.35,0.55,0.52) * (smoothstep(0.93,0.998,wave)*0.34 + smoothstep(0.95,0.998,wave2)*0.24) * brk;
        col = mix(col, foam, smoothstep(0.985,1.02,wave + n*0.10) * brk * 0.55);
        // storm-window reflection: one pale broken lane off the glass
        float lane = exp(-pow(abs(p.x + 1.1 + (p.y+1.0)*0.18),2.0)*0.55);
        float broken = smoothstep(0.35,0.9,noise(vec2(p.x*6.0,p.y*2.0+uTime*0.8)));
        col += vec3(0.62,0.72,0.70) * lane * broken * 0.78;
        // sodium lamps: small amber facets in two columns
        float lamp = exp(-pow(abs(p.x - 0.35),2.0)*2.6) + exp(-pow(abs(p.x - 2.4),2.0)*2.6);
        col += vec3(0.95,0.60,0.18) * lamp * smoothstep(0.74,0.97,noise(vec2(p.x*10.0,p.y*3.0-uTime*1.6))) * 0.48;
        col += vec3(0.72,0.90,0.88) * smoothstep(0.92,1.0,noise(p*24.0 + uTime*1.5)) * 0.26;
        float bd = length((p - vec2(-0.55,0.75)) * vec2(1.0,1.35)); // rings off the gauge buoy
        col = mix(col, foam, smoothstep(0.05,0.0,abs(fract(bd*2.4 - uTime*0.4)-0.5)/2.4) * exp(-bd*1.6) * 0.6);
        // meniscus foam collar at the iron
        vec2 e = min(vUv, 1.0 - vUv);
        float edge = min(e.x * 6.4, e.y * 4.8);
        col = mix(col, deep * 1.2, smoothstep(0.12, 1.5, edge) * 0.30); // depth away from iron
        float men = smoothstep(0.19, 0.02, edge + (n-0.5)*0.10);
        // painted bubble rafts drifting two ways, not noise confetti
        float rafts = texture2D(uFoam, p*0.42 + vec2(uTime*0.006, -uTime*0.004)).r;
        float rafts2 = texture2D(uFoam, p*0.13 - vec2(uTime*0.003, uTime*0.002)).r;
        col = mix(col, foam, smoothstep(0.45, 0.95, rafts) * brk * 0.38); // foam riding the swell
        float lace = smoothstep(0.52, 0.05, edge) * smoothstep(0.10, 0.72, rafts*0.75 + rafts2*0.45);
        col = mix(col, foam, clamp(men*0.92 + lace*0.52, 0.0, 1.0));
        gl_FragColor = vec4(col, 0.94);
      }`,
  });
}
export function updateWaterUniforms(mat, t, surge, level) {
  mat.uniforms.uTime.value = t; mat.uniforms.uSurge.value = surge; mat.uniforms.uLevel.value = level;
}
export function createRainGlassMaterial(stormTex) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uStorm: { value: stormTex } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform sampler2D uStorm; varying vec2 vUv;
      float hash(float n){ return fract(sin(n)*43758.5453); }
      void main(){
        vec2 uv = vUv; float drops = 0.0;
        for (int k = 0; k < 3; k++) {
          float cols = 26.0 + float(k)*17.0;
          float col = floor(uv.x * cols);
          float speed = 0.05 + hash(col*3.1 + float(k)*19.0) * 0.13;
          float y = fract(uv.y * 1.4 + uTime*speed + hash(col + float(k)*7.0));
          vec2 c = vec2((col + 0.5 + (hash(col*7.7)-0.5)*0.5)/cols, y/1.4);
          float d = length((uv - c) * vec2(1.0, 0.42));
          drops += smoothstep(0.012, 0.002, d);
        }
        // condensation follows the squall sheet behind the glass
        float cloud = texture2D(uStorm, vec2(uv.x*0.8 + uTime*0.0016, uv.y)).g;
        float mist = (smoothstep(0.0,0.35,uv.y)*0.10 + smoothstep(1.0,0.7,uv.y)*0.06) * (0.45 + cloud);
        gl_FragColor = vec4(vec3(0.92,0.98,0.97), clamp(drops*0.45 + mist*0.6, 0.0, 0.5));
      }`,
  });
}
