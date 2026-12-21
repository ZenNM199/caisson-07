// Painted faces of the room: storm glass, stencils, dials, charts and brass
// plates, drawn at high resolution so a 768px frame still reads like print.
import * as THREE from '../vendor/three.module.min.js';
export const P = { storm:'#B9CFC9', horizon:'#88ABA5', fog:'#DCE7E1', steel:'#263B3E',
  wet:'#3A5556', chalk:'#C8C2B0', water:'#1E7E7A', shallow:'#47C4B4', foam:'#E5F7F2',
  brass:'#C99944', shade:'#7D5D27', verd:'#4C9A86', amber:'#F2A93B', rust:'#C94B34', ink:'#101B1E' };
const { PI, sin, cos } = Math;
let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function resetSeed(n = 7) { seed = n; }
export function canvasEl(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h); return c;
}
export function canvasTexture(w, h, fn) {
  const t = new THREE.CanvasTexture(canvasEl(w, h, fn));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function loadRoomTextures() {
  const L = new THREE.TextureLoader(); const out = {};
  for (const n of ['steel','concrete','tile','wood','brass','floorplate','storm','foam']) {
    out[n] = L.load(`./assets/textures/${n}.png`);
    out[n].colorSpace = THREE.SRGBColorSpace; out[n].wrapS = out[n].wrapT = THREE.RepeatWrapping;
    out[n].anisotropy = 8;
  }
  return out;
}
export function rivets(g, x, y, w, h, step = 46, r = 6) {
  const dot = (cx, cy) => { disc(g, cx, cy + 2, r, '#142326');
    disc(g, cx - 1, cy - 1, r * .72, '#9db8b0');
    disc(g, cx - 2, cy - 3, r * .3, '#e8f2ec'); };
  for (let i = x + 16; i < x + w - 8; i += step) { dot(i, y + 14); dot(i, y + h - 14); }
  for (let i = y + 16; i < y + h - 8; i += step) { dot(x + 14, i); dot(x + w - 14, i); }
}
export function plate(g, x, y, w, h, fill = P.steel, edge = P.brass) {
  rect(g, 'rgba(0,0,0,.45)', x + 8, y + 12, w, h);
  const gr = linear(g, x, y, x, y + h, [[0, fill], [.5, fill], [1, '#16262a']]);
  rect(g, gr, x, y, w, h);
  for (let i = 0; i < 80; i++) { g.fillStyle = i % 2 ? 'rgba(220,231,225,.05)' : 'rgba(0,0,0,.08)';
    g.fillRect(x + 4 + (i * 67) % Math.max(1, w - 8), y + 4, 1.6, h - 8); } // brushed steel
  const sh = linear(g, x, y, x + w * .7, y + h, [[0, 'rgba(255,240,200,.14)'], [.45, 'rgba(255,240,200,0)'], [1, 'rgba(0,0,0,.22)']]);
  rect(g, sh, x, y, w, h);
  pen(g, edge, 5); g.strokeRect(x + 3, y + 3, w - 6, h - 6);
  pen(g, 'rgba(220,231,225,.35)', 2); g.strokeRect(x + 11, y + 11, w - 22, h - 22);
  rivets(g, x, y, w, h, 58, 5);
}
export function text(g, s, x, y, size, color = P.chalk, align = 'center', font = 'Oswald', weight = 700, spacing = 0) {
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.font = `${weight} ${size}px ${font}, sans-serif`;
  try { g.letterSpacing = spacing + 'px'; } catch (e) { /* older canvas */ }
  g.fillText(s, x, y); try { g.letterSpacing = '0px'; } catch (e) { /* noop */ }
}
export const caption = (g, s, x, y, n, c, sp = 3) => text(g, s, x, y, n, c, 'center', 'Oswald', 700, sp);
export const mono = (g, s, x, y, n, c) => text(g, s, x, y, n, c, 'center', 'IBM Plex Mono');
export function disc(g, x, y, r, fill) {
  if (fill !== undefined) g.fillStyle = fill;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
export function rect(g, fill, x, y, w, h) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
export function pen(g, color, width) { g.strokeStyle = color; g.lineWidth = width; }
export function linear(g, x0, y0, x1, y1, list) {
  return stops(g.createLinearGradient(x0, y0, x1, y1), list);
}
export function radial(g, x0, y0, r0, x1, y1, r1, list) {
  return stops(g.createRadialGradient(x0, y0, r0, x1, y1, r1), list);
}
export function stops(gr, list) { list.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; }
export function wear(g, w, h, n = 500, dark = true) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = dark && rnd() < .6 ? `rgba(16,27,30,${.05 + rnd() * .16})` : `rgba(220,231,225,${.04 + rnd() * .1})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 2 + rnd() * 26, 1 + rnd() * 7, rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 46; i++) { const x = rnd() * w, y = rnd() * h * .7;
    rect(g, `rgba(38,59,62,${.06 + rnd() * .14})`, x, y, 2 + rnd() * 7, 40 + rnd() * 220); }
}
export function brassDisc(g, cx, cy, r, inner = '#e9dfc4') {
  const gr = radial(g, cx - r * .35, cy - r * .4, r * .1, cx, cy, r, [[0, '#f4d488'], [.55, P.brass], [.85, P.shade], [1, '#4c3a17']]);
  disc(g, cx + 6, cy + 10, r, 'rgba(0,0,0,.5)');
  disc(g, cx, cy, r, gr);
  disc(g, cx, cy, r * .84, inner);
  pen(g, 'rgba(125,93,39,.8)', 3);
  g.beginPath(); g.arc(cx, cy, r * .84, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2;
    disc(g, cx + cos(a) * r * .93, cy + sin(a) * r * .93, r * .035 + 2, '#5d471c'); }
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); // glass over the face
  g.ellipse(cx - r * .34, cy - r * .44, r * .36, r * .13, -.65, 0, 7); g.fill();
  pen(g, 'rgba(16,27,30,.35)', r * .05);
  g.beginPath(); g.arc(cx, cy, r * .81, .4, 2.4); g.stroke();
}
export function paintStormSea(g, w, h, beam = 1, clues = true) {
  resetSeed(19);
  const sky = linear(g, 0, 0, 0, h * .58, [[0, '#46666a'], [.30, '#7fa39c'], [.66, '#b9cfc9'], [.88, '#dce7e1'], [1, P.horizon]]);
  rect(g, sky, 0, 0, w, h * .58);
  for (let i = 0; i < 210; i++) {
    const y = rnd() * h * .46, x = rnd() * w, r = 40 + rnd() * 190;
    g.fillStyle = rnd() < .42 ? `rgba(246,248,240,${.10 + rnd() * .28})` : `rgba(24,44,50,${.22 + rnd() * .34})`;
    g.beginPath(); g.ellipse(x, y, r, r * (.13 + rnd() * .12), -.06, 0, 7); g.fill();
  }
  for (let i = 0; i < 30; i++) { // squall shelves: dark bellies, lit undersides
    const y = h * (.04 + rnd() * .40), x = rnd() * w, len = w * (.18 + rnd() * .4), t = 5 + rnd() * 15;
    g.fillStyle = `rgba(20,38,44,${.20 + rnd() * .26})`;
    g.beginPath(); g.ellipse(x, y, len, t, -.035, 0, 7); g.fill();
    g.fillStyle = `rgba(238,242,226,${.16 + rnd() * .2})`;
    g.beginPath(); g.ellipse(x - len * .08, y + t * .95, len * .82, t * .38, -.035, 0, 7); g.fill();
  }
  for (let i = 0; i < 9; i++) { // rain curtains slanting off the far squalls
    const x = w * (.06 + i * .11) + rnd() * 40, y = h * (.30 + rnd() * .12);
    g.fillStyle = `rgba(70,98,100,${.10 + rnd() * .10})`; g.beginPath();
    g.moveTo(x, y); g.lineTo(x + w * .07, y); g.lineTo(x + w * .035, h * .58); g.lineTo(x - w * .045, h * .58); g.fill();
  }
  const glow = radial(g, w * .68, h * .2, 10, w * .68, h * .2, w * .55, [[0, 'rgba(255,236,190,.38)'], [.25, 'rgba(242,215,160,.16)'], [1, 'rgba(242,215,160,0)']]);
  rect(g, glow, 0, 0, w, h * .6);
  g.fillStyle = '#5f7d7c'; g.beginPath(); g.moveTo(0, h * .56);
  for (let x = 0; x <= w * .46; x += 18) g.lineTo(x, h * .56 - sin(x / w * 9) * h * .028 - rnd() * 8);
  g.lineTo(w * .46, h * .58); g.lineTo(0, h * .58); g.fill();
  const lx = w * (clues ? .84 : .78), ly = h * .575;
  g.fillStyle = '#33494c'; g.beginPath(); g.moveTo(lx - w * .17, ly);
  g.lineTo(lx - w * .07, ly - h * .045); g.lineTo(lx + w * .02, ly - h * .06);
  g.lineTo(lx + w * .13, ly - h * .03); g.lineTo(lx + w * .19, ly); g.fill();
  const tw = w * .135, th = h * .30, ty = ly - h * .05;
  rect(g, 'rgba(16,27,30,.35)', lx - tw / 2 + 8, ty - th, tw, th);
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? P.rust : '#f0ead8';
    const yy = ty - th * (i + 1) / 5, ww = tw * (1 - i * .07);
    g.beginPath(); g.moveTo(lx - ww / 2 - 3, yy + th / 5); g.lineTo(lx - ww / 2, yy);
    g.lineTo(lx + ww / 2, yy); g.lineTo(lx + ww / 2 + 3, yy + th / 5); g.fill(); }
  rect(g, P.ink, lx - tw * .72, ty - th - h * .018, tw * 1.44, h * .014);
  rect(g, '#2b3d40', lx - tw * .42, ty - th - h * .062, tw * .84, h * .046);
  rect(g, '#ffe2a0', lx - tw * .34, ty - th - h * .060, tw * .68, h * .042);
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(lx - tw * .6, ty - th - h * .062);
  g.lineTo(lx, ty - th - h * .105); g.lineTo(lx + tw * .6, ty - th - h * .062); g.fill();
  { const sh = linear(g, lx - tw/2, 0, lx + tw/2, 0, [[0,'rgba(16,27,30,.42)'], [.38,'rgba(255,240,200,.14)'], [1,'rgba(16,27,30,.48)']]); // round tower, storm side dark
    rect(g, sh, lx - tw/2, ty - th, tw, th);
    g.fillStyle = P.ink; for (let i=0;i<3;i++) g.fillRect(lx-7, ty-th*(.78-i*.26), 14, 24); }
  if (beam > 0) { // amber flash sweeping the fog
    const bg = linear(g, lx, 0, lx - w * .72, 0, [[0, `rgba(255,205,110,${.98 * beam})`], [1, 'rgba(255,205,110,0)']]);
    g.fillStyle = bg; g.beginPath(); g.moveTo(lx, ty - th - h * .04);
    g.lineTo(lx - w * .74, ty - th - h * .17); g.lineTo(lx - w * .74, ty - th + h * .075); g.fill();
    const cg = radial(g, lx, ty - th - h * .04, 2, lx, ty - th - h * .04, w * .12, [[0, 'rgba(255,230,170,1)'], [1, 'rgba(255,200,100,0)']]);
    disc(g, lx, ty - th - h * .04, w * .12, cg);
  }
  const sea = linear(g, 0, h * .57, 0, h, [[0, '#4c8a84'], [.3, '#1e6266'], [1, '#0e3a44']]);
  rect(g, sea, 0, h * .57, w, h * .43);
  const mist = linear(g, 0, h * .48, 0, h * .66, [[0, 'rgba(220,231,225,0)'], [.55, 'rgba(220,231,225,.18)'], [1, 'rgba(220,231,225,0)']]); // horizon swallowed by fog
  rect(g, mist, 0, h * .48, w, h * .18);
  for (let row = 0; row < 15; row++) { // swell bodies under the crests, growing to camera
    const y = h * .58 + Math.pow(row / 15, 1.6) * h * .40, t = 3 + row * 3.4;
    for (let i = 0; i < 7; i++) { const x = rnd() * w, len = w * (.10 + rnd() * .16 + row * .012);
      g.fillStyle = `rgba(8,34,42,${.22 + rnd() * .2})`;
      g.beginPath(); g.ellipse(x, y + t * .7, len, t, -.02, 0, 7); g.fill();
      g.fillStyle = `rgba(96,168,158,${.14 + rnd() * .16})`;
      g.beginPath(); g.ellipse(x, y, len * .9, t * .62, -.02, 0, 7); g.fill(); }
  }
  for (let row = 0; row < 56; row++) {
    const y = h * .575 + Math.pow(row / 56, 1.7) * h * .42, amp = 2 + row * .55;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w, len = 18 + rnd() * (30 + row * 4);
      g.strokeStyle = rnd() < .55 ? `rgba(235,250,246,${.38 + rnd() * .62})` : `rgba(16,45,52,${.3 + rnd() * .4})`;
      g.lineWidth = 1 + row * .09; g.beginPath();
      for (let s = 0; s <= 8; s++) { const px = x + len * s / 8, py = y + sin(s * 1.4 + row) * amp * .4;
        s ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.stroke();
    }
  }
  for (const [rx, ry, rs] of [[.13,.72,1],[.58,.79,1.3],[.9,.7,.8],[.34,.88,1.6],[.76,.92,1.2]]) {
    const x = rx * w, y = ry * h, s = rs * w * .09;
    g.fillStyle = 'rgba(229,247,242,.9)'; g.beginPath(); g.ellipse(x, y + s * .18, s * 1.35, s * .3, 0, 0, 7); g.fill();
    g.fillStyle = '#1d3236'; g.beginPath(); g.moveTo(x - s, y + s * .2);
    g.lineTo(x - s * .55, y - s * .55); g.lineTo(x - s * .1, y - s * .8); g.lineTo(x + s * .45, y - s * .5);
    g.lineTo(x + s, y + s * .2); g.fill();
    g.fillStyle = 'rgba(185,207,201,.55)'; g.beginPath(); g.moveTo(x - s * .1, y - s * .8);
    g.lineTo(x + s * .45, y - s * .5); g.lineTo(x + s * .1, y - s * .1); g.lineTo(x - s * .3, y - s * .25); g.fill();
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(240,250,246,${.5 + rnd() * .5})`;
      disc(g, x + (rnd() - .5) * s * 2.4, y + s * .1 + rnd() * s * .3, 1 + rnd() * 4); }
  }
  if (!clues) return; // beyond the bulkhead: open sea, no repeated clue board
  const px = w * .33, pw = w * .065, top = h * .22, bot = h * .99;
  rect(g, 'rgba(16,27,30,.4)', px - pw / 2 + 12, top, pw, bot - top);
  for (let i = 0; i < 8; i++) { const y = top + (bot - top) * i / 8;
    rect(g, i % 2 ? '#22383c' : '#e9e2cc', px - pw / 2, y, pw, (bot - top) / 8);
    rect(g, 'rgba(76,154,134,.35)', px - pw / 2, y + (bot - top) / 8 - 10, pw, 10); }
  pen(g, P.ink, 5); g.strokeRect(px - pw / 2, top, pw, bot - top);
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(px - pw * .75, top); g.lineTo(px, top - h * .045); g.lineTo(px + pw * .75, top); g.fill();
  rect(g, 'rgba(0,0,0,.4)', px-w*.135+8,h*.30+10,w*.27,h*.165);
  rect(g, '#e9e2cc', px-w*.135,h*.30,w*.27,h*.165);
  pen(g, P.ink, 6); g.strokeRect(px-w*.135+3,h*.30+3,w*.27-6,h*.165-6);
  rect(g, P.rust, px-w*.135,h*.438,w*.27,5);
  text(g, '7M', px, h * .365, h * .13, P.rust);
  caption(g, 'SEA', px, h * .448, h * .028, P.ink, 4);
  for (let i = 0; i <= 7; i++) { const y = top + (bot - top) * i / 8;
    rect(g, P.rust, px + pw / 2, y - 3, w * .035, 6); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(240,250,246,${.4 + rnd() * .6})`;
    disc(g, px + (rnd() - .5) * w * .3, h * .93 + (rnd() - .5) * h * .1, 1 + rnd() * 6); }
  pen(g, 'rgba(235,247,244,.16)', 2);
  for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 13, y + 34); g.stroke(); }
}
export function drawTidePilasterTexture(g, w, h) {
  resetSeed(31);
  const gr = linear(g, 0, 0, w, 0, [[0, '#4a554c'], [.45, '#c9c3ae'], [1, '#556052']]);
  rect(g, gr, 0, 0, w, h);
  rect(g, '#263B3E', 0, 0, 26, h); g.fillRect(w - 26, 0, 26, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(30,80,80,${.10 + rnd() * .2})`;
    g.fillRect(rnd() * w, h * .45 + rnd() * h * .5, 3 + rnd() * 9, 60 + rnd() * 240); } // algae weep
  wear(g, w, h, 200);
  const Y = L => (3.55 - L) / 3.65 * h;
  for (let i = 0; i <= 36; i++) { const y = Y(i / 10);
    g.fillStyle = i % 6 ? 'rgba(38,59,62,.7)' : P.steel;
    g.fillRect(w * .07, y - 2, i % 6 ? w * .15 : w * .26, i % 6 ? 4 : 7); }
  for (const [L, label, col] of [[3.0, '3.0M', P.rust], [1.8, '1.8M', P.rust], [0, '0.0M', P.steel]]) {
    rect(g, col, 0, Y(L) - 7, w, 14); // the tick itself, at the water
    g.fillStyle = 'rgba(238,231,208,.96)';
    g.fillRect(w * .16, Y(L) - h * .082, w * .76, h * .068);
    pen(g, col, 6); g.strokeRect(w * .16, Y(L) - h * .082, w * .76, h * .068);
    text(g, label, w * .54, Y(L) - h * .047, w * .34, col);
  }
  g.save(); g.translate(w * .54, Y(2.44)); g.rotate(-.015); // stencil between the floods
  rect(g, P.rust, -w * .36, -h * .034, w * .72, h * .068);
  caption(g, 'V-5', 0, 2, w * .36, '#f3ead2', 2); g.restore();
  rect(g, '#101B1E', w * .13, Y(2.20) - h * .026, w * .74, h * .052); // dry legend, tick itself below the flood
  pen(g, P.rust, 5); g.strokeRect(w * .13, Y(2.20) - h * .026, w * .74, h * .052);
  text(g, '0.0M · DRY', w * .50, Y(2.20), w * .165, '#f3ead2');
}
export function paintSluiceDial(g, w, h, notch = 5) {
  resetSeed(41); g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * .47;
  brassDisc(g, cx, cy, r, '#e7dcc0');
  for (let i = 0; i < 12; i++) {
    const a = -PI / 2 + i * PI / 6, hot = [0, 5, 9].includes(i);
    pen(g, hot ? P.rust : P.ink, hot ? 12 : 7);
    g.beginPath(); g.moveTo(cx + cos(a) * r * .71, cy + sin(a) * r * .71);
    g.lineTo(cx + cos(a) * r * .82, cy + sin(a) * r * .82); g.stroke();
    text(g, String(i), cx + cos(a) * r * .57, cy + sin(a) * r * .57, r * .24, hot ? '#a8321f' : P.ink);
  }
  caption(g, 'SLUICE', cx, cy - r * .24, r * .13, P.shade, 3);
  text(g, 'NORTH SEA · 1928', cx, cy + r * .30, r * .085, P.steel);
  const a = -PI / 2 + notch * PI / 6;
  g.save(); g.translate(cx, cy); g.rotate(a + PI / 2); // needle drawn up, notch 0 at top
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(-r * .05, r * .1); g.lineTo(0, -r * .78);
  g.lineTo(r * .05, r * .1); g.fill(); g.restore();
  const gr = radial(g, cx - 8, cy - 10, 4, cx, cy, r * .17, [[0, '#f4d488'], [1, P.shade]]);
  disc(g, cx, cy, r * .16, gr);
  pen(g, '#4c3a17', 4); g.stroke();
}
export function paintManometer(g, w, h, open = true) {
  resetSeed(53);
  plate(g, 4, 4, w - 8, h - 8, '#2e4a4c');
  caption(g, 'HYDRO MANOMETER', w / 2, h * .075, w * .062, P.amber, 2);
  const cx = w / 2, cy = h * .44, r = w * .40;
  brassDisc(g, cx, cy, r, open ? '#efe4c8' : '#33494c');
  if (open) {
    for (let i = 0; i <= 20; i++) { const a = PI * .75 + i / 20 * PI * 1.5;
      pen(g, i > 15 ? P.rust : P.steel, i % 5 ? 3 : 7);
      g.beginPath(); g.moveTo(cx + cos(a) * r * .68, cy + sin(a) * r * .68);
      g.lineTo(cx + cos(a) * r * .80, cy + sin(a) * r * .80); g.stroke(); }
    for (const [v, f] of [[0, 0], [20, .25], [40, .5], [60, .75], [80, 1]]) {
      const a = PI * .75 + f * PI * 1.5;
      text(g, String(v), cx + cos(a) * r * .55, cy + sin(a) * r * .55, r * .15, P.steel); }
    const a = PI * .75 + 47 / 80 * PI * 1.5;
    g.save(); g.translate(cx, cy); g.rotate(a + PI / 2);
    g.fillStyle = P.rust; g.beginPath(); g.moveTo(-7, r * .14); g.lineTo(0, -r * .74); g.lineTo(7, r * .14); g.fill(); g.restore();
    disc(g, cx, cy, r * .1, P.ink);
    rect(g, P.ink, cx - r * .52, cy + r * .30, r * 1.04, r * .56);
    pen(g, P.brass, 5); g.strokeRect(cx - r * .52, cy + r * .30, r * 1.04, r * .56);
    mono(g, '47', cx, cy + r * .59, r * .54, '#ffb45e');
    text(g, 'kPa · WELL LINE', cx, cy + r * .24, r * .1, P.shade);
  } else {
    caption(g, 'SEALED', cx, cy, r * .22, P.chalk, 4);
    text(g, 'BY PIPE PRESSURE', cx, cy + r * .24, r * .1, P.horizon);
  }
  { const pg = linear(g, cx-16,0,cx+16,0, [[0,'#5d3a22'], [.45,'#d89a5e'], [1,'#4c2c18']]);
    rect(g, pg, cx-15,cy+r*.92,30,h*.13); rect(g, P.brass, cx-34,cy+r*.92,68,16); g.fillRect(cx-34,h*.845,68,14);
    g.fillStyle='rgba(255,255,255,.20)'; g.beginPath(); g.ellipse(cx-r*.38,cy-r*.42,r*.34,r*.13,-.7,0,7); g.fill(); }
  g.save(); g.translate(w / 2, h * .895); g.rotate(-.01);
  mono(g, 'KEYPAD = MANO + CARD', 0, 0, w * .066, 'rgba(240,244,232,.95)');
  g.restore();
  wear(g, w, h, 120);
}
export function drawTideChartMatrix(g, w, h, card = false) {
  resetSeed(67);
  rect(g, '#e3d9bd', 0, 0, w, h);
  pen(g, '#7D5D27', 10); g.strokeRect(6, 6, w - 12, h - 12);
  caption(g, 'TIDE MATRIX · OCT 1928', w / 2, h * .06, w * .055, P.steel, 2);
  pen(g, 'rgba(38,59,62,.5)', 2);
  for (let i = 0; i < 7; i++) { g.beginPath();
    for (let x = 0; x <= w; x += 14) { const y = h * .94 - i * 9 + sin(x / 60 + i) * 7;
      x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  const cols = 6, rows = 5, x0 = w * .07, y0 = h * .13, cw = w * .86 / cols, ch = h * .58 / rows;
  const hot = new Set(['2,2', '3,2']);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * cw, y = y0 + r * ch, isHot = hot.has(c + ',' + r);
    g.fillStyle = (r + c) % 2 ? 'rgba(136,171,165,.30)' : 'rgba(255,250,235,.55)';
    g.fillRect(x, y, cw - 2, ch - 2);
    pen(g, 'rgba(38,59,62,.55)', 1.5); g.strokeRect(x, y, cw - 2, ch - 2);
    const v = isHot ? (c === 2 ? '2' : '9') : rnd() < .45 ? String(1 + Math.floor(rnd() * 9)) : String(10 + Math.floor(rnd() * 89));
    mono(g, v, x + cw / 2, y + ch / 2, isHot && card ? ch * .78 : ch * .44,
      isHot && card ? P.rust : '#33504f');
  }
  if (card) {
    g.save();
    g.beginPath(); g.rect(w * .20, h * .15, w * .60, h * .52);
    for (const c of [2, 3]) { const x = x0 + c * cw, y = y0 + 2 * ch;
      g.rect(x + 3, y + 3, cw - 8, ch - 8); }
    g.fillStyle = 'rgba(216,199,160,.97)'; g.fill('evenodd');
    g.restore();
    pen(g, '#7D5D27', 5); g.strokeRect(w * .20, h * .15, w * .60, h * .52);
    for (const c of [2, 3]) { const x = x0 + c * cw, y = y0 + 2 * ch;
      pen(g, P.amber, 7); g.strokeRect(x + 3, y + 3, cw - 8, ch - 8); }
    caption(g, 'PUNCH CARD', w / 2, h * .195, w * .058, '#7e2b1d', 5);
    mono(g,'CAISSON 07 · TIDE MASK · E. VOSS',w/2,h*.638,19,'#7D5D27');
    pen(g, 'rgba(126,43,29,.55)', 2); g.strokeRect(w*.22,h*.235,w*.56,h*.375);
    for(let r2=0;r2<5;r2++)for(let c2=0;c2<16;c2++){ if(r2===2&&c2>4&&c2<12) continue;
      disc(g, w*.23+c2*w*.034,h*(.27+r2*.075),3.6, 'rgba(38,59,62,.8)'); }
    rect(g, P.ink, w * .14, h * .775, w * .72, h * .20);
    pen(g, P.amber, 6); g.strokeRect(w * .14, h * .775, w * .72, h * .20);
    mono(g, '29', w / 2, h * .88, h * .21, '#ffb45e');
  }
  wear(g, w, h, 160);
}
export function drawBarographPaper(g, w, h, open = true) {
  resetSeed(71);
  plate(g, 4, 4, w - 8, h - 8, '#4a3a22', P.brass);
  caption(g, 'BAROGRAPH', w / 2, h * .07, w * .085, P.amber, 5);
  const x = w * .09, y = h * .15, ww = w * .82, hh = h * .58;
  rect(g, '#eadfc2', x, y, ww, hh);
  pen(g, 'rgba(201,75,52,.4)', 1);
  for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo(x + ww * i / 24, y); g.lineTo(x + ww * i / 24, y + hh); g.stroke(); }
  for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(x, y + hh * i / 12); g.lineTo(x + ww, y + hh * i / 12); g.stroke(); }
  pen(g, '#263B3E', 5); g.beginPath();
  for (let i = 0; i <= 100; i++) { const t = i / 100;
    const yy = y + hh * (.28 + t * .48 + sin(t * 17) * .05 + sin(t * 47) * .018);
    i ? g.lineTo(x + ww * t, yy) : g.moveTo(x, yy); } g.stroke();
  pen(g, P.rust, 3); g.beginPath();
  for (let i = 0; i <= 100; i++) { const t = i / 100;
    const yy = y + hh * (.80 - t * .34 + sin(t * 23 + 2) * .04);
    i ? g.lineTo(x + ww * t, yy) : g.moveTo(x, yy); } g.stroke();
  if (!open) {
    rect(g, 'rgba(185,207,201,.30)', x, y, ww, hh);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath();
    g.moveTo(x + ww * .1, y + hh); g.lineTo(x + ww * .45, y); g.lineTo(x + ww * .62, y); g.lineTo(x + ww * .28, y + hh); g.fill();
    caption(g, 'LOCKED GLASS', w / 2, h * .86, w * .075, P.chalk, 3);
  } else {
    rect(g, P.ink, w * .16, h * .78, w * .68, h * .16);
    pen(g, P.brass, 4); g.strokeRect(w * .16, h * .78, w * .68, h * .16);
    mono(g, 'DRIFT: 7', w / 2, h * .865, w * .13, '#ffb45e');
  }
}
export function paintFloorPlate(g, w, h) {
  resetSeed(83);
  rect(g, '#2c4447', 0, 0, w, h);
  plate(g, 10, 10, w - 20, h - 20, '#33504f', '#8fa8a0');
  caption(g, 'SEAL  =', w / 2, h * .16, h * .15, P.amber, 6);
  const rows = [['A', 'SEA−WELL'], ['B', 'BARO DRIFT'], ['C', 'BEACON'], ['D', 'VANE']];
  rows.forEach(([k, v], i) => {
    const x = w * (.125 + i * .25), y = h * .55;
    brassDisc(g, x, y - h * .08, h * .15, '#20363a');
    text(g, k, x, y - h * .08, h * .17, P.amber);
    mono(g, v, x, y + h * .17, h * .076, '#e9e2cc');
  });
  wear(g, w, h, 400);
}
export function paintKeypadFace(g, w, h, entry = '', open = false, vane = false) {
  resetSeed(97);
  plate(g, 4, 4, w - 8, h - 8, '#24383c');
  caption(g, 'TELEGRAPH · LOCK 2', w * .46, h * .055, w * .062, P.amber, 1);
  rect(g, '#0a1214', w * .12, h * .10, w * .76, h * .15);
  pen(g, P.brass, 6); g.strokeRect(w * .12, h * .10, w * .76, h * .15);
  const nixie = open ? '#9fd3c2' : '#ffb45e';
  g.shadowColor = '#F2A93B'; g.shadowBlur = 26;
  for (let i = 0; i < 4; i++) { const x = w * (.29 + i * .14);
    if (entry[i]) mono(g, entry[i], x, h * .178, w * .17, nixie);
    else rect(g, nixie, x - w * .046, h * .170, w * .092, h * .016); }
  g.shadowBlur = 0;
  const vx = w * .85, vy = h * .055;
  disc(g, vx, vy, w * .062, P.ink);
  pen(g, P.brass, 4); g.stroke();
  text(g, vane ? 'W' : '—', vx, vy + 2, w * .085, vane ? '#9fd3c2' : P.horizon);
  wear(g, w, h, 90);
}
export function paintHatchFace(g, w, h, rings = [0, 0, 0, 'N'], open = false) {
  resetSeed(103); g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .49;
  const gr = radial(g, cx - R * .3, cy - R * .35, R * .1, cx, cy, R, [[0, '#4d6d6c'], [.55, '#2e4a4c'], [.88, '#1d3236'], [1, '#122226']]);
  disc(g, cx, cy, R, gr);
  g.strokeStyle = 'rgba(16,27,30,.8)';
  for (const f of [.97, .86, .70]) { g.lineWidth = f > .9 ? 10 : 5;
    g.beginPath(); g.arc(cx, cy, R * f, 0, 7); g.stroke(); }
  pen(g, 'rgba(185,207,201,.35)', 2);
  for (const f of [.94, .83]) { g.beginPath(); g.arc(cx, cy, R * f, 0, 7); g.stroke(); }
  for (let i = 0; i < 36; i++) { const a = i / 36 * PI * 2;
    const x = cx + cos(a) * R * .915, y = cy + sin(a) * R * .915;
    disc(g, x, y + 3, R * .026, '#101B1E');
    disc(g, x - 2, y - 2, R * .019, '#a9c2b8'); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .26;
    g.save(); g.translate(cx, cy); g.rotate(a);
    const bx = open ? R * .58 : R * .70;
    rect(g, '#16262a', bx, -R * .055, R * .24, R * .11);
    const bg = linear(g, 0, -R * .05, 0, R * .05, [[0, '#d8e4da'], [.45, '#7e9791'], [1, '#33494c']]);
    rect(g, bg, bx + 4, -R * .042, R * .22, R * .084);
    rect(g, P.rust, bx + R * .19, -R * .042, R * .03, R * .084);
    g.restore(); }
  const labels = ['A', 'B', 'C', 'D'];
  const alphabets = ['0123456789', '0123456789', '0123456789', 'NESW'];
  for (let k = 0; k < 4; k++) {
    const rOut = R * (.66 - k * .115), rIn = rOut - R * .098;
    const rg = radial(g, cx - rOut * .3, cy - rOut * .3, rIn * .4, cx, cy, rOut, k % 2 ? [[0, '#e3bc6c'], [.6, '#b98a3c'], [1, '#6d501f']] : [[0, '#f4d488'], [.6, P.brass], [1, P.shade]]);
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rOut, 0, 7); g.arc(cx, cy, rIn, 0, 7, true); g.fill();
    if (g.createConicGradient) { // light walking round turned metal
      const cg = g.createConicGradient(-.7 + k * .35, cx, cy);
      stops(cg, [[0, 'rgba(255,242,205,.40)'], [.16, 'rgba(76,58,23,.42)'],
        [.38, 'rgba(255,240,200,.08)'], [.56, 'rgba(38,28,10,.50)'],
        [.79, 'rgba(255,230,180,.26)'], [1, 'rgba(255,242,205,.40)']]);
      g.fillStyle = cg; g.beginPath();
      g.arc(cx, cy, rOut, 0, 7); g.arc(cx, cy, rIn, 0, 7, true); g.fill();
    }
    for (const f of [.22, .5, .78]) { // lathe grooves
      pen(g, f === .5 ? 'rgba(76,58,23,.35)' : 'rgba(255,240,200,.28)', 2);
      g.beginPath(); g.arc(cx, cy, rIn + (rOut - rIn) * f, 0, 7); g.stroke(); }
    pen(g, 'rgba(56,42,16,.65)', 3); // knurled grip on the rim you turn
    for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2;
      g.beginPath(); g.moveTo(cx + cos(a) * (rOut - R * .016), cy + sin(a) * (rOut - R * .016));
      g.lineTo(cx + cos(a) * rOut, cy + sin(a) * rOut); g.stroke(); }
    pen(g, 'rgba(0,0,0,.5)', 7); // ring casts on the one below
    g.beginPath(); g.arc(cx, cy + 5, rOut, .3, 2.8); g.stroke();
    pen(g, 'rgba(255,240,200,.75)', 3);
    g.beginPath(); g.arc(cx, cy, rOut - 2, 3.6, 5.6); g.stroke();
    pen(g, '#4c3a17', 3);
    g.beginPath(); g.arc(cx, cy, rOut, 0, 7); g.stroke();
    g.beginPath(); g.arc(cx, cy, rIn, 0, 7); g.stroke();
    const alpha = alphabets[k], cur = alpha.indexOf(String(rings[k]));
    for (let i = 0; i < alpha.length; i++) {
      const a = -PI / 2 + (i - cur) / alpha.length * PI * 2;
      const rr = (rOut + rIn) / 2;
      g.save(); g.translate(cx + cos(a) * rr, cy + sin(a) * rr); g.rotate(a + PI / 2);
      mono(g, alpha[i], 0, 0, R * .09, i === cur ? '#101B1E' : 'rgba(38,30,12,.82)');
      g.restore();
      pen(g, 'rgba(76,58,23,.7)', 2);
      const ta = a + PI / alpha.length;
      g.beginPath(); g.moveTo(cx + cos(ta) * rIn, cy + sin(ta) * rIn);
      g.lineTo(cx + cos(ta) * rOut, cy + sin(ta) * rOut); g.stroke();
    }
    
  }
  g.fillStyle = 'rgba(16,27,30,.88)';
  g.beginPath(); g.roundRect(cx - R * .17, cy - R * .76, R * .34, R * .56, 14); g.fill();
  pen(g, P.amber, 5);
  g.beginPath(); g.roundRect(cx - R * .17, cy - R * .76, R * .34, R * .56, 14); g.stroke();
  rings.forEach((v, k) => mono(g, String(v), cx, cy - R * (.66 - k * .115) + R * .049, R * .17, '#ffd98a'));
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(cx - R * .05, cy - R * .80);
  g.lineTo(cx + R * .05, cy - R * .80); g.lineTo(cx, cy - R * .73); g.fill();
  brassDisc(g, cx, cy, R * .17, '#2e4a4c');
  text(g, '07', cx, cy, R * .13, P.amber);
  g.fillStyle='rgba(13,22,25,.94)'; g.beginPath(); g.roundRect(cx-R*.41,cy+R*.66,R*.82,R*.19,12); g.fill();
  pen(g, P.brass, 4); g.beginPath(); g.roundRect(cx-R*.41,cy+R*.66,R*.82,R*.19,12); g.stroke();
  caption(g, 'BULKHEAD 07', cx, cy + R * .73, R * .11, 'rgba(233,226,204,.95)', 3);
  caption(g, 'NO DRY OPENING', cx, cy + R * .815, R * .062, '#ff8a70', 3);
  wear(g, w, h, 240);
}
export function paintSign(g, w, h, lines, accent = P.amber) {
  plate(g, 4, 4, w - 8, h - 8, '#1d3236');
  lines.forEach((l, i) => text(g, l[0], w / 2, h * (i + .5) / lines.length,
    l[1] || h * .3, l[2] || accent, 'center', l[3] || 'Oswald', 700, l[4] || 3));
}
export function paintLogbook(g, w, h) {
  resetSeed(109);
  rect(g, '#5a4030', 0, 0, w, h);
  rect(g, '#e9dfc4', w * .04, h * .05, w * .44, h * .9);
  rect(g, '#efe5cb', w * .52, h * .05, w * .44, h * .9);
  caption(g, 'KEEPER LOG', w * .26, h * .14, h * .085, P.steel, 3);
  text(g, 'OCTOBER 1928', w * .26, h * .23, h * .05, P.shade);
  pen(g, 'rgba(38,59,62,.55)', 2);
  for (let i = 0; i < 9; i++) { const y = h * .32 + i * h * .07;
    g.beginPath(); g.moveTo(w * .08, y);
    for (let x = 0; x <= 20; x++) g.lineTo(w * .08 + x * w * .018, y + sin(x * 2.4 + i) * 4);
    g.stroke(); }
  caption(g, 'SLUICE TABLE', w * .74, h * .15, h * .075, P.steel, 2);
  const rows = [['0', 'DRY'], ['5', '1.8M'], ['9', '3.0M']];
  rows.forEach(([a, b], i) => { const y = h * (.30 + i * .16);
    g.fillStyle = i === 1 ? 'rgba(201,75,52,.18)' : 'rgba(136,171,165,.2)';
    g.fillRect(w * .56, y - h * .065, w * .36, h * .13);
    mono(g, a, w * .63, y, h * .11, P.rust);
    mono(g, '=  ' + b, w * .80, y, h * .09, P.steel); });
  mono(g, 'never open the seal dry', w * .74, h * .84, h * .040, P.rust);
  mono(g, '— E. Voss', w * .74, h * .92, h * .05, P.shade);
}
export function paintWallChart(g, w, h) {
  resetSeed(127);
  rect(g, '#a99a78', 0, 0, w, h);
  pen(g, '#7D5D27', 12); g.strokeRect(8, 8, w - 16, h - 16);
  caption(g, 'NORTH SEA · CAISSON 07', w / 2, h * .07, w * .052, P.steel, 2);
  rect(g, 'rgba(58,95,94,.88)', w * .05, h * .13, w * .9, h * .52);
  g.fillStyle = '#8f7f5c'; g.beginPath(); g.moveTo(w * .05, h * .13);
  for (let i = 0; i <= 20; i++) g.lineTo(w * .05 + w * .9 * i / 20, h * .13 + h * .16 + sin(i * 1.7) * h * .07 + rnd() * 14);
  g.lineTo(w * .95, h * .13); g.fill();
  pen(g, P.steel, 3); g.stroke();
  for (let i = 0; i < 90; i++) mono(g, String(3 + Math.floor(rnd() * 40)),
    w * .08 + rnd() * w * .84, h * .36 + rnd() * h * .26, w * .026, 'rgba(38,59,62,.75)');
  for (let k = 0; k < 4; k++) { pen(g, `rgba(30,90,100,${.7 - k * .12})`, 2.5); g.beginPath();
    for (let x = 0; x <= 40; x++) { const px = w * .05 + w * .9 * x / 40;
      const py = h * (.40 + k * .06) + sin(x / 4 + k) * h * .035;
      x ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  const cx = w * .84, cy = h * .26;
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, r = i % 4 ? w * .045 : w * .075;
    g.fillStyle = i % 2 ? P.shade : P.steel; g.beginPath(); g.moveTo(cx, cy);
    g.lineTo(cx + cos(a - .1) * r * .3, cy + sin(a - .1) * r * .3);
    g.lineTo(cx + cos(a) * r, cy + sin(a) * r); g.fill(); }
  text(g, 'N', cx, cy - w * .095, w * .04, P.rust);
  pen(g, P.rust, 5);
  g.beginPath(); g.arc(w * .42, h * .42, w * .045, 0, 7); g.stroke();
  text(g, '07', w * .42, h * .42, w * .045, P.rust);
  rect(g, '#c9b992', w * .05, h * .70, w * .9, h * .24);
  pen(g, 'rgba(201,75,52,.45)', 1);
  for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo(w * .05 + w * .9 * i / 24, h * .70); g.lineTo(w * .05 + w * .9 * i / 24, h * .94); g.stroke(); }
  pen(g, '#1E7E7A', 6); g.beginPath();
  for (let i = 0; i <= 100; i++) { const t = i / 100;
    const y = h * .82 - sin(t * PI * 4 - .6) * h * .085;
    i ? g.lineTo(w * .05 + w * .9 * t, y) : g.moveTo(w * .05, y); } g.stroke();
  caption(g, 'SPRING TIDE', w * .16, h * .735, w * .034, P.rust, 2);
  wear(g, w, h, 140);
}
