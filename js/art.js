// 书法题签、招牌图集、噪声纹理
'use strict';
const KAI = '"KaiTi","STKaiti","Kaiti SC","楷体","TW-Kai","Noto Serif SC","Songti SC",serif';
const Art = Q.Art = { rect: {} };
const SIGNS = [ // [key, 文字, 方向 v/h, 底色, 字色, 边框]
  ['sunyang', '孫羊店', 'h', '#e9d9a8', '#2a1a10', '#7c2b1c'], ['zhengdian', '正店', 'v', '#f3e6c0', '#7c1f14', '#8a2f1e'], ['sunyang2', '孫羊', 'v', '#f3e6c0', '#7c1f14', '#8a2f1e'], ['xianglao', '香醪', 'v', '#f3e6c0', '#7c1f14', '#8a2f1e'],
  ['shiqian', '十千', 'v', '#f3e6c0', '#7c1f14', '#8a2f1e'], ['jiaodian', '腳店', 'v', '#f3e6c0', '#7c1f14', '#8a2f1e'], ['tianzhi', '天之', 'v', '#f3e6c0', '#2b2019', '#8a2f1e'], ['meilu', '美祿', 'v', '#f3e6c0', '#2b2019', '#8a2f1e'],
  ['liujia', '劉家上色沉檀揀香', 'v', '#efe2bd', '#22170f', '#4a3626'], ['zhao', '趙太丞家', 'h', '#efe2bd', '#22170f', '#4a3626'], ['zhao2', '治酒所傷真方集香丸', 'v', '#efe2bd', '#22170f', '#4a3626'], ['zhao3', '大理中丸醫腸胃冷', 'v', '#efe2bd', '#22170f', '#4a3626'],
  ['wangyw', '久住王員外家', 'v', '#efe2bd', '#22170f', '#4a3626'], ['wangluo', '王家羅錦疋帛鋪', 'h', '#e8d6a2', '#22170f', '#6b2a1a'], ['zhima', '王家紙馬', 'v', '#efe2bd', '#22170f', '#4a3626'], ['yinzi', '香飲子', 'v', '#f1e6c6', '#22170f', '#4a3626'],
  ['shenke', '神課', 'v', '#efe2bd', '#22170f', '#4a3626'], ['kanming', '看命', 'v', '#efe2bd', '#22170f', '#4a3626'], ['jueyi', '決疑', 'v', '#efe2bd', '#22170f', '#4a3626'], ['jie', '解', 'v', '#efe2bd', '#7c1f14', '#4a3626'],
  ['yangjia', '楊家應症', 'v', '#efe2bd', '#22170f', '#4a3626'], ['cheng', '安上門', 'h', '#24303a', '#e6cf8a', '#8c6b2c'], ['cha', '茶', 'v', '#f1e6c6', '#22170f', '#4a3626'], ['mian', '麵', 'v', '#f1e6c6', '#22170f', '#4a3626'], ['shu', '書坊', 'v', '#efe2bd', '#22170f', '#4a3626'], ['yao', '藥', 'v', '#efe2bd', '#22170f', '#4a3626'], ['gong', '弓', 'v', '#efe2bd', '#22170f', '#4a3626'], ['liang', '糧', 'v', '#efe2bd', '#22170f', '#4a3626'], ['ci', '名窯瓷器', 'h', '#efe2bd', '#22170f', '#4a3626'], ['shuiwu', '稅務', 'h', '#efe2bd', '#22170f', '#4a3626'], ['si', '護國禪寺', 'h', '#24303a', '#e6cf8a', '#8c6b2c'],
  ['f_xinjiu', '新酒', 'v', null, '#f4ead0', null], ['f_xiaojiu', '小酒', 'v', null, '#f4ead0', null], ['f_jiu', '酒', 'v', null, '#f4ead0', null], ['f_cha', '茶', 'v', null, '#2a1a10', null], ['f_huayan', '花宴', 'v', null, '#f4ead0', null], ['f_cao', '漕', 'v', null, '#2a1a10', null],
];
Art.makeAtlas = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 2048; const g = cv.getContext('2d'); g.clearRect(0, 0, 2048, 2048); SIGNS.sort((a, b) => (b[2] === 'v' ? b[1].length : 1) - (a[2] === 'v' ? a[1].length : 1));
  let x = 6, y = 6, rowH = 0; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [k, t, o, bg, fg, bd] of SIGNS) {
    const f = t.length > 7 ? 74 : t.length > 4 ? 86 : 104, n = t.length, pad = 20; const w = o === 'v' ? f + pad * 2 : f * n * 1.04 + pad * 2, h = o === 'v' ? f * n * 1.04 + pad * 2 : f + pad * 2;
    if (x + w > 2040) { x = 6; y += rowH + 8; rowH = 0; }
    if (y + h > 2042) console.warn('atlas full', k);
    if (bg) { g.fillStyle = bg; g.fillRect(x, y, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(90,60,30,${Math.random() * .06})`; g.fillRect(x + Math.random() * w, y, 1 + Math.random() * 3, h); } g.strokeStyle = bd; g.lineWidth = 9; g.strokeRect(x + 5, y + 5, w - 10, h - 10); }
    g.fillStyle = fg; g.font = `bold ${f}px ${KAI}`;
    for (let i = 0; i < n; i++) { const cx = o === 'v' ? x + w / 2 : x + pad + f * 1.04 * (n - 1 - i) + f / 2, cy = o === 'v' ? y + pad + f * 1.04 * i + f / 2 : y + h / 2; g.fillText(t[i], cx, cy + 4); }
    Art.rect[k] = { r: [(x + 2) / 2048, (y + 2) / 2048, (x + w - 2) / 2048, (y + h - 2) / 2048], a: w / h }; x += w + 8; rowH = Math.max(rowH, h);
  }
  return cv;
};
function seal(g, x, y, s, text, fill = '#a5281b', inv = false) {
  g.save(); g.translate(x, y); g.fillStyle = fill; g.strokeStyle = fill; const n = text.length, cols = n > 2 ? 2 : 1, rows = Math.ceil(n / cols), h = cols === 1 ? s * rows / 1 * .62 : s;
  if (inv) g.fillRect(0, 0, s * (cols === 1 ? .62 : 1), h); else { g.lineWidth = s * .055; g.strokeRect(0, 0, s * (cols === 1 ? .62 : 1), h); }
  g.fillStyle = inv ? 'rgba(238,220,180,.95)' : fill; const cw = (cols === 1 ? s * .62 : s) / cols, ch = h / rows; g.font = `bold ${Math.min(cw, ch) * .86}px ${KAI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < n; i++) { const c = Math.floor(i / rows), r = i % rows; g.fillText(text[i], (cols === 1 ? s * .62 : s) - (c + .5) * cw, (r + .52) * ch); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < s * 1.6; i++) { g.globalAlpha = Math.random() * .7; g.beginPath(); g.arc(Math.random() * s, Math.random() * h, Math.random() * s * .012, 0, 7); g.fill(); }
  g.restore();
}
// 飞白：在字上扫掉干笔
function dryBrush(g, w, h, k) { g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < k; i++) { const x = Math.random() * w, y = Math.random() * h, l = 40 + Math.random() * 160; g.strokeStyle = `rgba(0,0,0,${.1 + Math.random() * .35})`; g.lineWidth = .6 + Math.random() * 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y + l * .12, x + l, y + l * .05 * (Math.random() - .3)); g.stroke(); } g.restore(); }
Art.makeTitle = () => { // 引首
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1006; const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b130d';
  const t = '清明上河圖', f = 336; g.font = `bold ${f}px ${KAI}`; for (let i = 0; i < 5; i++) { g.save(); g.translate(1786 - i * 372, 486 + (i % 2) * 8); g.scale(1.02, 1.28); g.rotate((i % 2 ? 1 : -1) * .012); g.fillText(t[i], 0, 0); g.lineWidth = 7; g.strokeStyle = '#1b130d'; g.lineJoin = 'round'; g.strokeText(t[i], 0, 0); g.restore(); }
  dryBrush(g, 2048, 1006, 900);
  g.fillStyle = '#2a1e15'; g.font = `46px ${KAI}`; [...'歲在丙午 以代碼摹其意'].forEach((c, i) => g.fillText(c, 66, 190 + i * 48));
  seal(g, 1950, 60, 74, '神品', '#a5281b', true); seal(g, 34, 800, 92, '汴京夢華'); seal(g, 1880, 880, 86, '宣和', '#a5281b');
  return cv;
};
Art.makeColophon = () => { // 跋尾：金人张著跋（公有领域）
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1006; const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#221810';
  const cols = ['翰林張擇端字正道東武人也', '幼讀書遊學於京師後習繪事', '本工其界畫尤嗜於舟車市橋', '郭徑別成家數也按向氏評論', '圖畫記云西湖爭標圖清明上', '河圖選入神品藏者宜寶之', '大定丙午清明後一日', '　　　　　燕山張著跋'];
  const f = 62; g.font = `${f}px ${KAI}`; cols.forEach((s, c) => [...s].forEach((ch, r) => { g.save(); g.translate(1900 - c * 128 + (Math.random() - .5) * 5, 106 + r * 70 + (Math.random() - .5) * 5); g.rotate((Math.random() - .5) * .05); g.scale(1, 1.05); g.fillText(ch, 0, 0); g.restore(); }));
  seal(g, 960, 720, 96, '張著之印');
  const c2 = ['右圖舟車市橋凡八百一十四人', '無一筆取自舊本皆由算式生成', '每啟卷則汴河復流虹橋復喧', '觀者可入畫中與宋人同行']; g.font = `50px ${KAI}`; g.fillStyle = '#33261b'; c2.forEach((s, c) => [...s].forEach((ch, r) => g.fillText(ch, 700 - c * 110, 130 + r * 58)));
  seal(g, 300, 760, 80, '入畫', '#a5281b', true); dryBrush(g, 2048, 1006, 260); return cv;
};
Art.noise = () => { const n = 256, d = new Uint8Array(n * n * 4), r = RNG(77); for (let i = 0; i < d.length; i++) d[i] = Math.floor(r() * 256); return d; };
