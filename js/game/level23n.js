// ---------- Level 23η（BackRoom教会） ----------
// ・礼拝堂と、図書室や医務室のある静かな教会。居ると心が落ち着く
// ・入口：Level 6η・107η・5η・8η ／ 出口：調理場（6.1η）・「道場」（519η）・瞑想（3645η）・石の通路（66η）・伝道師室・「Level Fun」の扉
let level23n = null;

function enterLevel23n(how) {
  const w = level23n = buildLevel23n(levelSeed()); w.seed = lastSeed;
  bkEnter('level23n', w, 'LEVEL 23η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '高い窓から、白い日ざしが差している。静かで、温かい礼拝堂だ。' });
}
function updateLevel23n(dt) {
  const s = bkTick('level23n', dt); if (!s) return; const { L, x, y } = s;
  if (x < 9 && y < 8) bkSay('lib', '言語ごとに分けられた本棚が並んでいる。');
  if (x > 9 && x < 22 && y < 5) bkSay('front', '段の上には、花と、ろうそくと、古い木の十字架。');
  if ((L.drip -= dt) < 0) { L.drip = 7 + Math.random() * 8; for (let i = 0; i < 3; i++) setTimeout(() => blip([392, 494, 587][i], 1.4, 'sine', .016), i * 420); }
  setPrompt(useLabel());
}
bkUses('level23n', {
  to23x3n: bkAny('石段の先の社へ進む', ['Level 23.3 η'], '石段を上ると、別の社に出た。'),
  altar: bkNote('祭壇の前に立つ', 'ろうそくの火が、まっすぐ立っている。胸のつかえが、少し取れた。'),
  lectern: bkNote('講壇の本を開く', '開いたままの頁に、短い祈りの言葉が書かれている。'),
  pew: ['長いすに座る', (s, L) => { cam.h = .4; setTimeout(() => { if (bkL === L) cam.h = .5; }, 4000); glitch = 0; toast('しばらく座っていた。恐ろしかったことが、遠い出来事に思える。', 5); }],
  library: bkNote('本棚を調べる', ['知っている言語の棚もある。背表紙は、どれも大切に扱われている。', '分厚い聖書と、手書きの記録帳。']),
  meet: bkNote('会議室の机を見る', '次の集まりの予定が、紙に書き残されている。'),
  infirm: bkNote('医務室で手当てする', '薬箱は、きちんと補充されていた。小さな傷に布を巻いた。'),
  kids: bkNote('積み木を見る', '色とりどりの積み木が、途中まで積まれている。'),
  wc: bkNote('手を洗う', '清潔な水が出た。'),
  kitchen: bkTake('冷蔵庫を開ける', ['パン', '果物の缶詰', 'アーモンドウォーター', 'クッキー'], i => `${i}が入っていた。いくら取っても、また増えるらしい。`),
  talk: bkTalk(['「ここでは、急がなくて大丈夫ですよ」', '「信じるものが違っても、よく似た場所に着くそうです」', '「調理場の奥の扉は、ときどき食堂につながります」']),
  buffet: bkDoor('調理場の扉を開ける', 'Level 6.1 η', '扉の向こうは、料理の匂いでいっぱいだった。'),
  dojo: bkDoor('「道場」の扉を開ける', 'Level 519 η', '磨かれた板の匂いがした。'),
  zen: ['瞑想する', () => bkGo('Level 3645 η', '目を閉じて、森を思い浮かべた。……鳥の声がした。')],
  stone: bkDoor('石造りの通路を進む', 'Level 66 η', '足音が、石の壁に長く響いた。'),
  preacher: ['「伝道師室」の扉を開ける', () => bkGo(l20Has('Level 203.1 η') && Math.random() < .8 ? 'Level 203.1 η' : 'Level 203 η', '扉の向こうは、別の場所だった。')],
  fun: bkDoor('「Level Fun」の扉を開ける', 'Level Fun', '扉を開けると、色紙の飾りが揺れていた。'),
  stair: ['階段を上る', () => toast('上の階の扉は、鍵がかかっている。', 3.5)],
});
