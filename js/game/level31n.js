// ---------- Level 31 η（観光地の遊園地） ----------
// ・電気も食料もある、観光地として知られる遊園地。
let level31n = null;

function enterLevel31n(how) {
  const w = level31n = buildLevel31n(levelSeed()); w.seed = lastSeed;
  bkEnter('level31n', w, 'LEVEL 31η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '明るい遊園地。どこかで音楽が鳴っている。食べ物の匂いもする。' });
  Object.assign(bkL, { tune: 4 });
}
function updateLevel31n(dt) {
  const s = bkTick('level31n', dt); if (!s) return;
  const { L } = s;
  if ((L.tune -= dt) < 0) { L.tune = 16; [523, 659, 784, 659, 880].forEach((f, i) => setTimeout(() => blip(f, .2, 'triangle', .025), i * 220)); }
  setPrompt(useLabel());
}
bkUses('level31n', {
  to109n: bkAny('日が暮れるまで遊ぶ', ['Level 109 η'], '気づくと空は茜色で、客は誰もいなかった。'),
  pool: bkAny('プールのスライダーで遊ぶ', ['Level 37.5', 'Level 37'], '滑り降りた先は、白いタイルの水だった。'),
  kart: bkAny('ゴーカートに何度も乗る', ['Level 278'], '何周目かで、コースが消えた。'),
  mirror: bkAny('鏡の館に入る', ['Level 308', 'Level 49 η'], '鏡の間を抜けると、暗い部屋だった。'),
  tenant: bkAny('奥のテナントに入る', ['Level 455'], '店の奥は、別の場所だった。'),
  hotel: bkAny('園内のホテルに入る', ['Level 1.5 η'], 'ロビーの階段を下りると、地下だった。'),
  resto: bkAny('園内のレストランに入る', ['Level 6.1 η'], '料理の匂いの中へ出た。'),
  manhole: bkAny('マンホールを開ける', ['Level 8 η'], 'はしごを下りた。'),
  wheel: bkNote('観覧車を見上げる', '壊されたはずの施設まで、ここでは動いているという。'),
  crepe: bkTake('屋台で食べ物をもらう', ['クレープ', 'ポップコーン', 'ソーダ'], i => `${i}を受け取った。`, 45),
});
