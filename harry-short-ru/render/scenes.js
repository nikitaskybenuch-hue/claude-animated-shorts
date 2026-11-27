// ---------- scenes ----------
const KICKS = []; let CUR={s:0,k:1}; const kick=t=>KICKS.push(CUR.s+t*CUR.k); // global times (s) of impacts; filled below, shared with audio via events.json
const EV = [];    // audio events {t, type, v}
const ev = (t, type, v = 1) => { EV.push({ t: CUR.s + t * CUR.k, type, v }); };

function envelope(c, x, y, w, h, rot, col = '#fff3d6', open = 0) {
  T(c, x, y, rot, 1, () => {
    rrect(c, -w / 2, -h / 2, w, h, 6, col, 3.5);
    if (open > 0) { // flap up
      const fh = h * .55 * (1 - open * 2);
      poly(c, [[-w / 2, -h / 2], [w / 2, -h / 2], [0, -h / 2 - Math.abs(fh) * (open > .5 ? 1 : -1) * 0 + (open > .5 ? -h * .45 * (open - .5) * 2 : h * .55 * (1 - open * 2))]], '#ffe7a8', 3);
    } else { c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(0, h * .08); c.lineTo(w / 2, -h / 2); ink(c, '#f4dba0', 3); }
    c.beginPath(); c.moveTo(-w / 2, h / 2); c.lineTo(-w * .15, 0); c.moveTo(w / 2, h / 2); c.lineTo(w * .15, 0); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    rrect(c, w * .26, -h * .36, w * .16, h * .22, 2, '#ff9bb3', 2); // stamp
  });
}
function book(c, x, y, w, h, col, rot = 0, spine = '#fff3d6') {
  T(c, x, y, rot, 1, () => {
    rrect(c, -w / 2, -h, w, h, 3, col, 3);
    c.fillStyle = spine; c.fillRect(-w / 2 + 3, -h + h * .12, w * .12, h * .76); c.strokeStyle = INK; c.lineWidth = 0;
    line(c, -w / 2 + w * .22, -h + 3, -w / 2 + w * .22, -3, 2);
    ell(c, w * .12, -h * .6, w * .17, w * .17, '#ffd23a', 2);
  });
}
function wizBoy(c, x, y, s, t, o = {}) { return person(c, x, y, s, Object.assign({ skin: '#f7c9a0', hair: '#2a1d1a', hs: 'tuft', shirt: '#7a2430', pants: '#222', glasses: true, expr: 'smile', hat: o.hat, t }, o)); }
function manuscript(c, x, y, s, rot = 0) {
  T(c, x, y, rot, s, () => { rrect(c, -34, -44, 68, 88, 3, '#fffdf2', 3); for (let i = 0; i < 7; i++) line(c, -22, -30 + i * 11, 22 - (i % 3) * 8, -30 + i * 11, 2, '#7d6b7a'); });
}
function clockFace(c, x, y, r, t) {
  ell(c, x, y, r, r, '#fff', 4); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; line(c, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, 2); }
  line(c, x, y, x + Math.cos(t * 1.2) * r * .55, y + Math.sin(t * 1.2) * r * .55, 4); line(c, x, y, x + Math.cos(t * 14) * r * .78, y + Math.sin(t * 14) * r * .78, 3);
}
function shelves(c, x0, y0, w, h, rows, seed, gap = 4) {
  const r = rng(seed); const cols = ['#d94f5c', '#3f8fd8', '#f2b233', '#4cbf7a', '#8a5cc7', '#e7794a', '#2d7f96'];
  rrect(c, x0, y0, w, h, 4, '#7b4a2e', 4);
  const rh = h / rows;
  for (let rI = 0; rI < rows; rI++) {
    let bx = x0 + 6; const by = y0 + (rI + 1) * rh - 4;
    c.fillStyle = '#5a321d'; c.fillRect(x0, by, w, 4);
    while (bx < x0 + w - 14) { const bw = 10 + r() * 12, bh = rh * (.55 + r() * .35); rrect(c, bx, by - bh, bw, bh, 2, cols[(r() * cols.length) | 0], 2); bx += bw + 1; }
  }
}
// ---- generic ground ----
function floorBand(c, y, col1, col2) { c.fillStyle = lgrad(c, 0, y, 0, H, [[0, col1], [1, col2]]); c.fillRect(0, y, W, H - y); line(c, 0, y, W, y, 4); }

// ====================== 0 HOOK (0 – 6.2) ======================
function sHook(c, lt) {
  const hot = lt < 2.7;
  c.fillStyle = hot ? lgrad(c, 0, 0, 0, H, [[0, '#2a0b3d'], [1, '#6b1560']]) : lgrad(c, 0, 0, 0, H, [[0, '#4b1a8f'], [1, '#ff6a5c']]); c.fillRect(0, 0, W, H);
  rays(c, 270, 440, lt, 28, hot ? 'rgba(255,60,90,.14)' : 'rgba(255,230,120,.22)', 'rgba(0,0,0,0)', 1400, hot ? .1 : .4);
  const r = rng(7);
  for (let i = 0; i < 12; i++) {
    const col = i % 3, row = (i / 3) | 0, a = 0.28 + i * 0.185;
    const bx = 100 + col * 170 + (r() - .5) * 20, by = 262 + row * 165 + (r() - .5) * 14, rot = (r() - .5) * .3;
    ev(a + .02, 'stamp', i);
    const p = ramp(lt, a, a + .15); if (p <= 0) continue;
    const fall = lt - (2.75 + i * .035); let fy = 0, fr = 0, fx = 0;
    if (fall > 0) { fy = 1400 * fall * fall; fr = fall * (i % 2 ? 2 : -2); fx = (col - 1) * 300 * fall * fall; }
    T(c, bx + fx, by + fy, fr, 1, () => {
      const sc = lerp(2.6, 1, eout(p)); c.globalAlpha = clamp(p * 3);
      c.save(); c.scale(sc, sc); envelope(c, 0, 0, 150, 98, rot); c.restore(); c.globalAlpha = 1;
      const xp = ramp(lt, a + .12, a + .2); if (xp > 0) xMark(c, 0, 4, lerp(2.0, 1.15, eoutBack(xp)), rot * 2);
    });
    puff(c, bx, by + 40, 30, ramp(lt, a + .15, a + .5));
    if (i < 12) kick(a + .14);
  }
  // 13th golden envelope
  if (lt > 2.95) {
    const p = ramp(lt, 2.95, 3.5), e = eoutBack(p), cy = lerp(-220, 380, e), s = lerp(.5, 2.1, sm(ramp(lt, 2.95, 3.6)));
    c.save(); c.globalAlpha = clamp((lt - 2.95) * 4);
    ell(c, 270, cy, 340 * s * .7, 340 * s * .7, rgrad(c, 270, cy, 10, 300 * s, [[0, 'rgba(255,240,150,.95)'], [1, 'rgba(255,200,60,0)']]), 0); c.restore();
    rays(c, 270, cy, lt, 18, 'rgba(255,245,170,.28)', 'rgba(0,0,0,0)', 800, .5);
    const op = ramp(lt, 3.7, 4.0);
    T(c, 270, cy, Math.sin(lt * 6) * .04 * (1 - p), s, () => { envelope(c, 0, 0, 170, 112, 0, '#ffe38a', op); });
    if (lt > 3.9) { const cp = eoutBack(ramp(lt, 3.9, 4.2)); check(c, 270, cy - 70 * s - 20, 2.0 * cp); sparkles(c, 270, cy, lt, 14, 190, 5); }
    if (lt > 2.95 && lt < 3.0) kick(lt);
  }
  // Alice pops up
  if (lt > 4.15) {
    const p = eoutBack(ramp(lt, 4.15, 4.7)), jump = Math.abs(Math.sin((lt - 4.4) * 4.6)) * 26 * ramp(lt, 4.7, 4.8);
    speedLines(c, 270, 520, lt, 22, 180, 800, 'rgba(255,255,255,.4)', 11);
    person(c, 270, lerp(1250, 940, p) - jump, 560, { skin: '#f7c9a0', hair: '#7a3b1e', hs: 'pony', shirt: '#ffd23a', dress: true, expr: lt > 4.6 ? 'happyeyes' : 'grin', armL: 2.7 + Math.sin(lt * 10) * .25, armR: 2.7 - Math.sin(lt * 10) * .25, t: lt, blink: blink(lt) });
    sparkles(c, 270, 700, lt, 12, 250, 9);
  }
}

// ====================== 1 CAFE (6.2 – 14.0) ======================
function sCafe(c, lt) {
  c.fillStyle = '#f4b078'; c.fillRect(0, 0, W, H);
  // wall panels
  c.fillStyle = '#e59a62'; c.fillRect(0, 560, W, 120); line(c, 0, 560, W, 560, 4);
  // window arch (left/top)
  c.beginPath(); c.moveTo(40, 470); c.lineTo(40, 170); c.quadraticCurveTo(40, 60, 190, 60); c.quadraticCurveTo(340, 60, 340, 170); c.lineTo(340, 470); c.closePath();
  c.save(); c.clip(); c.fillStyle = lgrad(c, 0, 60, 0, 470, [[0, '#4f6fb5'], [1, '#e9a18c']]); c.fillRect(0, 0, W, H);
  // castle silhouette on a hill
  c.fillStyle = '#3c3a63'; c.beginPath(); c.moveTo(20, 470); c.lineTo(20, 400); c.quadraticCurveTo(190, 350, 360, 410); c.lineTo(360, 470); c.fill();
  c.fillStyle = '#2f2d53'; [[150, 360, 36, 54], [186, 340, 28, 74], [214, 366, 40, 40], [118, 372, 24, 38]].forEach(b => { c.fillRect(b[0], b[1], b[2], b[3]); });
  [[150, 360, 36], [186, 340, 28], [118, 372, 24]].forEach(b => { c.beginPath(); c.moveTo(b[0] - 2, b[1]); c.lineTo(b[0] + b[2] / 2, b[1] - 22); c.lineTo(b[0] + b[2] + 2, b[1]); c.fill(); });
  // rain
  const rr_ = rng(5); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = rr_() * 340, ph = (lt * 1.8 + rr_()) % 1, y = 60 + ph * 420; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 22); c.stroke(); }
  c.restore();
  c.beginPath(); c.moveTo(40, 470); c.lineTo(40, 170); c.quadraticCurveTo(40, 60, 190, 60); c.quadraticCurveTo(340, 60, 340, 170); c.lineTo(340, 470); c.closePath(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
  line(c, 190, 60, 190, 470, 5); line(c, 40, 280, 340, 280, 5); rrect(c, 28, 468, 324, 18, 4, '#c97f4e', 4);
  // hanging lamps
  [[420, 0], [500, 0]].forEach(([lx]) => { line(c, lx, 0, lx, 190, 3); c.beginPath(); c.moveTo(lx - 34, 235); c.quadraticCurveTo(lx, 150, lx + 34, 235); c.closePath(); ink(c, '#2fa38a', 4); ell(c, lx, 240, 14, 10, '#fff2a8', 0); });
  c.fillStyle = rgrad(c, 450, 260, 10, 240, [[0, 'rgba(255,230,150,.45)'], [1, 'rgba(255,230,150,0)']]); c.fillRect(200, 100, 340, 480);
  // floor
  floorBand(c, 660, '#8a5a3c', '#5e3924');
  // woman
  const writeP = lt * 3.2, hx = 305 + Math.cos(writeP) * 14 + Math.sin(lt * .9) * 10, hy = 665 + Math.sin(writeP * 1.3) * 5;
  const nod = Math.sin(lt * 1.3) * .03;
  person(c, 330, 945, 500, { skin: '#f7c9a0', hair: '#c8a45a', hs: 'long', shirt: '#2f9e6a', collar: true, expr: lt > 9.5 ? 'happyeyes' : 'smile', handR: { x: hx, y: hy }, handL: { x: 262, y: 664 }, blink: blink(lt, 2), tilt: .12 + nod, lean: -.01, noLegs: true, t: lt, look: -1 });
  // table in front
  rrect(c, 150, 650, 380, 34, 8, '#b5703f', 4); rrect(c, 180, 684, 320, 300, 4, '#8a4f2c', 4);
  // notebook + pen
  T(c, 300, 660, -.04, 1, () => { poly(c, [[-62, 8], [62, 8], [74, -10], [-50, -10]], '#fffdf0', 3); line(c, -30, -3, 40, -3, 2, '#9c8a9a'); });
  T(c, hx, hy, -.7, 1, () => { rrect(c, -4, -30, 8, 34, 3, '#c0392b', 2.5); });
  // coffee + steam
  rrect(c, 440, 622, 42, 34, 9, '#fff', 4); c.beginPath(); c.arc(484, 638, 10, -1.5, 1.5); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 3; i++) { const p = (lt * .7 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(p * Math.PI) * .7; ell(c, 455 + i * 10 + Math.sin(p * 7 + i) * 6, 610 - p * 60, 7, 12, '#fff', 0); c.restore(); }
  // stack of manuscript pages
  manuscript(c, 190, 640, .55, -.12);
  // stroller (left, foreground)
  const px = 112, py = 880;
  ell(c, px - 50, py + 30, 40, 40, '#3a2f48', 5); ell(c, px - 50, py + 30, 15, 15, '#cfd3e8', 3); ell(c, px + 80, py + 36, 28, 28, '#3a2f48', 5); ell(c, px + 80, py + 36, 10, 10, '#cfd3e8', 3);
  c.beginPath(); c.moveTo(px - 90, py - 10); c.lineTo(px + 100, py - 10); c.lineTo(px + 70, py + 40); c.lineTo(px - 60, py + 40); c.closePath(); ink(c, '#ff7aa8', 5);
  // baby
  ell(c, px - 6, py - 44, 42, 40, '#f7c9a0', 4);
  c.beginPath(); c.arc(px - 6, py - 44, 42, Math.PI, 2 * Math.PI); ink(c, '#ff7aa8', 5);
  [-1, 1].forEach(sd => { c.beginPath(); c.arc(px - 6 + sd * 14, py - 36, 6, .15 * Math.PI, .85 * Math.PI); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); });
  ell(c, px - 6, py - 22, 5, 3, '#7a1d2e', 2);
  c.beginPath(); c.moveTo(px - 100, py - 8); c.quadraticCurveTo(px - 130, py - 60, px - 150, py - 30); line(c, px - 100, py - 8, px - 130, py + 40, 6);
  rrect(c, px - 14, py - 18, 100, 26, 10, '#ffe14a', 4);
  if (lt > 5.2) zzz(c, px + 36, py - 80, lt);
  line(c, px - 90, py - 8, px - 110, py - 100, 7);
}

// ====================== 2 MAIL (14.0 – 19.7) ======================
function sMail(c, lt) {
  c.fillStyle = lgrad(c, 0, 0, 0, 560, [[0, '#6cc1f2'], [1, '#d9f0ff']]); c.fillRect(0, 0, W, H);
  cloud(c, 120, 120, 1.4); cloud(c, 420, 190, 1.1);
  // brick backdrop
  c.fillStyle = '#c75b4a'; c.fillRect(0, 420, W, 280); const rr_ = rng(2);
  for (let r = 0; r < 12; r++) for (let k = 0; k < 10; k++) { c.fillStyle = `hsl(${8 + rr_() * 8},50%,${42 + rr_() * 8}%)`; c.fillRect(k * 60 - (r % 2) * 30, 420 + r * 24, 58, 22); }
  line(c, 0, 420, W, 420, 4);
  floorBand(c, 700, '#a5a0b5', '#6f6a86');
  // postbox
  const pb = (x, y) => { rrect(c, x - 55, y - 220, 110, 220, 40, '#e0303d', 5); c.fillStyle = '#c4202e'; c.fillRect(x - 55, y - 120, 110, 10); line(c, x - 55, y - 120, x + 55, y - 120, 4); rrect(c, x - 36, y - 195, 72, 14, 7, '#1a1220', 3); ell(c, x, y - 235, 58, 20, '#e0303d', 5); rrect(c, x - 55, y - 20, 110, 20, 3, '#9a1822', 4); };
  pb(180, 790);
  // woman walks in, posts envelope
  const wx = lerp(-60, 395, eout(ramp(lt, 0, 1.2))) , walking = lt < 1.2;
  const postP = ramp(lt, 1.6, 2.5);
  const hand = { x: lerp(wx - 40, 232, sm(postP)), y: lerp(660, 600, sm(postP)) - Math.sin(postP * 3.14) * 20 };
  person(c, wx, 920, 430, { skin: '#f7c9a0', hair: '#c8a45a', hs: 'long', shirt: '#2f9e6a', collar: true, expr: lt > 3.4 ? 'worry' : 'smile', walk: walking ? lt * 9 : null, handR: hand, armL: .1, flip: true, blink: blink(lt, 1), t: lt });
  if (postP < 1) envelope(c, hand.x - 14, hand.y, 70, 46, -.2, '#fff3d6');
  else if (postP < 1.2) {}
  // 12 envelopes boomerang
  for (let i = 0; i < 12; i++) {
    const a = 3.0 + i * .17; ev(a + .5, 'thud', i);
    const p = ramp(lt, a, a + .6); if (p <= 0) continue;
    const dirx = i % 2 ? 1 : -1; const tx = 270 + dirx * (110 + (i % 4) * 60), ty = 820 - (i / 12) * 70 + (i % 3) * 12;
    const x = lerp(180, tx, eout(p)), y = lerp(560, ty, p * p) - Math.sin(p * 3.14) * 220 + (p < 1 ? 0 : 0);
    envelope(c, x, y, 82, 54, p * 6 * dirx + (1 - p) * 0 + dirx * .4 * p, '#fff3d6');
    if (p >= 1) { xMark(c, x, y + 2, .8, 0); } else if (p > .75) xMark(c, x, y + 2, .8 * ramp(p, .75, .95), 0);
    if (p > .95 && p < 1) kick(lt);
  }
  if (lt > 3.2) { const q = (lt * 3) % 1; if (lt > 4.6) { sweat(c, 440, 680 + q * 6, 1.2); } }
}

// ====================== office ======================
function office(c, lt, dim = 0) {
  c.fillStyle = '#7fb6d9'; c.fillRect(0, 0, W, H); c.fillStyle = '#b8d9ee'; c.fillRect(0, 0, W, 130);
  shelves(c, 20, 140, 240, 420, 5, 3); shelves(c, 290, 140, 240, 200, 2, 8);
  clockFace(c, 410, 410, 52, lt * (lt > 6 ? 9 : 1) * .9); ell(c, 410, 410, 52, 52, null, 5);
  floorBand(c, 640, '#b88a62', '#7e5636');
  // rug
  ell(c, 270, 860, 250, 50, '#c7435a', 4);
}
function desk(c, x = 270, y = 700) { rrect(c, x - 190, y, 380, 36, 8, '#8e5a35', 5); rrect(c, x - 170, y + 36, 340, 230, 4, '#6e4026', 5); rrect(c, x - 90, y + 80, 180, 70, 6, '#7e4b2c', 3); ell(c, x, y + 115, 8, 8, '#ffd23a', 2.5); }
// ====================== 3 OFFICE: Alice gets chapter (19.7 – 26.85) ======================
function sOffice(c, lt) {
  office(c, lt);
  // boss behind desk
  const read = lt > 1.6;
  const stand = ramp(lt, 3.3, 3.8);
  const bhand = lt < 3.3 ? { x: 245 + Math.sin(lt * 3) * 6, y: 690 } : { x: lerp(260, 340, sm(ramp(lt, 3.3, 4.0))), y: lerp(690, 620, sm(ramp(lt, 3.3, 4.0))) };
  person(c, 255, 970, 480, { skin: '#f0b98d', hair: '#cfcfd6', hs: 'gray', shirt: '#33415c', tie: '#c0392b', collar: true, glasses: true, expr: lt > 3.0 ? 'smile' : (lt > 1.7 ? 'happyeyes' : 'flat'), handR: bhand, handL: { x: 210, y: 690 }, noLegs: true, blink: blink(lt, 3), bob: 0, t: lt, look: lt > 3.3 ? 1 : -.4 });
  desk(c);
  // manuscript arrives
  const ap = ramp(lt, .1, .9);
  if (lt < 3.3) manuscript(c, lerp(560, 270, eout(ap)), lerp(620, 690, eout(ap)), 1.05, lerp(.6, -.05, eout(ap)));
  else { const pp = ramp(lt, 3.3, 4.2); manuscript(c, lerp(270, 372, eio(pp)), lerp(690, 642 + Math.sin(pp * 3.14) * -20, eio(pp)), lerp(1.05, .8, pp), -.05); }
  if (lt > 1.0 && lt < 1.2) { kick(lt + .02); ev(lt + .02, 'thud', 0); }
  // Alice walks in from right, takes it
  const ax = lerp(640, 405, eout(ramp(lt, 2.8, 4.1))), aWalk = lt > 2.8 && lt < 4.1 ? lt * 11 : null;
  const readT = ramp(lt, 4.3, 5.2);
  if (lt < 4.9) person(c, ax, 960, 300, { skin: '#f7c9a0', hair: '#7a3b1e', hs: 'pony', shirt: '#ffd23a', dress: true, expr: lt > 4.1 ? 'happyeyes' : 'smile', walk: aWalk, flip: true, armR: lt > 3.9 ? 1 : .2, armL: .2, t: lt, blink: blink(lt) });
  // armchair + Alice reading
  if (lt > 4.5) {
    const sp = ramp(lt, 4.5, 5.1);
    const cx = 255, cy = 960 + lerp(150, 0, eoutBack(sp));
    rrect(c, cx - 150, cy - 230, 300, 250, 50, '#2f8f78', 6); rrect(c, cx - 190, cy - 130, 80, 150, 30, '#278068', 6); rrect(c, cx + 110, cy - 130, 80, 150, 30, '#278068', 6);
    person(c, cx, cy - 20, 270, { skin: '#f7c9a0', hair: '#7a3b1e', hs: 'pony', shirt: '#ffd23a', dress: true, expr: lt > 5.6 ? 'o' : 'smile', handL: { x: cx - 38, y: cy - 150 }, handR: { x: cx + 38, y: cy - 150 }, noLegs: true, look: 0, blink: lt > 5.8 ? 0 : blink(lt), t: lt });
    T(c, cx, cy - 120 - 8, 0, 1, () => { poly(c, [[-40, 18], [0, 8], [40, 18], [38, -28], [0, -36], [-38, -28]], '#fffdf0', 3); line(c, 0, 8, 0, -36, 2.5); });
    if (lt > 5.8) { sparkles(c, cx, cy - 190, lt, 8, 100, 4); bang(c, cx + 80, cy - 270, 1.2, .2); }
  }
}

// ====================== 4 Alice storms (26.85 – 30.5) ======================
function sStorm(c, lt) {
  office(c, 99 + lt);
  const bossStartled = lt > .9;
  const jump = bossStartled ? Math.max(0, Math.sin(ramp(lt, .9, 1.25) * 3.14)) * 22 : 0;
  person(c, 255, 970 - jump, 480, { skin: '#f0b98d', hair: '#cfcfd6', hs: 'gray', shirt: '#33415c', tie: '#c0392b', collar: true, glasses: true, expr: bossStartled ? 'shock' : 'smile', handR: { x: 300, y: 690 }, handL: { x: 210, y: 690 }, noLegs: true, blink: 0, t: lt, look: -1 });
  desk(c);
  if (bossStartled) { sweat(c, 330, 620 + (lt * 40) % 30, 1.4); }
  // coffee mug jumps
  rrect(c, 340, 662 - jump * .8, 36, 32, 8, '#fff', 3.5);
  // Alice runs from left, hand out
  const rp = ramp(lt, 0, 1.0), ax = lerp(-120, 150, eio(rp)), arrived = lt > .95;
  const ah = arrived ? { x: ax + 100, y: 690 } : null;
  if (!arrived) { speedLines(c, 270, 700, lt, 14, 220, 700, 'rgba(255,255,255,.55)', 2); }
  person(c, ax, 975, 380, { skin: '#f7c9a0', hair: '#7a3b1e', hs: 'pony', shirt: '#ffd23a', dress: true, expr: arrived ? 'shout' : 'angry', walk: arrived ? null : lt * 16, armL: 1.8, handR: arrived ? { x: ax + 128, y: 680 } : null, armR: 1.4, lean: arrived ? .0 : .12, t: lt, blink: 0, tilt: arrived ? 0 : .05 });
  puff(c, ax - 30, 975, 26, ramp(lt, .3, .8)); puff(c, ax - 60, 975, 20, ramp(lt, .55, 1.0));
  if (arrived) {
    const q = ramp(lt, .95, 1.4);
    star4(c, ax + 140, 650, 28 * eoutBack(q), lt * 2); star4(c, ax + 100, 610, 16 * eoutBack(q), -lt * 2);
    bang(c, ax - 40, 420, 1.8 * eoutBack(ramp(lt, 1.0, 1.4)), -.2); bang(c, ax + 40, 380, 1.4 * eoutBack(ramp(lt, 1.15, 1.5)), .25);
    // 'give me' wiggling hand beckon marks
    for (let i = 0; i < 3; i++) line(c, ax + 150 + i * 14, 640 - i * 16, ax + 170 + i * 14, 650 - i * 16, 4);
  }
  if (lt > .95 && lt < 1.0) { kick(lt); ev(lt, 'slam'); }
}

// ====================== 5 only 500 copies (30.5 – 35.9) ======================
function sPress(c, lt) {
  const wide = lt > 3.1;
  c.fillStyle = '#3a3b57'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#2d2e48'; for (let i = 0; i < 6; i++) c.fillRect(i * 100, 0, 6, 580);
  floorBand(c, 600, '#7b7d96', '#4b4d6b');
  if (!wide) {
    // press machine
    rrect(c, 80, 330, 380, 300, 14, '#e8b13a', 6); rrect(c, 110, 360, 150, 120, 10, '#5b6b7f', 5);
    ell(c, 150, 420, 34, 34, '#d6dce6', 4); ell(c, 225, 420, 34, 34, '#d6dce6', 4); line(c, 150, 420, 150 + Math.cos(lt * 8) * 24, 420 + Math.sin(lt * 8) * 24, 4); line(c, 225, 420, 225 + Math.cos(-lt * 8) * 24, 420 + Math.sin(-lt * 8) * 24, 4);
    rrect(c, 300, 370, 120, 60, 8, '#3a3a52', 4); ell(c, 330, 400, 10, 10, lt % .6 < .3 ? '#3ce07a' : '#1d5b38', 3);
    rrect(c, 60, 610, 420, 24, 8, '#4b4f66', 5);
    // books slide out slowly then pop
    for (let i = 0; i < 5; i++) { const a = .4 + i * .55; const p = ramp(lt, a, a + .45); if (p <= 0) continue; const bx = lerp(140, 420 - 0, eo(p)); book(c, bx - i * 0 + (i - 2) * 6, 610 - (p >= 1 ? 0 : Math.sin(p * 3.14) * 24), 56, 72, ['#d94f5c', '#3f8fd8', '#f2b233', '#4cbf7a', '#8a5cc7'][i], p * .3); if (p > .9 && p < 1) ev(lt, 'pop'); }
    person(c, 120, 975, 500, { skin: '#f0b98d', hair: '#cfcfd6', hs: 'gray', shirt: '#33415c', tie: '#c0392b', collar: true, glasses: true, expr: lt > 1.8 ? 'smug' : 'flat', armR: .4, handL: { x: 190, y: 680 }, handR: { x: 205, y: 760 }, blink: blink(lt, 4), t: lt, lean: .02 });
    if (lt > 1.2) qmark(c, 290, 450 + Math.sin(lt * 4) * 5, 1.1 * eoutBack(ramp(lt, 1.2, 1.5)), .1);
    // finger counting
    if (lt > 2.2) { speedLines(c, 120, 560, lt, 10, 100, 300, 'rgba(255,255,255,.2)', 4); }
  } else {
    // wide empty warehouse + tiny stack
    const q = ramp(lt, 3.1, 3.5);
    rrect(c, 20, 330, 500, 270, 6, '#4a4c6e', 5); for (let i = 0; i < 5; i++) line(c, 20, 360 + i * 50, 520, 360 + i * 50, 2.5, '#2b2c48');
    // big stacks of other books on the sides
    [[60, 8], [130, 6], [420, 9], [480, 5]].forEach(([x, n], k) => { for (let j = 0; j < n; j++) book(c, x + (j % 2) * 3, 610 - j * 30, 70, 30, ['#d94f5c', '#3f8fd8', '#f2b233', '#4cbf7a'][(j + k) % 4], 0); });
    for (let j = 0; j < 5; j++) book(c, 270 + (j % 2) * 2, 610 - j * 16, 60, 16, ['#d94f5c', '#3f8fd8', '#f2b233', '#4cbf7a', '#8a5cc7'][j]);
    // spotlight on small stack
    c.fillStyle = lgrad(c, 0, 280, 0, 600, [[0, 'rgba(255,240,170,.55)'], [1, 'rgba(255,240,170,.05)']]); c.beginPath(); c.moveTo(250, 280); c.lineTo(290, 280); c.lineTo(350, 620); c.lineTo(190, 620); c.closePath(); c.fill();
    // tumbleweed
    const tx = lerp(-60, 600, ramp(lt, 3.3, 5.4)), tr = tx * .08; T(c, tx, 580 - Math.abs(Math.sin(tx * .04)) * 26, tr, 1, () => { c.beginPath(); c.arc(0, 0, 26, 0, 7); ink(c, '#d9a95a', 3); for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(0, 0, 8 + k * 3, k, k + 3.5); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } });
    person(c, 400, 790, 180, { skin: '#f0b98d', hair: '#cfcfd6', hs: 'gray', shirt: '#33415c', tie: '#c0392b', collar: true, glasses: true, expr: 'flat', armL: 1.2, armR: 1.2, blink: blink(lt, 4), t: lt, flip: true });
    if (lt > 4.4) { cricket(c, lt); }
  }
}
function eo(t) { return eout(t); }
function cricket(c, lt) { ev(lt, 'cricket'); }

// ====================== 6 initials (35.9 – 41.0) ======================
function sInitials(c, lt) {
  c.fillStyle = lgrad(c, 0, 0, 0, H, [[0, '#ffe2b3'], [1, '#ffb88a']]); c.fillRect(0, 0, W, H);
  shelves(c, 20, 60, 500, 420, 4, 11);
  floorBand(c, 700, '#8c6a4c', '#5d4332');
  // boss on left pointing at card
  const pt = ramp(lt, .6, 1.2);
  person(c, 115, 960, 470, { skin: '#f0b98d', hair: '#cfcfd6', hs: 'gray', shirt: '#33415c', tie: '#c0392b', collar: true, glasses: true, expr: lt > 1.2 ? 'grin' : 'smile', handR: { x: lerp(160, 260, sm(pt)), y: lerp(780, 640, sm(pt)) }, armL: .2, blink: blink(lt, 4), t: lt });
  // card: big name -> J.K.
  const swap = ramp(lt, 1.3, 1.9);
  T(c, 330, 560, -.05, 1, () => {
    const sc = 1 + Math.sin(swap * 3.14) * .12; c.scale(sc, sc);
    rrect(c, -150, -80, 300, 160, 18, '#fffdf4', 6);
    if (swap < .5) { c.save(); c.globalAlpha = 1 - swap * 2; c.beginPath(); c.moveTo(-110, 10); for (let i = 0; i < 14; i++) c.lineTo(-110 + i * 16, 10 + (i % 2 ? -22 : 14)); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.restore(); }
    else { c.save(); c.globalAlpha = (swap - .5) * 2; bigText(c, 'J.K.', 0, 6, 110, '#ffd23a', 0, 12); c.restore(); }
  });
  if (swap > .4 && swap < .6) ev(lt, 'pop');
  if (lt > 1.9) sparkles(c, 330, 560, lt, 10, 170, 6);
  // 3 boys reject the "woman" book then grab the initials one
  const bk = (x, y, s, col, mark) => { book(c, x, y, 70 * s, 98 * s, col, 0); if (mark === 'f') { ell(c, x, y - 50 * s, 12 * s, 12 * s, '#ff6fa8', 2); line(c, x, y - 38 * s, x, y - 18 * s, 3); line(c, x - 8 * s, y - 28 * s, x + 8 * s, y - 28 * s, 3); } };
  const boys = [[430, '#3f8fd8'], [480, '#e7794a'], [380, '#4cbf7a']];
  if (lt < 2.8) {
    boys.forEach((b, i) => {
      const shake = lt > 2.0 ? Math.sin(lt * 14 + i) * 4 : 0;
      person(c, b[0] + shake, 950, 300, { skin: '#e8b48a', hair: ['#222', '#7a4a22', '#caa44a'][i], hs: 'short', shirt: b[1], expr: lt > 1.9 ? 'flat' : 'smile', armL: .3, armR: .3, flip: true, t: lt, blink: blink(lt, i) });
    });
    if (lt > 2.0) { for (let i = 0; i < 3; i++) xMark(c, [430, 480, 380][i] - 10, 790 - i * 6 + (i === 2 ? 0 : 0), .5 * eoutBack(ramp(lt, 2.0 + i * .12, 2.4 + i * .12))); }
  } else {
    boys.forEach((b, i) => {
      const jump = Math.abs(Math.sin((lt - 2.8) * 6 + i)) * 14; person(c, b[0], 950 - jump, 300, { skin: '#e8b48a', hair: ['#222', '#7a4a22', '#caa44a'][i], hs: 'short', shirt: b[1], expr: 'happyeyes', armL: 2.6, armR: 2.6, flip: true, t: lt, blink: 0 });
    });
    star4(c, 400, 760, 20, lt * 3); star4(c, 470, 740, 14, -lt * 3);
  }
}

// ====================== 7 K for Kathleen (41.0 – 45.75) ======================
function sKathleen(c, lt) {
  c.fillStyle = lgrad(c, 0, 0, 0, H, [[0, '#ff9a6e'], [.55, '#ffcf8a'], [1, '#fff0c2']]); c.fillRect(0, 0, W, H);
  ell(c, 270, 330, 120, 120, rgrad(c, 270, 330, 5, 120, [[0, '#fffbe0'], [1, '#ffd36e']]), 0);
  rays(c, 270, 330, lt, 20, 'rgba(255,255,255,.18)', 'rgba(0,0,0,0)', 1000, .1);
  floorBand(c, 760, '#7fc86d', '#4f9a4a');
  // woman scratching head, left
  const scr = lt < 1.6;
  person(c, 130, 985, 500, { skin: '#f7c9a0', hair: '#c8a45a', hs: 'long', shirt: '#2f9e6a', collar: true, expr: lt < 1.5 ? 'worry' : 'happyeyes', handR: scr ? { x: 130 + 34 + Math.sin(lt * 12) * 8, y: 985 - 480 + 32 } : null, armR: scr ? null : 2.3, armL: .3, blink: blink(lt, 2), t: lt, flip: false });
  // grandmother big thought bubble
  const bp = eoutBack(ramp(lt, 1.0, 1.6));
  ell(c, 195, 440, 12 * bp, 12 * bp, '#fff', 4); ell(c, 235, 380, 20 * bp, 20 * bp, '#fff', 4);
  T(c, 355, 330, 0, bp, () => { c.beginPath(); c.ellipse(0, 0, 150, 140, 0, 0, 7); ink(c, '#fff', 5); });
  if (bp > .5) T(c, 355, 345, 0, bp, () => {
    person(c, 0, 108, 190, { skin: '#f3c4a0', hair: '#e8e8ee', hs: 'bun', shirt: '#b04a7a', dress: true, expr: 'happyeyes', armL: .3, armR: .3, glasses: true, t: lt, blink: 0, noLegs: false });
  });
  // K flies
  const kp = ramp(lt, 2.0, 3.2);
  if (lt > 1.9) {
    const kx = lerp(370, 185, sm(kp)), ky = lerp(250, 360, sm(kp)) - Math.sin(kp * 3.14) * 140, ks = lerp(.7, 1.5, sm(kp));
    if (kp < 1) { for (let i = 0; i < 6; i++) { const q = i * .05; star4(c, lerp(370, 185, sm(Math.max(0, kp - q))), lerp(250, 360, sm(Math.max(0, kp - q))) - Math.sin(Math.max(0, kp - q) * 3.14) * 140, 8, i, '#fff6a8'); } }
    bigText(c, 'K', kx, ky, 110 * ks, '#ffd23a', Math.sin(lt * 6) * .1, 12);
  }
  if (kp >= 1) { sparkles(c, 185, 370, lt, 12, 120, 8); if (lt - 3.2 < .05) ev(lt, 'ding'); }
  // J. already near her
  bigText(c, 'J.', 80, 350, 100, '#fff', 0, 12);
}

// ====================== 8 kid hooked (45.75 – 54.15) ======================
function sHooked(c, lt) {
  const adults = lt < 2.2;
  if (adults) {
    c.fillStyle = lgrad(c, 0, 0, 0, H, [[0, '#8a96b8'], [1, '#cfd6e6']]); c.fillRect(0, 0, W, H);
    floorBand(c, 740, '#7e84a0', '#4f5470');
    const cols = ['#8a6bc9', '#4a8fb8', '#c06a4a'], hair = ['#cfcfd6', '#222', '#7a4a22'];
    [0, 1, 2].forEach(i => {
      const x = 90 + i * 180, bob = Math.sin(lt * 3 + i) * 5;
      person(c, x, 960 + bob * 0, 430, { skin: '#f0b98d', hair: hair[i], hs: i ? 'short' : 'gray', shirt: cols[i], tie: '#ffd23a', collar: true, expr: 'worry', handR: { x: x + 20, y: 960 - 430 * .55 }, armL: .3, blink: blink(lt, i), t: lt, look: i - 1 });
      qmark(c, x + 10, 960 - 430 - 10 + Math.sin(lt * 4 + i) * 6, 1.3 * eoutBack(ramp(lt, .3 + i * .25, .7 + i * .25)), Math.sin(lt * 3 + i) * .1);
    });
    // wobble coin / dice guess
    return;
  }
  // night bedroom
  c.fillStyle = lgrad(c, 0, 0, 0, H, [[0, '#13194a'], [1, '#2c2f6e']]); c.fillRect(0, 0, W, H);
  const rs = rng(4); for (let i = 0; i < 26; i++) { const x = rs() * W, y = rs() * 320, tw = Math.sin(lt * 3 + i) * .5 + .5; c.fillStyle = `rgba(255,255,255,${.4 + tw * .5})`; c.beginPath(); c.arc(x, y, 1.5 + tw * 1.5, 0, 7); c.fill(); }
  // window with moon
  rrect(c, 330, 90, 170, 250, 14, '#243a85', 5); ell(c, 440, 170, 36, 36, '#fff3c4', 4); ell(c, 452, 164, 30, 30, '#243a85', 0); line(c, 415, 90, 415, 340, 4); line(c, 330, 215, 500, 215, 4);
  // floor + bed
  floorBand(c, 780, '#4a3a82', '#2d2457');
  rrect(c, 20, 560, 500, 300, 18, '#c14d6b', 6); rrect(c, 20, 520, 160, 120, 30, '#f2e6ff', 5); rrect(c, 20, 640, 500, 220, 14, '#3f7fd4', 6);
  for (let i = 0; i < 6; i++) line(c, 70 + i * 80, 650, 50 + i * 80, 850, 3, '#2d62ad');
  // kid under blanket, holding glowing book
  const glow = .75 + Math.sin(lt * 6) * .1;
  const pleading = lt > 5.0;
  const lightP = ramp(lt, 2.2, 3.0);
  c.fillStyle = rgrad(c, 280, 590, 10, 380, [[0, `rgba(255,236,150,${.55 * glow * lightP})`], [1, 'rgba(255,236,150,0)']]); c.fillRect(0, 200, W, 700);
  person(c, 270, 760, 380, { skin: '#f7c9a0', hair: '#7a3b1e', hs: 'pony', shirt: '#ffd23a', dress: true, expr: pleading ? 'sad' : (lt > 3.5 ? 'o' : 'happyeyes'), handL: { x: 235, y: 575 }, handR: pleading ? { x: 300, y: 470 } : { x: 305, y: 575 }, noLegs: true, blink: lt > 3 && !pleading ? 0 : blink(lt), t: lt, look: 0 });
  rrect(c, 20, 640, 500, 220, 14, '#3f7fd4', 6); for (let i = 0; i < 6; i++) line(c, 70 + i * 80, 660, 50 + i * 80, 850, 3, '#2d62ad');
  T(c, 272, 548, 0, 1, () => { poly(c, [[-62, 36], [0, 22], [62, 36], [60, -34], [0, -46], [-62, -34]], '#fffdf0', 3.5); line(c, 0, 22, 0, -46, 3); });
  // page flip, glow, wizard boy ghost rising from the book
  if (lt > 2.6) { const bp = ramp(lt, 2.6, 3.4); c.save(); c.globalAlpha = bp * .95; T(c, 272 + Math.sin(lt * 2) * 12, 400 - bp * 30, 0, .45 + bp * .1, () => { wizBoy(c, 0, 0, 380, lt, { hat: 'pointy', armL: 2.2, armR: 1.8, expr: 'grin' }); }); c.restore(); sparkles(c, 272, 430, lt, 14, 130, 3); }
  // ONE MORE PAGE: finger up and page flip near end
  if (pleading) { const f = (lt - 5.0); if (f % .9 < .12) ev(lt, 'page'); qmark(c, 150, 480, .0, 0); star4(c, 365, 440, 14 + Math.sin(lt * 8) * 4, lt * 3); }
  // dad peeks at door, right: lights out
  if (lt > 3.9) { const dp = eoutBack(ramp(lt, 3.9, 4.5)); person(c, lerp(660, 460, dp), 925, 390, { skin: '#f0b98d', hair: '#222', hs: 'short', shirt: '#7e8aa3', collar: true, expr: lt > 5.6 ? 'smile' : 'flat', armR: .3, armL: 1.6, flip: true, t: lt, blink: blink(lt, 3) }); }
  // clock ticking on wall
  clockFace(c, 100, 380, 44, lt * 3);
}

// ====================== 9 books mountain (54.15 – 58.4) ======================
function sMountain(c, lt) {
  const zoom = lerp(2.4, .42, sm(ramp(lt, .7, 4.0)));
  c.fillStyle = lgrad(c, 0, 0, 0, H, [[0, '#3a2c8a'], [.45, '#ff7a6a'], [1, '#ffd88a']]); c.fillRect(0, 0, W, H);
  rays(c, 270, 560, lt, 22, 'rgba(255,240,170,.2)', 'rgba(0,0,0,0)', 1400, .15);
  ell(c, 270, 520, 100, 100, rgrad(c, 270, 520, 5, 100, [[0, '#fffbe0'], [1, '#ffd36e']]), 0);
  c.save(); c.translate(270, 900); c.scale(zoom, zoom); c.translate(-270, -900);
  const colsB = ['#d94f5c', '#3f8fd8', '#f2b233', '#4cbf7a', '#8a5cc7', '#e7794a', '#2d7f96'];
  // hill made of rows of books
  const rows = 22, r = rng(21);
  const growth = ramp(lt, .6, 3.8);
  for (let rI = 0; rI < rows; rI++) {
    const rowW = Math.max(1, Math.round((rows - rI) * 2.2)), by = 900 - rI * 34 * 1.0;
    if (rI > 1 && rI / rows > growth) continue;
    for (let k = 0; k < rowW; k++) { const bw = 52, x = 270 + (k - (rowW - 1) / 2) * 50; book(c, x, by, bw, 34 + (k % 3) * 2, colsB[(k + rI * 2) % 7], (r() - .5) * .15); }
  }
  // single tiny stack to start (zoomed-in)
  if (lt < 1.2) { for (let j = 0; j < 5; j++) book(c, 270 + (j % 2) * 3, 900 - j * 34 + 30, 60, 34, colsB[j]); }
  c.restore();
  // falling books rain
  for (let i = 0; i < 46; i++) { const a = .7 + i * .06, p = ramp(lt, a, a + .8); if (p <= 0 || p >= 1) continue; book(c, 30 + (i * 83) % 480, -40 + p * 980, 40, 56, colsB[i % 7], p * 6 + i); }
  if (lt > 1.2 && lt < 1.3) { ev(lt, 'whoosh'); }
  // tiny people cheering on top
  if (lt > 3.0) {
    const q = eoutBack(ramp(lt, 3.0, 3.6));
    [[180, 760], [270, 740], [360, 770]].forEach(([x, y], i) => { person(c, x, y + (1 - q) * 120, 160, { skin: ['#f7c9a0', '#e8b48a', '#c58c6a'][i], hair: ['#222', '#caa44a', '#7a3b1e'][i], hs: i == 1 ? 'pony' : 'short', shirt: ['#3f8fd8', '#ffd23a', '#e7794a'][i], expr: 'happyeyes', armL: 2.6 + Math.sin(lt * 9 + i) * .3, armR: 2.6 - Math.sin(lt * 9 + i) * .3, t: lt, blink: 0 }); });
    sparkles(c, 270, 700, lt, 16, 260, 12);
  }
}

// ====================== 10 twelve said no (58.4 – 61.8) ======================
function sFinale(c, lt) {
  c.fillStyle = lgrad(c, 0, 0, 0, H, [[0, '#2c2a6b'], [1, '#6a3b9a']]); c.fillRect(0, 0, W, H);
  rays(c, 270, 500, lt, 24, 'rgba(255,255,255,.07)', 'rgba(0,0,0,0)', 1400, .12);
  floorBand(c, 800, '#5b4a8a', '#3a2e5c');
  const r = rng(31), pal = ['#8a6bc9', '#4a8fb8', '#c06a4a', '#5c9e6a', '#b0485e', '#3f5d9a'], hair = ['#cfcfd6', '#222', '#7a4a22', '#caa44a'];
  // 12 adults in 3 rows of 4, each shakes head / X
  const reveal = ramp(lt, 0, 1.4);
  for (let i = 0; i < 12; i++) {
    const row = (i / 4) | 0, col = i % 4, x = 80 + col * 125 + (row % 2) * 30, y = 520 + row * 100, sz = 190 - row * 0;
    const a = i * .1; const p = eoutBack(ramp(lt, a, a + .25)); if (p <= 0) continue;
    c.save(); c.globalAlpha = clamp(p * 2);
    person(c, x, y + (1 - p) * 60, sz, { skin: ['#f0b98d', '#e8b48a', '#c58c6a'][i % 3], hair: hair[i % 4], hs: i % 5 === 0 ? 'bald' : (i % 3 === 0 ? 'bob' : 'short'), shirt: pal[i % 6], collar: true, expr: 'flat', armL: 1.1, armR: 1.1, handL: { x: x + 18, y: y - sz * .46 }, handR: { x: x - 18, y: y - sz * .44 }, tilt: Math.sin(lt * 14 + i) * .06 * (lt < 1.6 ? 1 : .2), blink: 0, t: lt });
    xMark(c, x, y - sz - 6, .6 * p, 0); c.restore();
  }
  // Alice front and center
  const ap = eoutBack(ramp(lt, 1.5, 2.1)), zoomP = sm(ramp(lt, 1.4, 2.4));
  if (lt > 1.5) {
    c.fillStyle = `rgba(30,10,60,${.55 * zoomP})`; c.fillRect(0, 0, W, H);
    speedLines(c, 270, 560, lt, 26, 150, 800, 'rgba(255,230,140,.55)', 21);
    person(c, 270, lerp(1300, 960, ap), 640, { skin: '#f7c9a0', hair: '#7a3b1e', hs: 'pony', shirt: '#ffd23a', dress: true, expr: lt > 2.0 ? 'shout' : 'grin', armL: 2.9 + Math.sin(lt * 12) * .1, armR: 2.9 - Math.sin(lt * 12) * .1, t: lt, blink: 0 });
    sparkles(c, 270, 640, lt, 16, 280, 16);
    if (lt > 2.05) { const mp = eoutBack(ramp(lt, 2.05, 2.5)); bang(c, 100, 360, 2.0 * mp, -.3); bang(c, 440, 330, 1.7 * mp, .3); star4(c, 90, 520, 22 * mp, lt * 2); star4(c, 460, 500, 26 * mp, -lt * 2); }
  }
  if (lt > 1.5 && lt < 1.56) { kick(lt); ev(lt, 'whoosh'); }
  if (lt > 2.05 && lt < 2.1) { kick(lt); ev(lt, 'tada'); }
}

const SCENES = [
  { s: 0, f: sHook }, { s: 6.2, f: sCafe }, { s: 14.0, f: sMail }, { s: 19.7, f: sOffice }, { s: 26.85, f: sStorm },
  { s: 30.5, f: sPress }, { s: 35.9, f: sInitials }, { s: 41.0, f: sKathleen }, { s: 45.75, f: sHooked }, { s: 54.15, f: sMountain }, { s: 58.4, f: sFinale },
];
const DS = [0, 6.2, 14.0, 19.7, 26.85, 30.5, 35.9, 41.0, 45.75, 54.15, 58.4]; const END = NEND;
SCENES.forEach((sc,i)=>{ sc.ds=DS[i]; sc.s=NS[i]; sc.k=((i+1<NS.length?NS[i+1]:NEND)-NS[i])/((i+1<DS.length?DS[i+1]:61.8)-DS[i]); });
// camera per scene: returns {z,x,y,r}
const CAMS = [
  lt => ({ z: 1 + lt * .012, x: 0, y: 0, r: 0 }),
  lt => ({ z: 1 + lt * .028 + sm(ramp(lt, 5.2, 6.5)) * .14, x: -sm(ramp(lt, 5.2, 6.5)) * 70, y: 0, r: Math.sin(lt * .6) * .004 }),
  lt => ({ z: 1 + lt * .02, x: 0, y: 0, r: lt > 3.0 ? .03 * Math.sin(lt * 1.5) : 0 }),
  lt => ({ z: 1 + lt * .02 + sm(ramp(lt, 3.0, 4.5)) * .1, x: sm(ramp(lt, 3.0, 4.5)) * -20, y: 0, r: .02 * sm(ramp(lt, 3, 4)) }),
  lt => ({ z: 1.1 - lt * .01 + .05 * Math.max(0, 1 - lt * 3), x: 0, y: 0, r: lt < 1 ? -.05 : .03 * Math.max(0, 1 - (lt - 1) * 2) }),
  lt => ({ z: lt < 3.1 ? 1 + lt * .02 : 1 + (lt - 3.1) * .015, x: 0, y: 0, r: 0 }),
  lt => ({ z: 1 + lt * .02, x: 0, y: 0, r: -.04 * Math.sin(lt * .8) }),
  lt => ({ z: 1 + lt * .03, x: 0, y: 0, r: .03 }),
  lt => ({ z: 1 + lt * .014, x: 0, y: 0, r: lt > 2.2 ? .035 : 0 }),
  lt => ({ z: 1, x: 0, y: 0, r: -.03 + lt * .01 }),
  lt => ({ z: 1 + lt * .03, x: 0, y: 0, r: .04 * Math.sin(lt * 2) }),
];
function kickAt(t) {
  let s = 0; for (const k of KICKS) { const d = t - k; if (d >= 0 && d < .25) { s += Math.pow(1 - d / .25, 2) * (Math.floor(d * 60) % 2 ? 1 : -1); } } return s;
}
function drawFrame(c, t) {
  let idx = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i].s) idx = i;
  const draw = (i, tt, alpha = 1) => {
    const sc = SCENES[i], lt = (tt - sc.s) / sc.k, cam = CAMS[i](lt), k = kickAt(tt);
    c.save(); c.globalAlpha = alpha; c.translate(W / 2 + cam.x + k * 6, H / 2 + cam.y + k * 5); c.rotate(cam.r + k * .006); c.scale(cam.z * (1 + Math.abs(k) * .012), cam.z * (1 + Math.abs(k) * .012)); c.translate(-W / 2, -H / 2);
    c.beginPath(); c.rect(-200, -200, W + 400, H + 400); c.clip();
    CUR = { s: sc.s, k: sc.k }; c.save(); sc.f(c, lt); c.restore(); c.restore();
  };
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const lt0 = t - SCENES[idx].s;
  if (idx > 0 && lt0 < .2 && ![0].includes(idx)) { draw(idx - 1, t, 1); draw(idx, t, sm(lt0 / .2)); }
  else draw(idx, t, 1);
  // flash after hook
  const f = ramp(t, NS[1]-.04, NS[1]) * (1 - ramp(t, NS[1], NS[1]+.35)); if (f > 0) { c.fillStyle = `rgba(255,255,255,${f})`; c.fillRect(0, 0, W, H); }
  // vignette
  c.fillStyle = rgrad(c, 270, 480, 360, 720, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,0,20,.35)']]); c.fillRect(0, 0, W, H);
  // end fade
  const fe = ramp(t, END - .12, END); if (fe > 0) { c.fillStyle = `rgba(0,0,0,${fe})`; c.fillRect(0, 0, W, H); }
}
