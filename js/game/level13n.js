// ---------- Level 13η（山の民） ----------
// ・雪の山にかこまれた高原。遊牧のテントと石の家。人びとは開かれていて親しげ
// ・入口：Level 8η・5η・6.1η・17η ／ 出口：洞窟（8）・廃墟に長居（5η）・石の門（-753η・420η・966η）・夜の紅葉（17η）
let level13n = null;

function enterLevel13n(how) {
  const w = level13n = buildLevel13n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level13n', w, 'LEVEL 13η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '乾いた風。雪をかぶった山なみの下で、羊の鈴が鳴っている。' }); L.ruin = 0; L.leaf = 0;
}
function updateLevel13n(dt) {
  const s = bkTick('level13n', dt); if (!s) return; const { L, x, y } = s;
  if (x > 18.6 && x < 23 && y > 21.6 && y < 26) { bkSay('ruin', '崩れた石積みの跡。風をよけて、しばらく過ごせそうだ。'); L.ruin += dt; if (L.ruin > 60 && !L.busy) { L.ruin = 0; bkGo('Level 5 η', '何日も過ぎた気がする。壁の向こうは、知らない廊下だった。'); } } else L.ruin = 0;
  if (x < 11 && y > 22) { bkSay('leaf', '紅葉の林だ。このまま奥へ行くと、日が暮れそうだ。'); L.leaf += dt; lightLevel = Math.max(.5, 1 - L.leaf * .02); if (L.leaf > 30 && !L.busy) { const to = ['Level 16 η', 'Level 17 η'].filter(n => l20Has(n)); L.leaf = 0; bkGo(to[Math.random() * to.length | 0], '気づくと、あたりは夜の森だった。'); } } else { L.leaf = 0; lightLevel = 1; }
  if ((L.drip -= dt) < 0) { L.drip = 3 + Math.random() * 5; blip(1300 + Math.random() * 400, .12, 'sine', .02); }
  setPrompt(useLabel());
}
bkUses('level13n', {
  talk: bkTalk(['聞いたことのない言葉だが、笑顔でお茶をすすめてくれた。', '「おじさん」と呼ばれる誰かの話を、うれしそうにしてくれた。', '山の向こうを指さして、道を教えてくれているようだ。', 'なつめやしの実を、ひと握り分けてくれた。']),
  hearth: bkTake('かまどのそばのものを食べる', ['焼きたての平たいパン', '干した果物', '羊の乳のチーズ'], i => `${i}を分けてもらった。`),
  smith: bkNote('小さな炉を見る', '鉱石を溶かす炉だ。道具は、思ったより新しい。'),
  field: bkNote('畑を眺める', '麦と、綿と、たばこの葉。風で波が立っている。'),
  sheep: bkNote('羊をなでる', '温かくて、少し脂の手ざわりがした。'),
  ruin: bkNote('石積みを調べる', 'ずっと昔の、家の跡らしい。'),
  cave: bkDoor('洞窟へ入る', 'Level 8', '奥へ進むと、岩の壁がぬれて光りはじめた。'),
  house: bkDoor('青い扉を開ける', 'Level 420.1 η', '扉の先は、知らない町の匂いがした。'),
  g753: bkDoor('石の門をくぐる', 'Level -753 η', '光の膜を抜けると、石の列柱が並んでいた。'),
  g420: bkDoor('石の門をくぐる', 'Level 420 η', '光の膜を抜けると、草の匂いがした。'),
  g966: bkDoor('石の門をくぐる', 'Level 966 η', '光の膜を抜けると、板張りの廊下だった。'),
});
