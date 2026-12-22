// 营造法式：屋宇、虹桥、城楼、欢门
'use strict';
const C = Q.C = {
  wood: [.66, .49, .35], dwood: [.47, .35, .27], pwood: [.80, .66, .50], red: [.74, .31, .21], dred: [.55, .22, .16], plaster: [.97, .94, .88], tile: [.50, .53, .55], tileD: [.40, .43, .46], thatch: [.80, .69, .49], brick: [.68, .67, .64], stone: [.82, .80, .74],
  green: [.45, .62, .50], blue: [.36, .52, .64], gold: [.88, .72, .36], cloth: [.90, .84, .70], earth: [.76, .66, .50], indigo: [.27, .36, .48], ink: [.25, .22, .20], leaf: [.52, .62, .33], willow: [.60, .70, .34], mat: [.74, .64, .45], pink: [.90, .62, .56],
};
const tint = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const jit = (r, c, a = .08) => { const k = 1 + (r() - .5) * 2 * a; return [clamp(c[0] * k * (1 + (r() - .5) * a), 0, 1), clamp(c[1] * k, 0, 1), clamp(c[2] * k * (1 + (r() - .5) * a), 0, 1)]; };

// ---- 屋顶 ----  W/D 为含出檐的半宽半深
function roof(b, o) {
  const { W, D, y, rh } = o, type = o.type || 'gable', thatch = !!o.thatch; const ts = type === 'gable' ? 9 : type === 'hip' ? 0 : (o.ts || .5); const Wi = type === 'gable' ? W : type === 'hip' ? Math.max(.01, W - D * .95) : W - (o.skirt || Math.min(W * .3, D * .52));
  const lift = o.lift === undefined ? (type === 'gable' ? .10 : .42) : o.lift; const col = o.color || (thatch ? C.thatch : C.tile), m = thatch ? MAT.THATCH : MAT.TILE; const th = thatch ? .34 : .15;
  const prof = t => y + rh * (.34 * (1 - t) + .66 * Math.pow(1 - t, 1.75)); const Lx = t => t <= ts ? Wi : lerp(Wi, W, (t - ts) / (1 - ts));
  const up = (s, t) => lift * Math.pow(Math.abs(s), 5) * t * t * t; const slope = Math.hypot(D, rh); const n = type === 'gable' ? 8 : 12, k = 8;
  const face = (sg, dy, cc, mm) => { b.color(cc).mt(mm); b.surf((s, t) => { const q = s * 2 - 1; return [q * Lx(t) * sg, prof(t) + up(q, t) + dy, t * D * sg]; }, n, k, (s, t) => [(s * 2 - 1) * Lx(t) + 50, t * slope]); };
  b.nid(); face(1, 0, col, m); b.nid(); face(-1, 0, col, m);
  const sideP = (sg, dy) => (s, t0) => { const t = lerp(Math.min(ts, 1), 1, t0), q = s * 2 - 1; return [Lx(t) * sg, prof(t) + up(q, t) + dy, -q * t * D * sg]; };
  if (ts < 1) for (const sg of [1, -1]) { b.nid().color(col).mt(m); b.surf(sideP(sg, 0), 8, 5, (s, t) => [(s * 2 - 1) * D + 50, t * (W - Wi) * 1.2]); }
  // 檐下与檐口
  b.nid(); face(1, -th, C.dwood, MAT.PLANK); face(-1, -th, C.dwood, MAT.PLANK);
  b.nid().color(thatch ? tint(C.thatch, .82) : tint(col, .74)).mt(thatch ? MAT.THATCH : MAT.PLAIN);
  for (const sg of [1, -1]) { b.surf((s, v) => { const q = s * 2 - 1; return [q * W * sg, prof(1) + up(q, 1) - th * (1 - v), D * sg]; }, n, 1, (s, v) => [s * W * 2, v * th]); if (ts < 1) b.surf((s, v) => { const q = s * 2 - 1; return [W * sg, prof(1) + up(q, 1) - th * (1 - v), -q * D * sg]; }, 8, 1, (s, v) => [s * D * 2, v * th]); }
  if (!thatch && o.drip !== false && W < 14) { b.nid().color(tint(col, .82)).mt(0); const N = Math.floor(W * 2 / .52); for (let i = 0; i <= N; i++) { const q = i / N * 2 - 1; b.box(q * W - .06, prof(1) + up(q, 1) - .17, D - .02, q * W + .06, prof(1) + up(q, 1) + .02, D + .05, 1 | 32 | 4); } }
  // 山花与搏风
  if (type !== 'hip') for (const sg of [1, -1]) { const tm = Math.min(ts, 1), x = Wi * sg; const inset = type === 'gable' ? (o.gin === undefined ? .55 : o.gin) : .12; b.nid().color(type === 'gable' ? (o.gable || C.plaster) : C.dred).mt(type === 'gable' ? MAT.PLASTER : MAT.PLANK);
      const xi = x - sg * inset, tt = type === 'gable' ? (D - (o.over || .9)) / D : tm; for (let i = 0; i < 6; i++) { const t0 = i / 6 * tt, t1 = (i + 1) / 6 * tt, yb = prof(tt); b.quad([xi, yb, -t1 * D], [xi, yb, t1 * D], [xi, prof(t1) - th, t1 * D], [xi, prof(t1) - th, -t1 * D]); b.quad([xi, prof(t1) - th, -t1 * D], [xi, prof(t1) - th, t1 * D], [xi, prof(t0) - th, t0 * D + .001], [xi, prof(t0) - th, -t0 * D - .001]); }
      b.nid().color(thatch ? C.thatch : C.dwood).mt(thatch ? MAT.THATCH : 0); for (const s2 of [1, -1]) b.surf((v, t) => [x, prof(t * tm) + .02 - v * (th + .16), t * tm * D * s2], 1, 7, (v, t) => [v, t * 3]);
      if (!thatch) { b.nid().color(tint(col, .85)).mt(0); for (const s2 of [1, -1]) { const pts = []; for (let i = 0; i <= 7; i++) { const t = i / 7 * tm; pts.push([x - sg * .16, prof(t) + .07, t * D * s2]); } b.tube(pts, .1, 5, true); } } }
  // 戗脊
  if (type !== 'gable' && !thatch) for (const sx of [1, -1]) for (const sz of [1, -1]) { b.nid().color(tint(col, .8)).mt(0); const pts = []; for (let i = 0; i <= 6; i++) { const t = lerp(ts, 1, i / 6); pts.push([Lx(t) * sx, prof(t) + up(1, t) + .09, t * D * sz]); } const e = pts[6]; pts.push([e[0] + .16 * sx, e[1] + .22, e[2] + .16 * sz]); b.tube(pts, [.12, .12, .12, .12, .12, .12, .11, .04], 5, true); }
  // 正脊与鸱吻
  if (!thatch) { const R = Wi * (type === 'gable' ? 1 : 1) - .02; b.nid().color(tint(col, .72)).mt(0); const rg = q => prof(0) + .16 * q * q * q * q; const segs = 6; for (let i = 0; i < segs; i++) { const a = i / segs * 2 - 1, c = (i + 1) / segs * 2 - 1; const x0 = a * R, x1 = c * R, y0 = rg(a), y1 = rg(c), h = .34, w = .13; b.quad([x0, y0 - .1, w], [x1, y1 - .1, w], [x1, y1 + h, w], [x0, y0 + h, w]); b.quad([x1, y1 - .1, -w], [x0, y0 - .1, -w], [x0, y0 + h, -w], [x1, y1 + h, -w]); b.quad([x0, y0 + h, w], [x1, y1 + h, w], [x1, y1 + h, -w], [x0, y0 + h, -w]); }
    const big = o.owl ? 1.5 : .8; for (const sg of [1, -1]) { b.nid().color(tint(col, .7)); const yb = rg(1); b.tube([[sg * R, yb, 0], [sg * (R + .02), yb + .35 * big, 0], [sg * (R - .06), yb + .62 * big, 0], [sg * (R - .30 * big), yb + .74 * big, 0]], [.17 * big, .15 * big, .10 * big, .03], 6, true); } }
  else { b.nid().color(tint(C.thatch, .86)).mt(MAT.THATCH); b.tube([[-Wi, prof(0) + .02, 0], [0, prof(0) - .04, 0], [Wi, prof(0) + .02, 0]], .20, 7, true); }
  return prof;
}
// 腰檐/披檐：环绕或单面
function pent(b, x0, x1, y, z, out, drop, col = C.tile, thatch = false) { b.nid().color(col).mt(thatch ? MAT.THATCH : MAT.TILE); const f = dy => (s, t) => [lerp(x0, x1, s), y - drop * (.35 * t + .65 * (1 - (1 - t) * (1 - t))) + dy, z + t * out]; b.surf(f(0), 6, 5, (s, t) => [s * (x1 - x0), t * out * 1.2]); b.nid().color(C.dwood).mt(MAT.PLANK); b.surf(f(-.12), 6, 3, (s, t) => [s * (x1 - x0), t]); b.nid().color(tint(col, .75)).mt(0); b.quad([x0, y - drop - .12, z + out], [x1, y - drop - .12, z + out], [x1, y - drop, z + out], [x0, y - drop, z + out]); }

function table(b, x, y, z, ry, r, big) { b.at(x, y, z, ry); const w = big ? 1.5 : 1.1; b.nid().color(jit(r, C.wood)).mt(MAT.WOOD); b.cbox(0, .68, 0, w, .06, .75); b.nid(); for (const a of [-1, 1]) for (const c of [-1, 1]) b.cbox(a * (w / 2 - .09), 0, c * .29, .06, .68, .06); for (const c of [-1, 1]) { b.nid().color(jit(r, C.dwood)); b.cbox(0, .40, c * .68, w * .95, .05, .24); b.nid(); for (const a of [-1, 1]) b.cbox(a * (w / 2 - .15), 0, c * .68, .05, .40, .2); }
  b.mt(0); const n = r.i(1, 4); for (let i = 0; i < n; i++) { b.nid().color(r.pick([[.92, .92, .86], [.62, .74, .68], [.55, .38, .28], [.92, .92, .86]])); const px = r.r(-.4, .4) * w, pz = r.r(-.25, .25); if (r.chance(.6)) b.push(M4.trans(px, .74, pz)).lathe([[.03, 0], [.05, .01], [.085, .07], [.08, .07], [.0, .03]], 8).pop(); else b.push(M4.trans(px, .74, pz)).lathe([[.05, 0], [.075, .06], [.06, .13], [.022, .17], [.03, .21], [0, .21]], 8).pop(); } b.pop(); }
function jar(b, x, y, z, s, col) { b.nid().color(col).mt(0).push(M4.mul(M4.trans(x, y, z), M4.scale(s, s, s))).lathe([[.12, 0], [.22, .15], [.26, .34], [.2, .5], [.13, .56], [.16, .62], [.1, .62], [.08, .56]], 10).pop(); }
function basketG(b, x, y, z, s, col, fill) { b.nid().color(col || C.pwood).mt(MAT.WICKER).push(M4.mul(M4.trans(x, y, z), M4.scale(s, s, s))).lathe([[.2, 0], [.27, .16], [.31, .32], [.29, .32], [.24, .25]], 10); if (fill) { b.nid().color(fill).mt(MAT.BALL).ball(0, .27, 0, .27, .12, .27, 9, 5); } b.pop(); }
function sack(b, x, y, z, s, ry, col) { b.nid().color(col || C.cloth).mt(0).push(M4.mul(M4.mul(M4.trans(x, y, z), M4.rotY(ry)), M4.scale(s, s, s))).ball(0, .16, 0, .42, .18, .24, 9, 6).pop(); }
function signV(b, key, x, y, z, h) { const s = Art.rect[key]; if (!s) return; const w = h * s.a; b.nid().color(1, 1, 1).mt(MAT.SIGN); b.quadUV([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], s.r); b.nid().color(C.dwood).mt(0); b.box(x - w / 2, y, z - .07, x + w / 2, y + h, z - .01, 4 | 8 | 16 | 32 | 2); }
function signStand(b, key, x, y, z, ry, h) { b.at(x, y, z, ry); const s = Art.rect[key], w = h * s.a; signV(b, key, 0, .35, .04, h); b.nid().color(1, 1, 1).mt(MAT.SIGN); b.quadUV([w / 2, .35, -.08], [-w / 2, .35, -.08], [-w / 2, .35 + h, -.08], [w / 2, .35 + h, -.08], s.r); b.nid().color(C.dwood).mt(0); b.box(-w / 2 - .06, 0, -.05, -w / 2, h + .45, .03); b.box(w / 2, 0, -.05, w / 2 + .06, h + .45, .03); b.box(-w / 2 - .2, 0, -.22, -w / 2 + .1, .09, .2); b.box(w / 2 - .1, 0, -.22, w / 2 + .2, .09, .2); b.pop(); }
// 酒旗：竹竿挑出
function flag(b, x, y, z, ry, len, key, col, L = 2.2) { b.at(x, y, z, ry); b.nid().color(C.pwood).mt(0); b.tube([[0, 0, 0], [0, len * .35, len * .55], [0, len * .5, len]], .035, 5); const s = Art.rect[key], w = L * .42, zz = len * .92, yy = len * .47; b.nid().mt(MAT.BANNER).color(col); const N = 9, base = b.pos.length / 3; const a = s ? (L * .42 / L) / s.a : 1;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= 3; i++) { const u = i / 3, v = j / N; b.setRig(9, v * L * .6, x * 1.7 + z, 0); const vv = clamp((v - .5) * 1.12 + .5, 0, 1); b.v((u - .5) * w, yy - v * L, zz, 0, 0, 1, lerp(s.r[0], s.r[2], u), lerp(s.r[1], s.r[3], vv)); } for (let j = 0; j < N; j++) for (let i = 0; i < 3; i++) { const p = base + j * 4 + i; b.tri(p, p + 4, p + 5); b.tri(p, p + 5, p + 1); } b.setRig(0); b.nid().color(C.dwood).mt(0).cyl([-w / 2 - .08, yy, zz], [w / 2 + .08, yy, zz], .025, .025, 5); b.pop(); }
// 灯笼
function lantern(b, x, y, z, s = 1, lights, wx, col = [1, .52, .28]) { b.nid().color(C.dwood).mt(0).cyl([x, y + .2 * s, z], [x, y + .55 * s, z], .012, .012, 4, false); b.nid().color(col).mt(MAT.LANTERN); b.push(M4.trans(x, y, z)).lathe([[.06 * s, -.22 * s], [.17 * s, -.14 * s], [.2 * s, 0], [.17 * s, .14 * s], [.06 * s, .22 * s]], 10).pop(); if (lights) { const p = M4.pt(b.M, x, y, z); lights.push([p[0], p[1], p[2], 5.5 * s + 1, col[0], col[1] * 1.05, col[2], .85]); } }
// 大伞
function parasol(b, x, y, z, R, col, r) { b.nid().color(C.pwood).mt(0).cyl([x, y, z], [x, y + 2.35, z], .035, .03, 6); b.nid().color(col).mt(MAT.WICKER === 0 ? 0 : 0); const n = 12; b.push(M4.trans(x, y + 2.35, z)); b.surf((s, t) => { const a = s * TAU, sc = 1 + .0 * Math.cos(a * n); return [Math.sin(a) * R * t * sc, .42 * (1 - t) - .10 * t * t, Math.cos(a) * R * t * sc]; }, 24, 4, (s, t) => [s * 8, t]); b.nid().color(tint(col, .8)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.tube([[0, .43, 0], [Math.sin(a) * R * .5, .43 - .21 - .02, Math.cos(a) * R * .5], [Math.sin(a) * R, -.09, Math.cos(a) * R]], .012, 3, false); } b.pop(); }
function goods(b, kind, x, y, z, r) {
  if (kind === 0) { for (let i = 0; i < 3; i++) jar(b, x + (i - 1) * .32, y, z + r.r(-.05, .05), .55 + r() * .25, r.pick([[.50, .36, .28], [.62, .72, .66], [.85, .82, .72]])); }
  else if (kind === 1) { for (let i = 0; i < 4; i++) { b.nid().color(r.pick([C.red, C.blue, C.green, C.gold, C.pink, C.cloth])).mt(0); b.cyl([x - .45 + i * .3, y + .09, z - .28], [x - .45 + i * .3, y + .09, z + .28], .09, .09, 8); } for (let i = 0; i < 3; i++) { b.nid().color(r.pick([C.red, C.blue, C.green, C.gold, C.pink])).mt(0); b.cyl([x - .3 + i * .3, y + .25, z - .28], [x - .3 + i * .3, y + .25, z + .28], .09, .09, 8); } }
  else if (kind === 2) { for (let i = 0; i < 3; i++) basketG(b, x + (i - 1) * .42, y, z, .62, C.pwood, r.pick([[.86, .62, .32], [.80, .32, .22], [.66, .74, .42], [.92, .86, .70]])); }
  else if (kind === 3) { for (let i = 0; i < 5; i++) { b.nid().color(.96, .92, .82).mt(0); b.push(M4.trans(x - .4 + i * .2, y, z + ((i % 2) - .5) * .2)).lathe([[.07, 0], [.09, .04], [.06, .09], [0, .1]], 7).pop(); } }
  else { for (let i = 0; i < 3; i++) { b.nid().color(jit(r, C.pwood)).mt(0); b.cbox(x + (i - 1) * .36, y, z, .28, .12 + r() * .25, .3); } }
}
// 一面墙（位于 z=0，朝 +z），x0..x1, 高 h，按开间
function facade(b, x0, x1, h, bays, r, o = {}) {
  const n = bays.length, w = (x1 - x0) / n, wc = o.wood || C.wood; const cw = o.cw || .11;
  b.nid().color(wc).mt(MAT.WOOD); for (let i = 0; i <= n; i++) { b.nid(); b.cyl([x0 + i * w, 0, 0], [x0 + i * w, h, 0], cw, cw * .92, 8, false); }
  b.nid(); b.box(x0 - .1, h - .26, -.09, x1 + .1, h, .09);
  bays.forEach((t, i) => {
    const a = x0 + i * w + cw, c = x0 + (i + 1) * w - cw, m = (a + c) / 2; const hh = h - .26;
    if (t === 'wall') { b.nid().color(o.plaster || C.plaster).mt(MAT.PLASTER); b.quad([a, 0, 0], [c, 0, 0], [c, hh, 0], [a, hh, 0]); b.nid().color(wc).mt(MAT.WOOD); b.box(a, hh * .52, -.02, c, hh * .52 + .1, .04); }
    else if (t === 'plank') { b.nid().color(jit(r, wc, .1)).mt(MAT.PLANK); b.quad([a, 0, 0], [c, 0, 0], [c, hh, 0], [a, hh, 0]); b.nid().color(wc).mt(0); b.box(a, hh * .5, -.02, c, hh * .5 + .09, .05); }
    else if (t === 'brick') { b.nid().color(C.brick).mt(MAT.BRICK); b.quad([a, 0, 0], [c, 0, 0], [c, hh, 0], [a, hh, 0]); }
    else if (t === 'win' || t === 'winr') { const lo = .95; b.nid().color(jit(r, wc, .1)).mt(MAT.PLANK); b.quad([a, 0, 0], [c, 0, 0], [c, lo, 0], [a, lo, 0]); b.nid().color(wc).mt(0); b.box(a, lo, -.03, c, lo + .08, .07); b.nid().color(t === 'winr' ? C.red : tint(wc, .9)).mt(MAT.LATTICE); b.quad([a, lo + .08, .01], [c, lo + .08, .01], [c, hh - .3, .01], [a, hh - .3, .01]); b.nid().color(wc).mt(0); b.box(a, hh - .3, -.03, c, hh - .22, .06); b.nid().color(C.plaster).mt(MAT.PLASTER); b.quad([a, hh - .22, 0], [c, hh - .22, 0], [c, hh, 0], [a, hh, 0]); }
    else if (t === 'door' || t === 'doorr') { const k = Math.max(2, Math.round((c - a) / .62)), dw = (c - a) / k; const dc = t === 'doorr' ? C.red : tint(wc, .95); for (let j = 0; j < k; j++) { const p = a + j * dw + .015, q = p + dw - .03; b.nid().color(dc).mt(MAT.PLANK); b.quad([p, .08, 0], [q, .08, 0], [q, 1, 0], [p, 1, 0]); b.nid().color(dc).mt(MAT.LATTICE); b.quad([p, 1.04, 0], [q, 1.04, 0], [q, hh - .06, 0], [p, hh - .06, 0]); } b.nid().color(wc).mt(0); b.box(a, 0, -.06, c, .08, .08); }
    else if (t === 'open' || t === 'counter') { b.nid().color(wc).mt(0); b.box(a, hh - .28, -.03, c, hh - .2, .03); if (t === 'counter') { b.nid().color(jit(r, C.wood)).mt(MAT.PLANK); b.box(a + .1, 0, -.35, c - .1, .86, .28, 1 | 4 | 8 | 2); b.nid().color(jit(r, C.pwood)).mt(MAT.WOOD); b.box(a + .02, .86, -.42, c - .02, .93, .36); const g = o.goods === undefined ? r.i(0, 4) : o.goods; const ng = Math.max(1, Math.floor((c - a) / 1.35)); for (let j = 0; j < ng; j++) goods(b, g, a + (j + .5) * (c - a) / ng, .93, -.02, r); } }
    else if (t === 'blind') { const roll = hh * r.r(.35, .7); b.nid().color(C.mat).mt(MAT.WICKER); b.quad([a, roll, .02], [c, roll, .02], [c, hh, .02], [a, hh, .02]); b.nid().color(C.mat).mt(0).cyl([a, roll, .03], [c, roll, .03], .06, .06, 7); }
    else if (t === 'rail') { b.nid().color(o.rail || C.red).mt(0); railing(b, a - cw, c + cw, 0, .02, .95); }
    else if (t === 'curtain') { b.nid().color(r.pick([C.blue, C.indigo, C.red])).mt(MAT.STRIPE); b.surf((s, v) => [lerp(a, c, s), lerp(hh, hh - .75, v), .04 + .05 * Math.sin(s * 22)], 24, 2, (s, v) => [s * (c - a), v]); }
  });
}
function railing(b, x0, x1, y, z, h) { b.box(x0, y + h - .07, z - .04, x1, y + h, z + .04); b.box(x0, y + .12, z - .03, x1, y + .18, z + .03); b.box(x0, y + h * .58, z - .025, x1, y + h * .58 + .05, z + .025); const n = Math.max(1, Math.round((x1 - x0) / .42)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), w = i % 3 ? .022 : .045; b.box(x - w, y, z - w, x + w, y + h - .03, z + w, 15); } }
// 斗拱一攒
function dougong(b, x, y, z, s, ry = 0) { b.at(x, y, z, ry); b.nid().color(C.green).mt(0); b.cbox(0, 0, 0, .26 * s, .14 * s, .26 * s); b.nid().color(C.red); b.box(-.42 * s, .14 * s, -.07 * s, .42 * s, .26 * s, .07 * s); b.box(-.07 * s, .14 * s, -.1 * s, .07 * s, .26 * s, .5 * s); b.nid().color(C.blue); for (const q of [-.36, 0, .36]) b.cbox(q * s, .26 * s, 0, .16 * s, .1 * s, .16 * s); b.cbox(0, .26 * s, .42 * s, .16 * s, .1 * s, .16 * s); b.nid().color(C.red); b.box(-.6 * s, .36 * s, -.06 * s, .6 * s, .47 * s, .06 * s); b.box(-.4 * s, .36 * s, .36 * s, .4 * s, .46 * s, .48 * s); b.box(-.06 * s, .36 * s, -.1 * s, .06 * s, .46 * s, .85 * s); b.nid().color(C.green); b.cbox(0, .46 * s, .78 * s, .15 * s, .1 * s, .15 * s); b.pop(); }

/* 通用房舍：原点为地面中心，正面 +z
   o: w,dep,h, front[],back[],left[],right[], roof, rh, thatch, base, floors, sign... */
function house(b, o, r, lights) {
  const w = o.w, dp = o.dep, h = o.h || 3, base = o.base === undefined ? .3 : o.base, ov = o.over || .95; const wood = o.wood || jit(r, C.wood, .1); const F = { wood, plaster: o.plaster || jit(r, C.plaster, .03), goods: o.goods, rail: o.rail };
  if (base > 0) { b.nid().color(C.stone).mt(o.stone ? MAT.STONE : MAT.PLASTER); b.box(-w / 2 - .5, -.6, -dp / 2 - .5, w / 2 + .5, base, dp / 2 + .55, 31); if (base > .5) { b.nid().color(C.stone).mt(0); for (let i = 0; i < 3; i++) b.box(-1.1, -.1, dp / 2 + .5, 1.1, base * (3 - i) / 3.4, dp / 2 + .8 + i * .3, 29); } }
  b.push(M4.trans(0, base, 0));
  const bn = L => Math.max(1, Math.round(L / 2.7)); const fill = (n, t) => Array.from({ length: n }, () => t);
  const lvl = (hh, front, back, side, inset) => { const W2 = w / 2 - inset, D2 = dp / 2 - inset;
    b.push(M4.trans(0, 0, D2)); facade(b, -W2, W2, hh, front, r, F); b.pop();
    b.push(M4.mul(M4.trans(0, 0, -D2), M4.rotY(Math.PI))); facade(b, -W2, W2, hh, back, r, F); b.pop();
    b.push(M4.mul(M4.trans(W2, 0, 0), M4.rotY(Math.PI / 2))); facade(b, -D2, D2, hh, side[0], r, F); b.pop(); b.push(M4.mul(M4.trans(-W2, 0, 0), M4.rotY(-Math.PI / 2))); facade(b, -D2, D2, hh, side[1], r, F); b.pop(); };
  const nf = bn(w), ns = bn(dp); const front = o.front || fill(nf, 'win'), back = o.back || fill(front.length, 'plank'), side = [o.right || fill(ns, 'wall'), o.left || fill(ns, 'wall')];
  lvl(h, front, back, side, 0); let y = h;
  if (front.some(f => f === 'open' || f === 'counter' || f === 'blind' || f === 'curtain')) { // 店内陈设
    b.nid().color(tint(C.stone, .92)).mt(0); b.quad([-w / 2, .02, dp / 2], [w / 2, .02, dp / 2], [w / 2, .02, -dp / 2], [-w / 2, .02, -dp / 2]);
    const bayW = w / front.length; front.forEach((f, i) => { const cx = -w / 2 + (i + .5) * bayW; if (f === 'open' && o.inside !== 'none') { if (dp > 3.6) { table(b, cx + r.r(-.2, .2), .02, dp * .14, r.chance(.5) ? 0 : Math.PI / 2, r); if (dp > 5.5) table(b, cx + r.r(-.2, .2), .02, -dp * .2, 0, r); } } if (f === 'counter') { b.nid().color(jit(r, C.dwood)).mt(MAT.WOOD); const zz = -dp / 2 + .35; for (let k = 0; k < 3; k++) { b.box(cx - bayW * .4, .5 + k * .6, zz - .2, cx + bayW * .4, .55 + k * .6, zz + .2); goods(b, o.goods === undefined ? r.i(0, 4) : o.goods, cx, .55 + k * .6, zz, r); } } });
    if (lights) { const p = M4.pt(b.M, 0, h * .7, 0); lights.push([p[0], p[1], p[2], Math.min(9, w * .8 + 2), 1, .62, .30, .8]); } }
  const roofAt = (y, last) => { };
  if (o.floors === 2) {
    // 腰檐 + 平坐 + 二层
    const pw = w / 2 + ov * .8, pd = dp / 2 + ov * .8; for (const [ry, L, off] of [[0, pw, dp / 2 - .15], [Math.PI, pw, dp / 2 - .15], [Math.PI / 2, pd, w / 2 - .15], [-Math.PI / 2, pd, w / 2 - .15]]) { b.push(M4.rotY(ry)); pent(b, -L, L, y + .55, off, ov + .1, .55, o.roofColor || C.tile); b.pop(); }
    b.push(M4.trans(0, y + .5, 0)); b.nid().color(tint(wood, .9)).mt(MAT.PLANK); b.box(-w / 2 - .1, 0, -dp / 2 - .1, w / 2 + .1, .14, dp / 2 + .1); b.push(M4.trans(0, .14, 0));
    const h2 = o.h2 || 2.7, in2 = .55; const f2 = o.front2 || fill(nf, 'blind'); lvl(h2, f2, o.back2 || fill(f2.length, 'win'), [o.right2 || fill(ns, 'win'), o.left2 || fill(ns, 'win')], in2);
    b.nid().color(tint(C.pwood, .95)).mt(0); b.quad([-w / 2 + in2, .02, dp / 2 - in2], [w / 2 - in2, .02, dp / 2 - in2], [w / 2 - in2, .02, -dp / 2 + in2], [-w / 2 + in2, .02, -dp / 2 + in2]);
    const bw = (w - 2 * in2) / f2.length; f2.forEach((f, i) => { if (f === 'open' || f === 'blind' || f === 'rail') { table(b, -w / 2 + in2 + (i + .5) * bw, .02, dp * .12, 0, r); if (lights) { const p = M4.pt(b.M, -w / 2 + in2 + (i + .5) * bw, h2 * .75, dp * .15); lights.push([p[0], p[1], p[2], 5, 1, .60, .28, .7]); } } });
    b.nid().color(o.rail || C.red).mt(0); railing(b, -w / 2, w / 2, 0, dp / 2 - .02, .9); b.push(M4.rotY(Math.PI / 2)); railing(b, -dp / 2, dp / 2, 0, w / 2 - .02, .9); b.pop(); b.push(M4.rotY(-Math.PI / 2)); railing(b, -dp / 2, dp / 2, 0, w / 2 - .02, .9); b.pop(); b.push(M4.rotY(Math.PI)); railing(b, -w / 2, w / 2, 0, dp / 2 - .02, .9); b.pop();
    b.pop(); b.pop(); y += .64 + h2;
  }
  if (o.dougong) { b.nid(); const n = Math.round(w / 1.35); for (let i = 0; i <= n; i++) dougong(b, lerp(-w / 2, w / 2, i / n), y, dp / 2, .9); const m = Math.round(dp / 1.35); for (let i = 0; i <= m; i++) { dougong(b, w / 2, y, lerp(-dp / 2, dp / 2, i / m), .9, Math.PI / 2); dougong(b, -w / 2, y, lerp(-dp / 2, dp / 2, i / m), .9, -Math.PI / 2); } y += .5; }
  const wIn = o.floors === 2 ? .55 : 0; const rt = o.roof || 'gable'; const rh = o.rh || dp * .36; const y2 = y - .12;
  roof(b, { W: w / 2 - wIn + (rt === 'gable' ? .7 : ov), D: dp / 2 - wIn + ov, y: y2, rh, type: rt, thatch: o.thatch, color: o.roofColor || jit(r, o.thatch ? C.thatch : C.tile, .07), over: ov, owl: o.owl, gable: F.plaster, gin: .7, lift: o.lift });
  b.pop(); return { top: base + y + rh, eave: base + h };
}
// 茶棚：四柱草顶/席棚
function shed(b, w, d, h, r, o = {}) { b.nid().color(C.pwood).mt(MAT.WOOD); for (const x of [-1, 1]) for (const z of [-1, 1]) { b.nid(); b.cyl([x * w / 2, 0, z * d / 2], [x * w / 2, h + (z < 0 ? .5 : 0), z * d / 2], .06, .05, 6); } b.nid().color(o.color || C.mat).mt(o.mat || MAT.MATTING); const f = dy => (s, t) => [lerp(-w / 2 - .4, w / 2 + .4, s), lerp(h + .62, h - .06, t) + .10 * Math.sin(t * 3.14) * -1 + dy, lerp(-d / 2 - .4, d / 2 + .5, t)]; b.surf(f(.03), 5, 5, (s, t) => [s * w, t * d]); b.nid().color(tint(o.color || C.mat, .7)).mt(0); b.surf(f(-.04), 4, 3, (s, t) => [s * w, t * d]); }

// 彩楼欢门
function huanmen(b, w, h, r, lights, signs) {
  b.nid().color(C.pwood).mt(MAT.WOOD); const px = [-w / 2, -w / 4, w / 4, w / 2]; const top = [h * .82, h, h, h * .82];
  px.forEach((x, i) => { b.nid(); b.cyl([x, 0, 0], [x, top[i], 0], .09, .07, 7); b.nid(); b.cyl([x, 0, -1.1], [x, top[i] * .9, -1.1], .08, .06, 6); });
  const bars = [[.38, 0, 3], [.55, 0, 3], [.7, 0, 3], [.82, 0, 3]]; for (const [f, a, c] of bars) { b.nid().color(C.pwood); b.cyl([px[a] - .3, h * f, 0], [px[c] + .3, h * f, 0], .05, .05, 6); }
  b.nid(); b.cyl([px[1] - .2, h * .97, 0], [px[2] + .2, h * .97, 0], .05, .05, 6);
  for (let i = 0; i < 3; i++) for (const [f0, f1] of [[.38, .55], [.55, .7], [.7, .82]]) { b.nid().color(C.red).mt(0); b.cyl([px[i], h * f0, 0], [px[i + 1], h * f1, 0], .03, .03, 5); b.cyl([px[i + 1], h * f0, 0], [px[i], h * f1, 0], .03, .03, 5); }
  // 山尖
  b.nid().color(C.red); b.cyl([px[1], h, 0], [0, h * 1.18, 0], .05, .05, 6); b.cyl([px[2], h, 0], [0, h * 1.18, 0], .05, .05, 6); b.nid().color(C.gold).mt(MAT.BALL).ball(0, h * 1.2, 0, .22);
  // 花球绣带
  const cs = [C.red, C.pink, C.gold, C.green, C.blue]; for (const [f, a, c] of bars) { const n = Math.round((px[c] - px[a]) / .5); for (let i = 0; i <= n; i++) { b.nid().color(cs[(i + Math.round(f * 20)) % 5]).mt(MAT.BALL); b.ball(lerp(px[a], px[c], i / n), h * f, .05, .13 + .05 * ((i * 7) % 3), .13 + .05 * ((i * 7) % 3), .13, 8, 5); } }
  px.forEach((x, i) => { b.nid().color(cs[i % 5]).mt(MAT.BALL).ball(x, top[i] + .12, 0, .2); for (let k = 0; k < 2; k++) { b.nid().color(k ? C.gold : C.red).mt(0); const base = b.pos.length / 3; for (let j = 0; j <= 6; j++) for (let q = 0; q <= 1; q++) { b.setRig(9, j / 6 * .8, x + k, 0); b.v(x + (k - .5) * .22 + (q - .5) * .12, top[i] - .1 - j / 6 * 1.5, .12, 0, 0, 1, q, j); } for (let j = 0; j < 6; j++) { const p = base + j * 2; b.tri(p, p + 2, p + 3); b.tri(p, p + 3, p + 1); } b.setRig(0); } });
  // 灯箱
  (signs || []).forEach((k, i) => { const x = lerp(px[0], px[3], (i + .5) / signs.length); const s = Art.rect[k], hh = 1.7, ww = hh * s.a; b.at(x, .35, .55); b.nid().color(1, 1, 1).mt(MAT.SIGN); b.quadUV([-ww / 2, 0, .22], [ww / 2, 0, .22], [ww / 2, hh, .22], [-ww / 2, hh, .22], s.r); b.quadUV([ww / 2, 0, .22], [ww / 2, 0, -.22], [ww / 2, hh, -.22], [ww / 2, hh, .22], s.r); b.quadUV([-ww / 2, 0, -.22], [-ww / 2, 0, .22], [-ww / 2, hh, .22], [-ww / 2, hh, -.22], s.r); b.nid().color(C.dred).mt(0); b.box(-ww / 2 - .05, hh, -.27, ww / 2 + .05, hh + .1, .27); b.box(-ww / 2 - .05, -.35, -.27, ww / 2 + .05, 0, .27); if (lights) { const p = M4.pt(b.M, 0, 1, .3); lights.push([p[0], p[1], p[2], 5, 1, .72, .36, .8]); } b.pop(); });
}

// ---- 虹桥 ---- 局部：z 沿桥，x 横向
function rainbowBridge(b, r) {
  const B = W.br, hw = B.hw, T = B.half + 4.6; const f = u => W.deck(u);
  // 桥面
  b.nid().color(C.pwood).mt(MAT.PLANK); const N = 44; b.push(); for (let i = 0; i < N; i++) { const a = lerp(-T, T, i / N), c = lerp(-T, T, (i + 1) / N); b.quad([-hw, f(a), a], [-hw, f(c), c], [hw, f(c), c], [hw, f(a), a], c - a, hw * 2); }
  // 侧封板
  for (const sg of [1, -1]) { b.nid().color(C.dred).mt(MAT.PLANK); for (let i = 0; i < N; i++) { const a = lerp(-T, T, i / N), c = lerp(-T, T, (i + 1) / N); b.quad([sg * hw, f(a) - .42, a], [sg * hw, f(c) - .42, c], [sg * hw, f(c) + .06, c], [sg * hw, f(a) + .06, a], c - a, .48); } b.nid().color(C.wood).mt(0); for (let i = 0; i < N; i += 1) { const a = lerp(-T, T, i / N); if (Math.abs(a) < 12) b.cbox(sg * (hw + .06), f(a) - .32, a, .12, .2, .2); } }
  // 贯木拱：两套系统交错
  const under = u => f(u) - .62; const sysA = [-11.2, -4.1, 4.1, 11.2], sysB = [-11.2, -8.2, 0, 8.2, 11.2]; const ribs = 15; const dy = u => Math.abs(u) > 10.5 ? -1.1 : 0;
  for (let i = 0; i < ribs; i++) { const x = lerp(-hw + .3, hw - .3, i / (ribs - 1)), sys = i % 2 ? sysB : sysA; for (let k = 0; k < sys.length - 1; k++) { const a = sys[k], c = sys[k + 1], ex = .06; b.nid().color(jit(r, C.wood, .12)).mt(MAT.WOOD); const pa = [x, under(a) + dy(a) - (i % 2 ? .16 : 0), a], pc = [x, under(c) + dy(c) - (i % 2 ? .16 : 0), c]; b.cyl(V.lerp(pa, pc, -ex), V.lerp(pa, pc, 1 + ex), .20, .20, 8); } }
  for (const u of [-8.2, -4.1, 0, 4.1, 8.2]) { b.nid().color(C.dwood).mt(0); b.cyl([-hw - .35, under(u) - .36, u], [hw + .35, under(u) - .36, u], .19, .19, 8); for (const sg of [1, -1]) { b.nid().color(C.red); b.cyl([sg * (hw + .35), under(u) - .36, u], [sg * (hw + .42), under(u) - .36, u], .23, .23, 8); } }
  // 石砌桥台
  for (const sg of [1, -1]) { b.nid().color(C.stone).mt(MAT.STONE); const z0 = sg * 10.6, z1 = sg * T; const pts = 8; for (const sx of [1, -1]) for (let i = 0; i < pts; i++) { const a = lerp(z0, z1, i / pts), c = lerp(z0, z1, (i + 1) / pts); b.quad([sx * (hw - .05), -3, a], [sx * (hw - .05), -3, c], [sx * (hw - .05), f(c) - .4, c], [sx * (hw - .05), f(a) - .4, a], Math.abs(c - a), f(a) + 2.6); } b.nid(); b.quad([-hw + .05, -3, z0], [hw - .05, -3, z0], [hw - .05, f(z0) - .4, z0], [-hw + .05, f(z0) - .4, z0]); for (const sx of [1, -1]) { b.nid(); b.quad([sx * hw, -3, z0], [sx * (hw + 5), -3, z0 + sg * 2.4], [sx * (hw + 5), .25, z0 + sg * 2.4], [sx * hw, .25 + f(z0) * .4, z0]); } }
  // 栏杆
  for (const sg of [1, -1]) { const x = sg * (hw - .08); const n = 38; b.nid().color(C.red).mt(0); for (const [hh, rr] of [[1.02, .055], [.62, .035], [.2, .035]]) { b.nid(); const pts = []; for (let i = 0; i <= 30; i++) { const u = lerp(-T, T, i / 30); pts.push([x, f(u) + hh, u]); } b.tube(pts, rr, 5); } for (let i = 0; i <= n; i++) { const u = lerp(-T, T, i / n); b.nid().color(i % 4 ? C.red : C.dred); const w = i % 4 ? .035 : .07; b.cbox(x, f(u), u, w * 2, i % 4 ? 1 : 1.2, w * 2); if (!(i % 4)) { b.nid().color(C.gold).ball(x, f(u) + 1.26, u, .09, .09, .09, 7, 5); } } }
  // 四角表木与鹤
  for (const sx of [1, -1]) for (const sz of [1, -1]) { const x = sx * (hw + .55), z = sz * (T - .3), H = 8.2; b.nid().color(C.pwood).mt(0); b.cyl([x, -.3, z], [x, H, z], .11, .07, 8); b.nid(); b.cyl([x - .8, H - .7, z], [x + .8, H - .7, z], .045, .045, 5); b.nid().color(.97, .97, .94); b.ball(x, H + .28, z, .15, .16, .32, 8, 6); b.tube([[x, H + .34, z + .22], [x, H + .62, z + .34], [x, H + .74, z + .30], [x, H + .74, z + .48]], [.06, .045, .05, .012], 6); b.nid().color(C.ink); b.tube([[x, H + .28, z - .2], [x, H + .18, z - .5]], [.12, .03], 6); }
  b.pop();
}

// ---- 城墙与城楼 ----
function cityGate(b, r, lights) { // 原点在门洞中心地面；墙沿 z 方向；东面 = +x
  const hx = 4.6, H = 6.1, gw = 3.5, gh = 4.5, L0 = -W.ROAD - 14, L1 = 46; // 世界 z=-d；这里用 d 方向 = -z
  const bat = .55; const seg = (d0, d1) => { const n = Math.ceil((d1 - d0) / 3); for (let i = 0; i < n; i++) { const a = lerp(d0, d1, i / n), c = lerp(d0, d1, (i + 1) / n); for (const s of [1, -1]) { b.color(s > 0 ? [.80, .72, .58] : [.78, .70, .56]).mt(MAT.ROCK); b.id = s > 0 ? 901 : 902; const p = (y, d) => [s * (hx + bat * (1 - y / H) * 1.6), y, -d]; b.quad(p(-.6, a), p(-.6, c), p(H, c), p(H, a), c - a, H); } b.id = 903; b.color(.80, .84, .60).mt(23); b.quad([-hx, H, -a], [hx, H, -a], [hx, H, -c], [-hx, H, -c]); } };
  seg(L0, -gw - 1.6); seg(gw + 1.6, L1);
  // 门墩（包砖）
  for (const s of [1, -1]) { b.nid().color(C.brick).mt(MAT.BRICK); const zt = 6; const X = s * (hx + .75), Xt = s * (hx + .35); for (const q of [1, -1]) { b.nid(); b.quad([X, -.6, q * (gw + .25)], [X, -.6, q * (zt + .4)], [Xt, H + .2, q * zt], [Xt, H + .2, q * (gw - .55)]); } b.nid(); b.quad([Xt, gh, -(gw - .4)], [Xt, gh, gw - .4], [Xt, H + .2, gw - .4], [Xt, H + .2, -(gw - .4)]); for (const q of [1, -1]) { b.nid(); b.quad([X, -.6, q * (zt + .4)], [0, -.6, q * (zt + .4)], [0, H + .2, q * zt], [Xt, H + .2, q * zt]); } }
  // 排叉柱与过梁：木构门洞
  for (const q of [1, -1]) { b.nid().color(tint(C.dred, 1.1)).mt(MAT.PLANK); b.quad([-hx - .7, -.2, q * (gw + .05)], [hx + .7, -.2, q * (gw + .05)], [hx + .4, gh, q * (gw - .55)], [-hx - .4, gh, q * (gw - .55)], hx * 2, gh); b.nid().color(C.red).mt(MAT.WOOD); for (let i = 0; i <= 9; i++) { const x = lerp(-hx - .6, hx + .6, i / 9); b.cyl([x, -.2, q * gw], [x * .95, gh, q * (gw - .62)], .15, .14, 7); } }
  b.nid().color(C.dred).mt(MAT.PLANK); b.quad([-hx - .4, gh, gw], [hx + .4, gh, gw], [hx + .4, gh, -gw], [-hx - .4, gh, -gw]); for (const s of [1, -1]) { b.nid().color(C.red).mt(0); b.box(s * (hx + .3), gh - .15, -gw - .5, s * (hx + .72), gh + .3, gw + .5); for (let i = 0; i < 7; i++) { b.nid().color(C.gold); b.ball(s * (hx + .76), gh + .08, lerp(-gw, gw, i / 6), .09); } }
  // 门扇（开）
  for (const q of [1, -1]) { b.nid().color(C.dred).mt(MAT.PLANK); b.box(-1, 0, q * (gw - .22), 1.9, 4.5, q * (gw - .36)); b.nid().color(C.gold).mt(0); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) b.ball(-.7 + i * .55, .5 + j * .6, q * (gw - .38), .05, .05, .05, 6, 4); }
  signV(b.at(0, 0, 0, Math.PI / 2), 'cheng', 0, gh + .55, hx + .55, 1.05); b.pop();
  // 城楼：平坐、斗拱、五开间、歇山/庑殿
  b.push(M4.mul(M4.trans(0, H + .2, 0), M4.rotY(Math.PI / 2))); const w = 13.5, dp = 7.2;
  b.nid().color(C.stone).mt(MAT.STONE); b.box(-w / 2 - 1.6, -.4, -dp / 2 - 1.3, w / 2 + 1.6, .2, dp / 2 + 1.3); b.push(M4.trans(0, .2, 0)); const n0 = 11; for (let i = 0; i <= n0; i++) for (const s of [1, -1]) dougong(b, lerp(-w / 2 - .6, w / 2 + .6, i / n0), 0, s * (dp / 2 + .35), .85, s > 0 ? 0 : Math.PI); for (let i = 0; i <= 6; i++) for (const s of [1, -1]) dougong(b, s * (w / 2 + .6), 0, lerp(-dp / 2, dp / 2, i / 6), .85, s > 0 ? Math.PI / 2 : -Math.PI / 2);
  b.nid().color(C.pwood).mt(MAT.PLANK); b.box(-w / 2 - 1.3, .48, -dp / 2 - 1.2, w / 2 + 1.3, .62, dp / 2 + 1.2); b.push(M4.trans(0, .62, 0)); b.nid().color(C.red).mt(0); railing(b, -w / 2 - 1.2, w / 2 + 1.2, 0, dp / 2 + 1.1, 1); railing(b, -w / 2 - 1.2, w / 2 + 1.2, 0, -dp / 2 - 1.1, 1); for (const s of [1, -1]) { b.push(M4.rotY(Math.PI / 2)); railing(b, -dp / 2 - 1.1, dp / 2 + 1.1, 0, s * (w / 2 + 1.2), 1); b.pop(); }
  house(b, { w, dep: dp, h: 3.3, base: 0, wood: C.red, front: ['winr', 'winr', 'doorr', 'winr', 'winr'], back: ['winr', 'winr', 'doorr', 'winr', 'winr'], left: ['winr', 'winr', 'winr'], right: ['winr', 'winr', 'winr'], roof: 'hipgable', dougong: true, rh: 3.0, over: 1.75, owl: true, roofColor: C.tileD }, r, lights); b.pop(); b.pop(); b.pop();
  for (const q of [-4, 4]) { const p = M4.pt(b.M, 6.5, 5, q); lights.push([p[0], p[1], p[2], 8, 1, .58, .26, .9]); }
}
