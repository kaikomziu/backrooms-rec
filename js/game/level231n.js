// ---------- Level 23.1η（BackRooms寺院） ----------
// ・Level 23η と同じ性質を持つ寺院。居ると心が静まる
// ・入口：Level 8η・5η ／ 出口：山門（118）・宿坊の通路（178η）・道場（519η）・石の通路（66η）・瞑想（3645η）・光の門（420η）
let level231n = null;

function enterLevel231n(how) {
  const w = level231n = buildLevel231n(levelSeed()); w.seed = lastSeed;
  bkEnter('level231n', w, 'LEVEL 23.1η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '線香の匂い。本堂の奥で、大きな仏像が静かに光っている。' });
}
function updateLevel231n(dt) {
  const s = bkTick('level231n', dt); if (!s) return; const { L, x, y } = s;
  if (x < 9 && y < 8) bkSay('lib', '経蔵だ。部屋ごとに、違う言葉の経典が並んでいる。');
  if ((L.drip -= dt) < 0) { L.drip = 9 + Math.random() * 9; blip(196, 3, 'sine', .035); blip(392, 2.2, 'sine', .012); }
  setPrompt(useLabel());
}
bkUses('level231n', {
  altar: bkNote('手を合わせる', 'しばらく目を閉じていた。波立っていた心が、静まった。'),
  cushion: ['座布団に座る', (s, L) => { cam.h = .4; setTimeout(() => { if (bkL === L) cam.h = .5; }, 4000); glitch = 0; toast('呼吸を数えた。考えが、はっきりしていく。', 5); }],
  sutra: bkNote('経典を開く', '読めない文字が、整った行で並んでいる。持ち出しても、また戻るそうだ。'),
  study: bkNote('法堂を見る', '数百人ぶんの座布団が、重ねて置いてある。'),
  infirm: bkNote('医務室で手当てする', '薬と包帯は、いつも補充されている。'),
  sleep: bkNote('宿坊で休む', '布団は干したての匂いがした。'),
  kitchen: bkTake('庫裏でお膳をいただく', ['白いご飯と味噌汁', '漬物', '蒸したまんじゅう'], i => `${i}をいただいた。`),
  talk: bkTalk(['「急ぐことはありません」', '「信じるものが違う方は、よく似た別の場所に着きます」', '「石の通路は、古いお城に通じています」']),
  zen: ['森を思い浮かべて瞑想する', () => bkGo('Level 3645 η', '目を閉じて、森を思い浮かべた。……鳥の声がした。')],
  sanmon: bkDoor('山門をくぐる', 'Level 118', '石段の先に、別の寺の屋根が見えた。'),
  lodge: bkDoor('宿坊の通路を進む', 'Level 178 η', '廊下の先に、宿の帳場があった。'),
  dojo: bkDoor('「道場」の戸を開ける', 'Level 519 η', '磨かれた板の匂いがした。'),
  stone: bkDoor('石造りの通路を進む', 'Level 66 η', '足音が、石の壁に長く響いた。'),
  g420: bkDoor('光の門をくぐる', 'Level 420 η', '光の膜を抜けると、草の匂いがした。'),
});
