// ---------- Level 128 η（ひらがなの商店街） ----------
// ・昔ながらの商店街。看板の文字が、ぜんぶひらがなになっている。
let level128n = null;

function enterLevel128n(how) {
  const w = level128n = buildLevel128n(levelSeed()); w.seed = lastSeed;
  bkEnter('level128n', w, 'LEVEL 128η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'むしあつい ひる。かんばんは ぜんぶ ひらがな。' });
  Object.assign(bkL, { sp: 9 });
}
function updateLevel128n(dt) {
  const s = bkTick('level128n', dt); if (!s) return;
  const { L } = s;
  if ((L.sp -= dt) < 0) { L.sp = 26; for (let i = 0; i < 6; i++) setTimeout(() => blip(300 + Math.random() * 200, .18, 'square', .018), i * 220); toast('スピーカー：「きょうも　まちは　へいわ　です」', 4); }
  setPrompt(useLabel());
}
bkUses('level128n', {
  town: bkAny('あたらしい　まちへ　はいる', ['Level 11'], 'かんじの　かんばんが　みえた。'),
  heckle: bkAny('スピーカーの演説にやじを飛ばす', ['Level 30 η'], '放送が止まった。次の瞬間、足元が抜けた。'),
  sign: bkNote('かんばんを よむ', ['「のる　ばしょ」……駅のことらしい。', '「さかな　うる」', '「ほん　よむ　かう」']),
  ramune: bkTake('みせの　ラムネを　とる', ['ラムネ'], i => `${i}をのんだ。つめたい。`, 45),
});
