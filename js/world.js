// 汴京地理：x 沿画卷（右 +300 → 左 -300），d 为景深（0 近 → 60 远），世界 z = -d
'use strict';
const W = Q.W = {};
W.X0 = -300; W.X1 = 300; W.H = 28; W.WATER = -1.7;
W.PITCH = 32 * Math.PI / 180; W.SHEAR = .34;

function catmull(pts, step) {
  const out = []; const g = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), n = Math.max(1, Math.round(L / step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push(p1.map((_, a) => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3))); }
  }
  out.push(pts[pts.length - 1].slice()); return out;
}
class Path {
  constructor(pts, step = 1, smooth = true) {
    this.p = smooth ? catmull(pts, step) : pts; this.s = [0];
    for (let i = 1; i < this.p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(this.p[i][0] - this.p[i - 1][0], this.p[i][1] - this.p[i - 1][1]));
    this.L = this.s[this.s.length - 1];
  }
  at(s) { // -> [x,d,tx,td]
    s = clamp(s, 0, this.L); let lo = 0, hi = this.s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.s[m] <= s) lo = m; else hi = m; }
    const a = this.p[lo], b = this.p[hi], l = this.s[hi] - this.s[lo] || 1, t = (s - this.s[lo]) / l; const A = this.p[Math.max(0, lo - 1)], B = this.p[Math.min(this.p.length - 1, hi + 1)]; let tx = B[0] - A[0], td = B[1] - A[1]; const q = Math.hypot(tx, td) || 1;
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), tx / q, td / q];
  }
  near(x, d) { // -> {s, off, dist}
    let best = 1e9, r = null; const P = this.p;
    for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0], ay = P[i][1], bx = P[i + 1][0] - ax, by = P[i + 1][1] - ay, l2 = bx * bx + by * by || 1; const t = clamp(((x - ax) * bx + (d - ay) * by) / l2, 0, 1), dx = x - ax - bx * t, dy = d - ay - by * t, q = dx * dx + dy * dy; if (q < best) { best = q; const l = Math.sqrt(l2); r = { s: this.s[i] + t * l, off: (bx * (d - ay) - by * (x - ax)) / l, dist: Math.sqrt(q) }; } }
    return r;
  }
}
W.river = new Path([[262, -44], [226, -26], [192, -10], [160, 1], [130, 6], [95, 8], [62, 9.5], [38, 14], [20, 25], [5, 39], [-8, 54], [-22, 72], [-36, 96]], 1.5);
W.riverHW = s => 10.4;
W.moat = new Path([[-74, -30], [-75, -5], [-74, 15], [-75, 35], [-74, 60], [-76, 90]], 1.5);
W.moatHW = 5.2;

// 虹桥
W.br = { x: 20, d: 25, half: 14, rise: 5.3, hw: 5.2 };
{ const r = W.river.near(20, 25), t = W.river.at(r.s); const B = W.br; B.x = t[0]; B.d = t[1]; /* 桥轴 = 河向的法向，朝远岸(x+,d+) */ let ax = t[3], ad = -t[2]; if (ad < 0) { ax = -ax; ad = -ad; } B.ax = ax; B.ad = ad; B.s = r.s; B.heading = Math.atan2(ax, -ad); }
W.brLocal = (x, d) => { const B = W.br, dx = x - B.x, dd = d - B.d; return [dx * B.ax + dd * B.ad, dx * B.ad - dd * B.ax]; }; // [沿桥, 横向]
W.brPos = (u, v) => { const B = W.br; return [B.x + B.ax * u + B.ad * v, B.d + B.ad * u - B.ax * v]; };
W.deck = u => { const t = clamp(Math.abs(u) / (W.br.half + 5), 0, 1); return W.br.rise * Math.pow(1 - t * t, 1.45); };
// 护城河平桥
W.br2 = { x0: -81, x1: -68, d: 23, hw: 4.2 };
W.deck2 = x => { const t = clamp(Math.abs(x + 74.5) / 8.5, 0, 1); return .75 * (1 - t * t); };

W.ROAD = 23; // 城内主街中线
W.mainRoad = new Path([[330, 21], [285, 23], [250, 21], [215, 25], [185, 29], [150, 27.5], [120, 27], [80, 28], [52, 31], [38, 38], [33.5, 41], ...[14, 7, 0, -7, -14].map(u => W.brPos(u, 0)), [3, 9.5], [-10, 13], [-30, 20], [-52, 23], [-70, 23], [-100, 23], [-150, 23], [-330, 23]], 1.2);
W.crossA = -158; W.crossB = -236;

// 高度（不含桥）
W.wallX = [-101, -92];
W.terrain0 = (x, d) => {
  let h = (fbm2(x * .06 + 9, d * .06) - .5) * .25;
  const city = sstep(150, 210, x);
  h += city * (fbm2(x * .025 + 3, d * .03 + 7) - .45) * 2.6; // 郊野起伏
  h += sstep(215, 290, x) * sstep(34, 60, d) * 5;
  const m = sstep(9, 2.5, Math.abs(d - W._roadD(x))); h *= 1 - m * .85;
  return h;
};
const _rdc = new Map();
W._roadD = x => { let v = _rdc.get(x); if (v === undefined) { v = W._roadD0(x); _rdc.set(x, v); } return v; };
W._roadD0 = x => { // 主路在给定 x 的大致 d，仅郊野用
  const P = W.mainRoad.p; if (x < 60) return 23; for (let i = 0; i < P.length - 1; i++) if (P[i][0] >= x && P[i + 1][0] < x) return P[i][1]; return 21; };
// 预计算网格
W.G = { x0: -350, d0: -34, sx: .8, sd: .8, nx: Math.floor(700 / .8) + 1, nd: Math.floor(126 / .8) + 1 };
W.build = () => {
  const G = W.G; G.h = new Float32Array(G.nx * G.nd); G.rv = new Float32Array(G.nx * G.nd); G.rd = new Float32Array(G.nx * G.nd);
  for (let j = 0; j < G.nd; j++) for (let i = 0; i < G.nx; i++) {
    const x = G.x0 + i * G.sx, d = G.d0 + j * G.sd, k = j * G.nx + i;
    let rd = 99; if (x > -60 && x < 300) { const r = W.river.near(x, d); rd = r.dist - W.riverHW(r.s) - (fbm2(x * .11, d * .11) - .5) * 1.6; }
    let md = 99; if (x > -100 && x < -50) { md = W.moat.near(x, d).dist - W.moatHW - (fbm2(x * .15 + 40, d * .15) - .5) * .7; }
    const w = Math.min(rd, md);
    let h = W.terrain0(x, d); const bank = sstep(-2.2, 1.9, w); h = lerp(-3.4, h, bank);
    // 郊野小溪地不处理；道路距离
    let road = 99; if (d > -2 && d < 64) road = W.mainRoad.near(x, d).dist; road = Math.min(road, x < -100 ? Math.min(Math.abs(x - W.crossA), Math.abs(x - W.crossB)) : 99);
    G.h[k] = h; G.rv[k] = w; G.rd[k] = road;
  }
};
const _samp = (A, x, d) => { const G = W.G; const fx = clamp((x - G.x0) / G.sx, 0, G.nx - 1.001), fd = clamp((d - G.d0) / G.sd, 0, G.nd - 1.001), i = fx | 0, j = fd | 0, a = fx - i, b = fd - j, k = j * G.nx + i; return lerp(lerp(A[k], A[k + 1], a), lerp(A[k + G.nx], A[k + G.nx + 1], a), b); };
W.h = (x, d) => _samp(W.G.h, x, d);
W.bank = (x, d) => _samp(W.G.rv, x, d); // 到水边距离，负为水中
W.road = (x, d) => _samp(W.G.rd, x, d);
W.ground = (x, d) => { // 人能站的高度（含桥）
  if (x > -5 && x < 50 && d < 50) { const [u, v] = W.brLocal(x, d); if (Math.abs(v) < W.br.hw + .1 && Math.abs(u) < W.br.half + 5) return Math.max(W.deck(u), W.h(x, d)); }
  if (x > -84 && x < -65 && Math.abs(d - W.br2.d) < W.br2.hw) return Math.max(W.deck2(x) + .12, W.h(x, d));
  return W.h(x, d);
};
// 画面坐标：X = x + k d , Y = y cosp + d sinp
W.toPlane = (x, y, d) => [x + W.SHEAR * d, y * Math.cos(W.PITCH) + d * Math.sin(W.PITCH)];
