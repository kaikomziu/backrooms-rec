// ---------- Level 11 η（一服分の夜景） ----------
// ・夜の山頂の広場。焚火と、麓の町の明かり。手には見覚えのないタバコが 1 本。／ 出口：焚火のそばで吸い終える（42η）・林の中で吸い終える（7η）
let level11n = null;

function enterLevel11n(how) {
  const w = level11n = buildLevel11n(levelSeed()); w.seed = lastSeed;
  bkEnter('level11n', w, 'LEVEL 11η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '山頂の広場。焚火の向こうに、町の明かりが広がっている。ポケットに、タバコが 1 本。' });
  Object.assign(bkL, { woods: 5 });
}
function updateLevel11n(dt) {
  const s = bkTick('level11n', dt); if (!s) return;
  const { L } = s;
  const d = Math.hypot(s.x - 16, s.y - 15);
  if (d > 9) { if ((L.woods -= dt) < 0) { L.woods = 7 + Math.random() * 9; noiseHit(.25, 'lowpass', 500, 1, .08, .04); bkSay('woods' + (L.t / 30 | 0), '落ち葉を踏む音がした。……そちらを見ても、何もいない。', 4); } }
  if (d < 6 && Math.random() < dt * 3) noiseHit(.05, 'highpass', 2200, 1, .04, .02);
  setPrompt(useLabel());
}
bkUses('level11n', {
  fire: ['焚火のそばで吸う', () => bkGo('Level 42 η', 'タバコに火をつけると、焚火がふっと消えた。煙の向こうに、雪が見える。')],
  woods: ['林の中で吸う', () => bkGo('Level 7 η', '一服すると、木の間に錆びた車が見えた。')],
  view: bkNote('町の明かりを見る', '望遠鏡で覗くと、通りを歩く人がいる。……下りても、町には近づかない。', 5),
});
