// ============================================================
//  新しい階層のひな形を作り、必要な所へ全部登録する
//    node tools/new-level.mjs level72 "Level 72" "地下倉庫"
//    1 つめ：コードの中の名前（level で始まる半角の小文字と数字。η の階層は level72n）
//    2 つめ：表示する階層名（η の階層は "Level 72η"）
//    3 つめ：日本語の呼び名
//  作るもの：js/world/<名前>map.js（地形）・js/game/<名前>.js（動き）
//  使い方のくわしい説明は LEVEL_GUIDE.md
//  1 か所でも書き込む場所が見つからないときは、何も変えずに止まる
// ============================================================
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const [id, name0, ja] = process.argv.slice(2), name = name0?.trim().replace(/\s*[ηΗ]$/, 'η'), at = p => new URL('../' + p, import.meta.url), read = p => readFileSync(at(p), 'utf8');
const stop = m => { console.error('中止：' + m + '\n（何も変えていません）'); process.exit(1); };
if (!id || !name || !ja) stop('node tools/new-level.mjs level72 "Level 72" "地下倉庫" の形で書く');
if (!/^level[a-z0-9]+$/.test(id)) stop('1 つめは、level で始まる半角の小文字と数字だけ');
if (/['"`\\<>$\r\n]/.test(name + ja)) stop('名前に、引用符・記号（\' " ` \\ < > $）は使えない');
const CAP = id[0].toUpperCase() + id.slice(1), label = name.toUpperCase().replace(/Η/g, 'η'), short = name.replace(/^Level\s+/i, ''), pre = 'v' + id.slice(5), up = id.toUpperCase();
if (readdirSync(at('js/world/')).some(f => new RegExp(`\\b${pre}(Tex|L|Pic)\\b`).test(read('js/world/' + f)))) stop(`短い名前「${pre}」が、ほかの階層と重なっている。1 つめの名前を変える`);
const mapF = `js/world/${id}map.js`, gameF = `js/game/${id}.js`;
if (existsSync(at(mapF)) || existsSync(at(gameF))) stop(id + ' のファイルは、もうある');
if (read('js/game/scene.js').includes(`${id}: '`) || read('js/game/scene.js').includes(`: '${label}'`)) stop(`${id} か「${label}」は、もう登録されている`);

const out = new Map(), edit = (p, find, put) => {
  const s = out.get(p) ?? read(p), n = s.split(find).length - 1; if (n !== 1) stop(`${p} の中で、書き込む場所「${find.trim().slice(0, 50)}」が ${n} 個見つかった`);
  const nl = s.includes('\r\n') ? '\r\n' : '\n'; out.set(p, s.replace(find, () => put(find).replace(/\r?\n/g, nl)));
};
const before = t => f => t + f, after = t => f => f + t;
edit('index.html', 'js/net/backend.js', before(`${mapF}\n${gameF}\n`));                                                    // 読み込み
edit('js/main.js', "  else if (scene === 'level111')", before(`  else if (scene === '${id}') update${CAP}(dt);\n`));             // 毎フレームの処理
edit('js/game/scene.js', 'const LEVEL_LABEL = { ', after(`${id}: '${label}', `));                                             // 階層の名前（続きから・行き先の判定）
edit('js/game/scene.js', "    else if (s.level === 'level111')", before(`    else if (s.level === '${id}') { animFn = null; setPrompt(''); enter${CAP}('rewind'); }\n`));
edit('js/net/multiplayer.js', 'const MP_WORLDS = { ', after(`${id}: () => ${id}, `));                                         // マルチプレイ
edit('js/net/multiplayer.js', 'const MP_LABEL = { ', after(`${id}: '${label}', `));
edit('js/net/multiplayer.js', "['enterDownrooms', ", after(`'enter${CAP}', `));
edit('js/net/multiplayer.js', "  } else if (m.key === 'level111') {", before(`  } else if (m.key === '${id}') {\n    forcedSeed = m.seed; enter${CAP}('dev');\n`));
edit('js/audio/space.js', 'const SPACE_WET = { ', after(`${id}: .4, `));                                                      // 音の響き（0〜1.3）
edit('js/dev/console.js', "        'dev.level111()':", before(`        'dev.${id}()': '${name}（${ja}）に直接行く',\n`));            // 開発用
edit('js/dev/console.js', '    level111() {', before(`    ${id}() { quickStart(); animFn = null; setPrompt(''); enter${CAP}('dev'); log('${name} へ'); },\n`));
edit('js/dev/cheat.js', "    ['そのほかの階層', [\n".replace('\n', read('js/dev/cheat.js').includes('\r\n') ? '\r\n' : '\n'), after(`      ['${short}', '${ja}', () => dev.${id}(), '${id}'],\n`));
const fill = f => read('tools/level-template/' + f).replaceAll('__ID__', id).replaceAll('__CAP__', CAP).replaceAll('__UP__', up).replaceAll('__PRE__', pre).replaceAll('__NAME__', name).replaceAll('__LABEL__', label).replaceAll('__JA__', ja);
out.set(mapF, fill('map.js')); out.set(gameF, fill('game.js'));
for (const [p, s] of out) writeFileSync(at(p), s);
console.log(`${name}（${ja}）を作りました。\n  地形：${mapF}\n  動き：${gameF}\n書き込んだ所：\n  ${[...out.keys()].join('\n  ')}\n\n次にすること：サーバーを動かし（python -m http.server 8803）、http://localhost:8803/ を開いて、コンソールで dev.${id}()`);
