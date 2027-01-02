// ---------- Level Fog η（この道） ----------
// ・霧に包まれた道路。ただ歩き続ける。
let levelfog = null;

function enterLevelfog(how) {
  const w = levelfog = buildLevelfog(levelSeed()); w.seed = lastSeed;
  bkEnter('levelfog', w, 'LEVEL FOG η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '数歩先しか見えない。お腹が、いつもより早く減る。' });
  Object.assign(bkL, {  });
}
function updateLevelfog(dt) {
  const s = bkTick('levelfog', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelfog', {
  walk: bkAny('ひたすら道を歩く', ['Level ??? η'], '霧が晴れると、遠くに観覧車が見えた。'),
  can: bkNote('車の中を探す', '缶詰が一つ。ありがたくもらう。'),
});
