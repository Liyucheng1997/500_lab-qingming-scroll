// 布置经营位置：从郊野到城中
'use strict';
const City = Q.City = { lights: [], smoke: [], places: [], chunks: new Chunks(40), stalls: [], seats: [] };
City.layout = function* () {
  const r = RNG(1101), CH = City.chunks, L = City.lights; const g = x => CH.get(x);
  const put = (x, d, ry, fn, y) => { const b = g(x); b.at(x, y === undefined ? W.h(x, d) : y, -d, ry); fn(b, r); b.pop(); };
  // 房舍：x 中心, df 前沿景深（ry=0 面向观者；ry=PI 背向）
  const H = (x, df, o, ry = 0, info) => { const dc = ry === 0 ? df + o.dep / 2 : ry === Math.PI ? df - o.dep / 2 : df; let y0 = 9; for (const a of [-1, 0, 1]) for (const c of [-1, 0, 1]) y0 = Math.min(y0, W.h(x + a * o.w / 2, dc + c * o.dep / 2)); const b = g(x); b.at(x, y0 + .05, -dc, ry); const q = house(b, o, r, L);
    if (o.extra) o.extra(b, q);
    if (o.flag) flag(b, o.w / 2 - .3, (o.base || .3) + (o.h || 3) + (o.floors === 2 ? 2.4 : -.2), o.dep / 2 + .2, 0, 3.4, o.flag, o.flagC || C.indigo, 2.3);
    if (o.lan) for (let i = 0; i <= o.lan; i++) lantern(b, lerp(-o.w / 2 + .3, o.w / 2 - .3, i / o.lan), (o.base === undefined ? .3 : o.base) + (o.h || 3) - .62, o.dep / 2 + .75, 1, L, x);
    // 座位登记
    const front = o.front || []; if (ry === 0) front.forEach((f, i) => { const bw = o.w / front.length, cx = x - o.w / 2 + (i + .5) * bw, by = y0 + .05 + (o.base === undefined ? .3 : o.base) + .02; if (f === 'open' && o.dep > 3.6 && o.inside !== 'none') { City.seats.push({ x: cx, y: by, d: dc - o.dep * .14 }); if (o.dep > 5.5) City.seats.push({ x: cx, y: by, d: dc + o.dep * .2, back: 1 }); } if (f === 'counter') City.stalls.push({ x: cx, y: by, d: df + .95, h: 0, shop: 1, goods: o.goods }); });
    if (o.floors === 2 && ry === 0) { const f2 = o.front2 || Array(front.length || 1).fill('blind'), bw = (o.w - 1.1) / f2.length; f2.forEach((f, i) => { if (f === 'open' || f === 'rail') City.seats.push({ x: x - o.w / 2 + .55 + (i + .5) * bw, y: y0 + .05 + (o.base === undefined ? .3 : o.base) + (o.h || 3) + .66, d: dc - o.dep * .12, up: 1 }); }); }
    b.pop(); if (info) City.places.push({ n: info[0], t: info[1], x, d: dc, w: o.w, h: q.top + (o.extraH || 0), dep: o.dep }); return y0; };
  const T = (x, d, f, ...a) => { const b = g(x); f(b, x, W.h(x, d), -d, ...a); };
  const wl = (x, d, s = 1, gr = 1) => { if (W.bank(x, d) > .3) T(x, d, willow, s, r, gr); };
  const lf = [[.55, .66, .36], [.48, .60, .34], [.62, .70, .40]], peach = [[.93, .62, .62], [.96, .74, .72], [.88, .50, .52]], plum = [[.98, .92, .88], [.96, .84, .82]];
  const PI = Math.PI;

  // ============ 一、郊野 ============
  yield '郊野疏林';
  for (let i = 0; i < 30; i++) { const x = r.r(236, 326), d = r.chance(.55) ? r.r(1, 14) : r.r(30, 44); if (W.road(x, d) < 4.5) continue; T(x, d, branchTree, r.r(.8, 1.3), r, { depth: 5 }); }
  for (let i = 0; i < 26; i++) { const x = r.r(170, 330), d = r.r(41, 50); if (W.road(x, d) > 6) T(x, d, branchTree, r.r(.8, 1.05), r, { depth: 4, leaf: lf, leafN: 4, ls: 1.6 }); }
  for (let x = 196; x < 300; x += 7.5) { const rd = W._roadD(x); if (r.chance(.8)) wl(x + r.r(-2, 2), rd - r.r(4.4, 6), r.r(.9, 1.25), r.r(.5, 1)); if (r.chance(.65)) wl(x + r.r(-2, 2), rd + r.r(4.5, 6.5), r.r(.9, 1.3), r.r(.5, 1)); }
  
  for (const [x, d] of [[246, 33], [233, 14], [214, 37], [274, 31], [226, 41], [209, 12]]) T(x, d, branchTree, r.r(.9, 1.1), r, { depth: 5, leaf: peach, leafN: 7, ls: 1.1, h: 1.8 });
  const farm = { base: .15, h: 2.3, thatch: true, over: .8, wood: C.pwood, plaster: [.90, .82, .66] };
  H(270, 35, { ...farm, w: 9, dep: 5.4, front: ['win', 'door', 'wall'], rh: 2.6 }, 0, ['郊野茅舍', '城外的农家。墙是土坯，顶是茅草，篱笆围出一小方院子，鸡犬相闻。']);
  H(258, 38, { ...farm, w: 6.5, dep: 4.6, front: ['open', 'wall'], rh: 2.2 }); H(283, 41, { ...farm, w: 7.5, dep: 5, front: ['wall', 'door'], rh: 2.4 });
  H(236, 35, { ...farm, w: 8, dep: 5, front: ['open', 'open', 'wall'], rh: 2.4, flag: 'f_xiaojiu', flagC: C.indigo }, 0, ['村头酒家', '进城路上的第一家小酒店。酒旗上写“小酒”，是当年酿、当年卖的散酒，价钱便宜。']);
  H(218, 40, { ...farm, w: 9, dep: 5, front: ['wall', 'door', 'win'], rh: 2.4 }); H(204, 37, { ...farm, w: 7, dep: 4.6, front: ['win', 'door'], rh: 2.2 }); H(250, 11, { ...farm, w: 7, dep: 4.4, back: ['wall', 'win'], rh: 2.2 }, PI);
  H(300, 12, { ...farm, w: 7, dep: 4.4, back: ['wall', 'win'], rh: 2.2 }, PI); H(188, 38, { ...farm, thatch: false, h: 2.6, w: 9, dep: 5, front: ['open', 'open', 'win'], flag: 'f_cha', flagC: [.95, .88, .7] }, 0, ['路边茶铺', '赶早进城的脚夫在这里歇脚，喝一碗热茶再走。']);
  fence(g(262), [[263, 33], [277, 32.5], [277, 40]], r); fence(g(240), [[229, 33], [229, 40]], r); fence(g(212), [[210, 35.6], [212, 38]], r); fence(g(250), [[244, 5.5], [256, 5.5]], r); T(279, 34, haystack, 1.1, r); T(281.5, 36, haystack, .8, r); T(212, 33.5, haystack, 1, r); T(263, 7, haystack, .9, r);
  for (let i = 0; i < 26; i++) { const x = r.r(170, 325), d = r.chance(.4) ? r.r(-1, 13) : r.r(31, 50); if (W.road(x, d) > 4.5 && W.bank(x, d) > 1 && Math.hypot(x - 216, d - 30.5) > 4 && !(d > 2 && d < 17 && x > 178 && x < 276)) T(x, d, rock, r.r(.4, 1.3), r); }
  // 菜畦
  const plot = (x0, x1, d0, d1, cc) => { for (let d = d0; d <= d1; d += 1.05) { const b = g((x0 + x1) / 2), pts = []; for (let x = x0; x <= x1; x += 2) pts.push([x + d * .12, W.h(x, d) + .02, -d]); b.nid().color(.80, .70, .54, .3).mt(MAT.ROCK); b.tube(pts, .19, 5); for (let x = x0; x < x1; x += .52) { const xx = x + d * .12 + r.r(-.08, .08), y = W.h(x, d) + .16; for (let k = 0; k < 4; k++) leafQuad(b, [xx, y, -d], r.r(.09, .14), [r.r(-.9, .9), 1, r.r(-.4, .4)], jit(r, cc, .12), .02, r); } } };
  plot(207, 222, 5, 12.5, [.50, .64, .34]); plot(226, 238, 3.5, 9, [.62, .70, .36]); plot(181, 192, 10.5, 16, [.56, .66, .38]); plot(261, 274, 3, 10, [.52, .64, .36]); fence(g(214), [[206.5, 4], [223, 4]], r); fence(g(214), [[223.5, 4], [224.4, 13]], r);
  for (const [x, d, s] of [[200, 6, 1.1], [240, 7, 1.1], [180, 7.5, 1.2], [195, 1.5, 1.1], [222, .5, 1.1], [279, 6, 1.15]]) wl(x, d, s, 1);
  City.smoke.push([270, 5.6, 38, 1], [236, 5.4, 38, .9], [204, 5, 40, .7]);

  // ============ 二、汴河码头 ============
  yield '汴河码头';
  const shop = (w, dep, front, o = {}) => ({ w, dep, h: 3, front, over: .95, rh: dep * .40, ...o });
  H(171, 34, shop(9, 5.6, ['open', 'open', 'win'], { flag: 'f_jiu', flagC: C.red }), 0, ['河湾酒肆', '汴河边的小酒肆，专做船工和脚夫的生意。']);
  H(158.5, 33.5, shop(10, 6, ['counter', 'open', 'open', 'counter'], { goods: 2, lan: 3 }));
  H(145.5, 33, shop(11, 6.4, ['open', 'open', 'open', 'open'], { floors: 2, front2: ['open', 'open', 'blind', 'open'], lan: 4, roof: 'hipgable', flag: 'f_xinjiu', flagC: C.indigo, extra: b => signV(b, 'cha', 6.0, 1.0, 3.6, 1.2) }), 0, ['临河酒楼', '清明时节新酒开卖。楼上临窗的座头正对汴河，可以边吃边看漕船。']);
  H(132, 33, shop(11, 6.2, ['plank', 'door', 'open', 'plank'], { extra: b => signV(b, 'liang', 0, 1.7, 3.25, 1.0) }), 0, ['粮行', '汴河是东京的命脉。东南六路的漕粮逆流而上，由脚夫一袋一袋扛进沿河的粮行和仓场。']);
  H(119, 33, shop(10, 6, ['plank', 'door', 'plank'], { lan: 2 })); H(106.5, 33, shop(10, 6, ['open', 'open', 'open'], { flag: 'f_cha', flagC: [.95, .88, .7], lan: 3 }), 0, ['码头饭铺', '蒸饼、包子、羊杂汤。卸完一船货，工钱先换一顿饱饭。']);
  H(93.5, 33.5, shop(10, 6, ['counter', 'counter', 'open'], { goods: 0, lan: 3 })); H(80, 34.5, shop(11, 6.4, ['open', 'open', 'open', 'open'], { floors: 2, front2: ['blind', 'open', 'open', 'blind'], roof: 'hipgable', lan: 4, flag: 'f_jiu', flagC: C.red }), 0, ['桥头酒家', '离虹桥最近的一家酒楼，二楼能看见桥上的热闹。']);
  H(66, 37, shop(9, 6, ['counter', 'open', 'counter'], { goods: 1 })); H(53.5, 42, shop(10, 6, ['open', 'open', 'open'], { flag: 'f_xinjiu', flagC: C.indigo }));
  for (let i = 0; i < 8; i++) { const x = 176 - i * 15 + r.r(-2, 2); H(x, 45 + r.r(0, 3), shop(r.r(8, 11), 5.5, ['win', 'door', 'win'])); }
  for (let i = 0; i < 24; i++) { const x = r.r(48, 182), d = r.r(41, 50); if (W.bank(x, d) > 3) T(x, d, branchTree, r.r(.8, 1.1), r, { depth: 4, leaf: lf, leafN: 5, ls: 1.5 }); }
  for (let x = 58; x < 190; x += 9.5) { const s = W.river.near(x, 8), q = W.river.at(s.s); const px = q[0] - 0 + r.r(-2, 2), dd = q[1] + 13 + r.r(-.6, .8); if (r.chance(.78)) wl(px, dd, r.r(1.0, 1.35), 1); }
  for (const [x, d] of [[152, 31], [113, 31.6], [87, 32], [60, 35]]) T(x, d, branchTree, 1, r, { depth: 5, leaf: peach, leafN: 7, h: 1.8 });
  // 码头货堆、阳伞
  for (const [x, d] of [[137, 22.4], [129, 22.8], [121, 23], [100, 22.6]]) put(x, d, 0, b => { for (let k = 0; k < 14; k++) { const lv = k < 7 ? 0 : k < 11 ? 1 : 2, i = k < 7 ? k : k < 11 ? k - 7 + .5 : k - 11 + 1; sack(b, (i - 3) * .55, lv * .27, r.r(-.1, .1), .95, 1.57 + r.r(-.2, .2), jit(r, C.cloth, .08)); } });
  const stall = (x, d, col, kind, sit, y, ry = 0) => put(x, d, ry, b => { parasol(b, 0, 0, 0, 1.55, col, r); lantern(b, .92, 1.72, .55, .72, L); b.nid().color(jit(r, C.wood)).mt(MAT.WOOD); b.box(-.95, .66, -.05, .95, .74, .75); for (const q of [-.85, .85]) for (const e of [.05, .65]) { b.nid(); b.cbox(q, 0, e, .06, .66, .06); } goods(b, kind, -.42, .74, .35, r); goods(b, (kind + 2) % 5, .45, .74, .35, r); if (sit) { b.nid().color(C.dwood); b.cbox(0, .36, 1.35, 1.6, .06, .26); for (const q of [-.65, .65]) b.cbox(q, 0, 1.35, .06, .36, .2); } City.stalls.push({ x: x - Math.sin(ry) * .45, y: (y === undefined ? W.h(x, d) : y), d: d + Math.cos(ry) * .45, h: ry, goods: kind, bridge: y !== undefined }); }, y);
  const cols = [C.cloth, C.indigo, [.86, .78, .60], C.red, [.72, .80, .74]];
  [[165, 31.4], [139, 30.9], [126, 30.8], [112.5, 31], [99, 30.9], [86.5, 31.6], [73, 33.4], [60, 36]].forEach(([x, d], i) => stall(x, d, cols[i % 5], i % 5, i % 2));

  // ============ 三、虹桥 ============
  yield '虹桥';
  { const B = W.br, b = g(B.x); b.at(B.x, 0, -B.d, B.heading); rainbowBridge(b, r); b.pop(); City.places.push({ n: '虹桥', t: '全画的中心。桥身以巨木虚架、相贯成拱，“其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹”。桥下没有一根柱子，正是为了让满载的漕船通过。', x: B.x, d: B.d, w: 26, h: 7, dep: 24, pri: 2 });
    for (const [u, v, i] of [[-7.5, 3.9, 0], [-3.2, -3.9, 1], [2.6, 3.9, 2], [6.8, -3.9, 3], [10.5, 3.9, 4], [-11.5, -3.9, 0], [0.4, -3.9, 2]]) { const [x, d] = W.brPos(u, v); stall(x, d, cols[i], i, 0, W.deck(u), B.heading + (v > 0 ? PI / 2 : -PI / 2)); } }
  // 十千脚店
  H(-17, 21, { w: 13, dep: 9, h: 3.4, base: .4, front: ['open', 'open', 'open', 'open'], floors: 2, front2: ['open', 'open', 'open', 'open'], roof: 'hipgable', rh: 3.4, over: 1.15, wood: C.red, lan: 5, extraH: 1, flag: 'f_xinjiu', flagC: C.indigo, extra: b => { b.push(M4.trans(0, 0, 6.3)); huanmen(b, 8.6, 9.2, r, L, ['tianzhi', 'meilu', 'shiqian', 'jiaodian']); b.pop(); } }, 0, ['十千脚店', '虹桥边的大酒店。门前彩楼欢门高过屋檐，立着“十千”“脚店”“天之”“美禄”的灯箱招牌。脚店没有酿酒权，酒要从正店批来。']);
  H(-35, 27.5, shop(9.5, 6, ['open', 'counter', 'counter'], { goods: 3, extra: b => signV(b, 'zhima', 5.1, .35, 3.5, 2.6) }), 0, ['王家纸马', '卖纸人纸马、纸扎楼阁的铺子。清明要祭扫，这几天是一年里生意最好的时候。']);
  H(-3, 36.5, shop(8, 5.4, ['win', 'door', 'win'])); H(-22, 37, shop(11, 5.6, ['win', 'win', 'door']));
  for (const [x, d, s] of [[-6, 17.5, 1.2], [1, 21.5, 1.3], [-26.5, 25, 1.2], [44, 28.5, 1.3], [48, 37, 1.1], [27, 45, 1.2], [6, 4, 1.25], [18, 1, 1.2], [-8, 3.5, 1.1], [-30, 38, 1.2], [-12, 47, 1.1]]) wl(x, d, s, 1);
  H(-20, 9, shop(9, 5, ['open', 'open', 'open'], { h: 2.6, thatch: true }), PI); H(-34, 5, { w: 6.2, dep: 8, h: 2.7, front: ['win', 'plank', 'win'], left: ['win', 'wall', 'win'], right: ['wall', 'door', 'win'], rh: 2.5, over: .9 }, PI / 2); H(-48, 8.4, shop(11, 5.8, ['win', 'door', 'win', 'win'], { h: 2.7, back: ['wall', 'win', 'wall', 'win'], roof: 'hipgable' }), PI); for (const [x, d, l] of [[-41, 4, lf], [-26.5, 3.5, peach], [-55, 2, lf], [-40, 11, peach]]) T(x, d, branchTree, 1.05, r, { depth: 5, leaf: l, leafN: 6, h: 2 }); fence(g(-41), [[-43, 1], [-38, 1]], r);
  stall(-6, 8.5, cols[2], 2, 1); stall(4, 8, cols[1], 0, 1); stall(-27, 15.4, cols[0], 3, 1);

  // ============ 四、城外街市 ============
  yield '城外街市';
  H(-47, 30, shop(10.5, 6, ['open', 'open', 'open', 'plank'], { inside: 'none', extra: b => { b.push(M4.trans(-2.6, .3, .6)); b.color(C.wood).mt(0); b.push(M4.rotY(1.2)); b.wheel(0, .8, 0, .8, 14, .1); b.pop(); b.pop(); b.push(M4.trans(.4, .3, -.4)); b.push(M4.rotZ(.35)); b.color(C.pwood); b.wheel(0, .75, 0, .8, 14, .1); b.pop(); b.pop(); } }), 0, ['修车铺', '匠人正在修大车轮子。东京城里外有上万辆太平车、平头车，修车是门好生意。']);
  H(-60, 31, { w: 10, dep: 7, h: 3.6, base: .8, stone: true, wood: C.red, front: ['winr', 'doorr', 'winr'], roof: 'hipgable', dougong: true, rh: 3, over: 1.4, owl: true, extra: b => signV(b, 'si', 0, 3.75, 4.1, .8) }, 0, ['护国禅寺', '城外的寺院，山门紧闭，檐角起翘。寺前有人算卦，有人歇脚。']);
  signStand(g(-54), 'shenke', -52.5, W.h(-52, 27), -27, 0, 1.5); stall(-54, 27.6, cols[2], 3, 1);
  H(-61, 7, shop(7.6, 5, ['win', 'door', 'win'], { h: 2.7 }), PI);
  for (let d = -2; d < 62; d += 6.5) { if (Math.abs(d - 23) < 5.5) continue; wl(-66.5 + r.r(-.8, .8), d + r.r(-1, 1), r.r(1.05, 1.4), 1); wl(-82.5 + r.r(-.6, .6), d + r.r(-1, 1), r.r(1.05, 1.4), 1); }
  for (let i = 0; i < 9; i++) { const x = r.r(-64, 0), d = r.r(42, 50); if (W.bank(x, d) > 3) T(x, d, branchTree, r.r(.8, 1.1), r, { depth: 4, leaf: lf, leafN: 5, ls: 1.5 }); }
  { const b = g(-74), B = W.br2; b.at(-74.5, 0, -B.d, 0); const T2 = 7.6, n = 20; b.nid().color(C.pwood).mt(MAT.PLANK); for (let i = 0; i < n; i++) { const a = lerp(-T2, T2, i / n), c = lerp(-T2, T2, (i + 1) / n), ya = W.deck2(a - 74.5) + .12, yc = W.deck2(c - 74.5) + .12; b.quad([a, ya, B.hw], [c, yc, B.hw], [c, yc, -B.hw], [a, ya, -B.hw], c - a, B.hw * 2); b.quad([a, ya - .4, B.hw], [c, yc - .4, B.hw], [c, yc, B.hw], [a, ya, B.hw]); } for (const s of [1, -1]) { b.nid().color(C.red).mt(0); for (let i = 0; i < 5; i++) { const a = lerp(-T2, T2, i / 5), c = lerp(-T2, T2, (i + 1) / 5), y = W.deck2((a + c) / 2 - 74.5) + .08; railing(b, a, c, y, s * (B.hw - .1), 1); } for (const x of [-3.4, 0, 3.4]) for (const q of [0, 1]) { b.nid().color(C.dwood); b.cyl([x, -3.4, s * (B.hw - .6) - q * s * 2.2], [x, .3, s * (B.hw - .6) - q * s * 2.2], .17, .17, 8); } } b.pop(); }

  // ============ 五、城门 ============
  yield '城门楼';
  { const b = g(-96.5); b.at(-96.5, 0, -W.ROAD, 0); cityGate(b, r, L); b.pop(); City.places.push({ n: '城门楼', t: '东京的门。楼为单檐歇山，面阔五间，檐下斗拱层层挑出。门洞用排叉柱支撑，梯形木构，正有骆驼队出城。', x: -96.5, d: 23, w: 12, h: 18, dep: 16, pri: 2 }); }
  for (let i = 0; i < 13; i++) { const d = i < 6 ? -5 + i * 3 : r.r(34, 62), x = -96.5 + r.r(-2.4, 2.4); const b = g(x); branchTree(b, x, 6.1, -d, r.r(.7, 1.0), r, { depth: 5, leaf: r.chance(.7) ? lf : null, leafN: 6 }); }
  for (let i = 0; i < 70; i++) { const d = i < 30 ? r.r(-8, 12) : r.r(33, 60); reeds(g(-96), -96.5 + r.r(-4, 4), 6.0, -d, 5, r); }

  // ============ 六、城中 ============
  yield '东京街市';
  const NF = 31.5; const city = (w, front, o = {}) => ({ w, dep: 6.4 + r() * 1.4, h: 2.9 + r() * .55, front, over: 1, rh: 2.4 + r() * .8, lan: front.length, ...o });
  H(-112, NF, city(10, ['open', 'open', 'win'], { inside: 'none', extra: b => signV(b, 'shuiwu', 0, 3.1, 4.4, .75) }), 0, ['税务所', '进城的货物在这里点验、估价、纳税。有人嫌税重，正张着嘴争辩。']);
  H(-122.5, NF, city(9, ['counter', 'open', 'counter'], { goods: 0, extra: b => signV(b, 'yangjia', 4.9, .35, 4.0, 2.8) }), 0, ['杨家应症', '医铺，专看时令病症。宋代东京的医药铺分科很细，招牌上直接写明治什么病。']);
  H(-132.5, NF, city(9.6, ['counter', 'counter', 'counter'], { goods: 1, floors: 2, front2: ['win', 'win', 'win'], extra: b => signV(b, 'wangluo', 0, 3.75, 4.6, .8) }), 0, ['王家罗锦匹帛铺', '卖罗、锦、匹帛的绸缎庄。伙计把一匹匹料子卷好码在柜台上。']);
  H(-145, NF, { w: 13.5, dep: 11, h: 3.8, base: .6, front: ['open', 'open', 'open', 'open', 'open'], floors: 2, h2: 3.2, front2: ['open', 'open', 'open', 'open', 'open'], roof: 'hipgable', rh: 4.2, over: 1.3, wood: C.red, lan: 6, owl: true, extraH: 3, right: ['winr', 'winr', 'winr', 'winr'], right2: ['open', 'open', 'winr', 'winr'], flag: 'f_huayan', flagC: C.red, extra: b => { b.push(M4.trans(0, 0, 7.4)); huanmen(b, 11, 12, r, L, ['sunyang2', 'zhengdian', 'xianglao']); b.pop(); signV(b, 'sunyang', 0, 4.6, 7.0, 1); } }, 0, ['孙羊正店', '全画最气派的酒楼。“正店”可以自己酿酒，东京只有七十二家。门前彩楼欢门扎满花球绣带，夜里灯火通明。']);
  H(-171, NF, city(10, ['counter', 'counter', 'open'], { goods: 4, extra: b => signV(b, 'liujia', 5.6, .3, 4.3, 4.4) }), 0, ['刘家上色沉檀拣香铺', '卖上等沉香、檀香的香药铺。香料多从海路来，焚香、点茶、挂画、插花，是宋人的四般闲事。']);
  H(-181.5, NF, city(8.6, ['open', 'open', 'counter'], { goods: 0, extra: b => signV(b, 'yinzi', 4.8, .5, 3.9, 2.0) }), 0, ['香饮子', '宋代的饮料店。紫苏饮、甘草汤、沉香水，清热解渴。']);
  H(-191.5, NF, city(9, ['counter', 'open', 'counter'], { goods: 4, extra: b => signV(b, 'shu', 5.0, .6, 3.9, 1.7) }), 0, ['书坊', '雕版印的经史、诗集和历书。印刷让书第一次成了市井能买到的东西。']);
  H(-202.5, NF, city(10.6, ['open', 'open', 'door', 'open'], { floors: 2, front2: ['open', 'blind', 'open', 'blind'], roof: 'hipgable', extra: b => signV(b, 'wangyw', 5.9, .3, 4.2, 3.8) }), 0, ['久住王员外家', '旅店。“久住”就是可以长住的意思，进京赶考的读书人常在这里包一间房。']);
  H(-213.5, NF, city(8.6, ['counter', 'counter'], { goods: 4, extra: b => signV(b, 'gong', 4.7, .8, 3.9, 1) }), 0, ['弓店', '卖弓的铺子，有人正试着拉开一张新弓。']);
  H(-223.5, NF, city(9, ['open', 'open', 'open'], { goods: 3, extra: b => signV(b, 'mian', 5.0, .8, 3.9, 1.1) }), 0, ['面食铺', '炊饼、索面、馒头。北宋东京的饮食店“集四海之珍奇”，从早卖到三更。']);
  H(-248, NF, city(9, ['open', 'counter', 'open'], { goods: 2, extra: b => { signV(b, 'jie', 4.9, .8, 3.9, 1.2); } }), 0, ['解铺', '“解”字招牌。一说是当铺，一说是解读科考章句的地方，至今没有定论。']);
  H(-260, NF, city(11, ['counter', 'open', 'open', 'counter'], { goods: 0, extra: b => { signV(b, 'zhao', 0, 3.35, 4.5, .9); signV(b, 'zhao2', 5.9, .3, 4.2, 4.2); signV(b, 'zhao3', -5.9, .3, 4.2, 4.2); } }), 0, ['赵太丞家', '医铺兼药铺，画卷的最后一家大店。两侧立着“治酒所伤真方集香丸”“大理中丸医肠胃冷”的药招，大概和满街的酒楼很有关系。']);
  H(-272.5, NF + 1, { w: 9, dep: 6, h: 3.4, base: .7, stone: true, wood: C.dred, front: ['wall', 'doorr', 'wall'], roof: 'gable', dougong: true, rh: 2.8, over: 1.2, owl: true, lan: 1 }, 0, ['官宦宅第', '高门大户，门前有人牵马候着，来客递上名帖等通传。']);
  H(-284, NF, city(9, ['counter', 'counter', 'open'], { goods: 0, extra: b => signV(b, 'ci', 0, 3.2, 4.4, .75) }), 0, ['名窑瓷器铺', '汝、官、哥、钧、定，当时都是能买到的新货。']); H(-295, NF, city(9, ['open', 'open', 'win'], { flag: 'f_cha', flagC: [.95, .88, .7] })); H(-307, NF, city(9, ['win', 'door', 'win'])); H(-318, NF, city(9, ['win', 'door', 'win']));
  T(-266.4, 29.6, well, r);
  // 南侧房舍（背对观者）
  const sR = ['win', 'door', 'win']; for (const [x, w, o] of [[-112, 9, {}], [-123, 10, {}], [-134.5, 9, { thatch: 0 }], [-146, 9.5, {}], [-170, 10, {}], [-182, 9.5, {}], [-193, 9, {}], [-204.5, 10, {}], [-216, 9, {}], [-226, 8, {}], [-248, 9.5, {}], [-260, 10, {}], [-271.5, 9, {}], [-283, 10, {}], [-295, 9.5, {}], [-307, 10, {}]]) { const k = r(); const bk = r.pick([['win', 'plank', 'win'], ['wall', 'win', 'wall'], ['plank', 'win', 'plank'], ['win', 'win', 'wall']]); if (k < .28) H(x, 5.2 + r.r(-.6, .4), { w: 6.4, dep: w * .86, h: 2.8, front: ['win', 'plank', 'win'], left: ['win', 'wall', 'win'], right: ['wall', 'door', 'win'], rh: 2.5, over: .85, roof: r.chance(.4) ? 'hipgable' : 'gable' }, PI / 2); else { const ww = w * r.r(.74, .98); H(x + r.r(-.8, .8), 7.6 + r.r(-1.2, 1), { w: ww, dep: r.r(4.6, 5.8), h: r.r(2.4, 2.9), front: ['counter', 'open', 'counter'], back: bk, rh: r.r(1.9, 2.4), over: .85, thatch: r.chance(.16), roof: r.chance(.22) ? 'hipgable' : 'gable' }, PI); } if (r.chance(.6)) T(x + w * .5, 1.5 + r.r(-1, 1.5), branchTree, .9, r, { depth: 5, leaf: r.chance(.4) ? peach : lf, leafN: 6, h: 2 }); fence(g(x), [[x - w * .45, .6], [x + w * .4, .6]], r); }
  // 后街与横街
  for (let x = -108; x > -326; x -= 12) { if (Math.abs(x + 158) < 11 || Math.abs(x + 236) < 11) continue; H(x + r.r(-1.5, 1.5), 45 + r.r(0, 2), city(r.r(9, 11), ['win', 'door', 'win'], { lan: 0, floors: r.chance(.35) ? 2 : 1, front2: ['win', 'win', 'win'], roof: r.chance(.4) ? 'hipgable' : 'gable' })); }
  for (const cx of [-158, -236]) { for (const s of [1, -1]) for (const d of [47.5, 58]) { H(cx + s * 11.4, d, { w: 8.5, dep: 6.4, h: 3.1, front: ['counter', 'open', 'counter'], over: 1, rh: 2.6, lan: 2 }, -s * PI / 2); } }
  for (let i = 0; i < 40; i++) { const x = r.r(-326, -106), d = r.r(40, 44); if (Math.abs(x + 158) < 7 || Math.abs(x + 236) < 7) continue; T(x, d, branchTree, r.r(.8, 1.15), r, { depth: 4, leaf: r.chance(.8) ? lf : peach, leafN: 5, ls: 1.4 }); }
  for (const x of [-105.5, -117.5, -129, -140.3, -152.5, -164.5, -176, -187.5, -199, -210.5, -221.5, -231, -241.5, -254, -266, -277.5, -289, -301]) { if (r.chance(.62)) wl(x, 6 + r.r(-2, 2), r.r(1, 1.25), 1); else T(x, 5.5, branchTree, 1.1, r, { depth: 5, leaf: r.chance(.5) ? peach : lf, leafN: 6, h: 2 }); }
  for (const x of [-106.5, -117.6, -138, -165.3, -186.6, -208.6, -229.5, -242, -254, -278.5, -290]) wl(x, 30.2, r.r(1.0, 1.25), 1);
  for (const x of [-164.3, -151.8, -230, -242]) wl(x, 13.5, 1.2, 1);
  const cs = [[-118, 14.6], [-128, 27.6], [-131, 14.4], [-139, 14.8], [-166, 14.6], [-175, 27.9], [-184, 14.5], [-187, 28], [-196, 14.7], [-207.5, 28], [-212, 14.5], [-220, 14.7], [-229, 28], [-245, 14.6], [-253, 27.8], [-257, 14.6], [-268, 14.6], [-279, 28], [-282, 14.8], [-292, 14.6]]; cs.forEach(([x, d], i) => stall(x, d, cols[(i * 3 + 1) % 5], i % 5, i % 2));
  signStand(g(-243), 'kanming', -243.2, W.h(-243, 26), -26, .1, 1.35); signStand(g(-243), 'jueyi', -240.6, W.h(-240, 26.3), -26.3, -.1, 1.35); stall(-242, 27.6, cols[2], 3, 1); City.places.push({ n: '算命摊', t: '“神课”“看命”“决疑”。前程、婚事、失物，坐下来都能问一问。', x: -242, d: 27, w: 5, h: 3, dep: 3 });
  // 说书场
  put(-165.5, 19.5, 0, b => { shed(b, 6.5, 4.4, 2.9, r, { color: C.cloth }); b.nid().color(C.dwood).mt(MAT.WOOD); b.box(-1.0, .0, -1.5, 1.0, .3, -.4); b.cbox(0, .3, -.7, 1, .75, .45); }); City.places.push({ n: '说书场', t: '瓦子勾栏里最叫座的是说三分、说五代史。醒木一拍，一圈人都安静了。', x: -165.5, d: 19.5, w: 7, h: 3.4, dep: 5 });
  // 街灯笼
  for (let x = -110; x > -305; x -= 13) { if (Math.abs(x + 158) < 8 || Math.abs(x + 236) < 8) continue; put(x, 15.6, 0, b => { b.nid().color(C.dwood).mt(0); b.cyl([0, 0, 0], [0, 3.5, 0], .06, .045, 6); b.cyl([0, 3.35, 0], [.6, 3.4, 0], .03, .03, 5); lantern(b, .6, 2.75, 0, 1.15, L); }); }
  City.smoke.push([-17, 10.5, 28, 1], [-112, 6.8, 36, .8], [-145, 13.5, 38, 1.1], [-223, 7, 36, 1.2], [106, 6.6, 37, 1.2], [80, 11, 38, .9], [145, 11, 37, .9], [-181, 7, 36, .8], [-260, 7, 36, .8], [-46, 6, 7.5, .8], [-182, 5.6, 5.5, .8]);
  // 水岸芦苇与草
  yield '点苔';
  for (let i = 0; i < 260; i++) { const s = r.r(20, 330) % W.river.L, q = W.river.at(s), sg = r.chance(.75) ? 1 : -1; const o = 10.4 + r.r(-.4, .9); const x = q[0] + q[3] * o * sg, d = q[1] - q[2] * o * sg; const bk = W.bank(x, d); if (bk < -1.3 || bk > 1.6) continue; const [u, v] = W.brLocal(x, d); if (Math.abs(v) < 6) continue; reeds(g(x), x, Math.max(W.h(x, d), W.WATER - .2), -d, r.i(3, 7), r); }
  for (let i = 0; i < 60; i++) { const d = r.r(-4, 60), s = r.chance(.5) ? 1 : -1, q = W.moat.near(-74, d), p = W.moat.at(q.s), x = p[0] + s * 5.2; if (Math.abs(d - 23) < 5) continue; reeds(g(x), x, Math.max(W.h(x, d), W.WATER - .2), -d, r.i(3, 6), r); }
};
