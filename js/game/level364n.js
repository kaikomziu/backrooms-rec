// ---------- Level 364 η（19時の裏路地） ----------
// ・いつまでも19時の一本道の裏路地。扉には入らないほうがいい。
let level364n = null;

function enterLevel364n(how) {
  const w = level364n = buildLevel364n(levelSeed()); w.seed = lastSeed;
  bkEnter('level364n', w, 'LEVEL 364η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '19時の裏路地。扉があっても、開けないこと。' });
  Object.assign(bkL, { creep: 14 });
}
function updateLevel364n(dt) {
  const s = bkTick('level364n', dt); if (!s) return;
  const { L } = s;
  if ((L.creep -= dt) < 0) { L.creep = 20 + Math.random() * 16; doGlitch(.2); toast(['窓のひとつが、こちらを見た気がする。', '光る笑顔が、角の向こうに浮かんでいた。', '女の人の声が、扉の中から呼んでいる。'][Math.random() * 3 | 0], 3.5); }
  setPrompt(useLabel());
}
bkUses('level364n', {
  corner: bkAny('曲がり角を曲がる', ['Level 365 η'], '角の先は、同じようで違う路地だった。'),
  woman: bkAny('呼ばれた扉に入る', ['Level !', 'Level 254 η'], '手を引かれた。……扉が閉まる。'),
  camera: bkNote('写真を撮ろうとする', 'やめた。ここで撮ってはいけないと聞いた。'),
});
