// ---------- tiny toon library: flat bean-head cards with plum ink outlines ----------
const W = 540, H = 960, INK = '#241726';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const eio = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const eout = t => 1 - Math.pow(1 - clamp(t), 3);
const eoutBack = t => { t = clamp(t); const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function ink(c, fill, lw = 3) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
function rrect(c, x, y, w, h, r, fill, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); ink(c, fill, lw); }
function ell(c, x, y, rx, ry, fill, lw = 3, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); ink(c, fill, lw); }
function poly(c, pts, fill, lw = 3) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); ink(c, fill, lw); }
function line(c, x1, y1, x2, y2, lw = 3, col = INK) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }
function lgrad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function rgrad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function T(c, x, y, rot, sc, fn) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); fn(); c.restore(); }

// ---- effects ----
function star4(c, x, y, r, rot, fill = '#fff6a8') {
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr_ = i % 2 ? r * .3 : r; c.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); }
  c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function sparkles(c, cx, cy, t, n, R, seed = 1, fill) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = R * (.3 + r() * .7), ph = r(), life = (t * 1.2 + ph) % 1;
    const x = cx + Math.cos(a) * d * (.6 + life * .5), y = cy + Math.sin(a) * d * (.6 + life * .5) - life * 20;
    const s = Math.sin(life * Math.PI) * (5 + r() * 10);
    if (s > .5) star4(c, x, y, s, t * 2 + i, fill);
  }
}
function speedLines(c, cx, cy, t, n = 28, r0 = 120, r1 = 700, col = 'rgba(255,255,255,.55)', seed = 3) {
  const r = rng(seed); c.save();
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, ph = (t * 3.2 + r()) % 1, a0 = r0 + (r1 - r0) * ph * .6 + r() * 40, a1 = a0 + 90 + r() * 140;
    c.beginPath(); c.moveTo(cx + Math.cos(a) * a0, cy + Math.sin(a) * a0); c.lineTo(cx + Math.cos(a) * a1, cy + Math.sin(a) * a1);
    c.strokeStyle = col; c.lineWidth = 2 + r() * 4; c.lineCap = 'round'; c.stroke();
  }
  c.restore();
}
function rays(c, cx, cy, t, n, col1, col2, R = 1200, spd = .15) {
  c.save(); c.translate(cx, cy); c.rotate(t * spd);
  for (let i = 0; i < n; i++) {
    c.beginPath(); c.moveTo(0, 0); const a0 = i / n * 6.2832, a1 = (i + .5) / n * 6.2832;
    c.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); c.lineTo(Math.cos(a1) * R, Math.sin(a1) * R); c.closePath();
    c.fillStyle = i % 2 ? col1 : col2; c.fill();
  }
  c.restore();
}
function xMark(c, x, y, s, rot = 0) {
  T(c, x, y, rot, s, () => {
    c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 17; c.beginPath(); c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); c.stroke();
    c.strokeStyle = '#ff2d3d'; c.lineWidth = 11; c.stroke();
  });
}
function check(c, x, y, s) {
  T(c, x, y, 0, s, () => {
    ell(c, 0, 0, 30, 30, '#2fd36b', 4);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(-14, 1); c.lineTo(-4, 12); c.lineTo(15, -10); c.stroke();
  });
}
function bang(c, x, y, s, rot = 0, col = '#ffd23a') {
  T(c, x, y, rot, s, () => { // exclamation mark
    c.beginPath(); c.roundRect(-9, -40, 18, 46, 8); ink(c, col, 3); ell(c, 0, 20, 9, 9, col, 3);
  });
}
function qmark(c, x, y, s, rot = 0) {
  T(c, x, y, rot, s, () => {
    c.font = '900 70px "DejaVu Sans", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 10; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('?', 0, 0); c.fillStyle = '#ffe14a'; c.fillText('?', 0, 0);
  });
}
function bigText(c, str, x, y, size, fill = '#fff', rot = 0, lw = 10) {
  T(c, x, y, rot, 1, () => {
    c.font = `900 ${size}px "DejaVu Sans", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(str, 0, 0); c.fillStyle = fill; c.fillText(str, 0, 0);
  });
}
function puff(c, x, y, r, p, col = 'rgba(255,255,255,.85)') {
  if (p <= 0 || p >= 1) return;
  c.save(); c.globalAlpha = 1 - p; for (let i = 0; i < 5; i++) { const a = i * 1.256 + 0.3; ell(c, x + Math.cos(a) * r * (.5 + p), y + Math.sin(a) * r * (.3 + p * .5) - p * 14, r * (1 - p * .4), r * (1 - p * .4) * .8, col, 0); } c.restore();
}
function cloud(c, x, y, s, col = '#fff') {
  c.beginPath(); c.arc(x - 30 * s, y, 24 * s, 0, 7); c.arc(x, y - 14 * s, 32 * s, 0, 7); c.arc(x + 34 * s, y, 26 * s, 0, 7); c.rect(x - 30 * s, y - 2 * s, 64 * s, 24 * s);
  c.fillStyle = col; c.fill();
}
function sweat(c, x, y, s = 1) { T(c, x, y, 0, s, () => { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(10, 4, 0, 10); c.quadraticCurveTo(-10, 4, 0, -14); ink(c, '#8fd8ff', 2.5); }); }
function zzz(c, x, y, t) {
  for (let i = 0; i < 3; i++) { const p = (t * .6 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(p * Math.PI); bigText(c, 'z', x + p * 30 + i * 6, y - p * 60, 22 + p * 18, '#fff', .2, 5); c.restore(); }
}

// ---- 2-bone IK ----
function ik(sx, sy, hx, hy, L1, L2, dir) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = L1 + L2 - 0.01; if (d > mx) { hx = sx + dx / d * mx; hy = sy + dy / d * mx; dx = hx - sx; dy = hy - sy; d = mx; }
  const a = Math.atan2(dy, dx), cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), ang = Math.acos(cosA) * dir;
  return { ex: sx + Math.cos(a + ang) * L1, ey: sy + Math.sin(a + ang) * L1, hx, hy };
}

// ---- the person card ----
// o: skin, hair, hs (hair style), shirt, pants, shoe, expr, look, blinkT, armL/armR (angle) or handL/handR ({x,y}), walk, lean, dress, hat, glasses, bob, flip, tie, brow
function person(c, x, y, s, o = {}) {
  const Hh = s / 3.5, lw = Math.max(2, Hh * .05), skin = o.skin || '#f7c9a0', shirt = o.shirt || '#4aa3df', pants = o.pants || '#3a3f6b';
  const walk = o.walk || 0, bob = Math.abs(Math.sin(walk)) * Hh * .06 * (o.walk != null ? 1 : 0) + (o.bob || 0);
  const flip = o.flip ? -1 : 1, lean = (o.lean || 0);
  c.save(); c.translate(x, y); c.scale(flip, 1); c.rotate(lean);
  const hipY = -1.4 * Hh - bob, shY = hipY - 1.0 * Hh, headY = shY - .52 * Hh, tw = (o.dress ? .86 : .78) * Hh;
  const sx = [-.43 * Hh, .43 * Hh];
  // legs
  const ls = Math.sin(walk) * .55 * Hh;
  if (!o.noLegs) {
    [-1, 1].forEach(sd => {
      const fx = sd * .2 * Hh + sd * ls, fy = -(Math.max(0, -sd * Math.cos(walk) * .22 * Hh * (o.walk != null ? 1 : 0)));
      line(c, sd * .17 * Hh, hipY + .05 * Hh, fx, fy - .06 * Hh, Hh * .1, INK);
      line(c, sd * .17 * Hh, hipY + .05 * Hh, fx, fy - .06 * Hh, Hh * .055, pants);
      ell(c, fx + .06 * Hh, fy - .035 * Hh, .17 * Hh, .1 * Hh, o.shoe || '#2b2230', lw * .8);
    });
  }
  // arms (back = left one)
  function arm(sd) {
    const sxp = sx[sd < 0 ? 0 : 1] * (o.flip ? 1 : 1), syp = shY + .12 * Hh;
    let hx, hy, ex, ey; const hd = sd < 0 ? o.handL : o.handR;
    if (hd) { const r = ik(sxp, syp, hd.x - 0, hd.y - 0, .55 * Hh, .55 * Hh, sd); ex = r.ex; ey = r.ey; hx = r.hx; hy = r.hy; }
    else {
      const ang = (sd < 0 ? o.armL : o.armR); const aa = (ang == null ? (Math.sin(walk + (sd < 0 ? 0 : Math.PI)) * .5) : ang); const a = Math.PI / 2 + sd * aa * (-1);
      // aa: 0 down, + out/up
      const ax = Math.sin(aa) * sd, ay = Math.cos(aa);
      ex = sxp + ax * .5 * Hh; ey = syp + ay * .5 * Hh; hx = sxp + ax * 1.05 * Hh; hy = syp + ay * 1.05 * Hh;
    }
    line(c, sxp, syp, ex, ey, Hh * .1, INK); line(c, ex, ey, hx, hy, Hh * .1, INK);
    line(c, sxp, syp, ex, ey, Hh * .06, shirt);
    ell(c, hx, hy, Hh * .1, Hh * .1, skin === 'none' ? '#f7c9a0' : skin, lw * .8);
  }
  arm(-1);
  // torso
  c.beginPath();
  if (o.dress) { c.moveTo(-tw / 2, shY); c.lineTo(tw / 2, shY); c.lineTo(tw * .95, hipY + .55 * Hh); c.lineTo(-tw * .95, hipY + .55 * Hh); c.closePath(); }
  else c.roundRect(-tw / 2, shY, tw, hipY - shY + .12 * Hh, Hh * .16);
  ink(c, shirt, lw);
  if (o.tie) { poly(c, [[0, shY + .04 * Hh], [-.07 * Hh, shY + .2 * Hh], [0, shY + .7 * Hh], [.07 * Hh, shY + .2 * Hh]], o.tie, lw * .7); }
  if (o.collar) { poly(c, [[-.12 * Hh, shY], [0, shY + .2 * Hh], [.12 * Hh, shY]], '#fff', lw * .6); }
  if (o.belt) { c.beginPath(); c.rect(-tw / 2, hipY - .05 * Hh, tw, .1 * Hh); ink(c, o.belt, lw * .6); }
  arm(1);
  // head
  const hw = Hh * .98, hh = Hh * .93;
  c.save(); c.translate(0, headY); c.rotate(o.tilt || 0);
  if (o.hs && ['long', 'bun', 'pony', 'bob'].includes(o.hs)) hairBack(c, o, hw, hh, lw);
  c.beginPath();
  c.moveTo(0, -hh * .5);
  c.bezierCurveTo(hw * .34, -hh * .5, hw * .52, -hh * .22, hw * .5, hh * .06);
  c.bezierCurveTo(hw * .48, hh * .34, hw * .24, hh * .5, 0, hh * .5);
  c.bezierCurveTo(-hw * .24, hh * .5, -hw * .48, hh * .34, -hw * .5, hh * .06);
  c.bezierCurveTo(-hw * .52, -hh * .22, -hw * .34, -hh * .5, 0, -hh * .5);
  ink(c, skin, lw * 1.15);
  face(c, o, hw, hh, lw);
  if (o.hs) hairFront(c, o, hw, hh, lw);
  if (o.glasses) {
    const ex = hw * .17, ey = hh * .02; ell(c, -ex + (o.look || 0) * 0, ey, hw * .15, hw * .15, 'rgba(255,255,255,.25)', lw * .9); ell(c, ex, ey, hw * .15, hw * .15, 'rgba(255,255,255,.25)', lw * .9); line(c, -ex + hw * .15, ey, ex - hw * .15, ey, lw * .8);
  }
  if (o.hat === 'pointy') {
    c.beginPath(); c.moveTo(-hw * .62, -hh * .22); c.lineTo(hw * .62, -hh * .22); c.quadraticCurveTo(hw * .3, -hh * .4, hw * .1, -hh * 1.0); c.quadraticCurveTo(-hw * .1, -hh * 1.12, -hw * .3, -hh * .45); c.closePath(); ink(c, '#3b2b6e', lw);
    ell(c, 0, -hh * .24, hw * .66, hh * .1, '#2e2058', lw);
  }
  c.restore();
  c.restore();
}
function hairBack(c, o, hw, hh, lw) {
  const col = o.hair || '#6b3f23';
  if (o.hs === 'long') { c.beginPath(); c.roundRect(-hw * .56, -hh * .36, hw * 1.12, hh * 1.18, hw * .3); ink(c, col, lw); }
  if (o.hs === 'bob') { c.beginPath(); c.roundRect(-hw * .58, -hh * .38, hw * 1.16, hh * .95, hw * .3); ink(c, col, lw); }
  if (o.hs === 'bun') { ell(c, 0, -hh * .62, hw * .2, hw * .2, col, lw); }
  if (o.hs === 'pony') { const sw = Math.sin((o.t || 0) * 6) * hw * .06; c.beginPath(); c.moveTo(hw * .4, -hh * .2); c.quadraticCurveTo(hw * .95 + sw, -hh * .1, hw * .78 + sw, hh * .55); c.quadraticCurveTo(hw * .62, hh * .1, hw * .4, hh * .05); c.closePath(); ink(c, col, lw); }
}
function hairFront(c, o, hw, hh, lw) {
  const col = o.hair || '#6b3f23', hs = o.hs;
  if (hs === 'bald') return;
  c.beginPath();
  if (hs === 'gray' || hs === 'short') {
    c.moveTo(-hw * .5, -hh * .02); c.bezierCurveTo(-hw * .54, -hh * .5, -hw * .1, -hh * .6, hw * .1, -hh * .55); c.bezierCurveTo(hw * .46, -hh * .52, hw * .55, -hh * .2, hw * .5, -hh * .02);
    c.bezierCurveTo(hw * .4, -hh * .22, hw * .1, -hh * .3, -hw * .1, -hh * .24); c.bezierCurveTo(-hw * .3, -hh * .2, -hw * .42, -hh * .12, -hw * .5, -hh * .02);
  } else if (hs === 'tuft') {
    c.moveTo(-hw * .5, -hh * .04); c.bezierCurveTo(-hw * .56, -hh * .55, hw * .1, -hh * .62, hw * .3, -hh * .48); c.bezierCurveTo(hw * .55, -hh * .38, hw * .5, -hh * .1, hw * .5, -hh * .02);
    c.bezierCurveTo(hw * .3, -hh * .2, 0, -hh * .3, -hw * .5, -hh * .04);
  } else { // long / bob / bun / pony: fringe
    c.moveTo(-hw * .52, hh * .02); c.bezierCurveTo(-hw * .56, -hh * .56, hw * .2, -hh * .62, hw * .42, -hh * .4); c.bezierCurveTo(hw * .56, -hh * .24, hw * .52, -hh * .04, hw * .5, hh * .04);
    c.bezierCurveTo(hw * .36, -hh * .24, hw * .0, -hh * .3, -hw * .3, -hh * .2); c.bezierCurveTo(-hw * .44, -hh * .12, -hw * .5, -hh * .02, -hw * .52, hh * .02);
  }
  c.closePath(); ink(c, col, lw);
}
function face(c, o, hw, hh, lw) {
  const ex = hw * .13, ey = -hh * .0 + hh * .03, look = (o.look || 0) * hw * .04, bl = o.blink != null ? o.blink : 0, expr = o.expr || 'smile';
  const er = hw * .052;
  const eyeOpen = !(bl > .5) && expr !== 'sleep' && expr !== 'happyeyes';
  [-1, 1].forEach(sd => {
    const x = sd * ex;
    if (expr === 'sleep') { c.beginPath(); c.arc(x, ey, er * 1.6, .1 * Math.PI, .9 * Math.PI); c.strokeStyle = INK; c.lineWidth = lw * .9; c.lineCap = 'round'; c.stroke(); }
    else if (expr === 'happyeyes') { c.beginPath(); c.arc(x, ey + er, er * 1.8, 1.15 * Math.PI, 1.85 * Math.PI); c.strokeStyle = INK; c.lineWidth = lw * 1; c.lineCap = 'round'; c.stroke(); }
    else if (!eyeOpen) { line(c, x - er * 1.5, ey, x + er * 1.5, ey, lw * .9); }
    else { const big = (expr === 'shout' || expr === 'shock' || expr === 'o') ? 1.35 : 1; ell(c, x + look, ey, er * big, er * 1.3 * big, INK, 0); if (expr === 'shock') ell(c, x + look, ey, er * 2.2, er * 2.2, null, lw * .6); }
  });
  // brows
  const bY = ey - hh * .11, bw = hw * .1;
  // brows: slope>0 => inner ends raised (worry), slope<0 => inner ends lowered (angry)
  const brow = (sd, slope, dy = 0) => { const x = sd * ex, k = bw * .6 * slope;
    const inX = x - sd * bw, outX = x + sd * bw; line(c, inX, bY + dy - k, outX, bY + dy + k, lw * .9); };
  if (expr === 'angry' || expr === 'shout') { brow(-1, -1, 2); brow(1, -1, 2); }
  if (expr === 'worry' || expr === 'sad') { brow(-1, 1, 0); brow(1, 1, 0); }
  if (expr === 'smug') { line(c, -ex - bw, bY, -ex + bw, bY - 3, lw * .9); line(c, ex - bw, bY - 6, ex + bw, bY - 6, lw * .9); }
  if (expr === 'shock' || expr === 'o') { line(c, -ex - bw, bY - 6, -ex + bw, bY - 6, lw * .9); line(c, ex - bw, bY - 6, ex + bw, bY - 6, lw * .9); }
  // mouth
  const my = hh * .27; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = lw * 1;
  const mo = o.talk != null ? o.talk : 0;
  if (expr === 'smile' || expr === 'happyeyes') { c.beginPath(); c.arc(0, my - hh * .06, hw * .12, .15 * Math.PI, .85 * Math.PI); c.stroke(); }
  else if (expr === 'grin') { c.beginPath(); c.moveTo(-hw * .15, my - hh * .05); c.quadraticCurveTo(0, my + hh * .2, hw * .15, my - hh * .05); c.closePath(); ink(c, '#7a1d2e', lw * .8); }
  else if (expr === 'shout') { c.beginPath(); c.ellipse(0, my + hh * .02, hw * .16, hh * .13, 0, 0, 7); ink(c, '#7a1d2e', lw * .9); ell(c, 0, my + hh * .08, hw * .09, hh * .05, '#ff8aa0', 0); }
  else if (expr === 'o' || expr === 'shock') { ell(c, 0, my + hh * .02, hw * .07, hh * .08, '#7a1d2e', lw * .9); }
  else if (expr === 'flat') { line(c, -hw * .1, my, hw * .1, my, lw); }
  else if (expr === 'sad' || expr === 'worry') { c.beginPath(); c.arc(0, my + hh * .12, hw * .11, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
  else if (expr === 'smug') { c.beginPath(); c.moveTo(-hw * .1, my); c.quadraticCurveTo(hw * .05, my + hh * .04, hw * .14, my - hh * .06); c.stroke(); }
  else if (expr === 'angry') { c.beginPath(); c.moveTo(-hw * .12, my + hh * .03); c.quadraticCurveTo(0, my - hh * .05, hw * .12, my + hh * .03); c.stroke(); }
  else if (expr === 'sleep') { ell(c, 0, my, hw * .04, hh * .03, '#7a1d2e', lw * .6); }
  if (o.talkAmt) { // flap mouth override
    const m = o.talkAmt; ell(c, 0, my + hh * .02, hw * .08, hh * .02 + m * hh * .07, '#7a1d2e', lw * .8);
  }
}
const blink = (t, seed = 0) => { const p = ((t + seed * .77) % 2.1); return p > 1.95 ? 1 : 0; };
