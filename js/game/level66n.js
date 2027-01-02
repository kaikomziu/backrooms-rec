// ---------- Level 66η（現代式の古城） ----------
// ・改装された古城。休憩室の食料と水は尽きない。人のほかに生き物はいない
// ・入口：Level 6.1η・8η・-1η・23η ／ 出口：木のドア（23η）・「食堂」（6.1η）・エレベーターの地下（-1η）・手洗い（-2η）
let level66n = null;

function enterLevel66n(how) {
  const w = level66n = buildLevel66n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level66n', w, 'LEVEL 66η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '石のアーチが続く大広間。壁の灯りは、電気で光っている。' }); L.floor = 1;
}
function updateLevel66n(dt) {
  const s = bkTick('level66n', dt); if (!s) return; const { x, y } = s;
  if (x > 19 && y > 17) bkSay('restroom', 'ここは改装された休憩室だ。ソファと、冷蔵庫と、シャワーがある。');
  setPrompt(useLabel());
}
bkUses('level66n', {
  table: bkNote('長い食卓を調べる', '燭台の跡が残っている。何百年も使われてきた木だ。'),
  armor: bkNote('甲冑を見る', '中は空っぽだ。よく磨かれている。'),
  bed: bkNote('古い寝台で休む', '硬いが、よく眠れそうだ。'),
  hall: bkNote('集会所の長いすを見る', '誰かが置き忘れた手帳に「住むことにした」と書いてある。'),
  stair: ['石の階段を上る', (s, L) => { L.floor++; toast(`${L.floor} 階に出た。同じような広間が、また広がっている。`, 4); doGlitch(.2); }],
  sofa: bkNote('ソファに座る', '体が沈む。安全な場所だと、はっきり分かる。'),
  food: bkTake('冷蔵庫を開ける', ['サンドイッチ', '温かいスープ', 'アーモンドウォーター', '果物'], i => `${i}を食べた。`),
  toilet: ['手洗いを使う', () => { if (Math.random() < .15 && l20Has('Level -2 η')) bkGo('Level -2 η', '床の感触が、急に無くなった。'); else toast('いつでも清潔だ。タンクの水は、減らない。', 4); }],
  shower: bkNote('シャワーを浴びる', '熱いお湯が、いくらでも出る。'),
  rest: bkNote('ベッドで眠る', '久しぶりに、ぐっすり眠った。'),
  lift: ['エレベーターに乗る', (s, L) => ask(['上の階へ', '地下へ', 'やめる'], 'エレベーター', 'どこへ行きますか？　（1〜36 階）').then(i => { talkClose(); if (bkL !== L) return;
    if (i === 0) { L.floor = 2 + Math.random() * 35 | 0; fadeTo(1, .6); setTimeout(() => { if (bkL === L) { fadeTo(0, 1); toast(`${L.floor} 階。降りると、見覚えのある造りだ。`, 4); } }, 900); }
    else if (i === 1) { if (l20Has('Level -1 η')) bkGo('Level -1 η', 'エレベーターは、下へ、下へと降りていく。'); else toast('地下のボタンは、押しても光らない。', 3.5); } })],
  wooddoor: bkDoor('小綺麗な木のドアを開ける', 'Level 23 η', '扉の先は、静かな礼拝堂だった。'),
  dining: bkDoor('「食堂」のドアを開ける', 'Level 6.1 η', '扉を開けると、料理の匂いがあふれてきた。'),
});
