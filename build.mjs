// 把所有脚本并入单个 HTML：node build.mjs → dist/清明上河图.html（双击即可打开，可离线）
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
let html = readFileSync('index.html', 'utf8');
html = html.replace(/(<script src="[^"]+"><\/script>\s*)+/, m => {
  const js = [...m.matchAll(/src="([^"]+)"/g)].map(x => readFileSync(x[1], 'utf8').replace(/^'use strict';\r?$/m, '')).join('\n');
  return '<script>\n\'use strict\';\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>\n';
});
mkdirSync('dist', { recursive: true });
writeFileSync('dist/清明上河图.html', html);
console.log('dist/清明上河图.html', (html.length / 1024).toFixed(0) + ' KB');
