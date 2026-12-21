// The chamber itself: riveted split-level caisson, three lock assemblies
// plumbed together in copper, and the storm sea living beyond the glass.
import * as THREE from '../vendor/three.module.min.js';
import { P, canvasTexture, paintStormSea, drawTidePilasterTexture, paintSluiceDial,
  paintManometer, drawTideChartMatrix, drawBarographPaper, paintFloorPlate,
  paintKeypadFace, paintHatchFace, paintSign, paintLogbook, paintWallChart,
  brassDisc, text, plate, wear } from './textureAtlas.js';
import { createTidalWaterMaterial, createRainGlassMaterial } from './waterShader.js';
import { computeBuoyElevation } from './tideSimulation.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function mat(color, rough = .82, metal = .18, map = null) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map });
}
function basic(map, transparent = false) {
  return new THREE.MeshBasicMaterial({ map, transparent });
}
function box(parent, w, h, d, m, x, y, z, ry = 0) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true;
  parent.add(o); return o;
}
function cyl(parent, r1, r2, h, m, x, y, z, seg = 20) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
}
function pipe(parent, a, b, r, m) {
  const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), m);
  o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
  o.castShadow = true; parent.add(o);
  for (const p of [a, b]) { const j = new THREE.Mesh(new THREE.SphereGeometry(r * 1.45, 14, 10), m);
    j.position.set(...p); parent.add(j); }
  return o;
}
function plane(parent, w, h, m, x, y, z, ry = 0, rx = 0) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, 0); parent.add(o); return o;
}
function dynTexture(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { c, g: c.getContext('2d'), t, w, h };
}

export function buildCaissonArchitecture(scene, tex, refs) {
  const g = new THREE.Group(); scene.add(g);
  const steel = mat('#39565a', .62, .45, tex.steel);
  const darkSteel = mat('#263B3E', .6, .5);
  const iron = mat('#1d3236', .55, .55);
  const brass = mat('#C99944', .34, .85);
  const copper = mat('#a96a3f', .38, .85);
  const verd = mat('#4C9A86', .5, .4);
  const rust = mat('#C94B34', .7, .25);
  refs.mats = { steel, darkSteel, iron, brass, copper, verd, rust };

  const backTex = canvasTexture(2048, 1280, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#5f716c'); gr.addColorStop(.32, '#a89d84');
    gr.addColorStop(.60, '#77826f'); gr.addColorStop(1, '#263f42');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(38,59,62,.45)'; c.lineWidth = 3;
    for (let y = 0; y < h * .66; y += 92) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      for (let x = (y / 92 % 2) * 140; x < w; x += 280) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 92); c.stroke(); } }
    for (let y = h * .66; y < h; y += 64) for (let x = 0; x < w; x += 64) {
      const cols = ['#1f5a5e', '#276b66', '#1a4a52', '#2c7568', '#c8c2b0'];
      c.fillStyle = cols[Math.floor(Math.abs(Math.sin(x * 12.9 + y * 7.7)) * 4.4)];
      c.beginPath(); c.roundRect(x + 3, y + 3, 58, 58, 7); c.fill();
      c.fillStyle = 'rgba(229,247,242,.20)'; c.fillRect(x + 6, y + 6, 52, 14);
    }
    c.fillStyle = '#C99944'; c.fillRect(0, h * .655, w, 10);
    c.fillStyle = '#263B3E'; c.fillRect(0, h * .64, w, 14);
    for (const [fy, col] of [[.60, 'rgba(201,75,52,.75)'], [.76, 'rgba(76,154,134,.8)'], [.88, 'rgba(16,27,30,.7)']]) {
      c.strokeStyle = col; c.lineWidth = 7; c.beginPath();
      for (let x = 0; x <= w; x += 16) { const y = h * fy + Math.sin(x / 90) * 6;
        x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    }
    for (let x = 60; x < w; x += 342) { // riveted steel columns + wet shadows
      c.fillStyle = 'rgba(20,36,40,.55)'; c.fillRect(x + 26, 0, 34, h);
      c.fillStyle = '#2c4447'; c.fillRect(x, 0, 30, h);
      c.fillStyle = 'rgba(201,153,68,.7)'; c.fillRect(x + 30, 0, 4, h);
      for (let y = 30; y < h; y += 64) { c.fillStyle = '#9db8b0';
        c.beginPath(); c.arc(x + 15, y, 6, 0, 7); c.fill(); } }
    for (let i = 0; i < 70; i++) { const x = (i * 173) % w; // rust + salt weep
      c.fillStyle = i % 3 ? 'rgba(38,70,70,.20)' : 'rgba(160,80,50,.18)';
      c.fillRect(x, (i * 97) % 500, 4 + i % 12, 180 + (i * 53) % 520); }
    wear(c, w, h, 900);
  });
  plane(g, 14, 8.8, basic(backTex), 0, 4.4, -5.5);
  const sideTex = tex.steel;
  const sideM = mat('#97ada6', .7, .3, sideTex);
  plane(g, 11, 8.8, sideM, -7, 4.4, 0, Math.PI / 2);
  plane(g, 11, 8.8, sideM, 7, 4.4, 0, -Math.PI / 2);
  const ceil = plane(g, 14, 11, mat('#2c4447', .8, .3, tex.steel), 0, 8.8, 0);
  ceil.rotation.x = Math.PI / 2;
  for (const z of [-5.2, -2.6, 0, 2.6, 5.0]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(7.6, .13, 10, 42, Math.PI), iron);
    rib.position.set(0, 2.2, z); rib.scale.y = .88; g.add(rib);
    const rib2 = new THREE.Mesh(new THREE.TorusGeometry(7.6, .05, 8, 42, Math.PI), brass);
    rib2.position.set(0, 2.2, z + .18); rib2.scale.y = .88; g.add(rib2);
  }
  for (const x of [-6.8, -3.4, 3.4, 6.8]) pipe(g, [x, 8.55, -5.4], [x, 8.55, 5.2], .07, copper);

  const floorTex = tex.floorplate;
  const floorM = mat('#8a9d90', .55, .5, floorTex);
  const base = plane(g, 14, 11, mat('#33504f', .8, .2, tex.tile), 0, 0, 0); base.rotation.x = -Math.PI / 2;
  const wellFloor = plane(g, 6.4, 4.8, floorM, 0, .02, 1.2); wellFloor.rotation.x = -Math.PI / 2;
  refs.floorPlate = plane(g, 3.4, 1.55, basic(canvasTexture(1024, 470, paintFloorPlate)), 0, .06, 1.15);
  refs.floorPlate.rotation.x = -Math.PI / 2;
  const wellM = basic(canvasTexture(1024, 360, (c, w, h) => {
    c.fillStyle = '#1d3236'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 45) for (let x = 0; x < w; x += 64) {
      c.fillStyle = ['#243f42','#2c4a4a','#1f3a3e','#33524c'][Math.floor(Math.abs(Math.sin(x*9.1+y*5.3))*3.9)];
      c.beginPath(); c.roundRect(x+3, y+3, 58, 39, 6); c.fill();
      c.fillStyle = 'rgba(185,207,201,.14)'; c.fillRect(x+6, y+6, 52, 9); }
    const gr = c.createLinearGradient(0, 0, 0, h); // wet sheen deepening down
    gr.addColorStop(0, 'rgba(220,231,225,.16)'); gr.addColorStop(1, 'rgba(10,40,46,.62)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (const [fy, col, lw] of [[.18,'rgba(201,75,52,.95)',9],[.52,'rgba(229,247,242,.95)',8],[.80,'rgba(76,200,180,.8)',6]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); // old tide lines + foam scum
      for (let x = 0; x <= w; x += 12) { const y = h*fy + Math.sin(x/70+fy*9)*5; x ? c.lineTo(x,y) : c.moveTo(x,y); } c.stroke(); }
    for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(229,247,242,${.3+((i*37)%10)/16})`;
      c.beginPath(); c.arc((i*167)%w, h*.5+((i*53)%40)-8, 2+(i%5), 0, 7); c.fill(); }
  }));
  box(g, 6.7, 2.2, .28, wellM, 0, 1.1, -1.32); box(g, 6.7, 2.2, .28, wellM, 0, 1.1, 3.72);
  box(g, .28, 2.2, 5.3, wellM, -3.32, 1.1, 1.2); box(g, .28, 2.2, 5.3, wellM, 3.32, 1.1, 1.2);
  for (const [w, d, x, z] of [[6.9, .42, 0, -1.32], [6.9, .42, 0, 3.72], [.42, 5.5, -3.32, 1.2], [.42, 5.5, 3.32, 1.2]])
    box(g, w, .12, d, brass, x, 2.26, z);
  box(g, 3.7, .18, 8.6, floorM, -5.15, 2.2, .4);
  box(g, 3.7, .18, 8.6, floorM, 5.15, 2.2, .4);
  box(g, 7.0, .18, 2.2, floorM, 0, 2.2, 4.7);
  box(g, 14, .18, 1.5, floorM, 0, 2.2, -2.0);
  box(g, 5.6, .2, 2.2, floorM, 0, 3.4, -4.4);
  box(g, 5.6, .14, .18, brass, 0, 3.42, -2.62);
  for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) cyl(g, .07, .09, 3.4, iron, x, 1.7, -2.75);
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) {
    cyl(g, .08, .1, 2.2, iron, sx * 3.7, 1.1, -2.4 + i * 1.7);
    pipe(g, [sx * 3.7, .6, -2.4 + i * 1.7], [sx * 4.6, 2.1, -2.4 + i * 1.7], .045, iron);
  }
  for (let i = 0; i < 7; i++) box(g, .07, .03, 2.1, brass, -2.4 + i * .8, 3.52, -4.4); // balcony tread strips
  for (const x of [-2.45, 2.45]) { cyl(g, .11, .14, .55, iron, x, 3.78, -2.95);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), brass);
    cap.position.set(x, 4.08, -2.95); g.add(cap); }
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      box(g, 1.15, .09, .42, i % 2 ? floorM : darkSteel, sx * 3.35, 2.38 + i * .19, -1.55 - i * .30);
      box(g, 1.15, .05, .06, brass, sx * 3.35, 2.44 + i * .19, -1.36 - i * .30);
    }
    pipe(g, [sx * 2.82, 3.25, -1.3], [sx * 2.82, 4.35, -3.2], .045, brass);
    pipe(g, [sx * 3.88, 3.25, -1.3], [sx * 3.88, 4.35, -3.2], .045, brass);
    for (let i = 0; i < 4; i++) cyl(g, .035, .035, .95, iron, sx * 2.82, 2.8 + i * .3, -1.4 - i * .55);
  }
  const rail = (a, b, h = .92) => {
    pipe(g, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], .045, brass);
    pipe(g, [a[0], a[1] + h * .55, a[2]], [b[0], b[1] + h * .55, b[2]], .028, iron);
    const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .8));
    for (let i = 0; i <= n; i++) cyl(g, .032, .032, h, iron,
      a[0] + (b[0] - a[0]) * i / n, a[1] + h / 2, a[2] + (b[2] - a[2]) * i / n);
  };
  rail([-3.45, 2.3, .1], [-3.45, 2.3, 3.6]); // staff gate open at the back
  rail([3.45, 2.3, -1.2], [3.45, 2.3, 3.6]);
  rail([-3.45, 2.3, 3.85], [-1.5, 2.3, 3.85], .8);
  rail([1.5, 2.3, 3.85], [3.45, 2.3, 3.85], .8);
  rail([-2.8, 3.5, -2.65], [-2.8, 3.5, -4.6], .85); // balcony sides only:
  rail([2.8, 3.5, -2.65], [2.8, 3.5, -4.6], .85);  // no rail crosses the door

  pipe(g, [-5.6, 2.55, -.6], [-5.6, 2.55, -4.9], .11, copper);
  pipe(g, [-5.6, 2.55, -4.9], [5.4, 2.55, -5.15], .11, copper);
  pipe(g, [-5.35, 2.85, -.6], [-5.35, 2.85, -4.9], .07, verd);
  pipe(g, [-5.35, 2.85, -4.9], [5.4, 2.85, -5.15], .07, verd);
  pipe(g, [0, 2.55, -5.1], [0, 3.6, -5.15], .13, copper);
  pipe(g, [5.4, 2.55, -5.15], [5.9, 2.55, -2.2], .09, copper);
  pipe(g, [-6.7, 7.6, -5.2], [6.7, 7.6, -5.2], .09, copper);
  pipe(g, [-6.7, 7.25, -5.2], [6.7, 7.25, -5.2], .06, brass);
  for (const x of [-6.2, -2.0, 2.2, 6.2]) {
    cyl(g, .16, .16, .3, brass, x, 2.55, -5.12).rotation.z = Math.PI / 2;
    const vw = new THREE.Mesh(new THREE.TorusGeometry(.22, .035, 8, 22), rust);
    vw.position.set(x, 3.0, -5.05); g.add(vw);
    cyl(g, .035, .035, .3, brass, x, 2.8, -5.08);
  }
  refs.lampGlows = [];
  for (const [x, z] of [[-3.6, .6], [0, -1.4], [3.6, .6], [-5.4, -3.4], [5.4, -3.4]]) {
    cyl(g, .02, .02, 1.5, iron, x, 8.05, z);
    const shade = cyl(g, .09, .42, .34, mat('#1f4a4a', .4, .6), x, 7.2, z, 24);
    shade.material.side = THREE.DoubleSide;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.15, 18, 14),
      new THREE.MeshBasicMaterial({ color: '#ffd98a' }));
    bulb.position.set(x, 7.02, z); g.add(bulb);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({
      map: canvasTexture(128, 128, (c) => { const r = c.createRadialGradient(64, 64, 2, 64, 64, 64);
        r.addColorStop(0, 'rgba(255,205,110,.9)'); r.addColorStop(1, 'rgba(255,180,80,0)');
        c.fillStyle = r; c.fillRect(0, 0, 128, 128); }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    spr.scale.set(1.9, 1.9, 1); spr.position.set(x, 7.02, z); g.add(spr); refs.lampGlows.push(spr);
    const pt = new THREE.PointLight('#F2A93B', 14, 11, 1.7); pt.position.set(x, 6.9, z); g.add(pt);
  }
  plane(g, 1.5, .8, basic(canvasTexture(512, 280, (c, w, h) =>
    paintSign(c, w, h, [['DANGER', 86, P.rust], ['HIGH WATER 3.0M', 52, P.chalk]]))), -6.9, 5.6, 2.2, Math.PI / 2);
  return g;
}

export function buildExteriorStormSea(scene, tex, refs) {
  const g = new THREE.Group(); scene.add(g);
  const { iron, brass, copper } = refs.mats;
  const shape = new THREE.Shape();
  shape.moveTo(-2.1, -2.7); shape.lineTo(-2.1, .6);
  shape.absarc(0, .6, 2.1, Math.PI, 0, true);
  shape.lineTo(2.1, -2.7); shape.closePath();
  refs.seaTex = dynTexture(1024, 1320);
  paintStormSea(refs.seaTex.g, 1024, 1320, 0); // beam is live geometry, not paint refs.seaTex.t.needsUpdate = true;
  const geo = new THREE.ShapeGeometry(shape, 28);
  { const uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 2.1) / 4.2, (pos.getY(i) + 2.7) / 5.4); }
  const sea = new THREE.Mesh(geo, basic(refs.seaTex.t));
  sea.position.set(-3.5, 5.1, -5.44); g.add(sea);
  refs.rainMat = createRainGlassMaterial();
  const rain = new THREE.Mesh(geo.clone(), refs.rainMat);
  rain.position.set(-3.5, 5.1, -5.36); g.add(rain);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.16, .11, 10, 36, Math.PI), iron);
  arch.position.set(-3.5, 5.7, -5.32); g.add(arch);
  const arch2 = new THREE.Mesh(new THREE.TorusGeometry(2.16, .045, 8, 36, Math.PI), brass);
  arch2.position.set(-3.5, 5.7, -5.2); g.add(arch2);
  box(g, .2, 3.4, .16, iron, -5.65, 4.05, -5.32); box(g, .2, 3.4, .16, iron, -1.35, 4.05, -5.32);
  box(g, 4.7, .2, .34, iron, -3.5, 2.36, -5.28); box(g, 4.7, .07, .4, brass, -3.5, 2.5, -5.28);
  for (const dx of [-1.98, 1.98]) box(g, .07, 3.6, .07, iron, -3.5 + dx, 4.3, -5.3); // edge posts only
  box(g, 4.2, .06, .07, iron, -3.5, 3.05, -5.3);
  for (const [x, y, r] of [[5.95, 6.7, .58], [-6.45, 7.6, .45]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .09, 10, 30), brass);
    ring.position.set(x, y, -5.34); g.add(ring);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 30),
      basic(canvasTexture(256, 256, (c, w, h) => {
        const gr = c.createRadialGradient(90, 70, 10, 128, 128, 150);
        gr.addColorStop(0, '#b9e2d4'); gr.addColorStop(.5, '#2c7a72'); gr.addColorStop(1, '#10333a');
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(229,247,242,.8)'; c.lineWidth = 4;
        for (let i = 0; i < 9; i++) { c.beginPath();
          for (let s = 0; s <= 16; s++) { const px = s * 16, py = 60 + i * 22 + Math.sin(s + i) * 7;
            s ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
      })));
    glass.position.set(x, y, -5.4); g.add(glass);
  }
  refs.beacon = new THREE.Sprite(new THREE.SpriteMaterial({
    map: canvasTexture(128, 128, (c) => { const r = c.createRadialGradient(64, 64, 2, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,235,180,1)'); r.addColorStop(.35, 'rgba(242,169,59,.55)'); r.addColorStop(1, 'rgba(242,169,59,0)');
      c.fillStyle = r; c.fillRect(0, 0, 128, 128); }),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  refs.beacon.position.set(-2.07, 6.80, -5.22); g.add(refs.beacon); // IN the scene, in the lamp room
  refs.beaconBeam = plane(g, 3.9, 1.2, new THREE.MeshBasicMaterial({ transparent: true,
    depthWrite: false, side: THREE.DoubleSide,
    map: canvasTexture(256, 96, (c) => { const r = c.createLinearGradient(256, 0, 0, 0);
      r.addColorStop(0, 'rgba(230,120,20,.95)'); r.addColorStop(.55, 'rgba(242,150,40,.55)'); r.addColorStop(1, 'rgba(242,169,59,0)');
      c.fillStyle = r; c.beginPath(); c.moveTo(256, 48); c.lineTo(0, 2); c.lineTo(0, 94); c.fill(); }) }),
    -3.95, 6.72, -5.24); refs.beaconBeam.rotation.z = .06;
  return g;
}

function gaugeCluster(g, refs, x, y, z, ry) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; g.add(grp);
  box(grp, 1.5, 1.05, .14, refs.mats.darkSteel, 0, 0, 0);
  const face = canvasTexture(640, 450, (c, w, h) => {
    plate(c, 4, 4, w - 8, h - 8, '#24383c');
    text(c, 'PIPE PRESSURE', w / 2, 36, 34, P.amber, 'center', 'Oswald', 700, 3);
    [[120, 170, 86, .7, 'WELL'], [320, 155, 104, .45, 'SEA'], [520, 170, 86, .85, 'SEAL'],
     [200, 360, 62, .3, 'AIR'], [440, 360, 62, .62, 'PUMP']].forEach(([cx, cy, r, f, lab]) => {
      brassDisc(c, cx, cy, r, '#efe4c8');
      for (let i = 0; i <= 10; i++) { const a = Math.PI * .75 + i / 10 * Math.PI * 1.5;
        c.strokeStyle = i > 7 ? P.rust : P.steel; c.lineWidth = 4; c.beginPath();
        c.moveTo(cx + Math.cos(a) * r * .66, cy + Math.sin(a) * r * .66);
        c.lineTo(cx + Math.cos(a) * r * .79, cy + Math.sin(a) * r * .79); c.stroke(); }
      const a = Math.PI * .75 + f * Math.PI * 1.5;
      c.strokeStyle = P.rust; c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy);
      c.lineTo(cx + Math.cos(a) * r * .72, cy + Math.sin(a) * r * .72); c.stroke();
      c.fillStyle = P.ink; c.beginPath(); c.arc(cx, cy, 10, 0, 7); c.fill();
      text(c, lab, cx, cy + r * .52, 24, P.shade, 'center', 'Oswald', 700, 2);
    });
  });
  plane(grp, 1.44, 1.0, basic(face), 0, 0, .085);
  return grp;
}

export function buildLockAssemblies(scene, tex, refs, state) {
  const g = new THREE.Group(); scene.add(g);
  const { iron, brass, copper, verd, rust, darkSteel } = refs.mats;
  const woodM = mat('#a87c52', .75, .05, tex.wood);

  // ---- LOCK 1 sluice: pedestal, huge wheel, dial, lever, sight tube
  const sluice = new THREE.Group(); sluice.position.set(-5.35, 2.3, .55); sluice.rotation.y = .42; g.add(sluice);
  box(sluice, 1.25, .22, .95, iron, 0, .11, 0);
  const body = box(sluice, 1.05, 1.5, .62, mat('#2e5a58', .5, .5, tex.steel), 0, .95, -.12);
  body.rotation.x = -.06;
  cyl(sluice, .30, .36, .5, copper, 0, .35, -.35);
  refs.dialTex = dynTexture(512, 512);
  paintSluiceDial(refs.dialTex.g, 512, 512, state.dialNotch); refs.dialTex.t.needsUpdate = true;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(.52, 36), basic(refs.dialTex.t, true));
  dial.position.set(-.08, 1.55, .24); sluice.add(dial);
  refs.valveWheel = new THREE.Group(); refs.valveWheel.position.set(-.08, 1.55, .42); sluice.add(refs.valveWheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.62, .055, 12, 40), rust); refs.valveWheel.add(rim);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(.62, .022, 8, 40), brass); rim2.position.z = .05; refs.valveWheel.add(rim2);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2;
    const sp = cyl(refs.valveWheel, .035, .035, .60, rust, Math.cos(a) * .31, Math.sin(a) * .31, 0);
    sp.rotation.z = a - Math.PI / 2;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.075, 14, 10), brass);
    knob.position.set(Math.cos(a) * .62, Math.sin(a) * .62, .09); refs.valveWheel.add(knob); }
  cyl(refs.valveWheel, .13, .13, .18, brass, 0, 0, 0).rotation.x = Math.PI / 2;
  refs.lever = new THREE.Group(); refs.lever.position.set(.62, .55, .25); sluice.add(refs.lever);
  const la = cyl(refs.lever, .035, .045, 1.05, brass, 0, .5, 0); la.rotation.z = -.18;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.13, 18, 14), mat('#C94B34', .3, .2));
  ball.position.set(-.19, 1.02, 0); refs.lever.add(ball);
  box(sluice, .2, .5, .3, iron, .62, .35, .25);
  plane(sluice, 1.05, .3, basic(canvasTexture(640, 190, (c, w, h) =>
    paintSign(c, w, h, [['LOCK 1 · SLUICE', 72, P.amber]]))), 0, 2.32, .1);
  pipe(g, [-5.6, 2.6, .1], [-5.6, 2.55, -.6], .12, copper);
  pipe(g, [-5.0, 2.4, .9], [-3.6, 1.2, 1.2], .10, copper);

  // tide staff standing IN the well, true scale, + glass sight tube beside it
  const pil = new THREE.Group(); pil.position.set(-2.52, 0, -0.92); pil.rotation.y = .08; g.add(pil);
  for (const dx of [-.47, .47]) cyl(pil, .045, .055, 3.8, iron, dx, 1.8, -.08);
  box(pil, .9, 3.72, .09, darkSteel, 0, 1.725, -.05);
  plane(pil, .84, 3.65, basic(canvasTexture(420, 1680, drawTidePilasterTexture)), 0, 1.725, .005);
  box(pil, 1.04, .11, .28, brass, 0, 3.62, 0);
  const tube = cyl(pil, .085, .085, 3.3, new THREE.MeshPhysicalMaterial({
    color: '#cfe8de', transparent: true, opacity: .30, roughness: .1, metalness: 0 }), .60, 1.65, .06, 18);
  refs.sightFill = cyl(pil, .068, .068, 1, new THREE.MeshBasicMaterial({ color: '#1E7E7A' }), .60, .5, .06, 14);
  cyl(pil, .13, .15, .2, brass, .60, .02, .06); cyl(pil, .13, .11, .2, brass, .60, 3.36, .06);
  refs.sightBuoy = new THREE.Mesh(new THREE.SphereGeometry(.1, 14, 10), rust);
  refs.sightBuoy.position.set(.60, .1, .06); pil.add(refs.sightBuoy);
  pipe(g, [-2.42, .25, -1.02], [-3.6, .25, -.6], .06, copper); // communicating leg to the well
  gaugeCluster(g, refs, -6.75, 4.5, -.6, Math.PI / 2.4);

  const desk = new THREE.Group(); desk.position.set(5.0, 2.3, 2.85); desk.rotation.y = -.55; g.add(desk);
  box(desk, 2.3, .12, 1.1, woodM, 0, .92, 0);
  box(desk, 2.15, .72, .95, mat('#4a5d57', .6, .3, tex.steel), 0, .48, -.04);
  for (const dx of [-.72, 0, .72]) {
    box(desk, .6, .5, .05, darkSteel, dx, .5, .46);
    const hnd = new THREE.Mesh(new THREE.TorusGeometry(.09, .02, 8, 18, Math.PI), brass);
    hnd.position.set(dx, .5, .52); hnd.rotation.z = Math.PI; desk.add(hnd);
  }
  refs.drawer = box(desk, .62, .16, .7, woodM, .72, .78, .45); refs.drawer.visible = false;
  const log = plane(desk, 1.05, .72, basic(canvasTexture(760, 520, paintLogbook)), -.42, 1.0, .08);
  log.rotation.x = -Math.PI / 2 + .12; log.rotation.z = .08;
  const bal = new THREE.Group(); bal.position.set(.02, .98, -.20); bal.rotation.y = .55; bal.scale.setScalar(1.02); desk.add(bal);
  cyl(bal, .20, .26, .08, brass, 0, .04, 0); cyl(bal, .028, .028, .78, brass, 0, .42, 0);
  refs.balanceBeam = new THREE.Group(); refs.balanceBeam.position.set(0, .82, 0); bal.add(refs.balanceBeam);
  const beam = cyl(refs.balanceBeam, .022, .022, 1.05, brass, 0, 0, 0); beam.rotation.z = Math.PI / 2;
  const fin = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), brass);
  fin.position.y = .12; refs.balanceBeam.add(fin);
  for (const sx of [-1, 1]) {
    for (const a of [-.5, .5]) pipe(refs.balanceBeam, [sx * .5, 0, 0], [sx * .5 + a * .18, -.30, a * .1], .008, brass);
    const pan = cyl(refs.balanceBeam, .25, .13, .07, brass, sx * .5, -.34, 0, 24);
    pan.material = brass;
  }
  refs.deskWeight = cyl(bal, .09, .11, .16, darkSteel, .5, .55, 0); refs.deskWeight.visible = false;
  cyl(desk, .13, .17, .06, brass, -1.02, 1.0, .38); // lamp low, front corner: keypad stays clear
  pipe(desk, [-1.02, 1.0, .38], [-.92, 1.34, .30], .024, brass);
  const dshade = cyl(desk, .055, .20, .19, mat('#1f6a58', .35, .5), -.88, 1.38, .28, 22);
  dshade.rotation.z = .5;
  const dbulb = new THREE.Mesh(new THREE.SphereGeometry(.075, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffe0a0' }));
  dbulb.position.set(-.83, 1.32, .27); desk.add(dbulb);
  const dpt = new THREE.PointLight('#F2A93B', 7, 6, 1.8); dpt.position.set(-.8, 1.4, .3); desk.add(dpt);
  cyl(desk, .07, .06, .13, mat('#C94B34', .4, .1), .15, 1.05, .38);
  for (let i = 0; i < 3; i++) { const roll = cyl(desk, .05, .05, .95, mat('#e3d9bd', .9, 0), .35 + i * .11, 1.03 + (i === 1 ? .07 : 0), -.42);
    roll.rotation.z = Math.PI / 2; roll.rotation.y = .15; }
  refs.crankPin3d = new THREE.Group(); refs.crankPin3d.position.set(-.05, 1.06, .35); desk.add(refs.crankPin3d);
  const pinShaft = cyl(refs.crankPin3d, .035, .035, .42, brass, 0, 0, 0); pinShaft.rotation.z = Math.PI / 2.3;
  box(refs.crankPin3d, .11, .11, .11, brass, .17, .08, 0);
  const stool = new THREE.Group(); stool.position.set(4.2, 2.3, 2.9); g.add(stool);
  cyl(stool, .34, .34, .08, woodM, 0, .68, 0, 22);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4;
    pipe(stool, [Math.cos(a) * .26, .64, Math.sin(a) * .26], [Math.cos(a) * .34, 0, Math.sin(a) * .34], .03, iron); }

  // ---- LOCK 2 telegraph cabinet + specimen manometer, east wall
  const tel = new THREE.Group(); tel.position.set(5.75, 2.3, -2.35); tel.rotation.y = -.42; tel.scale.setScalar(1.12); g.add(tel);
  box(tel, 1.15, 2.5, .5, mat('#2e4a4c', .5, .5, tex.steel), 0, 1.25, -.1);
  refs.keypadTex = dynTexture(560, 860);
  const kface = plane(tel, 1.02, 1.56, basic(refs.keypadTex.t), 0, 1.62, .17);
  refs.keyMeshes = {};
  const keys = ['1','2','3','4','5','6','7','8','9','CLR','0','SEND'];
  keys.forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const key = cyl(tel, .105, .12, .07, k === 'SEND' ? mat('#1f7a5e', .35, .5) : brass,
      -.30 + col * .30, 1.74 - row * .26, .22, 20);
    key.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.CircleGeometry(.095, 20),
      basic(canvasTexture(128, 128, (c) => {
        c.fillStyle = k === 'SEND' ? '#14503e' : '#efe4c8'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
        c.strokeStyle = '#7D5D27'; c.lineWidth = 5; c.stroke();
        text(c, k, 64, 68, k.length > 1 ? 34 : 68, k === 'SEND' ? '#9fd3c2' : '#263B3E', 'center', 'IBM Plex Mono');
      })));
    cap.position.set(-.30 + col * .30, 1.74 - row * .26, .265); tel.add(cap);
    refs.keyMeshes[k] = key;
  });
  refs.relayDoor = box(tel, .86, .52, .06, darkSteel, 0, .34, .18);
  plane(tel, .8, .2, basic(canvasTexture(512, 130, (c, w, h) =>
    paintSign(c, w, h, [['RELAY BOX', 62, P.chalk]]))), 0, .68, .2);
  box(tel, .5, .1, .3, woodM, -.85, 1.0, .1);
  cyl(tel, .05, .05, .22, copper, -.98, 1.18, .1); cyl(tel, .05, .05, .22, copper, -.82, 1.18, .1);
  pipe(tel, [-1.05, 1.3, .1], [-.65, 1.42, .1], .02, brass);
  const man = new THREE.Group(); man.position.set(4.72, 4.72, -5.15); man.rotation.y = -.06; man.scale.setScalar(1.18); g.add(man);
  box(man, 1.25, 1.7, .34, mat('#33504f', .5, .5, tex.steel), 0, 0, -.08);
  refs.manoTex = dynTexture(560, 760);
  plane(man, 1.14, 1.55, basic(refs.manoTex.t), 0, 0, .12);
  pipe(g, [6.0, 2.7, -3.6], [5.9, 2.55, -2.2], .08, copper);
  gaugeCluster(g, refs, 6.8, 5.6, .4, -Math.PI / 2.3);

  const chart = plane(g, 2.3, 1.6, basic(canvasTexture(1024, 710, paintWallChart)), 3.05, 6.55, -5.36);
  box(g, 2.44, 1.74, .08, mat('#4a3a22', .7, .1), 3.05, 6.55, -5.44);
  refs.matrixTex = dynTexture(640, 560);
  box(g, 1.34, 1.2, .1, mat('#4a3a22', .7, .1), 3.15, 4.55, -5.42);
  plane(g, 1.26, 1.12, basic(refs.matrixTex.t), 3.15, 4.55, -5.35);
  const baro = new THREE.Group(); baro.position.set(-6.05, 3.7, -3.85); baro.rotation.y = .62; g.add(baro);
  box(baro, 1.05, .14, .6, woodM, 0, -.62, 0);
  for (const dx of [-.45, .45]) box(baro, .09, 1.15, .5, woodM, dx, -1.2, 0);
  box(baro, 1.0, 1.18, .42, mat('#4a3a22', .65, .15, tex.wood), 0, 0, -.06);
  refs.baroTex = dynTexture(540, 640);
  plane(baro, .92, 1.09, basic(refs.baroTex.t), 0, 0, .17);

  // ---- LOCK 3 bulkhead: frame, door on a hinge, wheel, three lamps
  const bh = new THREE.Group(); bh.position.set(.35, 4.95, -5.3); g.add(bh);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1.58, .17, 14, 48), iron); bh.add(frame);
  const frame2 = new THREE.Mesh(new THREE.TorusGeometry(1.58, .06, 10, 48), brass);
  frame2.position.z = .14; bh.add(frame2);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2;
    const b = cyl(bh, .065, .065, .14, brass, Math.cos(a) * 1.58, Math.sin(a) * 1.58, .16, 10);
    b.rotation.x = Math.PI / 2; }
  const beyond = new THREE.Mesh(new THREE.CircleGeometry(1.52, 44),
    basic(canvasTexture(760, 760, (c, w, h) => {
      paintStormSea(c, w, h, 0, false);
      const gr = c.createRadialGradient(w * .62, h * .30, 30, w / 2, h / 2, w * .66);
      gr.addColorStop(0, 'rgba(255,242,205,.9)'); gr.addColorStop(1, 'rgba(255,242,205,0)');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2c4447'; c.beginPath(); // cliff face the caisson is cut into
      c.moveTo(w * .52, h); c.lineTo(w * .60, h * .55); c.lineTo(w * .72, h * .22);
      c.lineTo(w, 0); c.lineTo(w, h); c.fill();
      c.fillStyle = 'rgba(185,207,201,.35)';
      for (let i = 0; i < 26; i++) c.fillRect(w * .62 + (i * 67) % (w * .34), (i * 113) % h, 26 + i % 40, 5);
      c.fillStyle = '#1d3236'; c.fillRect(w * .18, h * .88, w * .64, h * .12); // stone sill platform
      c.fillStyle = '#C99944'; c.fillRect(w * .18, h * .88, w * .64, 7);
      c.fillStyle = '#101B1E';
      c.fillRect(w * .56, h * .06, 17, h * .84); c.fillRect(w * .73, h * .06, 17, h * .84);
      for (let i = 0; i < 12; i++) { c.fillStyle = '#C99944';
        c.fillRect(w * .56, h * (.10 + i * .068), w * .19, 11); }
      for (let i = 0; i < 5; i++) { c.fillStyle = '#101B1E'; // wall ties
        c.fillRect(w * .73, h * (.16 + i * .17), w * .09, 8); }
    })));
  beyond.position.z = -.12; bh.add(beyond);
  refs.hatchPivot = new THREE.Group(); refs.hatchPivot.position.set(-1.52, 0, .05); bh.add(refs.hatchPivot);
  refs.hatchTex = dynTexture(1024, 1024);
  const door = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, .16, 48), darkSteel);
  door.rotation.x = Math.PI / 2; door.position.set(1.52, 0, 0); refs.hatchPivot.add(door);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.52, 48), basic(refs.hatchTex.t, true));
  face.position.set(1.52, 0, .095); refs.hatchPivot.add(face);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(1.52, 48), basic(canvasTexture(760,760,(c,w,h)=>{
    c.fillStyle='#33504f';c.beginPath();c.arc(380,380,378,0,7);c.fill();
    c.strokeStyle='#C99944';c.lineWidth=10;c.beginPath();c.arc(380,380,350,0,7);c.stroke();
    c.strokeStyle='rgba(16,27,30,.8)';c.lineWidth=6;
    for(const r of [290,210,130]){c.beginPath();c.arc(380,380,r,0,7);c.stroke();}
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.save();c.translate(380,380);c.rotate(a);
      c.fillStyle='#263B3E';c.fillRect(120,-22,220,44);c.fillStyle='#C99944';c.fillRect(320,-22,18,44);c.restore();}
    brassDisc(c,380,380,105,'#263B3E'); text(c,'07',380,380,84,'#F2A93B');
    text(c,'CAISSON 07 · 1928',380,665,40,'#e9e2cc','center','Oswald',700,4); wear(c,w,h,180);
  }), true));
  inner.position.set(1.52,0,-.095); inner.rotation.y=Math.PI; refs.hatchPivot.add(inner);
  refs.hatchWheel = new THREE.Group(); refs.hatchWheel.position.set(1.52, 0, .42); refs.hatchPivot.add(refs.hatchWheel);
  const hw = new THREE.Mesh(new THREE.TorusGeometry(.60, .06, 12, 38), iron); refs.hatchWheel.add(hw);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2;
    const sp = cyl(refs.hatchWheel, .045, .045, .60, iron, Math.cos(a) * .30, Math.sin(a) * .30, 0);
    sp.rotation.z = a - Math.PI / 2;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 10), brass);
    knob.position.set(Math.cos(a) * .60, Math.sin(a) * .60, .14); refs.hatchWheel.add(knob); }
  cyl(refs.hatchWheel, .12, .12, .2, brass, 0, 0, 0).rotation.x = Math.PI / 2;
  refs.bolts = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .26;
    const b = box(refs.hatchPivot, .42, .13, .1, mat('#a9c2b8', .3, .8),
      1.52 + Math.cos(a) * 1.28, Math.sin(a) * 1.28, .14);
    b.rotation.z = a; b.userData.a = a; refs.bolts.push(b); }
  for (const y of [-.95, 0, .95]) { cyl(bh, .09, .09, .5, iron, -1.58, y, .08);
    box(bh, .5, .16, .1, iron, -1.35, y, .1); }
  refs.lockLamps = [];
  box(bh, 1.7, .34, .18, iron, 0, 1.98, .05);
  ['1', '2', '3'].forEach((n, i) => {
    const x = -.55 + i * .55;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 8, 22), brass);
    ring.position.set(x, 1.98, .16); bh.add(ring);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.115, 18, 14),
      new THREE.MeshBasicMaterial({ color: '#C94B34' }));
    bulb.position.set(x, 1.98, .17); bh.add(bulb); refs.lockLamps.push(bulb);
    plane(bh, .2, .2, basic(canvasTexture(96, 96, (c) => {
      c.clearRect(0, 0, 96, 96); text(c, n, 48, 52, 62, '#F2A93B'); }), true), x, 1.72, .16);
  });
  plane(g, 2.35, .44, basic(canvasTexture(760, 150, (c, w, h) =>
    paintSign(c, w, h, [['LOCK 3 · BULKHEAD', 66, P.amber]]))), .35, 2.86, -2.42);
  for (const x of [-.65, 1.35]) cyl(g, .035, .045, .75, iron, x, 2.45, -2.46);
  pipe(g, [-2.7, 2.42, -2.55], [2.7, 2.42, -2.55], .075, copper);
  for (const x of [-2.1, -1.25, 1.95, 2.55]) { const vw2 = new THREE.Mesh(new THREE.TorusGeometry(.17, .032, 8, 20), rust);
    vw2.position.set(x, 2.72, -2.5); g.add(vw2); cyl(g, .03, .03, .3, brass, x, 2.52, -2.53); }
  for (const x of [-.9, 1.6]) { const lb = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10),
    new THREE.MeshBasicMaterial({ color: '#F2A93B' })); lb.position.set(x, 3.18, -2.42); g.add(lb); }

  for (const [x, y] of [[.35, 6.9], [4.72, 5.9], [5.95, 5.0]]) {
    pipe(g, [x, 7.6, -5.15], [x, y, -5.15], .065, copper);
 }
  const ik = new THREE.Group(); ik.position.set(2.35, 4.6, -5.25); g.add(ik);
  box(ik, .62, .95, .2, darkSteel, 0, 0, 0);
  refs.interkomTex = dynTexture(360, 560);
  plane(ik, .56, .88, basic(refs.interkomTex.t), 0, 0, .12);
  const horn = cyl(ik, .05, .19, .26, brass, 0, .66, .08, 20); horn.rotation.x = .7;

  // ---- cistern: water, gauge buoy on a chain, float tube, ladder
  refs.waterMat = createTidalWaterMaterial();
  refs.water = new THREE.Mesh(new THREE.PlaneGeometry(6.38, 4.78, 72, 54), refs.waterMat);
  refs.water.rotation.x = -Math.PI / 2; refs.water.position.set(0, 0, 1.2); g.add(refs.water);
  refs.buoy = new THREE.Group(); refs.buoy.position.set(-0.55, .3, .75); refs.buoy.scale.setScalar(1.30); g.add(refs.buoy);
  const bb = cyl(refs.buoy, .30, .36, .5, mat('#C94B34', .45, .3), 0, 0, 0, 24);
  cyl(refs.buoy, .335, .335, .12, mat('#e9e2cc', .6, .1), 0, .08, 0, 24);
  cyl(refs.buoy, .20, .27, .22, copper, 0, .34, 0, 22); cyl(refs.buoy, .07, .07, .18, brass, 0, .52, 0, 14);
  cyl(refs.buoy, .025, .025, .55, brass, 0, .78, 0);
  const blamp = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), new THREE.MeshBasicMaterial({ color: '#F2A93B' }));
  blamp.position.y = 1.1; refs.buoy.add(blamp);
  const cage = new THREE.Mesh(new THREE.TorusGeometry(.15, .018, 6, 18), iron);
  cage.position.y = 1.1; refs.buoy.add(cage);
  plane(refs.buoy, .72, .30, basic(canvasTexture(360, 170, (c, w, h) =>
    paintSign(c, w, h, [['TIDE GAUGE', 42, P.chalk]]))), 0, .10, .37);
  refs.floatTube = new THREE.Group(); refs.floatTube.position.set(1.7, .3, .6);
  refs.floatTube.rotation.set(.2, .6, 1.25); g.add(refs.floatTube);
  cyl(refs.floatTube, .14, .14, .78, copper, 0, 0, 0, 22);
  cyl(refs.floatTube, .16, .16, .14, brass, 0, .44, 0, 22);
  cyl(refs.floatTube, .15, .12, .1, verd, 0, -.42, 0, 22);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.145, .02, 6, 22), brass);
    r.rotation.x = Math.PI / 2; r.position.y = -.25 + i * .25; refs.floatTube.add(r); }
  for (const dx of [-.22, .22]) pipe(g, [2.9 + dx, 0, -1.05], [2.9 + dx, 3.1, -1.05], .035, iron);
  for (let i = 0; i < 9; i++) pipe(g, [2.68, .3 + i * .32, -1.05], [3.12, .3 + i * .32, -1.05], .026, brass);
  for (const [x, z] of [[-6.3, -.6], [6.2, 3.1]]) {
    for (let i = 0; i < 16; i++) { const link = new THREE.Mesh(new THREE.TorusGeometry(.07, .018, 6, 12), iron);
      link.position.set(x + Math.sin(i * .7) * .05, 6.6 - i * .13, z); link.rotation.y = i % 2 ? 1.4 : 0; g.add(link); }
    const hook = new THREE.Mesh(new THREE.TorusGeometry(.16, .035, 8, 18, 4.2), iron);
    hook.position.set(x, 4.35, z); hook.rotation.z = 2.4; g.add(hook);
  }
  const pump = new THREE.Group(); pump.position.set(-6.35, 2.3, -1.2); pump.rotation.y = .5; g.add(pump);
  cyl(pump, .42, .48, 1.5, mat('#2e5a58', .45, .6, tex.steel), 0, .75, 0, 24);
  cyl(pump, .2, .3, .4, brass, 0, 1.7, 0, 18);
  const fly = new THREE.Mesh(new THREE.TorusGeometry(.55, .06, 10, 34), iron);
  fly.position.set(.62, .85, 0); fly.rotation.y = Math.PI / 2; pump.add(fly); refs.flywheel = fly;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2;
    const sp = cyl(fly, .03, .03, .55, iron, Math.cos(a) * .27, Math.sin(a) * .27, 0); sp.rotation.z = a - Math.PI / 2; }
  pipe(g, [-6.35, 4.2, -1.2], [-6.6, 7.4, -2.2], .08, copper);

  for (let i = 0; i < 4; i++) {
    const x = 6.35, z = 3.4 - i * .52;
    cyl(g, .21, .21, 1.55, i % 2 ? verd : mat('#8a4a34', .5, .5), x, 3.1, z, 18);
    cyl(g, .07, .14, .22, brass, x, 3.98, z, 12);
    const vw = new THREE.Mesh(new THREE.TorusGeometry(.11, .025, 6, 16), rust);
    vw.position.set(x, 4.16, z); vw.rotation.x = Math.PI / 2; g.add(vw);
  }
  const crateM = mat('#9a7a52', .85, 0, tex.wood);
  [[-6.2, 2.75, 3.6, .9, .2], [-6.1, 3.6, 3.7, .7, -.15], [-5.2, 2.65, 4.1, .7, .5],
   [6.3, 2.7, -4.7, .8, .1], [-6.3, 2.7, -4.6, .8, .3]].forEach(([x, y, z, s, r]) => {
    const c = box(g, s, s * .82, s, crateM, x, y, z, r);
    box(g, s * 1.04, .08, s * 1.04, mat('#5a4030', .85, 0), x, y + s * .38, z, r);
  });
  for (const [x, z, col] of [[-6.4, 1.9, '#2e5a58'], [-5.8, 2.5, '#8a4a34'], [6.5, 4.6, '#33504f']]) {
    cyl(g, .34, .34, .95, mat(col, .55, .4, tex.steel), x, 2.78, z, 22);
    for (const y of [2.45, 2.8, 3.15]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.35, .025, 6, 26), iron);
      r.rotation.x = Math.PI / 2; r.position.set(x, y, z); g.add(r); }
  }
  const shelf = new THREE.Group(); shelf.position.set(6.55, 3.4, .4); shelf.rotation.y = -Math.PI / 2; g.add(shelf);
  for (let s = 0; s < 3; s++) {
    box(shelf, 1.9, .07, .42, woodM, 0, s * .78, 0);
    for (let i = 0; i < 6; i++) {
      const hgt = .34 + ((i * 37 + s * 13) % 10) / 38;
      const jar = cyl(shelf, .085, .09, hgt, new THREE.MeshPhysicalMaterial({
        color: ['#7fd4c0', '#e8c98a', '#9fc4d8', '#c98a6a'][(i + s) % 4],
        transparent: true, opacity: .72, roughness: .15 }), -.78 + i * .31, s * .78 + hgt / 2 + .05, 0, 14);
      cyl(shelf, .07, .07, .06, brass, -.78 + i * .31, s * .78 + hgt + .08, 0, 12);
    }
  }
  for (const dx of [-.95, .95]) box(shelf, .08, 2.3, .42, woodM, dx, .75, 0);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.42 - i * .05, .07, 8, 28),
    mat('#a8905e', .95, 0)); r.rotation.x = Math.PI / 2; r.position.set(-4.3, 2.38 + i * .1, 3.4); g.add(r); }
  const life = new THREE.Group(); life.position.set(-6.85, 5.4, -2.6); life.rotation.y = Math.PI / 2; g.add(life);
  life.add(new THREE.Mesh(new THREE.TorusGeometry(.46, .14, 12, 32), mat('#e9e2cc', .8, 0)));
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4;
    const seg = new THREE.Mesh(new THREE.TorusGeometry(.46, .145, 12, 8, .7), rust);
    seg.rotation.z = a; life.add(seg); }
  const coat = new THREE.Group(); coat.position.set(6.8, 4.6, 2.6); coat.rotation.y = -Math.PI / 2; g.add(coat);
  const coatBody = cyl(coat, .20, .34, 1.25, mat('#c98f2e', .65, .05), 0, -.5, 0, 16);
  coatBody.scale.z = .55;
  const sou = cyl(coat, .30, .36, .12, mat('#c98f2e', .65, .05), 0, .28, 0, 18); sou.scale.z = .8;
  cyl(coat, .17, .19, .2, mat('#b57f24', .65, .05), 0, .4, 0, 16);
  refs.buoyChain = [];
  for (let i = 0; i < 24; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.06, .018, 6, 12), iron);
    l.rotation.y = i % 2 ? 1.3 : 0; g.add(l); refs.buoyChain.push(l); }
  refs.hoverGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: canvasTexture(160, 160, (c) => { c.strokeStyle = 'rgba(242,169,59,.95)'; c.lineWidth = 7;
      c.beginPath(); c.arc(80, 80, 68, 0, 7); c.stroke();
      const r = c.createRadialGradient(80, 80, 8, 80, 80, 78);
      r.addColorStop(0, 'rgba(242,169,59,.28)'); r.addColorStop(1, 'rgba(242,169,59,0)');
      c.fillStyle = r; c.fillRect(0, 0, 160, 160); }),
    transparent: true, depthWrite: false }));
  refs.hoverGlow.scale.set(2.4, 2.4, 1); refs.hoverGlow.visible = false; g.add(refs.hoverGlow);
  return g;
}

export function syncSceneWithPuzzleState(refs, state, shown, t, doorK = 0, tumbler = {}, ringKick = 0) {
  refs.water.visible = shown > .03;
  refs.water.position.y = Math.max(.04, shown);
  const spread = shown > 2.25 ? 1 + Math.min(.55, (shown - 2.25) * .8) : 1;
  refs.water.scale.set(spread, shown > 2.25 ? 1.35 : 1, 1);
  refs.buoy.position.y = computeBuoyElevation(shown, t) + .18;
  refs.buoy.rotation.z = shown > .1 ? Math.sin(t * 1.7) * .07 : 0;
  refs.buoy.rotation.x = shown > .1 ? Math.cos(t * 1.3) * .05 : 0;
  refs.floatTube.visible = !state.items.includes('float-tube');
  refs.floatTube.position.y = computeBuoyElevation(shown, t + 2) + .1;
  refs.floatTube.rotation.z = 1.25 + (shown > .1 ? Math.sin(t * 2) * .1 : 0);
  const fill = Math.max(.02, shown); // sight tube IS the well level, metre for metre
  refs.sightFill.scale.y = fill; refs.sightFill.position.y = fill / 2;
  refs.sightBuoy.position.y = fill + .06;
  const cols = ['#C94B34', '#4C9A86'];
  refs.lockLamps[0].material.color.set(state.lock1 ? cols[1] : cols[0]);
  refs.lockLamps[1].material.color.set(state.lock2 ? cols[1] : cols[0]);
  refs.lockLamps[2].material.color.set(state.lock3 || state.water >= 3 ? cols[1] : cols[0]);
  refs.crankPin3d.visible = !state.items.includes('crank-pin');
  refs.drawer.visible = state.drawerOpen;
  refs.deskWeight.visible = state.weightPlaced;
  refs.balanceBeam.rotation.z = state.weightPlaced ? -.16 : Math.sin(t * .8) * .02;
  refs.relayDoor.rotation.x = state.lock2 ? -1.9 : 0;
  refs.relayDoor.position.y = state.lock2 ? .12 : .34;
  refs.hatchPivot.rotation.y = -doorK * 1.95;
  const kick = ringKick ? Math.max(0, 1 - (performance.now() - ringKick) / 225) : 0;
  refs.hatchWheel.rotation.z = -(tumbler.wheel || 0) * 5.2 + Math.sin(kick * Math.PI) * .12;
  (refs.bolts || []).forEach((b, i) => { // six bolts draw one by one, 130 ms each
    const k = state.escaped ? Math.min(1, Math.max(0, ((tumbler.elapsed || 0) - i * 130) / 130)) : 0;
    const r = 1.28 - k * .34, a = b.userData.a;
    b.position.set(1.52 + Math.cos(a) * r, Math.sin(a) * r, .14); });
  (refs.buoyChain || []).forEach((l, i) => { // catenary chain, buoy to west rail
    const k = i / 23, a = refs.buoy.position;
    l.position.set(a.x - .3 + (-2.15 - a.x + .3) * k, a.y + .10 + (shown + .35 - a.y - .10) * k - Math.sin(k * Math.PI) * .22, .75 - k * 1.55); });
  refs.flywheel.rotation.x = t * (shown > .1 ? .7 : .12);
  // beacon: three flashes, then dark — the C ring, alive since second zero
  const cyc = t % 7.5;
  const flash = [0, 1.5, 3.0].some(s => cyc > s && cyc < s + 1.05) ? 1 : 0;
  refs.beacon.material.opacity = flash ? 1 : .12;
  const bs = flash ? 1.4 : .45; refs.beacon.scale.set(bs, bs, 1);
  if (refs.beaconBeam) refs.beaconBeam.material.opacity = flash ? .95 : 0;
}

export function redrawDynamicFaces(refs, state) {
  const redo = (d, fn) => { d.g.clearRect(0, 0, d.w, d.h); fn(d.g, d.w, d.h); d.t.needsUpdate = true; };
  redo(refs.dialTex, (g, w, h) => paintSluiceDial(g, w, h, state.dialNotch));
  redo(refs.manoTex, (g, w, h) => paintManometer(g, w, h, state.specimenOpen));
  redo(refs.matrixTex, (g, w, h) => drawTideChartMatrix(g, w, h, state.cardApplied));
  redo(refs.baroTex, (g, w, h) => drawBarographPaper(g, w, h, state.barographOpen));
  redo(refs.hatchTex, (g, w, h) => paintHatchFace(g, w, h, state.rings, state.escaped));
  redo(refs.keypadTex, (g, w, h) => {
    paintKeypadFace(g, w, h, state.keypad, state.lock2, state.vaneLive);
    text(g, state.lock2 ? 'RELAY OPEN · VANE W' : 'MANO + CARD', w / 2, h * .955, 34,
      state.lock2 ? '#9fd3c2' : P.horizon, 'center', 'IBM Plex Mono');
  });
  redo(refs.interkomTex, (g, w, h) => {
    plate(g, 4, 4, w - 8, h - 8, '#1d3236');
    text(g, 'STALL', w / 2, 58, 52, P.amber, 'center', 'Oswald', 700, 4);
    text(g, 'MONITOR', w / 2, 112, 52, P.amber, 'center', 'Oswald', 700, 4);
    for (let i = 0; i < 7; i++) { g.fillStyle = '#101B1E';
      g.beginPath(); g.roundRect(55, 165 + i * 30, w - 110, 13, 7); g.fill(); }
    g.fillStyle = '#C94B34'; g.beginPath(); g.arc(w / 2, 430, 30, 0, 7); g.fill();
    g.strokeStyle = P.brass; g.lineWidth = 6; g.stroke();
    text(g, 'HINT 90s', w / 2, 512, 38, P.chalk, 'center', 'IBM Plex Mono');
  });
}
