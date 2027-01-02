// ---------- Level 966η（東欧の長屋） ----------
// ・窓の無い長屋の廊下と部屋が、どこまでもつながる。生き物はいない。食料や道具はまた増える
// ・入口：Level 8η・64η・6.1η・178η・-753η・519η ／ 出口：廊下の扉（9・11・420η・64η・8η・-753η・519η・450）
let level966n = null;

function enterLevel966n(how) {
  const w = level966n = buildLevel966n(levelSeed()); w.seed = lastSeed;
  bkEnter('level966n', w, 'LEVEL 966η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '板張りの廊下に、暖かい明かりがともっている。窓は、1 つも無い。' });
}
function updateLevel966n(dt) {
  const s = bkTick('level966n', dt); if (!s) return; const { L, x, y } = s;
  const u = x < 15 ? 0 : 1, v = y < 15 ? 0 : 1, inRoom = x > 3 && y > 3 && !(x > 15 && x < 18) && !(y > 15 && y < 18);
  if (inRoom && !u && !v) bkSay('living', '整った部屋だ。たった今まで、誰かがいたように見える。');
  if (inRoom && u && !v) bkSay('work', '本と、台所と、物置。どの扉も、少し開いている。');
  if ((L.drip -= dt) < 0) { L.drip = 5 + Math.random() * 7; noiseHit(.08, 'lowpass', 260, 2, .06, .005); }   // どこかの床のきしみ
  setPrompt(useLabel());
}
bkUses('level966n', {
  bed: bkNote('ベッドで少し休む', 'シーツは洗いたてのにおいがする。少し横になった。'),
  closet: ['クローゼットを開ける', (s, L) => toast(['掃除道具と、畳んだ服が入っている。', '冷たい空気が流れてくる。……奥は暗い。閉めた。'][Math.random() * 2 | 0], 4.5)],
  tv: bkNote('テレビをつける', '知らない言葉の天気予報が流れている。'),
  food: bkTake('食卓のものを食べる', ['温かいスープ', '黒いパン', '漬けた野菜', 'りんごの焼き菓子'], i => `${i}を食べた。体が温まる。`),
  fridge: bkTake('冷蔵庫を開ける', ['アーモンドウォーターの瓶', '燻した肉', 'チーズ', '瓶詰めの果物'], i => `${i}が入っていた。`),
  cup: bkNote('古いコップをのぞく', '飲み干しても、いつのまにか、また満たされている。'),
  bin: bkNote('ゴミ箱を開ける', '中には、封を切っていない品が入っていた。'),
  book: ['本を読む', () => { if (Math.random() < .25 && l20Has('Level 420 η')) bkGo('Level 420 η', '古い言葉の本を読んでいるうちに、草の匂いがしてきた。'); else toast('古い言葉の本だ。文字の形を、指でなぞった。', 4); }],
  stove: bkNote('暖炉に手をかざす', '緑のタイルは、ほんのり温かい。'),
  toilet: bkNote('手を洗う', 'いつでも清潔に保たれている。'),
  stair: ['鉄の階段を上る', (s, L) => { L.floor = (L.floor || 1) + 1; bkL.busy = true; state = 'transition'; fadeTo(1, .8); const me = bkL; setTimeout(() => { if (bkL !== me) return; placePlayer({ x: BK_P + 24.4, y: BK_P + 19, a: Math.PI }); fadeTo(0, 1.2); me.busy = false; state = 'game'; toast(`上の階に出た。同じような部屋が、また続いている。（${me.floor} 階ぶん）`, 4.5); }, 900); }],
  exit9: bkDoor('「出口」の扉を開ける', 'Level 9', '扉の先は、冷たい空気の、暗い道だった。'),
  exit11: bkDoor('「出口」の扉を開ける', 'Level 11', '扉を開けると、昼の街の音がした。'),
  green: bkDoor('緑色の扉を開ける', 'Level 420 η', '扉の向こうから、草原の風が吹いてきた。'),
  metal: bkDoor('重い金属の扉を開ける', 'Level 64 η', '扉が、重い音を立てて閉まった。'),
  concrete: bkDoor('コンクリートの通路へ進む', 'Level 8 η', '壁紙が途切れ、むき出しのコンクリートになった。'),
  marble: bkDoor('大理石の扉を開ける', 'Level -753 η', '磨かれた石の廊下が、まっすぐ続いていた。'),
  neon: bkDoor('光の漏れる扉を開ける', 'Level 450', '色とりどりの光が、目に飛びこんできた。'),
  dojo: bkDoor('「道場」の扉を開ける', 'Level 519 η', '畳と、松やにの匂いがした。'),
});
