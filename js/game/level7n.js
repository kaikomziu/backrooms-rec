// ---------- Level 7 η（ジャンクヤード） ----------
// ・針葉樹の森の中の廃品置き場と、動かない工場。中心ほど安全。／ 出口：放棄された車（8η）・「←ROJAVA」の看板（13η）・ファストフードの看板の建物（6.1η）
let level7n = null;

function enterLevel7n(how) {
  const w = level7n = buildLevel7n(levelSeed()); w.seed = lastSeed;
  bkEnter('level7n', w, 'LEVEL 7η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '針葉樹の森の中の廃品置き場。何年も動いていない工場がある。' });
  Object.assign(bkL, { woods: 3 });
}
function updateLevel7n(dt) {
  const s = bkTick('level7n', dt); if (!s) return;
  const { L } = s;
  const d = Math.hypot(s.x - 16, s.y - 16);
  if (d > 12.5 && (L.woods -= dt) < 0) { L.woods = 8 + Math.random() * 8; noiseHit(.3, 'lowpass', 400, 1, .12, .05); toast('工場から離れすぎた。木の間で、片側だけの人影が動いた気がする。', 4); }
  setPrompt(useLabel());
}
bkUses('level7n', {
  car: bkDoor('放棄された車の中に入る', 'Level 8 η', '後部座席の奥が、地下へ続いていた。'), rojava: bkDoor('「←ROJAVA」の看板に従って進む', 'Level 13 η', '矢印の先で、森が唐突に終わった。'), burger: bkDoor('看板の建物に入る', 'Level 6.1 η', '自動ドアが開くと、地上 4 階の窓際だった。'),
  plant: bkNote('工場の中を調べる', '電気だけは通っている。スイッチには触らないでおく。'), deep: bkNote('森の奥を見る', 'これ以上離れないほうがいい。'),
});
