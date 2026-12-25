// ============================================================
//  版番号をそろえて書き換える（node tools/version.mjs 0.70.0）
//  js/core/version.js・index.html の BUILD・wiki/index.html の ?v= の 3 か所
//  番号を付けずに実行すると、今の番号を表示する
// ============================================================
import { readFileSync, writeFileSync } from 'node:fs';
const at = p => new URL('../' + p, import.meta.url), v = process.argv[2];
const FILES = [['js/core/version.js', /(const VERSION = ')([^']+)/g], ['index.html', /(const BUILD = ')([^']+)/g], ['wiki/index.html', /(\?v=)([\w.-]+)/g]];
if (v && !/^\d+\.\d+\.\d+$/.test(v)) { console.error('番号は 0.70.0 の形で書く'); process.exit(1); }
for (const [p, re] of FILES) {
  let s = readFileSync(at(p), 'utf8'); if (v) { s = s.replace(re, (_, a) => a + v); writeFileSync(at(p), s); }
  console.log(p, [...new Set([...s.matchAll(re)].map(m => m[2]))].join(' ') || '見つからない');
}
