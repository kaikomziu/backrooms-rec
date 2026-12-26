// 英語の辞書（js/lang/en-*.js）に足りない文を調べる
//   node tools/lang.mjs            … ファイルごとの、訳した数 / 全部の数
//   node tools/lang.mjs js/game/level5.js [もう 1 つ…] … その中の、まだ訳していない文を出す
//   node tools/lang.mjs --list js/game/level5.js … 訳したものも含めて、番号付きで全部出す
//   node tools/lang.mjs --add en-b.js 訳.txt js/game/level5.js [もう 1 つ…] … 「番号|English」の行を、--list の番号で辞書に足す
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const JA = /[ぁ-んァ-ヶ一-龠々]/;
const ent = s => s.replace(/&nbsp;/g, '\u00a0').replace(/&middot;/g, '·').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
// 日本語の入った文字列を集める（コメントと正規表現は除く）
function literals(s) {
  const out = []; let i = 0, prev = '';
  const un = (q, t) => { try { return new Function('return ' + q + t + q)(); } catch { return t; } };
  const tpl = i => {
    let buf = '', k = 0;
    for (; i < s.length && s[i] !== '`';) {
      if (s[i] === '\\') { buf += s.slice(i, i + 2); i += 2; continue; }
      if (s.startsWith('${', i)) { const st = i + 2; i = code(st, true); buf += `{${k++}}`; continue; }
      buf += s[i++];
    }
    out.push([un('`', buf), i]); return i + 1;
  };
  const code = (i, inner) => {
    let d = 0;
    while (i < s.length) {
      const c = s[i];
      if (inner && c === '}' && !d) return i + 1;
      if (c === '{') d++; else if (c === '}') d--;
      if (s.startsWith('//', i)) { const j = s.indexOf('\n', i); i = j < 0 ? s.length : j; continue; }
      if (s.startsWith('/*', i)) { i = s.indexOf('*/', i) + 2; continue; }
      if (c === "'" || c === '"') { let j = i + 1; while (j < s.length && s[j] !== c && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1; out.push([un(c, s.slice(i + 1, j)), i]); i = j + 1; prev = 'x'; continue; }
      if (c === '`') { i = tpl(i + 1); prev = 'x'; continue; }
      if (c === '/' && '(,=:[!&|?{};+>'.includes(prev || '(')) { let j = i + 1, b = false; while (j < s.length && s[j] !== '\n' && (s[j] !== '/' || b)) { if (s[j] === '\\') j++; else if (s[j] === '[') b = true; else if (s[j] === ']') b = false; j++; } i = j + 1; prev = 'x'; continue; }
      if (!/\s/.test(c)) prev = c; i++;
    }
    return i;
  };
  code(0, false); return out.map(o => o[0]);
}
export function keysOf(file) {
  const src = readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), list = file.endsWith('.html') ? [src.slice(src.indexOf('<body')).replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '')] : literals(src), set = new Set();
  for (const t of list) {
    if (!JA.test(t)) continue;
    for (const m of t.matchAll(/(?:placeholder|aria-label|title)="([^"]*)"/g)) if (JA.test(m[1])) set.add(ent(m[1]).trim());
    for (const p of t.split(/<\/?[a-zA-Z][^>]*>/)) { const k = ent(p).trim(); if (JA.test(k)) set.add(k); }
  }
  return [...set];
}
const dict = {}; const dir = 'js/lang';
for (const f of readdirSync(dir)) if (/^en-.*\.js$/.test(f)) new Function('langAdd', readFileSync(join(dir, f), 'utf8'))(o => Object.assign(dict, o));
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (/dev|lang/.test(e.name) ? [] : walk(join(d, e.name))) : e.name.endsWith('.js') ? [join(d, e.name).replace(/\\/g, '/')] : []);
const a = process.argv.slice(2), show = k => k.replace(/\n/g, '\\n');
const all = fs => [...new Set(fs.flatMap(keysOf))];
if (a[0] === '--list') all(a.slice(1)).forEach((k, i) => console.log(`${i}|${show(k)}`));
else if (a[0] === '--add') {
  const ks = all(a.slice(3)), file = join(dir, a[1]), box = {}; if (existsSync(file)) new Function('langAdd', readFileSync(file, 'utf8'))(o => Object.assign(box, o));
  let n = 0; for (const l of readFileSync(a[2], 'utf8').split(/\r?\n/)) {
    const m = l.match(/^(\d+)\|(.*)$/); if (!m || !m[2]) continue; const k = ks[+m[1]], v = m[2].replace(/\\n/g, '\n'); if (!k) { console.error('番号が無い', l); continue; }
    const ph = s => [...new Set(s.match(/\{\d+\}/g) || [])].sort().join(); if (ph(k) !== ph(v)) console.error('{} が合わない', m[1], show(k), '→', v); if (JA.test(v)) console.error('日本語が残っている', l); box[k] = v; n++;
  }
  writeFileSync(file, `// 英語の辞書。書き方は lang.js の先頭を見る。node tools/lang.mjs --add で足せる\nlangAdd({\n${Object.entries(box).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}\n});\n`);
  const rest = ks.map((k, i) => [k, i]).filter(([k]) => !(k in box) && !(k in dict)); console.log(`${n} 文を足した。残り ${rest.length}`); for (const [k, i] of rest) console.log(`  ${i}|${show(k)}`);
} else if (a.length) all(a).filter(k => !(k in dict)).forEach(k => console.log(show(k)));
else { let x = 0, y = 0; for (const f of ['index.html', ...walk('js')]) { const ks = keysOf(f), n = ks.filter(k => k in dict).length; x += n; y += ks.length; if (ks.length > n) console.log(f, `${n} / ${ks.length}`); } console.log(`合計 ${x} / ${y}`); }
