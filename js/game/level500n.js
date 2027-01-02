// ---------- Level 500 η（青い団地） ----------
// ・青みがかった曇り空の下、団地と小さな公園がどこまでも続く。
let level500n = null;

function enterLevel500n(how) {
  const w = level500n = buildLevel500n(levelSeed()); w.seed = lastSeed;
  bkEnter('level500n', w, 'LEVEL 500η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '青い曇り空。風の音しかしない。なぜか、ひどく懐かしい。' });
  Object.assign(bkL, {  });
}
function updateLevel500n(dt) {
  const s = bkTick('level500n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * .25) noiseHit(1.8, 'bandpass', 500, .4, .06, .4);
  setPrompt(useLabel());
}
bkUses('level500n', {
  toilet: bkAny('公衆トイレに入る', ['Level 62 η'], '個室の扉を開けると、違う場所だった。'),
  park: bkAny('公園を歩き回る', ['Level 501 η'], '遊具の間を抜けると、別の団地だった。'),
  room: bkAny('団地の一室に入る', ['Level 0', 'Level 61 η', 'Level 75 η'], '玄関の先は、部屋ではなかった。'),
  bench: bkNote('ベンチに座る', '帰りたい場所を思い出す。……どこだったろう。'),
});
