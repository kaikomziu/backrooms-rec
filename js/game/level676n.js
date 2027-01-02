// ---------- Level 676 η（古書店） ----------
// ・通路に畳の敷かれた、入り組んだ古い書店。
let level676n = null;

function enterLevel676n(how) {
  const w = level676n = buildLevel676n(levelSeed()); w.seed = lastSeed;
  bkEnter('level676n', w, 'LEVEL 676η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '紙と埃の匂い。畳の通路の両側に、本棚が高くそびえている。' });
  Object.assign(bkL, {  });
}
function updateLevel676n(dt) {
  const s = bkTick('level676n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level676n', {
  page: bkAny('行きたい所のページを探す', ['Level 11.111 η', 'Level 420 η', 'Level 901 η', 'Level 28 η', 'Level 4 η'], 'ページを開くと、その景色の中にいた。'),
  close: bkAny('閉店の後も居残る', ['Level 26 η'], '「閉店です」。気づくと、暗い黒鉛の通りに立っていた。'),
  shelf: bkAny('本棚をすり抜ける', ['Level 1986 η'], '本の背の間を抜けた。'),
  yowa: bkAny('「よわがいめ」という本を読む', ['Level -24 η'], '鐘の音がして、視界が暗くなった。'),
  owner: bkNote('店主に話しかける', '「ごゆっくり」。顔を上げずに、帳面をつけている。'),
  book: bkTake('本を手に取る', ['旅の随筆', '植物の図鑑', '読めない文字の詩集'], i => `${i}を少し読んだ。`, 45),
});
