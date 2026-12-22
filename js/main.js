// 启动：营造世界 → 上传 → 开卷
'use strict';
const nextTick = () => new Promise(r => { let done = false; const f = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 60); });
Q.boot = async (onStep0) => { let pl = '', pt = performance.now(); Q.prof = {}; const onStep = async (s, p) => { const n = performance.now(); Q.prof[pl] = Math.round((Q.prof[pl] || 0) + n - pt); await onStep0(s, p); pl = s; pt = performance.now(); };
  const canvas = document.getElementById('gl'); const T0 = performance.now(); await onStep('研墨', .03); R.init(canvas); await onStep('勘定山川河道', .10); W.build(); let k = 0;
  for (const s of City.layout()) await onStep(s, .16 + .07 * k++);
  await onStep('点染八百一十四人', .68); Sim.build(); const X = R.X; let v = 0; const keys = [...City.chunks.map.keys()].sort((a, b) => b - a); let i = 0;
  for (const key of keys) { const b = City.chunks.map.get(key); v += b.pos.length / 3; R.addChunk(b, null); City.chunks.map.delete(key); if (i++ % 4 === 0) await onStep('设色', .70 + .16 * i / keys.length); }
  for (let x = -344; x < 340; x += 40) { const g = new Builder(); groundMesh(g, x, x + 40); R.addChunk(null, g); } const w = new Builder(); waterStrip(w, W.river, 13, W.WATER, 0); R.addWater(w); const w2 = new Builder(); waterStrip(w2, W.moat, 7, W.WATER, 900); R.addWater(w2);
  R.stats = { verts: v, ms: performance.now() - T0, men: Sim.men.length, fixed: Sim.fixedCount, boats: Sim.boats.length }; console.log('built', JSON.stringify(R.stats)); await onStep('装裱', .92); console.log(JSON.stringify(Q.prof));
};
