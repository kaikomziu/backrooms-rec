// ---------- Level 40 η（刑務所） ----------
// ・コンクリートと鉄の刑務所。看守のような人影は、丁寧に接すること。
let level40n = null;

function enterLevel40n(how) {
  const w = level40n = buildLevel40n(levelSeed()); w.seed = lastSeed;
  bkEnter('level40n', w, 'LEVEL 40 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '鉄の匂い。遠くで、靴音が規則正しく響く。' });
  Object.assign(bkL, {  });
}
function updateLevel40n(dt) {
  const s = bkTick('level40n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level40n', {
  lock: bkAny('厳重な扉が開くのを待つ', ['Level 40.1 η', 'Level 1.5 η'], '鍵の開く音がして、背中を押された。'),
  radio: bkNote('通信機をいじる', '途切れ途切れに、誰かの書き込みが流れる。「出口はまだ見つからない」'),
});
