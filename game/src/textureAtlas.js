// Painted faces of the room: storm glass, stencils, dials, charts and brass
// plates, drawn at high resolution so a 768px frame still reads like print.
import * as THREE from '../vendor/three.module.min.js';

export const P = { storm:'#B9CFC9', horizon:'#88ABA5', fog:'#DCE7E1', steel:'#263B3E',
  wet:'#3A5556', chalk:'#C8C2B0', water:'#1E7E7A', shallow:'#47C4B4', foam:'#E5F7F2',
  brass:'#C99944', shade:'#7D5D27', verd:'#4C9A86', amber:'#F2A93B', rust:'#C94B34', ink:'#101B1E' };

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
  const dot = (cx, cy) => { g.fillStyle = '#142326'; g.beginPath(); g.arc(cx, cy + 2, r, 0, 7); g.fill();
    g.fillStyle = '#9db8b0'; g.beginPath(); g.arc(cx - 1, cy - 1, r * .72, 0, 7); g.fill();
    g.fillStyle = '#e8f2ec'; g.beginPath(); g.arc(cx - 2, cy - 3, r * .3, 0, 7); g.fill(); };
  for (let i = x + 16; i < x + w - 8; i += step) { dot(i, y + 14); dot(i, y + h - 14); }
  for (let i = y + 16; i < y + h - 8; i += step) { dot(x + 14, i); dot(x + w - 14, i); }
}
export function plate(g, x, y, w, h, fill = P.steel, edge = P.brass) {
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 8, y + 12, w, h);
  const gr = g.createLinearGradient(x, y, x, y + h);
  gr.addColorStop(0, fill); gr.addColorStop(.5, fill); gr.addColorStop(1, '#16262a');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.strokeStyle = edge; g.lineWidth = 5; g.strokeRect(x + 3, y + 3, w - 6, h - 6);
  g.strokeStyle = 'rgba(220,231,225,.35)'; g.lineWidth = 2; g.strokeRect(x + 11, y + 11, w - 22, h - 22);
  rivets(g, x, y, w, h, 58, 5);
}
export function text(g, s, x, y, size, color = P.chalk, align = 'center', font = 'Oswald', weight = 700, spacing = 0) {
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.font = `${weight} ${size}px ${font}, sans-serif`;
  try { g.letterSpacing = spacing + 'px'; } catch (e) { /* older canvas */ }
  g.fillText(s, x, y); try { g.letterSpacing = '0px'; } catch (e) { /* noop */ }
}
export function wear(g, w, h, n = 500, dark = true) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = dark && rnd() < .6 ? `rgba(16,27,30,${.05 + rnd() * .16})` : `rgba(220,231,225,${.04 + rnd() * .1})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 2 + rnd() * 26, 1 + rnd() * 7, rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 46; i++) { const x = rnd() * w, y = rnd() * h * .7;
    g.fillStyle = `rgba(38,59,62,${.06 + rnd() * .14})`; g.fillRect(x, y, 2 + rnd() * 7, 40 + rnd() * 220); }
}
export function brassDisc(g, cx, cy, r, inner = '#e9dfc4') {
  const gr = g.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r);
  gr.addColorStop(0, '#f4d488'); gr.addColorStop(.55, P.brass); gr.addColorStop(.85, P.shade); gr.addColorStop(1, '#4c3a17');
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(cx + 6, cy + 10, r, 0, 7); g.fill();
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.fillStyle = inner; g.beginPath(); g.arc(cx, cy, r * .84, 0, 7); g.fill();
  g.strokeStyle = 'rgba(125,93,39,.8)'; g.lineWidth = 3;
  g.beginPath(); g.arc(cx, cy, r * .84, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.fillStyle = '#5d471c'; g.beginPath(); g.arc(cx + Math.cos(a) * r * .93, cy + Math.sin(a) * r * .93, r * .035 + 2, 0, 7); g.fill(); }
}

export function paintStormSea(g, w, h, beam = 1, clues = true) {
  resetSeed(19);
  const sky = g.createLinearGradient(0, 0, 0, h * .58);
  sky.addColorStop(0, '#557276'); sky.addColorStop(.38, '#a9beb2'); sky.addColorStop(.75, '#d8e2d2'); sky.addColorStop(1, P.horizon);
  g.fillStyle = sky; g.fillRect(0, 0, w, h * .58);
  for (let i = 0; i < 130; i++) {
    const y = rnd() * h * .46, x = rnd() * w, r = 40 + rnd() * 190;
    g.fillStyle = rnd() < .42 ? `rgba(246,248,240,${.25 + rnd() * .5})` : `rgba(58,86,90,${.20 + rnd() * .38})`;
    g.beginPath(); g.ellipse(x, y, r, r * (.13 + rnd() * .12), -.06, 0, 7); g.fill();
  }
  const glow = g.createRadialGradient(w * .68, h * .2, 10, w * .68, h * .2, w * .55);
  glow.addColorStop(0, 'rgba(255,236,190,.38)'); glow.addColorStop(.25, 'rgba(242,215,160,.16)'); glow.addColorStop(1, 'rgba(242,215,160,0)');
  g.fillStyle = glow; g.fillRect(0, 0, w, h * .6);
  g.fillStyle = '#5f7d7c'; g.beginPath(); g.moveTo(0, h * .56);
  for (let x = 0; x <= w * .46; x += 18) g.lineTo(x, h * .56 - Math.sin(x / w * 9) * h * .028 - rnd() * 8);
  g.lineTo(w * .46, h * .58); g.lineTo(0, h * .58); g.fill();
  const lx = w * (clues ? .84 : .78), ly = h * .575;
  g.fillStyle = '#33494c'; g.beginPath(); g.moveTo(lx - w * .17, ly);
  g.lineTo(lx - w * .07, ly - h * .045); g.lineTo(lx + w * .02, ly - h * .06);
  g.lineTo(lx + w * .13, ly - h * .03); g.lineTo(lx + w * .19, ly); g.fill();
  const tw = w * .135, th = h * .30, ty = ly - h * .05;
  g.fillStyle = 'rgba(16,27,30,.35)'; g.fillRect(lx - tw / 2 + 8, ty - th, tw, th);
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? P.rust : '#f0ead8';
    const yy = ty - th * (i + 1) / 5, ww = tw * (1 - i * .07);
    g.beginPath(); g.moveTo(lx - ww / 2 - 3, yy + th / 5); g.lineTo(lx - ww / 2, yy);
    g.lineTo(lx + ww / 2, yy); g.lineTo(lx + ww / 2 + 3, yy + th / 5); g.fill(); }
  g.fillStyle = P.ink; g.fillRect(lx - tw * .72, ty - th - h * .018, tw * 1.44, h * .014);
  g.fillStyle = '#2b3d40'; g.fillRect(lx - tw * .42, ty - th - h * .062, tw * .84, h * .046);
  g.fillStyle = '#ffe2a0'; g.fillRect(lx - tw * .34, ty - th - h * .060, tw * .68, h * .042);
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(lx - tw * .6, ty - th - h * .062);
  g.lineTo(lx, ty - th - h * .105); g.lineTo(lx + tw * .6, ty - th - h * .062); g.fill();
  { const sh = g.createLinearGradient(lx - tw/2, 0, lx + tw/2, 0); // round tower, storm side dark
    sh.addColorStop(0,'rgba(16,27,30,.42)'); sh.addColorStop(.38,'rgba(255,240,200,.14)'); sh.addColorStop(1,'rgba(16,27,30,.48)');
    g.fillStyle = sh; g.fillRect(lx - tw/2, ty - th, tw, th);
    g.fillStyle = P.ink; for (let i=0;i<3;i++) g.fillRect(lx-7, ty-th*(.78-i*.26), 14, 24); }
  if (beam > 0) { // amber flash sweeping the fog
    const bg = g.createLinearGradient(lx, 0, lx - w * .72, 0);
    bg.addColorStop(0, `rgba(255,205,110,${.98 * beam})`); bg.addColorStop(1, 'rgba(255,205,110,0)');
    g.fillStyle = bg; g.beginPath(); g.moveTo(lx, ty - th - h * .04);
    g.lineTo(lx - w * .74, ty - th - h * .17); g.lineTo(lx - w * .74, ty - th + h * .075); g.fill();
    const cg = g.createRadialGradient(lx, ty - th - h * .04, 2, lx, ty - th - h * .04, w * .12);
    cg.addColorStop(0, 'rgba(255,230,170,1)'); cg.addColorStop(1, 'rgba(255,200,100,0)');
    g.fillStyle = cg; g.beginPath(); g.arc(lx, ty - th - h * .04, w * .12, 0, 7); g.fill();
  }
  const sea = g.createLinearGradient(0, h * .57, 0, h);
  sea.addColorStop(0, '#4d8884'); sea.addColorStop(.3, '#1d5f66'); sea.addColorStop(1, '#0e3a44');
  g.fillStyle = sea; g.fillRect(0, h * .57, w, h * .43);
  for (let row = 0; row < 42; row++) {
    const y = h * .575 + Math.pow(row / 42, 1.7) * h * .42, amp = 2 + row * .55;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w, len = 18 + rnd() * (30 + row * 4);
      g.strokeStyle = rnd() < .55 ? `rgba(229,247,242,${.25 + rnd() * .65})` : `rgba(16,45,52,${.3 + rnd() * .4})`;
      g.lineWidth = 1 + row * .09; g.beginPath();
      for (let s = 0; s <= 8; s++) { const px = x + len * s / 8, py = y + Math.sin(s * 1.4 + row) * amp * .4;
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
      g.beginPath(); g.arc(x + (rnd() - .5) * s * 2.4, y + s * .1 + rnd() * s * .3, 1 + rnd() * 4, 0, 7); g.fill(); }
  }
  if (!clues) return; // beyond the bulkhead: open sea, no repeated clue board
  const px = w * .33, pw = w * .065, top = h * .22, bot = h * .99;
  g.fillStyle = 'rgba(16,27,30,.4)'; g.fillRect(px - pw / 2 + 12, top, pw, bot - top);
  for (let i = 0; i < 8; i++) { const y = top + (bot - top) * i / 8;
    g.fillStyle = i % 2 ? '#22383c' : '#e9e2cc'; g.fillRect(px - pw / 2, y, pw, (bot - top) / 8);
    g.fillStyle = 'rgba(76,154,134,.35)'; g.fillRect(px - pw / 2, y + (bot - top) / 8 - 10, pw, 10); }
  g.strokeStyle = P.ink; g.lineWidth = 5; g.strokeRect(px - pw / 2, top, pw, bot - top);
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(px - pw * .75, top); g.lineTo(px, top - h * .045); g.lineTo(px + pw * .75, top); g.fill();
  g.fillStyle='rgba(0,0,0,.4)'; g.fillRect(px-w*.135+8,h*.30+10,w*.27,h*.165);
  g.fillStyle='#e9e2cc'; g.fillRect(px-w*.135,h*.30,w*.27,h*.165);
  g.strokeStyle=P.ink; g.lineWidth=6; g.strokeRect(px-w*.135+3,h*.30+3,w*.27-6,h*.165-6);
  g.fillStyle=P.rust; g.fillRect(px-w*.135,h*.438,w*.27,5);
  text(g, '7M', px, h * .365, h * .13, P.rust);
  text(g, 'SEA', px, h * .448, h * .028, P.ink, 'center', 'Oswald', 700, 4);
  for (let i = 0; i <= 7; i++) { const y = top + (bot - top) * i / 8;
    g.fillStyle = P.rust; g.fillRect(px + pw / 2, y - 3, w * .035, 6); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(240,250,246,${.4 + rnd() * .6})`;
    g.beginPath(); g.arc(px + (rnd() - .5) * w * .3, h * .93 + (rnd() - .5) * h * .1, 1 + rnd() * 6, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(235,247,244,.16)'; g.lineWidth = 2;
  for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 13, y + 34); g.stroke(); }
}

export function drawTidePilasterTexture(g, w, h) {
  // TRUE SCALE: board y -0.1..3.55 m; the 1.8M tick meets the real surface.
  resetSeed(31);
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#6d7668'); gr.addColorStop(.45, '#c9c3ae'); gr.addColorStop(1, '#77806f');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#263B3E'; g.fillRect(0, 0, 16, h); g.fillRect(w - 16, 0, 16, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(30,80,80,${.10 + rnd() * .2})`;
    g.fillRect(rnd() * w, h * .45 + rnd() * h * .5, 3 + rnd() * 9, 60 + rnd() * 240); } // algae weep
  wear(g, w, h, 200);
  const Y = L => (3.55 - L) / 3.65 * h;
  for (let i = 0; i <= 36; i++) { const y = Y(i / 10);
    g.fillStyle = i % 6 ? 'rgba(38,59,62,.7)' : P.steel;
    g.fillRect(w * .07, y - 2, i % 6 ? w * .15 : w * .26, i % 6 ? 4 : 7); }
  for (const [L, label, col] of [[3.0, '3.0M', P.rust], [1.8, '1.8M', P.rust], [0, '0.0M', P.steel]]) {
    g.fillStyle = col; g.fillRect(0, Y(L) - 7, w, 14); // the tick itself, at the water
    g.fillStyle = 'rgba(238,231,208,.96)';
    g.fillRect(w * .16, Y(L) - h * .082, w * .76, h * .068);
    g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(w * .16, Y(L) - h * .082, w * .76, h * .068);
    text(g, label, w * .54, Y(L) - h * .047, w * .34, col);
  }
  g.save(); g.translate(w * .54, Y(2.44)); g.rotate(-.015); // stencil between the floods
  g.fillStyle = P.rust; g.fillRect(-w * .36, -h * .034, w * .72, h * .068);
  text(g, 'V-5', 0, 2, w * .36, '#f3ead2', 'center', 'Oswald', 700, 2); g.restore();
}
export function paintSluiceDial(g, w, h, notch = 5) {
  resetSeed(41); g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * .47;
  brassDisc(g, cx, cy, r, '#e7dcc0');
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 6, hot = [0, 5, 9].includes(i);
    g.strokeStyle = hot ? P.rust : P.steel; g.lineWidth = hot ? 9 : 5;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .66, cy + Math.sin(a) * r * .66);
    g.lineTo(cx + Math.cos(a) * r * .79, cy + Math.sin(a) * r * .79); g.stroke();
    text(g, String(i), cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .17, hot ? P.rust : P.steel);
  }
  text(g, 'SLUICE', cx, cy - r * .24, r * .13, P.shade, 'center', 'Oswald', 700, 3);
  text(g, 'NORTH SEA · 1928', cx, cy + r * .30, r * .085, P.steel);
  const a = -Math.PI / 2 + notch * Math.PI / 6;
  g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2); // needle drawn up, notch 0 at top
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(-r * .05, r * .1); g.lineTo(0, -r * .78);
  g.lineTo(r * .05, r * .1); g.fill(); g.restore();
  const gr = g.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, r * .17);
  gr.addColorStop(0, '#f4d488'); gr.addColorStop(1, P.shade);
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * .16, 0, 7); g.fill();
  g.strokeStyle = '#4c3a17'; g.lineWidth = 4; g.stroke();
}

export function paintManometer(g, w, h, open = true) {
  resetSeed(53);
  plate(g, 4, 4, w - 8, h - 8, '#2e4a4c');
  text(g, 'HYDRO MANOMETER', w / 2, h * .075, w * .062, P.amber, 'center', 'Oswald', 700, 2);
  const cx = w / 2, cy = h * .44, r = w * .40;
  brassDisc(g, cx, cy, r, open ? '#efe4c8' : '#33494c');
  if (open) {
    for (let i = 0; i <= 20; i++) { const a = Math.PI * .75 + i / 20 * Math.PI * 1.5;
      g.strokeStyle = i > 15 ? P.rust : P.steel; g.lineWidth = i % 5 ? 3 : 7;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .68, cy + Math.sin(a) * r * .68);
      g.lineTo(cx + Math.cos(a) * r * .80, cy + Math.sin(a) * r * .80); g.stroke(); }
    for (const [v, f] of [[0, 0], [20, .25], [40, .5], [60, .75], [80, 1]]) {
      const a = Math.PI * .75 + f * Math.PI * 1.5;
      text(g, String(v), cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .15, P.steel); }
    const a = Math.PI * .75 + 47 / 80 * Math.PI * 1.5;
    g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2);
    g.fillStyle = P.rust; g.beginPath(); g.moveTo(-7, r * .14); g.lineTo(0, -r * .74); g.lineTo(7, r * .14); g.fill(); g.restore();
    g.fillStyle = P.ink; g.beginPath(); g.arc(cx, cy, r * .1, 0, 7); g.fill();
    g.fillStyle = P.ink; g.fillRect(cx - r * .52, cy + r * .30, r * 1.04, r * .56);
    g.strokeStyle = P.brass; g.lineWidth = 5; g.strokeRect(cx - r * .52, cy + r * .30, r * 1.04, r * .56);
    text(g, '47', cx, cy + r * .59, r * .54, '#ffb45e', 'center', 'IBM Plex Mono');
    text(g, 'kPa · WELL LINE', cx, cy + r * .24, r * .1, P.shade);
  } else {
    text(g, 'SEALED', cx, cy, r * .22, P.chalk, 'center', 'Oswald', 700, 4);
    text(g, 'BY PIPE PRESSURE', cx, cy + r * .24, r * .1, P.horizon);
  }
  { const pg=g.createLinearGradient(cx-16,0,cx+16,0); pg.addColorStop(0,'#5d3a22'); pg.addColorStop(.45,'#d89a5e'); pg.addColorStop(1,'#4c2c18');
    g.fillStyle=pg; g.fillRect(cx-15,cy+r*.92,30,h*.13); g.fillStyle=P.brass; g.fillRect(cx-34,cy+r*.92,68,16); g.fillRect(cx-34,h*.845,68,14);
    g.fillStyle='rgba(255,255,255,.20)'; g.beginPath(); g.ellipse(cx-r*.38,cy-r*.42,r*.34,r*.13,-.7,0,7); g.fill(); }
  g.save(); g.translate(w / 2, h * .895); g.rotate(-.01);
  text(g, 'KEYPAD = MANO + CARD', 0, 0, w * .066, 'rgba(240,244,232,.95)', 'center', 'IBM Plex Mono');
  g.restore();
  wear(g, w, h, 120);
}

export function drawTideChartMatrix(g, w, h, card = false) {
  resetSeed(67);
  g.fillStyle = '#e3d9bd'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7D5D27'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
  text(g, 'TIDE MATRIX · OCT 1928', w / 2, h * .06, w * .055, P.steel, 'center', 'Oswald', 700, 2);
  g.strokeStyle = 'rgba(38,59,62,.5)'; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) { g.beginPath();
    for (let x = 0; x <= w; x += 14) { const y = h * .94 - i * 9 + Math.sin(x / 60 + i) * 7;
      x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  const cols = 6, rows = 5, x0 = w * .07, y0 = h * .13, cw = w * .86 / cols, ch = h * .58 / rows;
  const hot = new Set(['2,2', '3,2']);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * cw, y = y0 + r * ch, isHot = hot.has(c + ',' + r);
    g.fillStyle = (r + c) % 2 ? 'rgba(136,171,165,.30)' : 'rgba(255,250,235,.55)';
    g.fillRect(x, y, cw - 2, ch - 2);
    g.strokeStyle = 'rgba(38,59,62,.55)'; g.lineWidth = 1.5; g.strokeRect(x, y, cw - 2, ch - 2);
    const v = isHot ? (c === 2 ? '2' : '9') : String(10 + Math.floor(rnd() * 89));
    text(g, v, x + cw / 2, y + ch / 2, isHot && card ? ch * .78 : ch * .44,
      isHot && card ? P.rust : '#33504f', 'center', 'IBM Plex Mono');
  }
  if (card) {
    g.save();
    g.beginPath(); g.rect(w * .15, h * .15, w * .70, h * .52);
    for (const c of [2, 3]) { const x = x0 + c * cw, y = y0 + 2 * ch;
      g.rect(x + 3, y + 3, cw - 8, ch - 8); }
    g.fillStyle = 'rgba(216,199,160,.97)'; g.fill('evenodd');
    g.restore();
    g.strokeStyle = '#7D5D27'; g.lineWidth = 5; g.strokeRect(w * .15, h * .15, w * .70, h * .52);
    for (const c of [2, 3]) { const x = x0 + c * cw, y = y0 + 2 * ch;
      g.strokeStyle = P.amber; g.lineWidth = 7; g.strokeRect(x + 3, y + 3, cw - 8, ch - 8); }
    text(g, 'PUNCH CARD', w / 2, h * .175, w * .07, '#7e2b1d', 'center', 'Oswald', 700, 5);
    text(g,'CAISSON 07 · TIDE MASK · E. VOSS',w/2,h*.625,19,'#7D5D27','center','IBM Plex Mono');
    g.strokeStyle='rgba(126,43,29,.55)'; g.lineWidth=2; g.strokeRect(w*.17,h*.20,w*.66,h*.45);
    for(let r2=0;r2<5;r2++)for(let c2=0;c2<16;c2++){ if(r2===2&&c2>4&&c2<12) continue;
      g.fillStyle='rgba(38,59,62,.8)'; g.beginPath(); g.arc(w*.19+c2*w*.041,h*(.24+r2*.088),3.6,0,7); g.fill(); }
    g.fillStyle = P.ink; g.fillRect(w * .14, h * .775, w * .72, h * .20);
    g.strokeStyle = P.amber; g.lineWidth = 6; g.strokeRect(w * .14, h * .775, w * .72, h * .20);
    text(g, '29', w / 2, h * .88, h * .21, '#ffb45e', 'center', 'IBM Plex Mono');
  }
  wear(g, w, h, 160);
}

export function drawBarographPaper(g, w, h, open = true) {
  resetSeed(71);
  plate(g, 4, 4, w - 8, h - 8, '#4a3a22', P.brass);
  text(g, 'BAROGRAPH', w / 2, h * .07, w * .085, P.amber, 'center', 'Oswald', 700, 5);
  const x = w * .09, y = h * .15, ww = w * .82, hh = h * .58;
  g.fillStyle = '#eadfc2'; g.fillRect(x, y, ww, hh);
  g.strokeStyle = 'rgba(201,75,52,.4)'; g.lineWidth = 1;
  for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo(x + ww * i / 24, y); g.lineTo(x + ww * i / 24, y + hh); g.stroke(); }
  for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(x, y + hh * i / 12); g.lineTo(x + ww, y + hh * i / 12); g.stroke(); }
  g.strokeStyle = '#263B3E'; g.lineWidth = 5; g.beginPath();
  for (let i = 0; i <= 100; i++) { const t = i / 100;
    const yy = y + hh * (.28 + t * .48 + Math.sin(t * 17) * .05 + Math.sin(t * 47) * .018);
    i ? g.lineTo(x + ww * t, yy) : g.moveTo(x, yy); } g.stroke();
  g.strokeStyle = P.rust; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i <= 100; i++) { const t = i / 100;
    const yy = y + hh * (.80 - t * .34 + Math.sin(t * 23 + 2) * .04);
    i ? g.lineTo(x + ww * t, yy) : g.moveTo(x, yy); } g.stroke();
  if (!open) {
    g.fillStyle = 'rgba(185,207,201,.30)'; g.fillRect(x, y, ww, hh);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath();
    g.moveTo(x + ww * .1, y + hh); g.lineTo(x + ww * .45, y); g.lineTo(x + ww * .62, y); g.lineTo(x + ww * .28, y + hh); g.fill();
    text(g, 'LOCKED GLASS', w / 2, h * .86, w * .075, P.chalk, 'center', 'Oswald', 700, 3);
  } else {
    g.fillStyle = P.ink; g.fillRect(w * .16, h * .78, w * .68, h * .16);
    g.strokeStyle = P.brass; g.lineWidth = 4; g.strokeRect(w * .16, h * .78, w * .68, h * .16);
    text(g, 'DRIFT: 7', w / 2, h * .865, w * .13, '#ffb45e', 'center', 'IBM Plex Mono');
  }
}

export function paintFloorPlate(g, w, h) {
  resetSeed(83);
  g.fillStyle = '#2c4447'; g.fillRect(0, 0, w, h);
  plate(g, 10, 10, w - 20, h - 20, '#33504f', '#8fa8a0');
  text(g, 'SEAL  =', w / 2, h * .16, h * .15, P.amber, 'center', 'Oswald', 700, 6);
  const rows = [['A', 'SEA−WELL'], ['B', 'BARO DRIFT'], ['C', 'BEACON'], ['D', 'VANE']];
  rows.forEach(([k, v], i) => {
    const x = w * (.14 + i * .24), y = h * .55;
    brassDisc(g, x, y - h * .08, h * .15, '#20363a');
    text(g, k, x, y - h * .08, h * .17, P.amber);
    text(g, v, x, y + h * .17, h * .095, '#e9e2cc', 'center', 'IBM Plex Mono');
  });
  wear(g, w, h, 400);
}

export function paintKeypadFace(g, w, h, entry = '', open = false, vane = false) {
  resetSeed(97);
  plate(g, 4, 4, w - 8, h - 8, '#24383c');
  text(g, 'TELEGRAPH · LOCK 2', w * .46, h * .055, w * .062, P.amber, 'center', 'Oswald', 700, 1);
  g.fillStyle = '#0a1214'; g.fillRect(w * .12, h * .10, w * .76, h * .15);
  g.strokeStyle = P.brass; g.lineWidth = 6; g.strokeRect(w * .12, h * .10, w * .76, h * .15);
  const shown = (entry + '····').slice(0, 4).split('').join(' ');
  g.shadowColor = '#F2A93B'; g.shadowBlur = 26;
  text(g, shown, w / 2, h * .178, w * .17, open ? '#9fd3c2' : '#ffb45e', 'center', 'IBM Plex Mono');
  g.shadowBlur = 0;
  const vx = w * .85, vy = h * .055;
  g.fillStyle = P.ink; g.beginPath(); g.arc(vx, vy, w * .062, 0, 7); g.fill();
  g.strokeStyle = P.brass; g.lineWidth = 4; g.stroke();
  text(g, vane ? 'W' : '—', vx, vy + 2, w * .085, vane ? '#9fd3c2' : P.horizon);
  wear(g, w, h, 90);
}

export function paintHatchFace(g, w, h, rings = [0, 0, 0, 'N'], open = false) {
  resetSeed(103); g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .49;
  const gr = g.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R);
  gr.addColorStop(0, '#4d6d6c'); gr.addColorStop(.55, '#2e4a4c'); gr.addColorStop(.88, '#1d3236'); gr.addColorStop(1, '#122226');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = 'rgba(16,27,30,.8)';
  for (const f of [.97, .86, .70]) { g.lineWidth = f > .9 ? 10 : 5;
    g.beginPath(); g.arc(cx, cy, R * f, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(185,207,201,.35)'; g.lineWidth = 2;
  for (const f of [.94, .83]) { g.beginPath(); g.arc(cx, cy, R * f, 0, 7); g.stroke(); }
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2;
    const x = cx + Math.cos(a) * R * .915, y = cy + Math.sin(a) * R * .915;
    g.fillStyle = '#101B1E'; g.beginPath(); g.arc(x, y + 3, R * .026, 0, 7); g.fill();
    g.fillStyle = '#a9c2b8'; g.beginPath(); g.arc(x - 2, y - 2, R * .019, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .26;
    g.save(); g.translate(cx, cy); g.rotate(a);
    const bx = open ? R * .58 : R * .70;
    g.fillStyle = '#16262a'; g.fillRect(bx, -R * .055, R * .24, R * .11);
    const bg = g.createLinearGradient(0, -R * .05, 0, R * .05);
    bg.addColorStop(0, '#d8e4da'); bg.addColorStop(.45, '#7e9791'); bg.addColorStop(1, '#33494c');
    g.fillStyle = bg; g.fillRect(bx + 4, -R * .042, R * .22, R * .084);
    g.fillStyle = P.rust; g.fillRect(bx + R * .19, -R * .042, R * .03, R * .084);
    g.restore(); }
  const labels = ['A', 'B', 'C', 'D'];
  const alphabets = ['0123456789', '0123456789', '0123456789', 'NESW'];
  for (let k = 0; k < 4; k++) {
    const rOut = R * (.66 - k * .115), rIn = rOut - R * .098;
    const rg = g.createRadialGradient(cx - rOut * .3, cy - rOut * .3, rIn * .4, cx, cy, rOut);
    rg.addColorStop(0, '#f0cd7e'); rg.addColorStop(.6, P.brass); rg.addColorStop(1, P.shade);
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rOut, 0, 7); g.arc(cx, cy, rIn, 0, 7, true); g.fill();
    g.strokeStyle = '#4c3a17'; g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, rOut, 0, 7); g.stroke();
    g.beginPath(); g.arc(cx, cy, rIn, 0, 7); g.stroke();
    const alpha = alphabets[k], cur = alpha.indexOf(String(rings[k]));
    for (let i = 0; i < alpha.length; i++) {
      const a = -Math.PI / 2 + (i - cur) / alpha.length * Math.PI * 2;
      const rr = (rOut + rIn) / 2;
      g.save(); g.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.rotate(a + Math.PI / 2);
      text(g, alpha[i], 0, 0, R * .075, i === cur ? '#101B1E' : 'rgba(38,30,12,.82)', 'center', 'IBM Plex Mono');
      g.restore();
      g.strokeStyle = 'rgba(76,58,23,.7)'; g.lineWidth = 2;
      const ta = a + Math.PI / alpha.length;
      g.beginPath(); g.moveTo(cx + Math.cos(ta) * rIn, cy + Math.sin(ta) * rIn);
      g.lineTo(cx + Math.cos(ta) * rOut, cy + Math.sin(ta) * rOut); g.stroke();
    }
    
  }
  g.fillStyle = 'rgba(16,27,30,.88)';
  g.beginPath(); g.roundRect(cx - R * .105, cy - R * .735, R * .21, R * .52, 14); g.fill();
  g.strokeStyle = P.amber; g.lineWidth = 5;
  g.beginPath(); g.roundRect(cx - R * .105, cy - R * .735, R * .21, R * .52, 14); g.stroke();
  rings.forEach((v, k) => text(g, String(v), cx, cy - R * (.66 - k * .115) + R * .049, R * .15, '#ffd98a', 'center', 'IBM Plex Mono'));
  g.fillStyle = P.rust; g.beginPath(); g.moveTo(cx - R * .05, cy - R * .80);
  g.lineTo(cx + R * .05, cy - R * .80); g.lineTo(cx, cy - R * .73); g.fill();
  brassDisc(g, cx, cy, R * .17, '#2e4a4c');
  text(g, '07', cx, cy, R * .13, P.amber);
  g.fillStyle='rgba(13,22,25,.94)'; g.beginPath(); g.roundRect(cx-R*.41,cy+R*.695,R*.82,R*.20,12); g.fill();
  g.strokeStyle=P.brass; g.lineWidth=4; g.beginPath(); g.roundRect(cx-R*.41,cy+R*.695,R*.82,R*.20,12); g.stroke();
  text(g, 'BULKHEAD 07', cx, cy + R * .765, R * .105, 'rgba(233,226,204,.95)', 'center', 'Oswald', 700, 3);
  text(g, 'NO DRY OPENING', cx, cy + R * .85, R * .062, '#ff8a70', 'center', 'Oswald', 700, 3);
  wear(g, w, h, 240);
}

export function paintSign(g, w, h, lines, accent = P.amber) {
  plate(g, 4, 4, w - 8, h - 8, '#1d3236');
  lines.forEach((l, i) => text(g, l[0], w / 2, h * (i + .5) / lines.length,
    l[1] || h * .3, l[2] || accent, 'center', l[3] || 'Oswald', 700, l[4] || 3));
}

export function paintLogbook(g, w, h) {
  resetSeed(109);
  g.fillStyle = '#5a4030'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e9dfc4'; g.fillRect(w * .04, h * .05, w * .44, h * .9);
  g.fillStyle = '#efe5cb'; g.fillRect(w * .52, h * .05, w * .44, h * .9);
  text(g, 'KEEPER LOG', w * .26, h * .14, h * .085, P.steel, 'center', 'Oswald', 700, 3);
  text(g, 'OCTOBER 1928', w * .26, h * .23, h * .05, P.shade);
  g.strokeStyle = 'rgba(38,59,62,.55)'; g.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const y = h * .32 + i * h * .07;
    g.beginPath(); g.moveTo(w * .08, y);
    for (let x = 0; x <= 20; x++) g.lineTo(w * .08 + x * w * .018, y + Math.sin(x * 2.4 + i) * 4);
    g.stroke(); }
  text(g, 'SLUICE TABLE', w * .74, h * .15, h * .075, P.steel, 'center', 'Oswald', 700, 2);
  const rows = [['0', 'DRY'], ['5', '1.8M'], ['9', '3.0M']];
  rows.forEach(([a, b], i) => { const y = h * (.30 + i * .16);
    g.fillStyle = i === 1 ? 'rgba(201,75,52,.18)' : 'rgba(136,171,165,.2)';
    g.fillRect(w * .56, y - h * .065, w * .36, h * .13);
    text(g, a, w * .63, y, h * .11, P.rust, 'center', 'IBM Plex Mono');
    text(g, '=  ' + b, w * .80, y, h * .09, P.steel, 'center', 'IBM Plex Mono'); });
  text(g, 'never open the seal dry', w * .74, h * .84, h * .055, P.rust, 'center', 'IBM Plex Mono');
  text(g, '— E. Voss', w * .74, h * .92, h * .05, P.shade, 'center', 'IBM Plex Mono');
}

export function paintWallChart(g, w, h) {
  resetSeed(127);
  g.fillStyle = '#ddd2b2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7D5D27'; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16);
  text(g, 'NORTH SEA · CAISSON 07', w / 2, h * .07, w * .052, P.steel, 'center', 'Oswald', 700, 2);
  g.fillStyle = 'rgba(136,171,165,.55)'; g.fillRect(w * .05, h * .13, w * .9, h * .52);
  g.fillStyle = '#cbbd97'; g.beginPath(); g.moveTo(w * .05, h * .13);
  for (let i = 0; i <= 20; i++) g.lineTo(w * .05 + w * .9 * i / 20, h * .13 + h * .16 + Math.sin(i * 1.7) * h * .07 + rnd() * 14);
  g.lineTo(w * .95, h * .13); g.fill();
  g.strokeStyle = P.steel; g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 90; i++) text(g, String(3 + Math.floor(rnd() * 40)),
    w * .08 + rnd() * w * .84, h * .36 + rnd() * h * .26, w * .026, 'rgba(38,59,62,.75)', 'center', 'IBM Plex Mono');
  for (let k = 0; k < 4; k++) { g.strokeStyle = `rgba(30,90,100,${.7 - k * .12})`; g.lineWidth = 2.5; g.beginPath();
    for (let x = 0; x <= 40; x++) { const px = w * .05 + w * .9 * x / 40;
      const py = h * (.40 + k * .06) + Math.sin(x / 4 + k) * h * .035;
      x ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  const cx = w * .84, cy = h * .26;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 4 ? w * .045 : w * .075;
    g.fillStyle = i % 2 ? P.shade : P.steel; g.beginPath(); g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a - .1) * r * .3, cy + Math.sin(a - .1) * r * .3);
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.fill(); }
  text(g, 'N', cx, cy - w * .095, w * .04, P.rust);
  g.strokeStyle = P.rust; g.lineWidth = 5;
  g.beginPath(); g.arc(w * .42, h * .42, w * .045, 0, 7); g.stroke();
  text(g, '07', w * .42, h * .42, w * .045, P.rust);
  g.fillStyle = '#efe5cb'; g.fillRect(w * .05, h * .70, w * .9, h * .24);
  g.strokeStyle = 'rgba(201,75,52,.45)'; g.lineWidth = 1;
  for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo(w * .05 + w * .9 * i / 24, h * .70); g.lineTo(w * .05 + w * .9 * i / 24, h * .94); g.stroke(); }
  g.strokeStyle = '#1E7E7A'; g.lineWidth = 6; g.beginPath();
  for (let i = 0; i <= 100; i++) { const t = i / 100;
    const y = h * .82 - Math.sin(t * Math.PI * 4 - .6) * h * .085;
    i ? g.lineTo(w * .05 + w * .9 * t, y) : g.moveTo(w * .05, y); } g.stroke();
  text(g, 'SPRING TIDE', w * .16, h * .735, w * .034, P.rust, 'center', 'Oswald', 700, 2);
  wear(g, w, h, 140);
}
