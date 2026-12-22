// 几何建造器：所有房屋、舟车、人物都由这些"笔法"拼出来
'use strict';
const MAT = { PLAIN: 0, TILE: 1, THATCH: 2, PLANK: 3, BRICK: 4, LATTICE: 5, PLASTER: 6, ROCK: 7, BARK: 8, LEAF: 9, MATTING: 10, SIGN: 11, BANNER: 12, STRIPE: 13, WOOD: 14, STONE: 15, BALL: 16, LANTERN: 17, WICKER: 18, DARK: 19, STRAND: 20 };
let _gid = 10;
class Builder {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.uv = []; this.mat = []; this.rig = []; this.idx = []; this.M = M4.id(); this.stack = []; this.c = [1, 1, 1, 1]; this.m = 0; this.id = 5; this.sway = 0; this.rad = 9; this.r = [0, 0, 0, 0]; this.hasRig = false; this.flip = false; }
  push(m) { this.stack.push(this.M); if (m) this.M = M4.mul(this.M, m); return this; }
  pop() { this.M = this.stack.pop(); return this; }
  at(x, y, z, ry = 0) { return this.push(M4.mul(M4.trans(x, y, z), M4.rotY(ry))); }
  color(r, g, b, a = 1) { if (Array.isArray(r)) { this.c = [r[0], r[1], r[2], r[3] === undefined ? 1 : r[3]]; } else this.c = [r, g, b, a]; return this; }
  mt(m) { this.m = m; return this; }
  nid() { this.id = ++_gid; return this; }
  setRig(kind, x = 0, y = 0, z = 0) { this.r = [x, y, z, kind]; this.hasRig = this.hasRig || !!kind; return this; }
  v(x, y, z, nx, ny, nz, u = 0, w = 0) {
    const M = this.M;
    this.pos.push(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]);
    let a = M[0] * nx + M[4] * ny + M[8] * nz, b = M[1] * nx + M[5] * ny + M[9] * nz, c = M[2] * nx + M[6] * ny + M[10] * nz; const l = Math.hypot(a, b, c) || 1;
    this.nor.push(a / l, b / l, c / l); this.col.push(this.c[0], this.c[1], this.c[2], this.c[3]); this.uv.push(u, w); this.mat.push(this.m, this.id % 39000, this.sway, this.rad); this.rig.push(this.r[0], this.r[1], this.r[2], this.r[3]);
    return this.pos.length / 3 - 1;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
  // 四点：逆时针；uv 以米为单位
  quad(p0, p1, p2, p3, u, w) {
    const e1 = V.sub(p1, p0), e2 = V.sub(p3, p0), n = V.norm(V.cross(e1, e2));
    if (u === undefined) u = V.len(e1); if (w === undefined) w = V.len(e2);
    const a = this.v(...p0, ...n, 0, 0), b = this.v(...p1, ...n, u, 0), c = this.v(...p2, ...n, u, w), d = this.v(...p3, ...n, 0, w);
    this.tri(a, b, c); this.tri(a, c, d); return this;
  }
  quadUV(p0, p1, p2, p3, r) { // r=[u0,v0,u1,v1]
    const n = V.norm(V.cross(V.sub(p1, p0), V.sub(p3, p0)));
    const a = this.v(...p0, ...n, r[0], r[3]), b = this.v(...p1, ...n, r[2], r[3]), c = this.v(...p2, ...n, r[2], r[1]), d = this.v(...p3, ...n, r[0], r[1]);
    this.tri(a, b, c); this.tri(a, c, d); return this;
  }
  tri3(p0, p1, p2) { const n = V.norm(V.cross(V.sub(p1, p0), V.sub(p2, p0))); const a = this.v(...p0, ...n, p0[0] + p0[2], p0[1]), b = this.v(...p1, ...n, p1[0] + p1[2], p1[1]), c = this.v(...p2, ...n, p2[0] + p2[2], p2[1]); this.tri(a, b, c); return this; }
  box(x0, y0, z0, x1, y1, z1, faces = 63) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0]; if (z0 > z1) [z0, z1] = [z1, z0];
    if (faces & 1) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (faces & 2) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    if (faces & 4) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    if (faces & 8) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (faces & 16) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (faces & 32) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  cbox(cx, cy, cz, w, h, d) { return this.box(cx - w / 2, cy, cz - d / 2, cx + w / 2, cy + h, cz + d / 2); }
  // 沿点列的管；r 可为数组
  tube(pts, r, n = 6, cap = true) {
    const N = pts.length; let prevU = null; const base = []; let run = 0; const keepRad = this.rad;
    for (let i = 0; i < N; i++) {
      const t = V.norm(V.sub(pts[Math.min(N - 1, i + 1)], pts[Math.max(0, i - 1)]));
      let u = prevU ? V.sub(prevU, V.mul(t, V.dot(prevU, t))) : V.cross(Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0], t); u = V.norm(u); prevU = u;
      const w = V.cross(t, u), rr = Array.isArray(r) ? r[i] : r; if (i) run += V.len(V.sub(pts[i], pts[i - 1]));
      this.rad = Math.min(keepRad, rr);
      base.push(this.pos.length / 3);
      for (let k = 0; k <= n; k++) { const a = k / n * TAU, c = Math.cos(a), s = Math.sin(a), d = [u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s]; this.v(pts[i][0] + d[0] * rr, pts[i][1] + d[1] * rr, pts[i][2] + d[2] * rr, ...d, a * rr, run); }
    }
    for (let i = 0; i < N - 1; i++) for (let k = 0; k < n; k++) { const a = base[i] + k, b = base[i + 1] + k; this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); }
    if (cap && n > 3) for (const e of [0, N - 1]) {
      const t = V.norm(e ? V.sub(pts[N - 1], pts[N - 2]) : V.sub(pts[0], pts[1])), c = this.v(...pts[e], ...t); const st = this.pos.length / 3; const p3 = this.pos; const b0 = base[e];
      // 端面顶点复制（已是世界坐标，直接写入）
      const M = this.M, nn = V.norm(M4.dir(M, ...t));
      for (let k = 0; k <= n; k++) { p3.push(p3[(b0 + k) * 3], p3[(b0 + k) * 3 + 1], p3[(b0 + k) * 3 + 2]); this.nor.push(...nn); this.col.push(...this.c); this.uv.push(0, 0); this.mat.push(this.m, this.id % 39000, this.sway, this.rad); this.rig.push(...this.r); }
      for (let k = 0; k < n; k++) e ? this.tri(c, st + k, st + k + 1) : this.tri(c, st + k + 1, st + k);
    }
    this.rad = keepRad; return this;
  }
  cyl(p0, p1, r0, r1 = r0, n = 8, cap = true) { return this.tube([p0, p1], [r0, r1], n, cap); }
  // 旋转体 prof=[[r,y],...]，可椭圆；fold 起褶
  lathe(prof, n = 12, sx = 1, sz = 1, fold = 0, foldN = 5, ph = 0) {
    const base = this.pos.length / 3; const P = prof.length;
    for (let j = 0; j < P; j++) {
      const a = prof[Math.max(0, j - 1)], b = prof[Math.min(P - 1, j + 1)]; const dy = b[1] - a[1], dr = b[0] - a[0];
      for (let k = 0; k <= n; k++) { const t = k / n * TAU, c = Math.sin(t), s = Math.cos(t), f = 1 + fold * (prof[j][2] || 0) * Math.sin(t * foldN + ph); this.v(prof[j][0] * c * sx * f, prof[j][1], prof[j][0] * s * sz * f, c * dy / sx, -dr, s * dy / sz, k / n, j / (P - 1)); }
    }
    for (let j = 0; j < P - 1; j++) for (let k = 0; k < n; k++) { const a = base + j * (n + 1) + k, b = a + n + 1; this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); }
    return this;
  }
  ball(cx, cy, cz, rx, ry = rx, rz = rx, n = 10, m = 7) {
    const base = this.pos.length / 3;
    for (let j = 0; j <= m; j++) { const p = -Math.PI / 2 + j / m * Math.PI, cy2 = Math.sin(p), cr = Math.cos(p); for (let k = 0; k <= n; k++) { const t = k / n * TAU, c = Math.sin(t) * cr, s = Math.cos(t) * cr; this.v(cx + c * rx, cy + cy2 * ry, cz + s * rz, c / rx, cy2 / ry, s / rz, k / n, j / m); } }
    for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const a = base + j * (n + 1) + k, b = a + n + 1; this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); }
    return this;
  }
  // 参数曲面：f(s,t)->[x,y,z]，uvf(s,t)->[u,v]
  surf(f, ns, nt, uvf, double = false) {
    const go = sgn => {
      const base = this.pos.length / 3;
      for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) {
        const s = i / ns, t = j / nt, p = f(s, t), e = 1e-3; const du = V.sub(f(s + e, t), f(s - e, t)), dv = V.sub(f(s, t + e), f(s, t - e)); let n = V.norm(V.cross(du, dv)); if (sgn < 0) n = V.mul(n, -1);
        const q = uvf ? uvf(s, t) : [s, t]; this.v(...p, ...n, q[0], q[1]);
      }
      for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const a = base + j * (ns + 1) + i, b = a + 1, c = a + ns + 1, d = c + 1; if (sgn > 0) { this.tri(a, b, d); this.tri(a, d, c); } else { this.tri(a, d, b); this.tri(a, c, d); } }
    };
    go(1); if (double) go(-1); return this;
  }
  // 圆盘/车轮
  wheel(cx, cy, cz, R, spokes = 14, w = .1) { // 轴沿 x
    const seg = 24;
    this.nid(); const ring = (r0, r1) => { for (let i = 0; i < seg; i++) { const a = i / seg * TAU, b = (i + 1) / seg * TAU; const p = (r, t, x) => [cx + x, cy + Math.cos(t) * r, cz + Math.sin(t) * r]; this.quad(p(r1, a, -w / 2), p(r1, a, w / 2), p(r1, b, w / 2), p(r1, b, -w / 2)); this.quad(p(r0, a, w / 2), p(r0, a, -w / 2), p(r0, b, -w / 2), p(r0, b, w / 2)); this.quad(p(r0, b, w / 2), p(r1, b, w / 2), p(r1, a, w / 2), p(r0, a, w / 2)); this.quad(p(r0, a, -w / 2), p(r1, a, -w / 2), p(r1, b, -w / 2), p(r0, b, -w / 2)); } };
    ring(R * .86, R); this.nid();
    for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; this.cyl([cx, cy, cz], [cx, cy + Math.cos(a) * R * .88, cz + Math.sin(a) * R * .88], .022, .022, 4, false); }
    this.nid(); this.cyl([cx - w * 1.2, cy, cz], [cx + w * 1.2, cy, cz], R * .14, R * .14, 10); return this;
  }
  append(o) { const off = this.pos.length / 3; for (const k of ['pos', 'nor', 'col', 'uv', 'mat', 'rig']) { const a = this[k], b = o[k]; for (let i = 0; i < b.length; i++) a.push(b[i]); } for (let i = 0; i < o.idx.length; i++) this.idx.push(o.idx[i] + off); }
}
// 按 x 分块收集静态几何，便于裁剪
class Chunks {
  constructor(size) { this.size = size; this.map = new Map(); }
  get(x) { const k = Math.floor(x / this.size); let b = this.map.get(k); if (!b) { b = new Builder(); this.map.set(k, b); } return b; }
}
