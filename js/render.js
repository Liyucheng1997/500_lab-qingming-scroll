// 渲染管线与镜头
'use strict';
const R = Q.R = { ss: 1.5, time: 0, live: 0, old: 0, neu: 0, waveR: 1e4, waveC: [300, 14], night: 0, dusk: 0, rain: 0, snow: 0, acc: 0, open: 0, frame: 0 };
const VH0 = 40;
const cam = Q.cam = { cx: 268, cy: 12.6, vh: VH0, e: 0, yaw: .5, pitch: .3, vh3: 11, tx: 0, ty: 1, td: 20 };
const TAN = f => Math.tan(f * Math.PI / 360);
R.init = canvas => {
  const X = R.X = new GLX(canvas), gl = R.gl = X.gl; R.canvas = canvas;
  R.pUber = X.program(S.uberVS, S.uberFS, 'uber'); R.pMan = X.program(S.manVS, S.manFS, 'man'); R.pGround = X.program(S.groundVS, S.groundFS, 'ground'); R.pWater = X.program(S.groundVS, S.waterFS, 'water');
  R.pComp = X.program(S.fsVS, S.compFS, 'comp'); R.pLit = X.program(S.fxVS, S.litFS, 'lit'); R.pFog = X.program(S.fxVS, S.fogFS, 'fog'); R.pFin = X.program(S.fsVS, S.finFS, 'fin'); R.pCopy = X.program(S.fsVS, S.copyFS, 'copy');
  R.pLine = X.program(`layout(location=6) in vec4 iPos; layout(location=7) in vec4 iP0; uniform mat4 uVP; uniform float uMinR; out vec3 vN; flat out float vI;
    void main(){ int s=gl_VertexID/6,k=gl_VertexID%6; int e=(k==1||k==2||k==4)?1:0; int q=s+((k==2||k==4||k==5)?1:0); float a=float(q%4)*1.5708; vec3 d=normalize(iP0.xyz-iPos.xyz); vec3 u=normalize(cross(d,abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0))),w=cross(d,u); vec3 n=u*cos(a)+w*sin(a); vN=n; vI=iP0.w; gl_Position=uVP*vec4(mix(iPos.xyz,iP0.xyz,float(e))+n*max(iPos.w,uMinR),1.); }`, `in vec3 vN; flat in float vI; ${GOUT} void main(){ emit(vec3(.42,.35,.26),normalize(vN),vI,.3,0.); }`, 'line');
  R.noise = X.tex(256, 256, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, gl.REPEAT, Art.noise());
  R.atlas = X.canvasTex(Art.makeAtlas()); R.txR = X.canvasTex(Art.makeTitle()); R.txL = X.canvasTex(Art.makeColophon());
  R.ground = []; R.chunks = [];
  const I3 = [['iPos', 4], ['iP0', 4], ['iCA', 4]]; R.I3 = I3;
  R.man = X.mesh(Q.personMesh(), [['iPos', 4], ['iP0', 4], ['iP1', 4], ['iP2', 4], ['iCA', 4], ['iCB', 4], ['iLook', 4]]);
  R.rigs = {}; const an = Q.animals(), bo = Q.boats(), ve = Q.vehicles(); for (const [k, m] of [...Object.entries(an), ...Object.entries(bo), ...Object.entries(ve), ['fowl', Q.fowl()], ['bird', Q.birdMesh()]]) R.rigs[k] = { mesh: X.mesh(m, I3), data: new Float32Array(12 * 200), n: 0 };
  R.manData = new Float32Array(28 * 900);
  const mk = max => { const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [l, o] of [[6, 0], [7, 16]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(l, 1); } gl.bindVertexArray(null); return { vao, buf, data: new Float32Array(8 * max), n: 0, max }; };
  R.litB = mk(700); R.fogB = mk(900); R.lineB = mk(1500);
};
R.addChunk = (b, bg) => { if (b && b.idx.length) R.chunks.push(R.X.mesh(b)); if (bg) R.ground.push(R.X.mesh(bg)); };
R.addWater = (b) => { R.water = R.water || []; R.water.push(R.X.mesh(b)); };
R.resize = () => {
  const c = R.canvas, dpr = Math.min(window.devicePixelRatio || 1, 2); const w = Math.max(2, Math.round(c.clientWidth * dpr)), h = Math.max(2, Math.round(c.clientHeight * dpr)); let ss = R.ss; ss = Math.min(ss, Math.sqrt(9.5e6 / (w * h))); const rw = Math.round(w * ss), rh = Math.round(h * ss);
  if (c.width === w && c.height === h && R.rw === rw && R.rh === rh) return false; c.width = w; c.height = h; R.rw = rw; R.rh = rh; R.ssA = ss; const X = R.X, gl = R.gl;
  for (const t of R.tx || []) gl.deleteTexture(t); for (const f of R.fb || []) gl.deleteFramebuffer(f);
  const N = gl.NEAREST, T8 = (a, b, f) => X.tex(a, b, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, f || N), T16 = (a, b) => X.tex(a, b, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR);
  R.tCol = T8(rw, rh, gl.LINEAR); R.tDat = T8(rw, rh); R.tExt = T8(rw, rh); R.tDep = X.tex(rw, rh, gl.DEPTH_COMPONENT32F, gl.DEPTH_COMPONENT, gl.FLOAT, N); R.fG = X.fbo([R.tCol, R.tDat, R.tExt], R.tDep);
  R.hw = rw >> 1; R.hh = rh >> 1; R.tLit = T16(R.hw, R.hh); R.fLit = X.fbo([R.tLit]); R.tFx = T16(R.hw, R.hh); R.fFx = X.fbo([R.tFx]); R.tCmp = T8(rw, rh, gl.LINEAR); R.fCmp = X.fbo([R.tCmp]); R.tAcc = T16(rw, rh); R.fAcc = X.fbo([R.tAcc]);
  R.tx = [R.tCol, R.tDat, R.tExt, R.tDep, R.tLit, R.tFx, R.tCmp, R.tAcc]; R.fb = [R.fG, R.fLit, R.fFx, R.fCmp, R.fAcc]; R.acc = 0; return true;
};
const ease = x => x * x * (3 - 2 * x);
R.camera = (jx = 0, jy = 0) => {
  const e = ease(clamp(cam.e, 0, 1)), sp = Math.sin(W.PITCH), k = W.SHEAR * (1 - e); const dS = cam.cy / sp, xS = cam.cx - W.SHEAR * dS; const fov = .6 * Math.pow(48 / .6, e), tan = TAN(fov);
  const C = R.C = {}; C.e = e; C.tan = tan; C.k = k; C.asp = R.canvas.width / R.canvas.height; C.vh = Math.exp(lerp(Math.log(cam.vh), Math.log(cam.vh3), e)); C.dist = C.vh / 2 / tan; C.pitch = lerp(W.PITCH, cam.pitch, e); let yw = cam.yaw % TAU; if (yw > Math.PI) yw -= TAU; if (yw < -Math.PI) yw += TAU; C.yaw = e > .999 ? yw : yw * e;
  C.T = [lerp(xS, cam.tx, e), lerp(0, cam.ty, e), lerp(-dS, -cam.td, e)]; const cp = Math.cos(C.pitch), spp = Math.sin(C.pitch), cy = Math.cos(C.yaw), sy = Math.sin(C.yaw); C.F = [-sy * cp, -spp, -cy * cp]; C.Rr = [cy, 0, -sy]; C.U = V.cross(C.Rr, C.F);
  C.eye = V.sub(C.T, V.mul(C.F, C.dist)); C.n = Math.max(.25, C.dist - 220); C.f = C.dist + 420;
  const r = C.Rr, u = C.U, f = C.F, T = C.T; const view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -V.dot(r, T), -V.dot(u, T), V.dot(f, T) - C.dist, 1];
  const P = M4.persp(tan, C.asp, C.n, C.f); P[8] += jx * 2 / R.rw; P[9] += jy * 2 / R.rh; const S0 = M4.id(); S0[8] = -k; S0[12] = k * T[2]; C.VP = M4.mul(P, M4.mul(view, S0)); C.pxm = C.vh / R.rh; return C;
};
const boxVis = (VP, lo, hi) => { let a = 0, b = 0, c = 0, d = 0, n = 0; for (let i = 0; i < 8; i++) { const p = M4.pt(VP, i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]); if (p[0] < -p[3]) a++; if (p[0] > p[3]) b++; if (p[1] < -p[3]) c++; if (p[1] > p[3]) d++; if (p[3] < .01) n++; } return !(a === 8 || b === 8 || c === 8 || d === 8 || n === 8); };
R.project = (x, y, z) => { const p = M4.pt(R.C.VP, x, y, z); return [(p[0] / p[3] * .5 + .5) * R.canvas.clientWidth, (.5 - p[1] / p[3] * .5) * R.canvas.clientHeight, p[3]]; };
const pVis = (C, x, y, z, m) => { const v = C.VP; const w = v[3] * x + v[7] * y + v[11] * z + v[15]; if (w < .05) return false; const X = v[0] * x + v[4] * y + v[8] * z + v[12], Y = v[1] * x + v[5] * y + v[9] * z + v[13]; const g = w + m / C.tan / (1); if (C.e > .5 && w > 175) return false; return X > -g && X < g && Y > -g && Y < g; };
R.fill = (t) => {
  const C = R.C; let n = 0; const D = R.manData;
  for (const m of Sim.men) { m.vis = pVis(C, m.x, m.ry + .9, -m.d, 1.6); if (!m.vis) continue; if (R.hide === m) continue; const o = n * 28; D[o] = m.x; D[o + 1] = m.ry; D[o + 2] = -m.d; D[o + 3] = m.h; const P = m.P; for (let i = 0; i < 12; i++) D[o + 4 + i] = P[i]; D[o + 16] = m.robe[0]; D[o + 17] = m.robe[1]; D[o + 18] = m.robe[2]; D[o + 19] = 1740 + m.id; D[o + 20] = m.sec[0]; D[o + 21] = m.sec[1]; D[o + 22] = m.sec[2]; D[o + 23] = m.sc; D[o + 24] = m.mask; D[o + 25] = m.rt; D[o + 26] = m.skin; D[o + 27] = m.seed; n++; }
  R.nMan = n; for (const k in R.rigs) R.rigs[k].n = 0;
  const put = (k, x, y, z, h, a, b, c, d, tn, id) => { const g = R.rigs[k]; if (g.n >= 200) return; const o = g.n * 12, A = g.data; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = h; A[o + 4] = a; A[o + 5] = b; A[o + 6] = c; A[o + 7] = d; A[o + 8] = tn[0]; A[o + 9] = tn[1]; A[o + 10] = tn[2]; A[o + 11] = id; g.n++; };
  R.nLive = 0; const ln = R.lineB; ln.n = 0; const line = (a, b, r = .018) => { if (ln.n >= ln.max) return; const o = ln.n * 8; ln.data[o] = a[0]; ln.data[o + 1] = a[1]; ln.data[o + 2] = a[2]; ln.data[o + 3] = r; ln.data[o + 4] = b[0]; ln.data[o + 5] = b[1]; ln.data[o + 6] = b[2]; ln.data[o + 7] = 39900 + (ln.n % 50); ln.n++; }; const sagL = (a, b, s, n = 8, r) => { let p = a; for (let i = 1; i <= n; i++) { const u = i / n, q = V.lerp(a, b, u); q[1] -= s * 4 * u * (1 - u); line(p, q, r); p = q; } };
  for (const b of Sim.beasts) if (pVis(C, b.x, b.y + .8, -b.d, 2.5)) put(b.type, b.x, b.y, -b.d, b.h, b.phase, b.amp, 0, 0, b.tint, 90 + b.id * 131);
  for (const c of Sim.cars) if (pVis(C, c.x, c.y + 1, -c.d, 4)) put(c.type, c.x, c.y, -c.d, c.h, c.phase, 0, c.pitch, 0, c.tint, 77 + c.id * 151);
  R.ub = new Float32Array(96); R.ubd = new Float32Array(96); let bi = 0;
  for (const b of Sim.boats) { if (!pVis(C, b.x, b.y + 2, -b.d, b.move ? 22 : 15)) continue; put(b.type, b.x, b.y, -b.d, b.h, t, b.mast, b.pitch, b.roll, b.tint, 55 + b.id * 173); if (bi < 24) { R.ub.set([b.x, b.d, b.sp, 1], bi * 4); R.ubd.set([Math.sin(b.h), -Math.cos(b.h), Sim.HL[b.type], Sim.HB[b.type]], bi * 4); bi++; }
    if (!b.move) { const s = Math.sin(b.h), c = Math.cos(b.h), L = Sim.HL[b.type] * .9; for (const q of [1, -1]) { const p = [b.x + s * L * q, b.y + (b.type === 'cargo' || b.type === 'pass' ? 1.5 : .7), -b.d + c * L * q]; const n = W.river.near(p[0], -p[2]); const a = W.river.at(n.s + 3 * q * (Math.abs(b.off) > 5 ? 1 : 0)), sg = b.off > 0 ? 1 : -1, e = [a[0] + a[3] * 12 * sg, 0, -(a[1] - a[2] * 12 * sg)]; e[1] = W.h(e[0], -e[2]) + .25; if (Math.abs(b.off) > 5) { sagL(p, e, .25, 5); line([e[0], e[1] - .5, e[2]], [e[0], e[1] + .35, e[2]], .06); } } } }
  // 纤绳
  { const b = Sim.boats[1], H = Sim.haulers; if (H[0].pull) { const s = Math.sin(b.h), c = Math.cos(b.h), top = [b.x + s * 3.2, b.y + 9.2, -b.d + c * 3.2], m = H[0], j = [m.x, m.y + 1.25, -m.d]; const e = V.lerp(j, top, .12); sagL(e, top, .9, 14, .022); for (const h of H) line(e, [h.x + Math.sin(h.h) * .05, h.ry + 1.18 * h.sc, -h.d + Math.cos(h.h) * .05], .014); } }
  // 风筝
  { const m = Sim.kite.m, kx = m.x - 9 + 1.6 * Math.sin(t * .31), ky = 10.5 + 1.1 * Math.sin(t * .53), kz = -m.d - 5 + .8 * Math.sin(t * .41); put('kite', kx, ky, kz, .25 * Math.sin(t * .6), 0, 0, -.5, .18 * Math.sin(t * .9), [1, 1, 1], 7); sagL([m.x, m.ry + 1.35, -m.d + .1], [kx, ky - .1, kz], 1.6, 16, .008); }
  for (const f of Sim.fowl) { let x, y, d, h; if (f.land) { const a = t * .13 + f.ph; x = f.cx + Math.sin(a) * 1.1; d = f.cd + .6 * Math.cos(a * 1.7); y = W.ground(x, d) + .05; h = a * 1.3 + Math.sin(t * .8 + f.ph); } else { const s = f.s0 + 2.5 * Math.sin(t * .05 + f.ph), q = W.river.at(clamp(s, 0, W.river.L)), o = f.off + .8 * Math.sin(t * .09 + f.ph * 2); x = q[0] + q[3] * o; d = q[1] - q[2] * o; y = W.WATER - .02; h = Math.atan2(q[2], -q[3]) + .7 * Math.sin(t * .1 + f.ph) + (Math.cos(t * .05 + f.ph) < 0 ? Math.PI : 0); } if (pVis(C, x, y, -d, 1)) put('fowl', x, y, -d, h, 0, 0, f.land ? -.4 * Math.max(0, Math.sin(t * 2.2 + f.ph * 5)) : 0, .04 * Math.sin(t * 2 + f.ph), f.tint, 33 + (f.ph * 100 | 0)); }
  for (const b of Sim.birds) { const T = t * 5.2 + b.f * 180, x = 340 - (T % 700), z = -30 - b.f * 6 + 6 * Math.sin(t * .05 + b.f) + b.dz, y = 9.5 + b.f * 1.1 + Math.sin(t * .2 + b.f * 2) + b.dy; const gl = Math.sin(t * .5 + b.f + b.ph * .1) > .5; if (pVis(C, x + -b.dx, y, z, 1)) put('bird', x - b.dx, y, z, -Math.PI / 2, gl ? .3 : t * 9 + b.ph, 0, 0, 0, [1, 1, 1], 11); }
  // 灯火
  const LB = R.litB; LB.n = 0; if (R.night > 0 || R.dusk > 0) { const put = (x, y, z, r, cr, cg, cb, i) => { if (LB.n >= LB.max || !pVis(C, x, y, z, r)) return; const o = LB.n * 8; LB.data.set([x, y, z, r, cr, cg, cb, i], o); LB.n++; }; City.lights.forEach((l, i) => put(l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7] * (.88 + .12 * Math.sin(t * 7 + i * 3.1) * Math.sin(t * 3.3 + i)))); for (const b of Sim.boats) if (b.type !== 'skiff') { const L = Sim.HL[b.type] * .55; for (const q of b.type === 'pass' ? [1, 0, -1] : [-1]) put(b.x + Math.sin(b.h) * L * q, b.y + (b.type === 'small' ? 1.2 : 2.9), -b.d + Math.cos(b.h) * L * q, 6, 1, .6, .28, .8); } }
  // 炊烟
  const FB = R.fogB; FB.n = 0; City.smoke.forEach((s, j) => { if (!pVis(C, s[0], s[1] + 3, -s[2], 9)) return; for (let i = 0; i < 9; i++) { const a = (t * .055 + i / 9 + j * .13) % 1; const y = s[1] + a * 7.5; FB.data.set([s[0] + a * a * 6.5 + .5 * Math.sin(a * 9 + t * .3 + j), y, -s[2] - a * 1.2, (.35 + a * 2.3) * s[3], 1.02, .62 * Math.sin(Math.min(1, a * 5) * 1.57) * (1 - a) * s[3], i + j * 3, 0], FB.n++ * 8); } });
  for (const st of City.stalls) if (st.goods === 3 || (st.x * 7 | 0) % 4 === 0) { if (!pVis(C, st.x, st.y + 1, -st.d, 2) || FB.n > FB.max - 6) continue; for (let i = 0; i < 4; i++) { const a = (t * .22 + i / 4 + st.x) % 1; FB.data.set([st.x + .3 + a * .4, st.y + 1 + a * 1.3, -st.d + .8, .14 + a * .45, 1.06, .42 * (1 - a) * Math.min(1, a * 6), i + st.x, 0], FB.n++ * 8); } }
};
const drawB = (B, mode, cnt) => { if (!B.n) return; const gl = R.gl; gl.bindVertexArray(B.vao); gl.bindBuffer(gl.ARRAY_BUFFER, B.buf); gl.bufferData(gl.ARRAY_BUFFER, B.data.subarray(0, B.n * 8), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(mode, 0, cnt, B.n); };
const HAL = Array.from({ length: 32 }, (_, i) => { const h = (n, b) => { let f = 1, r = 0; while (n > 0) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; }; return [h(i + 1, 2) - .5, h(i + 1, 3) - .5]; });
R.render = (still) => {
  const X = R.X, gl = R.gl, t = R.time; if (R.resize()) still = false; if (!still) R.acc = 0; if (still && R.acc >= 32) return; const j = still ? HAL[R.acc % 32] : [0, 0]; const C = R.camera(j[0], j[1]); R.fill(t);
  const VP = new Float32Array(C.VP), minR = .40 * C.pxm * (C.e > .5 ? 1.0 : 1); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.fG); gl.viewport(0, 0, R.rw, R.rh); gl.clearBufferfv(gl.COLOR, 0, [1, 1, 1, 1]); gl.clearBufferfv(gl.COLOR, 1, [.5, .5, 0, 0]); gl.clearBufferfv(gl.COLOR, 2, [0, 1, 0, 1]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
  const base = { uVP: VP, uT: t, uMinR: minR, uWind: 1 + R.rain * .6, uNoise: R.noise, uAtlas: R.atlas, uRainU: R.rain };
  R.tris = 0; X.use(R.pUber, base); gl.vertexAttrib4f(ATTR.aRig, 0, 0, 0, 0); gl.vertexAttrib4f(ATTR.iPos, 0, 0, 0, 0); gl.vertexAttrib4f(ATTR.iP0, 0, 0, 0, 0); gl.vertexAttrib4f(ATTR.iCA, 1, 1, 1, 0);
  for (const m of R.chunks) if (boxVis(C.VP, m.lo, m.hi) && (C.e < .5 || Math.abs((m.lo[0] + m.hi[0]) / 2 - C.eye[0]) < 200)) { X.drawMesh(m); R.tris += m.count / 3; }
  for (const k in R.rigs) { const g = R.rigs[k]; if (g.n) { X.drawInst(g.mesh, g.data, g.n); R.tris += g.mesh.count / 3 * g.n; } }
  X.use(R.pMan, base); X.drawInst(R.man, R.manData, R.nMan); R.tris += R.man.count / 3 * R.nMan;
  X.use(R.pLine, base); drawB(R.lineB, gl.TRIANGLES, 24);
  X.use(R.pGround, base); for (const m of R.ground) if (boxVis(C.VP, m.lo, m.hi)) X.drawMesh(m);
  X.use(R.pWater, { ...base, uBoat: R.ub, uBoatD: R.ubd }); for (const m of R.water) X.drawMesh(m);
  const rec = { uTgt: C.T, uR: C.Rr, uU: C.U, uF: C.F, uTan: C.tan, uAsp: C.asp, uDist: C.dist, uSh: C.k, uNear: C.n, uFar: C.f };
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.viewport(0, 0, R.hw, R.hh);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.fLit); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (R.litB.n) { gl.blendFunc(gl.ONE, gl.ONE); X.use(R.pLit, { uVP: VP, uDep: R.tDep, uDat: R.tDat, uHalf: [R.hw, R.hh], ...rec }); drawB(R.litB, gl.TRIANGLE_STRIP, 4); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.fFx); gl.clear(gl.COLOR_BUFFER_BIT); if (R.fogB.n) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); X.use(R.pFog, { uVP: VP, uDep: R.tDep, uHalf: [R.hw, R.hh], uT: t, uNoise: R.noise, ...rec }); drawB(R.fogB, gl.TRIANGLE_STRIP, 4); }
  gl.disable(gl.BLEND); gl.viewport(0, 0, R.rw, R.rh); gl.bindFramebuffer(gl.FRAMEBUFFER, R.fCmp);
  const rad = Math.min(R.rh * .030, R.rw * .032), half = Math.max(rad, R.open * (R.rw / 2 - rad * 1.15)), off = Math.max(0, VH0 / cam.vh - 1) * R.rw * .55 + C.e * R.rw + (R.noRoll ? 1e5 : 0);
  X.use(R.pComp, { uCol: R.tCol, uDat: R.tDat, uExt: R.tExt, uDep: R.tDep, uFx: R.tFx, uLit: R.tLit, uTxR: R.txR, uTxL: R.txL, uNoise: R.noise, uRes: [R.rw, R.rh], uC: [cam.cx, cam.cy], uWaveC: R.waveC, uVh: C.vh, uT3: C.e, uT: t, uOld: R.old, uNew: R.neu, uWaveR: R.waveR, uNight: R.night, uDusk: R.dusk, uRain: R.rain, uSnow: R.snow, uSS: R.ssA * (R.canvas.width / R.canvas.clientWidth || 1), uRollL: R.rw / 2 - half - off, uRollR: R.rw / 2 + half + off, uRollRad: rad, uLineW: .034 - .011 * C.e, ...rec }); X.fullscreen();
  let src = R.tCmp; if (still) { gl.bindFramebuffer(gl.FRAMEBUFFER, R.fAcc); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); X.use(R.pCopy, { uTex: R.tCmp, uA: 1 / (R.acc + 1) }); X.fullscreen(); gl.disable(gl.BLEND); R.acc++; if (R.acc > 3) src = R.tAcc; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.canvas.width, R.canvas.height); X.use(R.pFin, { uTex: src, uSrc: [R.rw, R.rh], uAcc: src === R.tAcc ? 1 : 0 }); X.fullscreen(); R.frame++;
};
// 读取点击处的人物编号
R.pickMan = (px, py) => { const gl = R.gl, s = R.rw / R.canvas.clientWidth, rad = 7, n = rad * 2 + 1; const x = clamp(Math.round(px * s) - rad, 0, R.rw - n), y = clamp(Math.round((R.canvas.clientHeight - py) * s) - rad, 0, R.rh - n); const buf = new Uint8Array(n * n * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, R.fG); gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.readPixels(x, y, n, n, gl.RGBA, gl.UNSIGNED_BYTE, buf); gl.bindFramebuffer(gl.FRAMEBUFFER, null); let best = null, bd = 1e9; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4, id = buf[o + 2] + buf[o + 3] * 256, k = Math.floor(id / 23) - 1740; if (k < 0 || k >= Sim.men.length) continue; const m = Sim.men[k]; if (!m.vis) continue; const q = R.project(m.x, m.ry + .85 * m.sc, -m.d), h = R.canvas.clientHeight / R.C.vh * (R.C.dist / q[2]); if (Math.abs(q[0] - px) > h * 1.6 + 8 || Math.abs(q[1] - py) > h * 1.9 + 8) continue; const d = Math.hypot(i - rad, j - rad); if (d < bd) { bd = d; best = m; } } return best; };
