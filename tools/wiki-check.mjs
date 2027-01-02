// ============================================================
//  Wiki の点検（node tools/wiki-check.mjs）
//  ・全階層に、地図・入口・出口・特性・解き方・コツがそろっているか
//  ・CheatMenu の階層一覧（js/dev/cheat.js の GROUPS）と、過不足が無いか
//  ・出口が UNMADE_LEVELS_DETAIL.md の「作った階層の出口」の表と合っているか
//  ・地図の印に書いた行き先が、文章の出口にもあるか
//  ・版番号が 3 か所でそろっているか、index.html のファイルがあるか
//  ・載せない言葉が入っていないか
// ============================================================
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), box = { window: {} };
vm.createContext(box); for (const f of ['wiki/maps/maps.js', 'wiki/levels.js']) vm.runInContext(read(f), box);
const L = box.window.WIKI_LEVELS, M = box.window.WIKI_MAPS, by = new Map(L.map(l => [l.id, l])), bad = [], ng = (...a) => bad.push(a.join(' '));

// 中身がそろっているか
if (by.size !== L.length) ng('id が重なっている');
for (const l of L) {
  for (const k of ['no', 'name', 'ja', 'cat', 'safe', 'sum']) if (!l[k]) ng(l.id, k, 'が無い');
  if (!['safe', 'care', 'danger'].includes(l.safe) || !['num', 'eta', 'etc'].includes(l.cat)) ng(l.id, 'safe か cat の書き方が違う', l.safe, l.cat);
  for (const k of ['traits', 'solve', 'tips']) if (!l[k]?.length) ng(l.id, k, 'が無い');
  if (!l.out.length && !['void', 'frontrooms', 'levelfinal'].includes(l.id)) ng(l.id, '出口が無い');
  if (!Object.values(M).some(m => m.lv === l.id)) ng(l.id, '地図が無い');
  const from = L.filter(f => f.out.some(o => o.to === l.id)); if (!from.length && !l.noIn) ng(l.id, '入口が無い'); if (from.length && l.noIn) ng(l.id, '入口があるのに noIn が付いている');
  for (const o of l.out) { if (typeof o.to === 'string' ? !by.has(o.to) : !o.to?.none) ng(l.id, '行き先が分からない', JSON.stringify(o)); if (!o.how) ng(l.id, '行き方が無い'); }
  for (const t of l.trains || []) for (const d of t[2]) if (!l.out.some(o => o.to === d)) ng(l.id, t[0], d, 'が出口に無い');
}
// 地図のファイル
for (const [id, m] of Object.entries(M)) { if (!existsSync(new URL(`../wiki/maps/${id}.webp`, import.meta.url))) ng(id, '画像が無い'); if (!by.has(m.lv)) ng(id, '階層が無い'); if (!m.items.length || !m.fix) ng(id, '凡例か説明が無い'); for (const q of m.items) for (const p of q.p) if (p[0] < 0 || p[0] > 100 || p[1] < 0 || p[1] > 100) ng(id, '枠の外の印', q.t, p.join()); }
for (const f of readdirSync(new URL('../wiki/maps/', import.meta.url))) if (f.endsWith('.webp') && !M[f.slice(0, -5)]) ng(f, 'は使われていない');
// CheatMenu の一覧と比べる
const cheat = read('js/dev/cheat.js'), g = cheat.slice(cheat.indexOf('GROUPS')), ids = new Set([...g.slice(0, g.indexOf('];')).matchAll(/'(level\w+|hub|manila|void|expcity|fantasy|frontrooms|gray|downrooms)'/g)].map(m => m[1]));
for (const i of ids) if (!by.has(i)) ng('Wiki に無い階層', i); for (const i of by.keys()) if (!ids.has(i)) ng('一覧に無い階層', i);
// 出口の表と比べる（The Void 行きは表の数に入っていない。「来た階層」へ戻る扉は level0 と書いている）
const no = new Map(L.map(l => [l.no.replace('Level 14 (OLD)', '以前の Level 14'), l])); let rows = 0;
for (const m of read('UNMADE_LEVELS_DETAIL.md').matchAll(/^\| ((?:Level|The|以前)[^|]*) \| [*\d]+ \| ([^|]*) \|/gm)) {
  const l = no.get(m[1].trim()); if (!l) { ng('表の階層が Wiki に無い', m[1]); continue; } rows++;
  const a = new Set(m[2].split('・').map(s => no.get(s.trim())?.id).filter(Boolean)), b = new Set(l.out.map(o => o.to).filter(t => typeof t === 'string' && t !== 'void' && !(l.id === 'level111' && t === 'level0')));
  for (const i of a) if (!b.has(i)) ng(l.id, '表にある出口が Wiki に無い', i); for (const i of b) if (!a.has(i)) ng(l.id, 'Wiki の出口が表に無い', i);
}
// 地図の印の行き先と、文章の出口
const flat = s => s.replace(/\s/g, ''), alias = { 'ZH338': 'level338', 'TheVoid': 'void' };
for (const [id, m] of Object.entries(M)) for (const q of m.items) {
  if (!q.t.includes('→')) continue; const to = q.t.split('→').pop(), l = by.get(m.lv);
  if (q.k === 'exit') for (const x of flat(to).matchAll(/Level14\(OLD\)|Level(?:ZH|\?\?\?)?-?[\d.]*η?|TheVoid|TheHub/g)) { const d = L.find(e => flat(e.no) === x[0])?.id || alias[x[0]]; if (d && !l.out.some(o => o.to === d)) ng(id, '印の行き先が文章に無い', q.t); }
  if (q.k === 'none') ng(id, 'まだ無い階層への印がある（ゲームにも出ない）', q.t); if (q.k === 'none') for (const x of flat(to).matchAll(/-?[\d.]+η?/g)) if (!l.out.some(o => o.to.none && flat(o.to.none).includes(x[0]))) ng(id, '未作成の印が文章に無い', q.t);
}
// 階層名は英語で書く
for (const l of L) if (/[ぁ-んァ-ヶ一-龠]/.test(l.no + l.name)) ng(l.id, '名前が英語でない', l.no, l.name);
// 載せない言葉
for (const f of ['wiki/levels.js', 'wiki/maps/maps.js', 'wiki/app.js', 'wiki/index.html']) for (const w of ['CheatMenu', 'チート', '合言葉', 'ADMIN', 'F9', '管理者', '虫', '蜘蛛', 'クモ', '蛾', '蜂', '蟻', '@gmail']) if (read(f).includes(w)) ng(f, '載せない言葉', w);

// 版番号がそろっているか（直すときは node tools/version.mjs 番号）。index.html に書いたファイルがあるか
const V = /const VERSION = '([^']+)/.exec(read('js/core/version.js'))[1], page = read('index.html'), wv = [...read('wiki/index.html').matchAll(/(?:src|href)="[\w/.-]+\.(?:js|css)(\?v=([\w.-]+))?"/g)];
if (!page.includes(`const BUILD = '${V}'`)) ng('index.html の BUILD が', V, 'でない'); if (wv.length < 4 || wv.some(m => m[2] !== V)) ng('wiki/index.html の ?v= が', V, 'でない');
if (/<(?:script|link)[^>]*(?:src|href)="(?:js|css)\//.test(page)) ng('index.html に、?v= の付かない読み込みがある（loadFiles の一覧に書く）');
for (const m of page.matchAll(/(?:^|')((?:js|css)\/[\w/.-]+)/gm)) if (!existsSync(new URL('../' + m[1], import.meta.url))) ng(m[1], 'が無い');

console.log(`階層 ${L.length}・地図 ${Object.keys(M).length}・出口 ${L.reduce((n, l) => n + l.out.length, 0)}・表と照合 ${rows}`);
console.log(bad.length ? bad.join('\n') : '問題なし'); process.exitCode = bad.length ? 1 : 0;
