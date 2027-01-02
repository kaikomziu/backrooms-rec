// ---------- Level 16η（紅葉の渓谷） ----------
// ・ずっと昼の、秋の渓谷。川の水は飲める。敵はいない
// ・入口：Level 8η・14η・13η・178η ／ 出口：サザンカ（178η）・小屋（6.1η）・岩肌（13η）・滝の裏（17η）・鮮やかな紅葉（543η）
let level16n = null;

function enterLevel16n(how) {
  const w = level16n = buildLevel16n(levelSeed()); w.seed = lastSeed;
  bkEnter('level16n', w, 'LEVEL 16η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '川の音。見渡すかぎり、赤と橙の葉が揺れている。' });
}
function updateLevel16n(dt) {
  const s = bkTick('level16n', dt); if (!s) return; const { L, y } = s;
  if (y > 12 && y < 17) bkSay('river', '川は浅い。足首まで、冷たい水が来る。');
  if ((L.drip -= dt) < 0) { L.drip = 1.2; noiseHit(1.4, 'lowpass', 700, .6, .018 * Math.max(.3, 1 - Math.abs(y - 14.5) / 14), .5); if (Math.random() < .06) for (let i = 0; i < 3; i++) setTimeout(() => bkL === L && blip(1800 + Math.random() * 600, .1, 'sine', .014), i * 160); }
  setPrompt(useLabel());
}
bkUses('level16n', {
  river: bkNote('川の水を飲む', '澄んでいて、冷たい。喉の渇きが消えた。'),
  tree: bkNote('ひときわ赤い紅葉を見上げる', '幹から甘い匂いの樹液が出ている。少しだけ、なめた。'),
  bright: bkDoor('鮮やかな紅葉の奥へ進む', 'Level 543 η', '赤がどんどん濃くなって、視界を埋めた。'),
  sazanka: bkDoor('サザンカの茂みに飛びこむ', 'Level 178 η', '花びらに包まれて、抜けた先は宿の庭だった。'),
  hut: bkDoor('小屋に入る', 'Level 6.1 η', '小屋の中は、外から見たよりずっと広い食堂だった。'),
  rock: bkDoor('露出した岩肌を登る', 'Level 13 η', '登りきると日が暮れていて、雪山が月に光っていた。'),
  falls: bkDoor('滝の裏をくぐる', 'Level 17 η', '水の幕の向こうは、夜の森だった。'),
});
