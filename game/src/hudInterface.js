// Brass-and-chalk interface, laid out to the pixel: title plate, three lock
// lamps, tide gauge, six-slot tray, station faces, notebook and debrief.
import { ITEMS, itemById } from './inventorySystem.js';
import { hintStatus } from './hintDirector.js';
import { gradeOf } from './puzzleGraph.js';
import { tideName } from './tideSimulation.js';
import { P, paintSluiceDial, paintManometer, drawTideChartMatrix, drawBarographPaper,
  paintHatchFace, paintFloorPlate, paintLogbook, text, caption, mono, disc, stops, plate } from './textureAtlas.js';
const el = (tag, cls, html = '') => { const e = document.createElement(tag);
  if (cls) e.className = cls; e.innerHTML = html; return e; };
export function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
const div = (cls, html) => el('div', cls, html);
function face(w, h, fn, dw, dh) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'face';
  c.style.width = (dw || w) + 'px'; c.style.height = (dh || h) + 'px';
  fn(c.getContext('2d'), w, h); return c;
}
function btn(label, act, arg, cls = '') {
  const b = el('button', cls, label); b.dataset.act = act;
  if (arg !== undefined) b.dataset.arg = arg; return b;
}
export function paintItemIcon(g, id, w = 160, h = 140) {
  g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2);
  const brass = g.createLinearGradient(-40, -50, 40, 50);
  stops(brass, [[0, '#f4d488'], [.55, '#C99944'], [1, '#7D5D27']]);
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8; g.shadowOffsetY = 5;
  if (id === 'crank-pin') {
    g.rotate(-.6); g.fillStyle = brass; g.fillRect(-58, -9, 92, 18);
    g.fillRect(30, -24, 34, 48); g.fillStyle = '#5d471c'; g.fillRect(40, -13, 14, 26);
    g.fillStyle = brass; disc(g, -62, 0, 17);
    g.fillStyle = '#263B3E'; disc(g, -62, 0, 8);
  } else if (id === 'float-tube') {
    g.rotate(-.35);
    const cu = g.createLinearGradient(0, -26, 0, 26);
    stops(cu, [[0, '#e8a878'], [.5, '#a96a3f'], [1, '#6a3d22']]);
    g.fillStyle = cu; g.beginPath(); g.roundRect(-64, -25, 112, 50, 24); g.fill();
    g.fillStyle = brass; g.fillRect(42, -29, 24, 58);
    g.strokeStyle = '#5d471c'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(46 + i * 5, -29); g.lineTo(46 + i * 5, 29); g.stroke(); }
    g.fillStyle = '#4C9A86'; g.fillRect(-64, -25, 16, 50);
    g.fillStyle = 'rgba(255,230,190,.75)'; g.fillRect(-58, -18, 96, 8);
  } else if (id === 'punch-card') {
    g.rotate(-.08); g.fillStyle = '#2c3e3a'; g.fillRect(-66, -44, 132, 88);
    g.strokeStyle = '#C99944'; g.lineWidth = 4; g.strokeRect(-66, -44, 132, 88);
    g.fillStyle = 'rgba(200,194,176,.65)';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
      if ((r * 7 + c * 3) % 4 === 0) continue;
      disc(g, -52 + c * 13, -30 + r * 15, 3.2); }
    g.fillStyle = '#101B1E'; g.fillRect(-26, -14, 24, 30); g.fillRect(4, -14, 24, 30); // empty holes
    g.strokeStyle = '#F2A93B'; g.lineWidth = 4; g.strokeRect(-26, -14, 24, 30); g.strokeRect(4, -14, 24, 30);
  } else if (id === 'weight-200') {
    const st = g.createLinearGradient(-40, 0, 40, 0);
    stops(st, [[0, '#5a7370'], [.45, '#c8d8ce'], [1, '#263B3E']]);
    g.fillStyle = st; g.beginPath();
    g.moveTo(-42, 52); g.lineTo(-30, -6); g.lineTo(30, -6); g.lineTo(42, 52); g.fill();
    g.fillRect(-12, -22, 24, 18);
    g.strokeStyle = brass; g.lineWidth = 9; g.beginPath(); g.arc(0, -38, 17, 0, 7); g.stroke();
    g.fillStyle = '#101B1E'; g.fillRect(-34, 12, 68, 32);
    mono(g, '200g', 0, 29, 28, '#9fd3c2');
  } else if (id === 'cabinet-key' || id === 'bypass-key') {
    g.rotate(-.5); g.strokeStyle = brass; g.lineWidth = id === 'bypass-key' ? 13 : 10;
    g.beginPath(); g.arc(-40, 0, 26, 0, 7); g.stroke();
    g.fillStyle = brass; g.fillRect(-16, -6, 82, 12);
    g.fillRect(38, 4, 12, 24); g.fillRect(58, 4, 12, id === 'bypass-key' ? 32 : 18);
    if (id === 'bypass-key') { g.fillStyle = '#C94B34'; disc(g, -40, 0, 13);
      mono(g, '9', -40, 1, 24, '#fff0e8'); }
    else { g.strokeStyle = '#263B3E'; g.lineWidth = 4; g.beginPath();
      g.moveTo(-40, 8); g.lineTo(-28, -12); g.stroke(); }
  }
  g.restore();
}
export function renderTopStatusPanels(root, state, shot) {
  root.innerHTML = '';
  if (shot !== 'escape') {
    const t = div('panel caisson-title',
      `<h1>CAISSON <b>07</b></h1><div class="tagline">FLOOD THE ROOM TO ESCAPE</div>
       <div class="scope"><b>1</b> CHAMBER · <b>3</b> LOCKS · <b>3</b> TIDE LEVELS · <b>6</b> INTERLOCKED TOOLS</div>`);
    if (state.station) t.style.display = 'none';
    root.append(t);
  }
  const locks = [['LOCK 1 SLUICE', state.lock1], ['LOCK 2 KEYPAD', state.lock2],
    ['LOCK 3 BULKHEAD', state.lock3]];
  const s = div('panel lock-strip');
  s.innerHTML = locks.map(([n, o]) =>
    `<div class="lock-row ${o ? 'open' : ''}"><span class="dot"></span>${n}<span class="st">${o ? 'OPEN' : 'LOCKED'}</span></div>`).join('')
    + `<div class="tide-line"><span class="lab">TIDE</span>
       <span class="val">${state.water.toFixed(1)}M</span>
       <span class="tide-bar"><i style="width:${state.water / 3 * 100}%"></i></span>
       </div>
       <div style="font-family:'IBM Plex Mono';font-size:12.5px;color:#88ABA5;margin-top:3px">${tideName(state.water)} · RANGE 0.0–3.0M · STORM RISING</div>`;
  if (state.station || shot === 'escape') s.style.display = 'none'; // station faces never bury the strip
  root.append(s);
  if (!state.station && shot !== 'escape') {
    root.append(div('panel controls-hint',
      `<b>1–6</b> STATIONS · <b>CLICK</b> MACHINES · <b>J</b> NOTES · <b>H</b> HINT · <b>ESC</b> ROOM`));
  }
  const m = div('panel', ''); m.id = 'message'; root.append(m);
  return m;
}
export function renderInventoryTray(root, state, dispatch) {
  root.className = 'panel'; root.innerHTML = '';
  root.append(div('inv-title', `TOOLS<small>${state.items.length} / 6 FOUND</small>`));
  ITEMS.forEach((item, i) => {
    const have = state.items.includes(item.id);
    const slot = div('slot' + (have ? '' : ' empty') + (state.selectedItem === item.id ? ' sel' : '') + (state._pop === item.id ? ' pop' : ''));
    slot.innerHTML = `<span class="num">0${i + 1}</span>`
      + (state.usedItems.includes(item.id) ? '<span class="used">FITTED</span>' : '')
      + `<span class="nm">${have ? item.name : '· · ·'}</span>`;
    if (have) {
      const c = document.createElement('canvas'); c.width = 160; c.height = 140;
      paintItemIcon(c.getContext('2d'), item.id); slot.append(c);
      slot.title = item.name + ' — click to select, I to inspect';
      slot.onclick = () => dispatch('select-item', item.id);
      slot.ondblclick = () => dispatch('inspect', item.id);
    }
    root.append(slot);
  });
  const hs = hintStatus(state);
  const side = div('side-btns');
  const notes = btn('[J] NOTES', 'notebook', undefined, 'small');
  const hint = btn(`<span class="hint-lamp ${hs.unlocked ? 'on' : ''}"></span> [H] HINT ${hs.unlocked ? 'READY' : '· 90S'}`, 'hint', undefined, 'small');
  side.append(notes, hint);
  if (state.escaped && state.freeInspect) side.append(btn('DEBRIEF', 'debrief', undefined, 'small amber'));
  state._pop = null; root.append(side);
  root.querySelectorAll('button').forEach(b => b.onclick = () => dispatch(b.dataset.act, b.dataset.arg));
}
function wire(root, dispatch) {
  root.querySelectorAll('button[data-act]').forEach(b =>
    b.onclick = (e) => { e.stopPropagation(); dispatch(b.dataset.act, b.dataset.arg); });
}
function backRow(extra = '') {
  return `<div class="row" style="margin-top:12px"><button data-act="overview">◀ WHOLE ROOM [ESC]</button>${extra}</div>`;
}
export function renderStationPanel(root, state, dispatch, store) {
  const st = state.station; if (!st) return;
  const hs = hintStatus(state);
  if (st === 3) {
    root.append(div('panel banner', state.manometerSeen && state.cardApplied
      ? 'LOCK 2 · CLUE CHAIN: <b>MANO 47</b> + <b>CARD 29</b>' : 'LOCK 2 · TELEGRAPH KEYPAD'));
    const p = div('station-panel'); p.style.cssText = 'left:30px;top:80px;width:1220px;padding:0;display:flex;gap:34px;align-items:flex-start';
    const left = div('panel machine'); left.style.padding = '10px';
    left.append(face(560, 760, (g, w, h) => paintManometer(g, w, h, state.specimenOpen), 360, 489));
    const mid = div('panel machine'); mid.style.cssText = 'padding:12px 18px;width:376px';
    mid.innerHTML = `<h2 style="font-size:24px;letter-spacing:2.5px;color:#F2A93B;text-align:center">TELEGRAPH KEYPAD</h2>
      <div style="background:#0a1214;border:3px solid #C99944;margin:10px 4px 14px;padding:4px 0 8px;text-align:center;
       font-family:'IBM Plex Mono';font-size:68px;letter-spacing:14px;color:${state.lock2 ? '#9fd3c2' : '#ffb45e'};
       text-shadow:0 0 26px rgba(242,169,59,.85)">${(state.keypad + '····').slice(0, 4)}</div>`;
    const grid = div('keypad-grid');
    ['1','2','3','4','5','6','7','8','9','CLR','0','SEND'].forEach(k => {
      const b = btn(k, 'key', k, k === 'SEND' ? 'send' : k === 'CLR' ? 'clr' : ''); grid.append(b);
    });
    mid.append(grid);
    mid.insertAdjacentHTML('beforeend',
      `<div class="sub" style="text-align:center;margin-top:12px">${state.lock2
        ? 'RELAY OPEN · ROOF VANE <b style="color:#9fd3c2;font-size:20px">W</b>'
        : 'TYPE 0–9 · ENTER SENDS<br>WRONG CODES NEVER LOCK'}</div>`);
    if (state.lock2 && !state.items.includes('bypass-key')) {
      const r = div('row'); r.style.justifyContent = 'center';
      r.append(btn('TAKE BYPASS KEY', 'take-bypass', undefined, 'teal')); mid.append(r);
    }
    const right = div('panel machine'); right.style.padding = '10px';
    const haveCard = state.items.includes('punch-card'); // no card in hand, no card on screen
    right.append(state.cardApplied
      ? face(640, 560, (g, w, h) => drawTideChartMatrix(g, w, h, true), 368, 322)
      : face(640, 560, (g, w, h) => { plate(g, 4, 4, w - 8, h - 8, '#24383c');
          if (haveCard) { caption(g, 'PUNCH CARD', w/2, 70, 46, P.amber, 5);
            g.save(); g.translate(150, 150); g.scale(2.1, 2.1); paintItemIcon(g, 'punch-card'); g.restore();
            mono(g, 'TWO WINDOWS · NO NUMBERS YET', w/2, h-70, 28, P.chalk); }
          else { caption(g, 'RELAY BOX', w/2, 70, 46, P.amber, 5);
            g.strokeStyle = '#C99944'; g.lineWidth = 6; g.strokeRect(w*.22, h*.26, w*.56, h*.42);
            caption(g, 'SEALED', w/2, h*.47, 58, P.chalk, 4);
            mono(g, 'FOUR DIGITS · TWO SOURCES', w/2, h-70, 28, P.chalk); } }, 368, 322));
    right.insertAdjacentHTML('beforeend',
      `<div class="sub" style="padding:4px 6px;font-size:15px">${state.cardApplied
        ? 'CARD OVER MATRIX · TWO WINDOWS ONLY'
        : haveCard ? 'The matrix it masks hangs by the storm window [5].'
        : 'Chalk says a card. The room has not given you one yet.'}</div>`);
    const rb = div('row');
    rb.append(btn('◀ WHOLE ROOM [ESC]', 'overview'));
    right.append(rb);
    p.append(left, mid, right); root.append(p); wire(root, dispatch); return;
  }
  if (st === 6) {
    root.append(div('panel banner',
      `LOCK 3 · BULKHEAD &nbsp;<span class="g">${state.water >= 3 ? '3.0M SEAL READY' : 'SEAL DRY'}</span>`));
    const p = div('station-panel'); p.style.cssText = 'left:28px;top:78px;width:1224px;padding:0;display:flex;gap:30px;align-items:flex-start';
    const left = div('panel machine'); left.style.cssText = 'padding:8px;display:flex;gap:14px';
    const hf = face(760, 760, (g, w, h) => paintHatchFace(g, w, h, state.rings, state.escaped), 500, 500);
    hf.classList.add('hatch-face'); left.append(hf);
    const ctl = el('div'); ctl.style.width = '292px';
    ctl.innerHTML = `<h2 style="font-size:22px;letter-spacing:2px;color:#F2A93B">FOUR TUMBLERS</h2>
      <div class="sub">${state.plateSeen ? '4,000 combinations. The room knows.'
        : 'Unlabelled iron. The keeper engraved the names somewhere dry.'}<br>W/S ring · A/D turn</div>`;
    // the floor plate names the rings; until it is read they stay anonymous
    const names = [['A', 'SEA−WELL'], ['B', 'BARO DRIFT'], ['C', 'BEACON'], ['D', 'VANE']]
      .map(([k, n]) => [k, state.plateSeen ? n : '· · ·']);
    const rings = div('ring-ctl');
    names.forEach(([k, n], i) => {
      const r = div('ring-row' + (state.activeRing === i ? ' act' : ''));
      r.innerHTML = `<div class="rl"><b>${k}</b><br>${n}</div>`;
      r.append(btn('◀', 'ring', `${i},-1`));
      r.append(div('rv', String(state.rings[i])));
      r.append(btn('▶', 'ring', `${i},1`));
      rings.append(r);
    });
    ctl.append(rings);
    const wr = div('row'); wr.style.marginTop = '14px';
    const wheel = btn('TURN THE WHEEL', 'wheel', undefined, state.water >= 3 ? 'teal' : 'red');
    wheel.style.cssText = 'font-size:19px;padding:13px 18px;width:100%';
    wr.append(wheel); ctl.append(wr);
    left.append(ctl);
    const right = div('panel machine'); right.style.cssText = 'padding:12px 16px;width:340px';
    right.append(face(420, 400, (g, w, h) => {
      plate(g, 4, 4, w - 8, h - 8, '#1d3236');
      caption(g, 'SEAL PRESSURE', w / 2, 40, 36, P.amber, 3);
      const x = 70, y0 = 80, y1 = 330;
      g.fillStyle = '#101B1E'; g.beginPath(); g.roundRect(x, y0, 62, y1 - y0, 30); g.fill();
      const fh = (y1 - y0 - 12) * state.water / 3;
      const gr = g.createLinearGradient(x, 0, x + 62, 0);
      stops(gr, [[0, '#0e3a44'], [.42, '#1E7E7A'], [.58, '#47C4B4'], [1, '#0c323c']]);
      g.fillStyle = gr; g.beginPath(); g.roundRect(x + 6, y1 - 6 - fh, 50, fh, 22); g.fill();
      g.fillStyle = '#E5F7F2'; g.beginPath(); g.ellipse(x + 31, y1 - 6 - fh, 25, 7, 0, 0, 7); g.fill();
      g.strokeStyle = '#C99944'; g.lineWidth = 5; g.beginPath(); g.roundRect(x, y0, 62, y1 - y0, 30); g.stroke();
      [[3, '3.0M'], [1.8, '1.8M'], [0, '0.0M']].forEach(([v, l]) => {
        const y = y1 - 6 - (y1 - y0 - 12) * v / 3;
        g.fillStyle = v === 3 ? '#C94B34' : '#88ABA5'; g.fillRect(x + 68, y - 3, 26, 6);
        text(g, l, x + 104, y, 25, v === 3 ? '#ff8a70' : P.chalk, 'left');
      });
      caption(g, state.water.toFixed(1) + 'M', 300, 140, 76, '#47C4B4', 1);
      caption(g, tideName(state.water), 314, 192, 24, P.chalk, 1);
      caption(g, state.water >= 3 ? 'SEAL READY' : 'SEAL DRY', 300, 246, 28,
        state.water >= 3 ? '#9fd3c2' : '#ff8a70', 1);
      [state.lock1, state.lock2, state.water >= 3].forEach((o, i) => {
        g.fillStyle = o ? '#4C9A86' : '#C94B34';
        g.shadowColor = g.fillStyle; g.shadowBlur = 20;
        disc(g, 258 + i * 56, 322, 18); g.shadowBlur = 0;
        g.strokeStyle = '#C99944'; g.lineWidth = 4; g.stroke();
      });
      ['1','2','SEAL'].forEach((l,i)=>mono(g,l,258+i*56,368,19,P.horizon));
      g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(x+12,y0+14,7,y1-y0-28); g.fillStyle=P.brass; g.fillRect(x-6,y0-10,74,14); g.fillRect(x-6,y1-2,74,14);
    }, 318, 303));
    right.insertAdjacentHTML('beforeend',
      `<div style="border:2px solid #C99944;background:#101B1E;padding:10px 14px;margin-top:12px">
        <div style="font-size:22px;letter-spacing:2px;color:#F2A93B"><span class="hint-lamp ${hs.unlocked ? 'on' : ''}"></span> STALL MONITOR</div>
        <div style="color:#DCE7E1;line-height:1.3;margin-top:3px;white-space:nowrap">
        <span style="font-size:22px">HINTS UNLOCK ONLY AFTER</span><br>
        <span style="font-size:27px"><b style="color:#F2A93B">90s STALL</b> OR <b style="color:#F2A93B">5 WRONG</b></span></div>
        <div style="font-family:'IBM Plex Mono';font-size:14px;color:#88ABA5;margin-top:3px">${hs.unlocked ? 'HINT READY [H]' : 'INTERKOM DARK WHILE YOU MOVE'}</div></div>`);
    const rb = div('row'); rb.style.marginTop = '12px';
    rb.append(btn('◀ WHOLE ROOM [ESC]', 'overview')); right.append(rb);
    p.append(left, right); root.append(p); wire(root, dispatch); return;
  }
  const p = div('panel station-panel');
  const side = st === 1 || st === 5 ? 'right:26px' : 'left:26px';
  p.style.cssText = `${side};top:86px;width:430px`;
  if (st === 1) {
    p.innerHTML = `<h2>LOCK 1 · SLUICE VALVE</h2>
      <div class="sub">${state.logSeen ? 'Keeper log: <b style="color:#F2A93B">0</b> dry · <b style="color:#F2A93B">5</b> half-flood · <b style="color:#F2A93B">9</b> high tide.'
        : 'Twelve notches, three worn bright. The tide staff in the well is stencilled <b style="color:#ff8a70">1.8M · V-5</b>.'}
      Only marked detents move the sea; the well always drains again.</div>`;
    const c = face(440, 440, (g, w, h) => paintSluiceDial(g, w, h, state.dialNotch), 252, 252);
    c.style.margin = '0 auto'; c.classList.add('dial-face'); p.append(c);
    p.insertAdjacentHTML('beforeend',
      `<div style="text-align:center;font-family:'IBM Plex Mono';font-size:18.5px;white-space:nowrap;color:#47C4B4;margin:4px 0 10px">
       NOTCH ${state.dialNotch} · TIDE ${state.water.toFixed(1)}M ${state.pinInstalled ? '' : '· <span style="color:#ff8a70">HUB EMPTY</span>'}
       ${state.bypassInstalled ? '· <span style="color:#9fd3c2">BYPASS IN</span>' : ''}</div>`);
    const r = div('row'); r.style.justifyContent = 'center';
    r.append(btn('◀ A', 'dial', '-1'), btn('D ▶', 'dial', '1'),
      btn('PULL LEVER [SPACE]', 'lever', undefined, 'amber'));
    p.append(r);
    const r2 = div('row'); r2.style.marginTop = '10px';
    if (!state.pinInstalled && state.items.includes('crank-pin')) r2.append(btn('FIT CRANK PIN', 'fit-pin', undefined, 'teal'));
    if (!state.bypassInstalled && state.items.includes('bypass-key')) r2.append(btn('INSERT BYPASS KEY', 'fit-bypass', undefined, 'teal'));
    r2.append(btn('◀ WHOLE ROOM', 'overview'));
    p.append(r2);
  } else if (st === 2) {
    p.innerHTML = `<h2>SURVEYOR DESK</h2>
      <div class="sub">Keeper Voss left mid-sentence. Log, balance, rolled charts — and a squared brass pin worn bright.</div>`;
    p.append(face(760, 520, paintLogbook, 394, 270));
    const r = div('row'); r.style.marginTop = '12px';
    if (!state.items.includes('crank-pin')) r.append(btn('TAKE CRANK PIN', 'take-pin', undefined, 'amber'));
    r.append(btn('READ LOG', 'read-log'));
    if (!state.weightPlaced && state.items.includes('weight-200')) r.append(btn('200g ON BALANCE', 'place-weight', undefined, 'teal'));
    if (state.drawerOpen && !state.items.includes('cabinet-key')) r.append(btn('TAKE CABINET KEY', 'take-cabinet', undefined, 'teal'));
    r.append(btn('◀ ROOM', 'overview'));
    p.append(r);
    if (state.weightPlaced) p.insertAdjacentHTML('beforeend',
      `<div class="sub" style="color:#9fd3c2">Beam down, counterweight tripped — the hidden drawer is open.</div>`);
  } else if (st === 4) {
    p.innerHTML = `<h2>CISTERN WELL · ${state.water.toFixed(1)}M</h2>
      <div class="sub">${state.water < .1
        ? 'Dry iron, salt lines, and a plate engraved where only a patient keeper reads it.'
        : state.water < 2.9 ? 'Half-flood. The gauge buoy rides the swell; something copper turns slowly by the rail.'
        : 'High tide indoors. The catwalks are shoreline now.'}</div>`;
    if (state.water < .1) p.append(face(1024, 470, paintFloorPlate, 394, 181));
    const r = div('row'); r.style.marginTop = '12px';
    if (state.water < .1) r.append(btn('READ FLOOR PLATE', 'read-plate', undefined, 'amber'));
    if (state.water >= 1.8 && !state.items.includes('float-tube')) r.append(btn('TAKE FLOAT TUBE', 'take-float', undefined, 'teal'));
    if (state.items.includes('float-tube') && !state.floatOpened) r.append(btn('INSPECT FLOAT TUBE', 'inspect', 'float-tube', 'amber'));
    r.append(btn('◀ WHOLE ROOM', 'overview'));
    p.append(r);
  } else if (st === 5) {
    p.innerHTML = `<h2>STORM WINDOW</h2>
      <div class="sub">${state.seaSeen
        ? '420 metres of North Sea. Tide pole <b style="color:#ff8a70;font-size:18px">7M</b>, lighthouse flashing <b style="color:#F2A93B;font-size:18px">3×</b> a cycle — scenery, until it is arithmetic.'
        : '420 metres of North Sea beyond the glass: a tide pole, rocks, a lighthouse keeping its own rhythm. Look properly.'}</div>`;
    const row = el('div'); row.style.cssText = 'display:flex;gap:10px';
    row.append(face(540, 640, (g, w, h) => drawBarographPaper(g, w, h, state.barographOpen), 192, 228));
    row.append(face(640, 560, (g, w, h) => drawTideChartMatrix(g, w, h, state.cardApplied), 192, 168));
    p.append(row);
    const r = div('row'); r.style.marginTop = '12px';
    r.append(btn('OBSERVE SEA', 'observe-sea', undefined, 'amber'));
    if (!state.cardApplied && state.items.includes('punch-card')) r.append(btn('LAY PUNCH CARD', 'apply-card', undefined, 'teal'));
    if (!state.barographOpen && state.items.includes('cabinet-key')) r.append(btn('OPEN BAROGRAPH', 'open-baro', undefined, 'teal'));
    r.append(btn('◀ ROOM', 'overview'));
    p.append(r);
  }
  root.append(p); wire(root, dispatch);
}
export function openInspectModal(root, state, id, dispatch, store) {
  const item = itemById(id); if (!item) return;
  root.innerHTML = '';
  const wrap = div('modal-wrap');
  const m = div('panel inspect-modal');
  m.innerHTML = `<h2>${item.name}</h2>`;
  const c = document.createElement('canvas'); c.width = 520; c.height = 300;
  c.style.cssText = 'width:520px;height:300px;margin:6px auto;display:block;background:radial-gradient(ellipse at 50% 65%,#3A5556,#101B1E 75%);border:1.5px solid #C99944';
  const g = c.getContext('2d');
  if (id === 'punch-card' && state.cardApplied) drawTideChartMatrix(g, 520, 300, true); // in hand it is a mask, not the matrix
  else { g.save(); g.translate(76, -11); g.scale(2.3, 2.3); paintItemIcon(g, id, 160, 140); g.restore(); }
  m.append(c);
  m.insertAdjacentHTML('beforeend', `<p>${item.inspectDesc}</p>`);
  if (id === 'float-tube' && !state.floatOpened)
    m.insertAdjacentHTML('beforeend',
      `<p style="color:#F2A93B">Cap thread: ${store.capTurns} / 2 turns. It wants both hands.</p>`);
  if (id === 'float-tube' && state.floatOpened)
    m.insertAdjacentHTML('beforeend', `<p style="color:#9fd3c2">Opened: PUNCH CARD + 200g WEIGHT.</p>`);
  const r = div('row');
  if (id === 'float-tube' && !state.floatOpened) r.append(btn('UNSCREW THE CAP', 'unscrew', undefined, 'amber'));
  r.append(btn('CLOSE [ESC]', 'close-modal'));
  m.append(r); wrap.append(m); root.append(wrap); wire(root, dispatch);
}
export function openFieldNotebook(root, state, dispatch) {
  root.innerHTML = '';
  const wrap = div('modal-wrap');
  const m = div('notebook');
  m.innerHTML = `<h2>FIELD NOTEBOOK</h2>
    <div style="font-family:'IBM Plex Mono';font-size:13px;color:#7D5D27;margin-bottom:10px">ONLY WHAT YOUR OWN EYES HAVE SEEN · ELAPSED ${fmtTime(performance.now() - state.startedAt)}</div>
    <ul>${state.notes.length ? state.notes.map(n => `<li>· ${n}</li>`).join('')
      : '<li>Nothing observed yet. Look at the room.</li>'}</ul>`;
  const r = div('row'); r.style.marginTop = '16px';
  r.append(btn('CLOSE [J]', 'close-modal')); m.append(r);
  wrap.append(m); root.append(wrap); wire(root, dispatch);
}
export function renderEscapeDebrief(root, state, dispatch) {
  root.innerHTML = '';
  if (!state.escaped || state.freeInspect) return;
  const grade = gradeOf(state);
  const c = div('debrief-card');
  c.innerHTML = `
    <div class="grade-badge"><div class="grade-letter">${grade}</div>
      <div><div style="font-size:21px;letter-spacing:3px;color:#F2A93B;white-space:nowrap">GRADE ${grade} · KEEPER'S SEAL</div>
      <h2>CAISSON 07<br><b>ESCAPED</b></h2></div></div>
    <div class="debrief-stats"><b>3/3</b> LOCKS · <b>${state.hintsUsed}</b> HINTS · <b>${state.wrongTotal}</b> WRONG
      <br><span style="font-size:16px;color:#88ABA5">STORM WINDOW HELD · S = 0 HINTS INSIDE 10:00</span></div>
    <div class="flow">
      <div><span>SLUICE V-5</span><b>1.8M HALF-FLOOD</b></div>
      <div><span>MANO 47 + CARD 29</span><span class="a">KEYPAD 4729</span></div>
      <div><span>BYPASS · NOTCH 9</span><b>3.0M HIGH TIDE</b></div>
      <div><span>7−3 · DRIFT · BEACON · VANE</span><span class="a">4 · 7 · 3 · W</span></div>
    </div>
    <div style="font-family:'IBM Plex Mono';font-size:14.5px;color:#B9CFC9;line-height:1.6;margin-bottom:16px">
      You did not find a key. You raised the sea three metres indoors,
      and the room, understood, let you out.</div>`;
  const r = div('row');
  r.append(btn('FREE INSPECT', 'free-inspect', undefined, 'teal'),
    btn('SPEEDRUN REPLAY', 'replay', undefined, 'amber'),
    btn('PLAY AGAIN', 'replay'));
  c.append(r); root.append(c); wire(root, dispatch);
}
