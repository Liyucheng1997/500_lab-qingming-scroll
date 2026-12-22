// 众生：814 人、28 舟、牲畜车轿，全部是时间 t 的确定函数（可停可续）
'use strict';
const Sim = Q.Sim = { men: [], beasts: [], cars: [], boats: [], ropes: [], birds: [], puffs: [] };
Sim.build = () => {
  const r = RNG(960), men = Sim.men, PI = Math.PI;
  const COM = [[.70, .62, .50], [.58, .50, .42], [.80, .74, .62], [.52, .50, .46], [.62, .56, .40], [.86, .80, .68], [.48, .54, .56], [.66, .50, .38]], RICH = [[.96, .93, .86], [.40, .54, .66], [.60, .72, .62], [.78, .42, .32], [.36, .34, .36], [.74, .66, .76], [.90, .80, .58]], FEM = [[.90, .62, .54], [.68, .78, .66], [.92, .84, .66], [.60, .68, .80], [.84, .50, .42], [.86, .76, .84]], PANT = [[.88, .82, .70], [.62, .56, .48], [.46, .44, .42], [.76, .70, .58]];
  const add = o => {
    const m = { kind: 'man', id: men.length, seed: r(), robe: o.robe || r.pick(COM), sec: o.sec || r.pick(PANT), sc: o.sc || r.r(.95, 1.05), rt: o.rt === undefined ? 1 : o.rt, skin: r.r(.15, .9), mask: o.mask || maskOf('bun'), ph: r() * TAU, P: new Float32Array(12), x: 0, y: 0, d: 0, h: 0, vis: false, ...o };
    m.robe = jit(r, m.robe, .08); m.sec = jit(r, m.sec, .08); if (o.umb !== false && !(m.mask & ~maskOf('bun', 'futou', 'scholar', 'fbun', 'scarf', 'fan', 'beard')) && r.chance(.75)) m.mask |= maskOf('rainU'); men.push(m); return m;
  };
  // 常见相貌
  const laborer = o => add({ job: '脚夫', rt: 1, mask: maskOf(r.pick(['bun', 'scarf', 'scarf', 'straw'])), ...o });
  const scholar = o => add({ job: '士人', rt: 0, robe: r.pick(RICH), mask: maskOf(r.pick(['scholar', 'scholar', 'futou'])) | (r.chance(.3) ? maskOf('fan') : 0) | (r.chance(.25) ? maskOf('beard') : 0), ...o });
  const lady = o => add({ job: '娘子', rt: 2, robe: r.pick(FEM), sec: r.pick(FEM), mask: maskOf('fbun') | (r.chance(.3) ? maskOf('basket') : 0), sc: r.r(.90, .97), ...o });
  const citizen = o => add({ job: '市民', rt: r.chance(.6) ? 0 : 1, robe: r.pick(r.chance(.35) ? RICH : COM), mask: maskOf(r.pick(['futou', 'futou', 'bun', 'scarf'])) | (r.chance(.12) ? maskOf('beard') : 0), ...o });
  const walkerTypes = [
    [26, citizen], [14, scholar], [14, lady],
    [11, o => laborer({ job: '挑担货郎', mask: maskOf(r.pick(['scarf', 'straw', 'bun']), 'pole'), carry: 'pole', ...o })],
    [5, o => laborer({ job: '力夫', mask: maskOf('scarf', 'sack'), carry: 'back', ...o })],
    [4, o => add({ job: '行脚僧', rt: 0, robe: [.72, .52, .34], sec: [.5, .4, .3], mask: maskOf('bald', 'staff'), carry: 'staff', ...o })],
    [4, o => add({ job: '游方书生', rt: 0, robe: [.86, .84, .78], mask: maskOf('scholar', 'pack'), ...o })],
    [5, o => laborer({ job: '卖饼小贩', mask: maskOf('scarf', 'tray'), carry: 'tray', ...o })],
    [4, o => citizen({ job: '店伙计', rt: 1, mask: maskOf('futou', 'dish'), carry: 'dish', ...o })],
    [3, o => add({ job: '老丈', rt: 0, robe: r.pick(COM), mask: maskOf('scarf', 'staff', 'beard'), carry: 'staff', sp: .6, ...o })],
    [3, o => add({ job: '道士', rt: 0, robe: [.44, .52, .60], mask: maskOf('scholar', 'broom', 'beard'), ...o })],
    [4, o => add({ job: '孩童', rt: 1, robe: r.pick(FEM), mask: maskOf('bun') | (r.chance(.5) ? maskOf('pinwheel') : 0), sc: r.r(.60, .72), carry: 'pin', ...o })],
    [2, o => add({ job: '书童', rt: 1, robe: r.pick(COM), mask: maskOf('bun', 'scroll'), sc: .82, ...o })],
    [2, o => add({ job: '帷帽女子', rt: 2, robe: r.pick(FEM), sec: r.pick(FEM), mask: maskOf('veil'), sc: .95, ...o })]];
  const tw = walkerTypes.reduce((s, x) => s + x[0], 0); const walker = o => { let k = r() * tw; for (const [w, f] of walkerTypes) { k -= w; if (k <= 0) return f(o); } return citizen(o); };

  // ---------- 路径 ----------
  const main = W.mainRoad, city = new Path([[-103.5, 23], [-200, 23], [-338, 23]], 3), cA = new Path([[W.crossA, 1], [W.crossA, 66]], 2), cB = new Path([[W.crossB, 1], [W.crossB, 66]], 2); Sim.paths = { main, city, cA, cB };
  const onPath = (p, s, lat, dir) => ({ mode: 'walk', path: p, s0: s, lat, dir });

  // ---------- 舟 ----------
  const addBoat = o => { const b = { kind: 'boat', id: Sim.boats.length, x: 0, y: W.WATER, d: 0, h: 0, pitch: 0, roll: 0, mast: 0, ph: r() * 9, tint: [1, 1, 1], ...o }; Sim.boats.push(b); return b; };
  const HL = { pass: 10.5, cargo: 8, small: 4.25, skiff: 2.8 }, HB = { pass: 2.3, cargo: 2.1, small: 1.15, skiff: .75 }, DK = { pass: 1.07, cargo: .87, small: .44, skiff: .26 }; Sim.HL = HL; Sim.HB = HB;
  const crew = (b, lx, lz, h, mode, o = {}) => { const dy = o.ly === undefined ? DK[b.type] : o.ly; delete o.ly; return laborer({ job: '船工', mode, boat: b, lx, lz, ly: dy, lh: h, umb: false, ...o }); };
  const RL = W.river.L, sb = W.br.s; Sim.sb = sb; const SP = .85; Sim.boatSpeed = SP; const names = ['客舟', '漕船', '客舟', '漕船', '小船']; const nT = 5;
  for (let i = 0; i < nT; i++) { const type = ['pass', 'cargo', 'pass', 'cargo', 'small'][i]; const b = addBoat({ type, move: true, s0: sb - 19 - i * RL / nT, off: 0, n: names[i] });
    if (type === 'pass') { for (const s of [1, -1]) { crew(b, s * 1.5, 7.6, s > 0 ? .3 : -.3, 'punt', { mask: maskOf('scarf', 'punt') }); crew(b, s * 1.7, 6.0, s * 1.2, 'punt', { mask: maskOf('straw', 'punt') }); } crew(b, 0, 8.9, 0, 'wave'); crew(b, .5, -9.2, 0, 'helm', { job: '艄公' }); crew(b, -.4, 0.9, .4, 'wave', { ly: 3.35 }); crew(b, .5, -.6, -.5, 'point', { ly: 3.35 }); crew(b, -.7, -2, 0, 'haulmast', { ly: 3.3 }); crew(b, .7, -2.6, 0, 'haulmast', { ly: 3.3 }); lady({ boat: b, lx: .6, lz: -8, ly: 1.07, lh: .8, mode: 'stand', job: '船家娘子', umb: false }); }
    if (type === 'cargo') { for (const s of [1, -1]) crew(b, s * 1.3, 5.8, s * .5, 'punt', { mask: maskOf('scarf', 'punt') }); crew(b, 0, -7, 0, 'helm', { job: '艄公' }); crew(b, .3, 6.8, 0, 'point'); }
    if (type === 'small') { crew(b, 0, -3.1, PI, 'oar', { job: '船夫' }); scholar({ boat: b, lx: 0, lz: 1.6, ly: .06, lh: 0, mode: 'sit', job: '赴考举子', umb: false }); } }
  // 泊船：沿远岸
  const moor = (type, x, off, flip, tintC) => { const n = W.river.near(x, 8), q = W.river.at(n.s); const b = addBoat({ type, s: n.s, off, flip, tint: tintC || [1, 1, 1], n: { pass: '泊岸客舟', cargo: '泊岸漕船', small: '乌篷小船', skiff: '舢板' }[type] }); b.x0 = q[0] + q[3] * off; b.d0 = q[1] - q[2] * off; b.h0 = Math.atan2(q[2], -q[3]) + (flip ? PI : 0); return b; };
  const far = 7.4; [['cargo', 178, far, 0], ['cargo', 160, far, 1], ['pass', 139, far - .2, 0], ['cargo', 119.5, far, 0], ['cargo', 101.5, far, 1], ['pass', 80.5, far - .3, 0], ['small', 66, far + 1, 0], ['cargo', 139, far - 4.9, 0], ['skiff', 108, 3.2, 0], ['small', 92, -6.6, 1], ['small', 150, -6.8, 0], ['skiff', 71, -5.5, 1], ['cargo', 118, -7.2, 1], ['skiff', 128, 3.0, 1], ['small', 52, far + .6, 0], ['skiff', 45, -7.6, 0], ['small', 190, 8.2, 1], ['cargo', 200, -6.9, 0]].forEach(a => { const b = moor(...a); const n = b.type === 'pass' ? 5 : b.type === 'cargo' ? 3 : 1; for (let i = 0; i < n; i++) { const L = HL[b.type]; if (b.type === 'skiff' || b.type === 'small') crew(b, 0, b.type === 'small' ? 2.2 : .3, r.r(0, 6), r.pick(['sit', 'stand']), { ly: r.chance(.5) ? DK[b.type] : DK[b.type], job: '渔人', mask: maskOf('straw') }); else crew(b, r.r(-.9, .9), L * r.pick([.62, .72, .8, -.86]), r() * TAU, r.pick(['stand', 'talk', 'sitf', 'work'])); } });
  // 桥西上游几只
  for (const [s, off, t] of [[sb + 24, 6.9, 'small'], [sb + 34, -7.2, 'cargo'], [sb + 47, 7.2, 'cargo'], [sb + 18, -7.7, 'skiff'], [sb + 60, 0.4, 'skiff']]) { const q = W.river.at(s); const b = addBoat({ type: t, s, off, n: '泊船' }); b.x0 = q[0] + q[3] * off; b.d0 = q[1] - q[2] * off; b.h0 = Math.atan2(q[2], -q[3]); crew(b, 0, HL[t] * .6, 0, 'stand'); }
  // 纤夫：拉第 2 只漕船
  { const b = Sim.boats[1]; const S0 = sb - 150, S1 = sb - 38; b.tow = { S0, S1 }; Sim.haulers = []; for (let i = 0; i < 6; i++) Sim.haulers.push(laborer({ job: '纤夫', mode: 'haul', tow: b, k: i, umb: false, mask: maskOf(i % 3 ? 'scarf' : 'straw') })); }

  // ---------- 桥上看客 ----------
  const stallU = [[-7.5, 1], [-3.2, -1], [2.6, 1], [6.8, -1], [10.5, 1], [-11.5, -1], [.4, -1]]; const B = W.br; const watch = (u, sg) => { if (stallU.some(([a, s]) => s === sg && Math.abs(a - u) < 1.25)) return; const [x, d] = W.brPos(u, sg * (B.hw - .5)); const f = r.pick([citizen, citizen, scholar, laborer, lady]); f({ mode: sg > 0 ? r.pick(['wave', 'point', 'lean', 'lean', 'wave']) : r.pick(['lean', 'talk', 'point']), x, d, y: W.deck(u), h: Math.atan2(B.ad * sg, B.ax * sg) + r.r(-.35, .35), fixed: true, job: '看客', say: 'bridge' }); };
  for (let u = -12.5; u < 13; u += .72) watch(u + r.r(-.12, .12), 1); for (let u = -12; u < 12.5; u += 1.15) watch(u, -1);
  // 岸边看客
  for (let i = 0; i < 22; i++) { const s = sb - 14 - r() * 27, q = W.river.at(s), o = 11.9 + r() * r() * 4, x = q[0] + q[3] * o, d = q[1] - q[2] * o; if (W.bank(x, d) < .4) continue; r.pick([citizen, laborer, lady])({ mode: r.pick(['wave', 'point', 'talk', 'stand']), x, d, h: Math.atan2(-(x - B.x) * .5 + 4, 4) * 0 + Math.atan2(B.x - x - 6, d - B.d + 14), fixed: true, job: '看客', say: 'bridge' }); }

  // ---------- 摊贩、店家、食客 ----------
  for (const st of City.stalls) { const f = r.chance(.25) ? lady : citizen; f({ mode: r.pick(['work', 'talk', 'stand']), x: st.x, y: st.y, d: st.d, h: st.h + r.r(-.25, .25), fixed: true, job: st.shop ? '掌柜' : '摊主', say: 'vendor' }); if (r.chance(st.shop ? .22 : .5)) { const o = st.shop ? 2.35 : 1.75, x = st.x + Math.sin(st.h) * o + r.r(-.4, .4), d = st.d - Math.cos(st.h) * o; r.pick([citizen, lady, scholar, laborer])({ mode: r.pick(['talk', 'stand', 'point']), x, d, h: st.h + PI + r.r(-.3, .3), fixed: true, job: '主顾', say: 'buyer' }); }
    if (st.bridge) for (const k of [-.75, .1, .8]) if (r.chance(.75)) r.pick([citizen, lady, scholar, laborer])({ mode: r.pick(['talk', 'stand', 'point']), x: st.x + Math.sin(st.h) * 1.9 + Math.cos(st.h) * k, d: st.d - Math.cos(st.h) * 1.9 + Math.sin(st.h) * k, h: st.h + PI + r.r(-.5, .5), fixed: true, job: '主顾', say: 'buyer' }); }
  for (const s of City.seats) { const k = s.up ? r.i(0, 2) : r.i(0, 2); const sp = [[-.32, .68, PI], [.32, .68, PI], [-.32, -.68, 0], [.32, -.68, 0]].sort(() => r() - .5); for (let i = 0; i < k; i++) { const [ox, oz, h] = sp[i]; r.pick([citizen, scholar, citizen, laborer])({ mode: 'sit', x: s.x + ox, d: s.d - oz, y: s.y, h, fixed: true, job: '食客', say: 'diner', umb: false }); } }
  // 说书场
  add({ job: '说书人', rt: 0, robe: [.40, .54, .66], mask: maskOf('scholar', 'fan', 'beard'), mode: 'preach', x: -165.5, d: 20.75, y: W.h(-165, 20) + .3, h: 0, fixed: true, say: 'story' }); for (let i = 0; i < 24; i++) { const a = r.r(-1.35, 1.35), R = r.r(2.2, 4.6); r.pick([citizen, laborer, lady, scholar, o => add({ job: '孩童', rt: 1, robe: r.pick(FEM), sc: .66, ...o })])({ mode: r.pick(['stand', 'listen', 'listen']), x: -165.5 + Math.sin(a) * R, d: 20.6 - Math.cos(a) * R, h: a + PI + r.r(-.1, .1), fixed: true, job: '听书人', say: 'listen' }); }
  // 算命、修车、井边、城门吏
  add({ job: '卜者', rt: 0, robe: [.44, .52, .60], mask: maskOf('scholar', 'beard', 'fan'), mode: 'sitf', x: -242.9, d: 26.4, h: .3, fixed: true, say: 'fortune' }); scholar({ mode: 'sitf', x: -242.1, d: 25.3, h: PI + .3, fixed: true, job: '问卜举子', say: 'exam' });
  for (const [x, d, h] of [[-48.9, 30.4, 1], [-46.6, 31.2, -1.2], [-45.4, 30.0, 2]]) laborer({ mode: 'hammer', x, d, y: W.h(x, d) + .35, h, fixed: true, job: '修车匠', umb: false, say: 'cart' });
  for (const [x, d, h] of [[-267.4, 29.0, .9], [-265.3, 29.9, -1.4], [-266.6, 28.4, 0 + PI * .9]]) (r.chance(.5) ? lady : laborer)({ mode: 'work', x, d, h, fixed: true, job: '汲水人', say: 'well' });
  for (const [x, d, h] of [[-89.5, 27.3, 1.6], [-89.5, 18.7, 1.6], [-103.6, 27.2, -1.6]]) add({ job: '守门军士', rt: 1, robe: C.red, sec: [.3, .3, .32], mask: maskOf('futou', 'staff'), mode: 'guard', x, d, h, fixed: true, say: 'guard', umb: false });
  // 张择端：藏在画里
  Sim.zhang = add({ job: '翰林画史', rt: 0, robe: [.95, .92, .84], mask: maskOf('scholar', 'scroll', 'brush', 'beard'), mode: 'paint', x: -30.3, d: 17.2, h: .95, fixed: true, name: '张择端', say: 'zhang', sc: 1.02 });
  // 顽童
  for (const [cx, cd, R] of [[-57, 20.4, 1.7], [228, 31, 2.2], [-150, 26, 1.5], [128, 27, 1.8], [-272, 20, 1.6]]) for (let i = 0; i < 4; i++) add({ job: '孩童', rt: 1, robe: r.pick(FEM), sec: r.pick(PANT), sc: r.r(.58, .68), mask: maskOf('bun') | (i === 0 ? maskOf('pinwheel') : 0), mode: 'chase', cx, cd, R, k: i, say: 'kid', umb: false });
  Sim.kite = { m: add({ job: '放鸢童子', rt: 1, robe: C.red, sc: .68, mode: 'kite', x: 216, d: 30.5, h: -.6, fixed: true, say: 'kite', umb: false }) };
  // 农夫
  for (const [x, d] of [[265, 31.5], [288, 33], [255, 13], [212, 31], [243, 31.5], [214, 8.4], [231, 6.2], [186, 13], [268, 6.4]]) laborer({ job: '农夫', mode: 'hoe', x, d, h: r() * TAU, fixed: true, mask: maskOf('straw', 'broom'), say: 'farm', umb: false });

  // ---------- 码头脚夫 ----------
  for (const [bx, sx] of [[178, 171], [119.5, 132], [101.5, 119], [139, 132]]) { const n = W.river.near(bx, 8), q = W.river.at(n.s); const at = o => [q[0] + q[3] * o, q[1] - q[2] * o]; const a = at(8.2), b1 = at(11.6), p = new Path([a, b1, [lerp(b1[0], sx, .5), 26], [sx, 33.2]], 1.2); for (let i = 0; i < 7; i++) laborer({ job: '码头脚夫', mode: 'porter', path: p, k: i / 7, say: 'porter', umb: false, mask: maskOf(i % 2 ? 'scarf' : 'bun') }); const b = City.chunks.get(b1[0]); const y0 = W.WATER + .95, y1 = W.h(...at(12.2)); b.nid().color(C.pwood).mt(MAT.PLANK); const A = at(9.2), D = at(12.6), tx = q[2] * .4, td = q[3] * .4; b.quad([A[0] - tx, y0, -(A[1] - td)], [A[0] + tx, y0, -(A[1] + td)], [D[0] + tx, y1 + .05, -(D[1] + td)], [D[0] - tx, y1 + .05, -(D[1] - td)], .8, 3.6); }

  // ---------- 牲畜车马（分道不相撞） ----------
  const beast = o => { const b = { kind: 'beast', id: Sim.beasts.length, tint: [1, 1, 1], x: 0, y: 0, d: 0, h: 0, ph: r() * TAU, ...o }; Sim.beasts.push(b); return b; }; const car = o => { const c = { kind: 'car', id: Sim.cars.length, tint: [1, 1, 1], x: 0, y: 0, d: 0, h: 0, ...o }; Sim.cars.push(c); return c; };
  const HC = [[.62, .44, .32], [.42, .32, .26], [.90, .86, .78], [.74, .56, .38]], DC = [[.56, .50, .46], [.46, .42, .40], [.66, .58, .50]], OC = [[.58, .42, .30], [.42, .34, .30], [.70, .58, .42]]; const VS = .82;
  const convoy = { // 返回占用长度
    donkeys: (s, dir) => { const n = r.i(4, 6); for (let i = 0; i < n; i++) beast({ type: 'donkey', tint: r.pick(DC), path: main, s0: s - i * 2.5 * dir, dir, lat: 1.0, sp: VS, n: '驮炭毛驴' }); laborer({ job: '赶驴人', ...onPath(main, s + 1.9 * dir, 1.0, dir), sp: VS, mask: maskOf('straw'), say: 'donkey' }); laborer({ job: '赶驴人', ...onPath(main, s - (n * 2.5 - .2) * dir, 1.0, dir), sp: VS, mask: maskOf('scarf', 'staff'), carry: 'staff', say: 'donkey' }); return n * 2.5 + 3; },
    camels: (s, dir) => { for (let i = 0; i < 5; i++) beast({ type: 'camel', tint: [.76 + i * .03, .60 + i * .02, .42], path: main, s0: s - i * 3.9 * dir, dir, lat: 1.0, sp: VS, n: '骆驼' }); add({ job: '西域胡商', rt: 0, robe: [.40, .52, .46], mask: maskOf('scarf', 'beard'), ...onPath(main, s + 2.6 * dir, 1.0, dir), sp: VS, say: 'camel' }); return 21; },
    cart: (s, dir) => { car({ type: 'cart', path: main, s0: s, dir, lat: 1.0, sp: VS, n: '太平车' }); beast({ type: 'ox', tint: r.pick(OC), path: main, s0: s + 3.0 * dir, dir, lat: 1.0, sp: VS, n: '挽车的牛' }); laborer({ job: '车夫', ...onPath(main, s + 3.2 * dir, 2.0, dir), sp: VS, mask: maskOf('scarf', 'staff'), carry: 'staff', say: 'cart' }); return 9; },
    rider: (s, dir) => { const h = beast({ type: 'horse', tint: r.pick(HC), path: main, s0: s, dir, lat: 1.0, sp: VS, n: '官人的马' }); scholar({ job: '骑马官人', mode: 'ride', mount: h, my: 1.44, mask: maskOf(r.pick(['futou', 'scholar'])), umb: false, say: 'rich' }); laborer({ job: '马夫', ...onPath(main, s + 1.8 * dir, 1.55, dir), sp: VS, say: 'groom' }); if (r.chance(.6)) laborer({ job: '随从', ...onPath(main, s - 1.9 * dir, 1.2, dir), sp: VS, mask: maskOf('scarf', 'sack'), carry: 'back' }); return 5.5; },
    mule: (s, dir) => { const h = beast({ type: 'mule', tint: r.pick(DC), path: main, s0: s, dir, lat: 1.0, sp: VS, n: '骡子' }); r.pick([lady, scholar])({ mode: 'ride', mount: h, my: 1.28, umb: false, say: 'rich' }); return 4; },
    sedan: (s, dir) => { car({ type: 'sedan', tint: r.pick([[.78, .42, .30], [.42, .50, .56], [.62, .54, .40]]), path: main, s0: s, dir, lat: 1.0, sp: VS, n: '插柳小轿', bob: 1 }); for (const z of [1.55, -1.55]) laborer({ job: '轿夫', ...onPath(main, s + z * dir, 1.0, dir), sp: VS, carry: 'sedan', umb: false, mask: maskOf('scarf'), say: 'sedan' }); lady({ job: '随轿侍女', ...onPath(main, s - .2 * dir, 1.95, dir), sp: VS }); return 6; },
    barrow: (s, dir) => { car({ type: 'barrow', path: main, s0: s, dir, lat: 1.0, sp: VS, n: '独轮车' }); laborer({ job: '推车汉', ...onPath(main, s - 1.8 * dir, 1.0, dir), sp: VS, carry: 'push', umb: false, say: 'cart' }); return 4.5; },
  };
  const plan = { 1: ['donkeys', 'cart', 'sedan', 'rider', 'barrow', 'cart', 'sedan', 'mule', 'donkeys', 'rider', 'sedan', 'cart', 'barrow', 'rider', 'sedan', 'mule', 'cart', 'rider'], '-1': ['camels', 'rider', 'cart', 'sedan', 'barrow', 'mule', 'cart', 'rider', 'sedan', 'donkeys', 'rider', 'barrow', 'sedan', 'cart', 'mule', 'sedan', 'rider', 'cart'] };
  for (const dir of [1, -1]) { const list = plan[dir]; let s = dir > 0 ? 66 : main.near(-86, 23).s - 0; const gap = (main.L - 230) / list.length; for (const k of list) { const len = convoy[k](s, dir); s += (dir > 0 ? 1 : 1) * (len + gap * r.r(.6, 1.1)); } }
  // 猪、狗、鸡鸭
  for (let i = 0; i < 6; i++) beast({ type: 'pig', tint: r.pick([[.34, .30, .30], [.80, .64, .56], [.42, .36, .34]]), mode: 'herd', cx: -40, cd: 14.6, k: i, n: '街猪' }); laborer({ job: '赶猪人', mode: 'stand', x: -43.5, d: 14.8, h: 1.5, fixed: true, mask: maskOf('straw', 'staff'), say: 'farm' });
  for (const [x, d, h] of [[204, 14.5, 1.2], [196, 11.5, -.8], [243, 12.5, 2], [231, 12.5, -2]]) beast({ type: 'ox', tint: r.pick(OC), mode: 'idle', x, d, h, n: '吃草的牛' });
  for (let i = 0; i < 9; i++) { const [x, d] = r.pick([[266, 31], [140, 26], [-30, 23.4], [-120, 20], [-180, 19], [-250, 21], [60, 33], [-214, 26], [95, 26]]); beast({ type: 'dog', tint: r.pick([[.72, .56, .38], [.34, .30, .28], [.88, .84, .76]]), mode: 'roam', cx: x + r.r(-3, 3), cd: d + r.r(-1, 1), n: '黄犬' }); }
  for (const [x, d] of [[-274.5, 30.3], [-150.5, 29.4], [-206.5, 29.2], [-60, 28.6]]) { beast({ type: 'horse', tint: r.pick(HC), mode: 'idle', x, d, h: r.r(-1.2, 1.2), n: '候客的马' }); laborer({ job: '马夫', mode: 'stand', x: x + 1.2, d: d - .8, h: r.r(-2, 2), fixed: true, say: 'groom' }); }
  for (const [x, d, h] of [[-40, 28.6, .7], [-114, 29, 1.7], [124, 30.8, 1.6]]) car({ type: 'cart', fixed: true, x, d, h, n: '卸下的大车' });
  Sim.fowl = []; for (let f = 0; f < 4; f++) { const s0 = [sb - 44, sb - 88, sb + 22, sb - 125][f], off = [-3, 3.2, -3.5, -5][f]; for (let i = 0; i < 6; i++) Sim.fowl.push({ s0: s0 + r.r(-2, 2), off: off + r.r(-1.4, 1.4), ph: r() * 9, tint: r.pick([[.96, .95, .90], [.96, .95, .90], [.60, .50, .40]]) }); } for (let i = 0; i < 16; i++) { const [x, d] = r.pick([[268, 32.4], [262, 32], [240, 32.6], [-52, 14.5]]); Sim.fowl.push({ land: 1, cx: x + r.r(-2.5, 2.5), cd: d + r.r(-1, 1), ph: r() * 9, tint: r.pick([[.80, .50, .30], [.94, .92, .86], [.46, .32, .26]]) }); }
  // 横街行人
  for (let i = 0; i < 34; i++) { const dir = r.chance(.5) ? 1 : -1; walker(onPath(i % 2 ? cA : cB, r() * 65, r.r(.6, 3.8), dir)); }
  // 沿主路行人；余数补足 814
  for (let i = 0; i < 190; i++) { const dir = r.chance(.6) ? 1 : -1; walker(onPath(main, r() * main.L, r.r(2.25, 2.95), dir)); }
  Sim.fixedCount = men.length; if (men.length > 813) console.warn('人数超出', men.length);
  while (men.length < 814) { const dir = r.chance(.5) ? 1 : -1; const lat = dir > 0 ? r.r(2.6, 5.6) : r.r(2.2, 3.4); walker(onPath(city, r() * city.L, lat, dir)); }
  // 飞鸟
  for (let f = 0; f < 5; f++) { const n = r.i(7, 14); for (let i = 0; i < n; i++) Sim.birds.push({ f, dx: -i * 1.3 * (i % 2 ? 1 : .9) * r.r(.8, 1.2), dz: (i % 2 ? 1 : -1) * i * .55 + r.r(-.5, .5), dy: r.r(-.7, .7), ph: r() * 9, s: r.r(.8, 1.15) }); }
  for (const m of men) if (m.mode === 'walk') { m.sp = m.sp || r.r(.85, 1.3) * (m.sc < .75 ? .95 : 1); m.gait = r.r(.9, 1.1); }
  Sim.update(0);
};
// 道路靠右：dir>0 往左走（进城），取下侧/上侧
const _pp = (o, t) => { const L = o.path.L; let s = (o.s0 + o.dir * o.sp * t) % L; if (s < 0) s += L; const q = o.path.at(s), sg = o.dir > 0 ? -1 : 1; const la = o.lat * sg; o.s = s; o.x = q[0] + q[3] * la; o.d = q[1] - q[2] * la; o.h = Math.atan2(q[2] * o.dir, -q[3] * o.dir); o.y = W.ground(o.x, o.d); return o.sp * t; };
const setP = (P, a) => { for (let i = 0; i < 12; i++) P[i] = a[i]; };
Sim.boatMast = (s) => { const u = s - Sim.sb; return 1.43 * sstep(-30, -16, u) * (1 - sstep(10, 24, u)); };
Sim.update = t => {
  Sim.t = t; const PI = Math.PI;
  for (const b of Sim.boats) {
    if (b.move) { let s = (b.s0 + Sim.boatSpeed * t) % W.river.L; if (s < 0) s += W.river.L; b.s = s; const q = W.river.at(s); b.x = q[0] + q[3] * b.off; b.d = q[1] - q[2] * b.off; b.h = Math.atan2(q[2], -q[3]) + .02 * Math.sin(t * .3 + b.ph); b.mast = Sim.boatMast(s); b.sp = Sim.boatSpeed; }
    else { b.x = b.x0; b.d = b.d0; b.h = b.h0 + .012 * Math.sin(t * .35 + b.ph); b.mast = 0; b.sp = 0; }
    b.y = W.WATER + .05 * Math.sin(t * .9 + b.ph); b.roll = .018 * Math.sin(t * .8 + b.ph * 2); b.pitch = .010 * Math.sin(t * .63 + b.ph);
  }
  for (const m of Sim.men) {
    const P = m.P, q = t + m.ph * 3; let hl = 0, hr = 0, kl = 0, kr = 0, al = .05, ar = .05, el = .25, er = .25, le = 0, hy = .25 * Math.sin(q * .37) * Math.sin(q * .23), ol = .08, or = .08; const br = Math.sin(q * 1.6) * .015; let gait = 0, amp = 1, dist = 0, y0 = null;
    const walkLeg = (dist, amp) => { const k = dist / (.62 * m.sc) * PI + m.ph, s = Math.sin(k), c = Math.cos(k); hl = .46 * s * amp; hr = -.46 * s * amp; kl = Math.max(0, c) * .75 * amp + .06; kr = Math.max(0, -c) * .75 * amp + .06; al = -.42 * s * amp; ar = .42 * s * amp; el = .30 + .15 * amp; er = .30 + .15 * amp; m.bob = Math.abs(Math.cos(k)) * .025 * amp * m.sc; };
    m.bob = 0; let moving = false;
    switch (m.mode) {
      case 'walk': dist = _pp(m, t); walkLeg(dist, 1); le = .05; moving = true; break;
      case 'porter': { const L = m.path.L, sp = .95, T = 2 * L / sp + 6; let u = (t + m.k * T) % T; const go = L / sp + 3; let s, dir; if (u < L / sp) { s = u * sp; dir = 1; } else if (u < go) { s = L; dir = 1; } else if (u < go + L / sp) { s = L - (u - go) * sp; dir = -1; } else { s = 0; dir = -1; } const a = m.path.at(s); const lt = dir > 0 ? .35 : -.45; m.x = a[0] + a[3] * lt; m.d = a[1] - a[2] * lt; m.h = Math.atan2(a[2] * dir, -a[3] * dir); const bk = W.bank(m.x, m.d); m.y = bk < 1.5 ? lerp(W.WATER + 1.0, W.h(m.x, m.d + 2), sstep(-2.6, 1.6, bk)) : W.h(m.x, m.d); walkLeg(dir * s, (s > .01 && s < L - .01) ? 1 : 0); const load = dir > 0 && u < go - 1.2; m.mask = load ? m.mask | (1 << (ACC.sack - 1)) : m.mask & ~(1 << (ACC.sack - 1)); if (load) { le = .38; ar = 2.3; er = 1.3; al = 2.3; el = 1.3; } moving = true; break; }
      case 'haul': { const b = m.tow, tw = b.tow; let s = b.s; const T = W.river.L / Sim.boatSpeed; let pull = s > tw.S0 && s < tw.S1; let hs, dir = 1; if (pull) hs = s + 21 + m.k * 1.25; else { const since = ((s - tw.S1) + W.river.L) % W.river.L, tot = W.river.L - (tw.S1 - tw.S0); const f = clamp(since / tot * 1.25, 0, 1); hs = lerp(tw.S1, tw.S0, f) + 21 + m.k * 1.25; dir = f < 1 ? -1 : 0; } m.pull = pull; const a = W.river.at(hs), o = 12.6 + (m.k % 2) * .4; m.x = a[0] + a[3] * o; m.d = a[1] - a[2] * o; m.y = W.ground(m.x, m.d); const sg = dir < 0 ? -1 : 1; m.h = Math.atan2(a[2] * sg, -a[3] * sg); walkLeg(hs * sg, dir ? 1 : 0); if (pull) { le = .62; al = -.5; ar = 1.0; er = .9; hy = 0; hl += .3; hr += .3; } moving = true; break; }
      case 'chase': { const w = .95, a = t * w + m.k * 1.45 + .3 * Math.sin(t * .7 + m.k); const R = m.R * (1 + .12 * Math.sin(t * .9 + m.k * 2)); m.x = m.cx + Math.cos(a) * R; m.d = m.cd + Math.sin(a) * R * .8; m.y = W.ground(m.x, m.d); m.h = Math.atan2(-Math.sin(a), -Math.cos(a)); walkLeg(a * R * 1.1, 1.35); al += m.k ? .8 : 0; ar += m.k ? .8 : 0; le = .14; moving = true; break; }
      case 'ride': { const b = m.mount; m.x = b.x; m.d = b.d; m.h = b.h; y0 = b.y + m.my - HYs(m) + .02 * Math.sin((b.phase || 0) * 2); hl = 1.0; hr = 1.0; kl = 1.0; kr = 1.0; al = .75; ar = .75; el = .7; er = .7; ol = .02; or = .02; break; }
      default: if (m.boat) { const b = m.boat, c = Math.cos(b.h), s = Math.sin(b.h); let lx = m.lx, lz = m.lz; if (m.mode === 'punt') lz += 1.1 * Math.sin(t * .45 + (m.lx > 0 ? 0 : 1)); m.x = b.x + lx * c + lz * s; m.d = b.d - (-lx * s + lz * c); m.y = b.y + m.ly + lx * b.roll; m.h = b.h + m.lh; } else if (m.y === undefined || m.y === 0) m.y = W.ground(m.x, m.d);
    }
    switch (m.mode) {
      case 'stand': case 'listen': le = .02; al = .55 + .1 * br; el = 1.45; ar = .55; er = 1.45; ol = -.12; or = -.12; if (m.mode === 'listen') hy *= .4; break;
      case 'talk': { const g = Math.sin(q * 1.9) * Math.sin(q * .53); al = .4 + .35 * Math.max(0, g); el = 1.2 + .5 * g; ar = .5 + .5 * Math.max(0, -g); er = 1.3 - .4 * g; le = .05 + .04 * g; hy = .3 * Math.sin(q * .6); break; }
      case 'work': { const g = Math.sin(q * 2.2); al = .8 + .2 * g; ar = .8 - .2 * g; el = .75; er = .75; le = .20 + .05 * Math.sin(q); break; }
      case 'hammer': { const g = Math.pow(Math.max(0, Math.sin(q * 3.2)), .6); hl = 1.2; kl = 1.5; hr = .3; kr = 1.9; y0 = m.y - .38 * m.sc; le = .3; al = .7; el = .6; ar = .5 + 1.5 * g; er = .7; break; }
      case 'hoe': { const g = .5 + .5 * Math.sin(q * 1.7); le = .15 + .45 * g; al = 2.0 - 1.2 * g; ar = 2.1 - 1.2 * g; el = .5; er = .5; hl = .25; hr = -.15; break; }
      case 'wave': { const g = Math.sin(q * 5.2), on = sstep(-.2, .3, Math.sin(q * .5)); ar = lerp(.9, 2.75, on); or = .25 + .28 * g * on; er = .35; al = .95; el = .6; le = .10; hy *= .5; break; }
      case 'point': { const on = sstep(-.1, .3, Math.sin(q * .42)); ar = lerp(.4, 1.55, on); er = lerp(1.2, .08, on); al = .45; el = 1.3; le = .08; break; }
      case 'lean': al = .95; ar = .95; el = .55; er = .55; le = .26 + .05 * Math.sin(q * .5); ol = .15; or = .15; break;
      case 'guard': ar = .55; er = .55; al = .02; break;
      case 'preach': { const g = Math.sin(q * 1.4), h = Math.sin(q * 2.3 + 1); ar = 1.3 + .8 * g; er = .7 + .5 * h; al = .8 - .5 * g; el = 1.0; le = .06 + .10 * h; hy = .6 * Math.sin(q * .5); break; }
      case 'paint': { ar = .85 + .06 * Math.sin(q * 3); er = .75 + .12 * Math.sin(q * 2.1); al = .75; el = 1.0; le = .10; hy = .35 * sstep(-.2, .2, Math.sin(q * .3)); break; }
      case 'kite': ar = 2.2 + .15 * Math.sin(q * 1.2); er = .3; al = 1.6; el = .5; le = -.12; break;
      case 'sit': case 'sitf': { hl = 1.48; hr = 1.48; kl = 1.48; kr = 1.48; const fl = m.mode === 'sitf', g = sstep(.55, .85, Math.sin(q * .55)); y0 = m.y + (fl ? .10 : .44) - HYs(m) + .08; if (fl) { hl = hr = 1.75; kl = kr = 2.5; } al = .75; el = .75; ar = lerp(.75, 1.15, g); er = lerp(.75, 1.75, g); le = .12 - .08 * g; hy = .35 * Math.sin(q * .43); if (m.rt === 1 && m.id % 3 === 0) { al = .9 + .15 * Math.sin(q * 2); } break; }
      case 'punt': { const g = Math.sin(t * .45 + (m.lx > 0 ? 0 : 1) + PI / 2); le = .28 + .16 * g; ar = 1.05 + .2 * g; er = .55; al = 1.35; el = .7; or = .35; walkLeg(1.1 * Math.sin(t * .45), .5); ar = 1.05 + .2 * g; al = 1.35; er = .55; el = .7; break; }
      case 'helm': { const g = Math.sin(q * .8); ar = 1.2; al = 1.2; er = .3; el = .3; le = .08 + .06 * g; break; }
      case 'oar': { const g = Math.sin(t * 1.6 + m.boat.x * 0); ar = 1.25 + .25 * g; al = 1.25 + .25 * g; er = .5 - .3 * g; el = .5 - .3 * g; le = .18 + .18 * g; break; }
      case 'haulmast': { const on = m.boat.mast > .03 && m.boat.mast < 1.4 ? 1 : 0; const g = Math.sin(q * 2.6); ar = 1.6 + .5 * g * on; al = 1.6 - .5 * g * on; er = .4; el = .4; le = -.10 - .18 * on; if (!on) { ar = .5; al = .5; er = el = 1.2; le = .04; } break; }
    }
    if (moving) switch (m.carry) { case 'pole': ar = 1.05; er = 1.75; or = .05; break; case 'tray': ar = 2.65; er = .35; or = .22; break; case 'dish': al = .72; ar = .72; el = 1.05; er = 1.05; le = 0; break; case 'staff': ar = .55 + .12 * Math.sin(dist * 2.5); er = .55; break; case 'pin': ar = 1.5; er = .5; break; case 'back': ar = 2.2; er = 1.45; al = 2.2; el = 1.45; le = .26; break; case 'sedan': al = .12; ar = .12; el = .55; er = .55; ol = or = .30; le = .06; break; case 'push': al = .5; ar = .5; el = .35; er = .35; ol = or = .12; le = .24; break; }
    if ((m.mask & 2097152) || (Q.rainNow > .3 && (m.mask & 8388608) && m.mode !== 'sit')) { ar = .75; er = 1.1; or = 0; }
    if (moving && (m.mask & (1 << (ACC.fan - 1)))) { ar = .5; er = 1.5 + .2 * Math.sin(q * 5); }
    P[0] = hl; P[1] = hr; P[2] = kl; P[3] = kr; P[4] = al; P[5] = ar; P[6] = el; P[7] = er; P[8] = le + br; P[9] = hy; P[10] = ol; P[11] = or; m.ry = y0 !== null ? y0 : m.y + m.bob;
  }
  for (const b of Sim.beasts) {
    if (b.path) { const dist = _pp(b, t); b.phase = dist * (b.type === 'camel' ? 2.0 : 2.7) + b.ph; b.amp = b.type === 'camel' ? .40 : b.type === 'ox' ? .34 : .40; }
    else if (b.mode === 'herd') { const s = 3.2 * Math.sin(t * .11), dir = Math.cos(t * .11) > 0 ? 1 : -1; b.x = b.cx + s * 1.6 + (b.k % 3) * 1.15 + .2 * Math.sin(t * .5 + b.k); b.d = b.cd + (b.k > 2 ? 1 : 0) * 1.05 + .25 * Math.sin(t * .3 + b.k * 2); b.h = angLerp(-PI / 2, PI / 2, sstep(-.25, .25, Math.cos(t * .11))) + .25 * Math.sin(t * .6 + b.k); b.phase = s * 7 * 1 + b.ph; b.amp = .35 * Math.min(1, Math.abs(Math.cos(t * .11)) * 2); }
    else if (b.mode === 'roam') { const a = t * .16 + b.ph; b.x = b.cx + 3.2 * Math.sin(a); b.d = b.cd + 1.3 * Math.sin(a * 2); const vx = Math.cos(a) * 3.2, vd = 2.6 * Math.cos(a * 2); b.h = Math.atan2(vx, -vd); b.phase = (b.phase || 0); b.phase = t * 5 + b.ph; b.amp = .32; }
    else { b.phase = 0; b.amp = .015; }
    b.y = W.ground(b.x, b.d);
  }
  for (const c of Sim.cars) { if (c.path) { const dist = _pp(c, t); c.phase = dist / (c.type === 'cart' ? .82 : .52); if (c.type === 'sedan') { c.y += .03 * Math.abs(Math.sin(dist * 5)); c.phase = 0; } const a = c.path.at(c.s + .8), e = c.path.at(c.s - .8); const pi = (W.ground(a[0], a[1]) - W.ground(e[0], e[1])) / 1.6 * c.dir; c.pitch = -Math.atan(pi); } else { c.y = W.ground(c.x, c.d); c.phase = 0; c.pitch = .12; } }
};
const HYs = m => .84 * m.sc;
Object.defineProperty(Sim, 'count', { get: () => Sim.men.length });
