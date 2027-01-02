// ---------- Level 294 η（終わらない駐車場） ----------
// ・平面と立体と地下の駐車場が混ざりあう。霧の中に街灯が立つ。
let level294n = null;

function enterLevel294n(how) {
  const w = level294n = buildLevel294n(levelSeed()); w.seed = lastSeed;
  bkEnter('level294n', w, 'LEVEL 294η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白い霧の駐車場。遠くで、クラクションが一度鳴った。' });
  Object.assign(bkL, { horn: 10 });
}
function updateLevel294n(dt) {
  const s = bkTick('level294n', dt); if (!s) return;
  const { L } = s;
  if ((L.horn -= dt) < 0) { L.horn = 18 + Math.random() * 16; blip(220, .6, 'sawtooth', .02); }
  setPrompt(useLabel());
}
bkUses('level294n', {
  flat: bkAny('平面駐車場の出口を出る', ['Level 11', 'Level 9'], '料金所を抜けると、道が変わっていた。'),
  under: bkAny('地下駐車場の出口を出る', ['Level 1'], '坂を抜けると、コンクリートの広間だった。'),
  office: bkAny('オフィスビルに入る', ['Level 4', 'Level 251 η'], '自動ドアの先は、静かなオフィスだった。'),
  gap: bkAny('空間の狭間に足を入れる', ['The Void', 'Level 295 η'], '足元が、抜けた。'),
  car: bkNote('車の中をのぞく', 'エンジンは冷えている。さっき音がしたのは、どの車だ。'),
});
