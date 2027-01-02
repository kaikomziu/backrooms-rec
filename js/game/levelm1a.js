// ---------- Level -1（黒い扉の廊下） ----------
// ・白い壁に黒い扉が並ぶ、一本の廊下。遠くでピアノが鳴る。
let levelm1a = null;

function enterLevelm1a(how) {
  const w = levelm1a = buildLevelm1a(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm1a', w, 'LEVEL ELECTRIC LIGHT η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'ハム音が消えた。代わりに、遠くでピアノ。' });
  Object.assign(bkL, { pi: 2, sn: 2 });
}
function updateLevelm1a(dt) {
  const s = bkTick('levelm1a', dt); if (!s) return;
  const { L } = s;
  if ((L.pi -= dt) < 0) { L.pi = 2.4 + Math.random() * 2; blip([262, 311, 349, 392, 466][Math.random() * 5 | 0], 1.1, 'triangle', .022); } if (L.t > 30 && (L.sn -= dt) < 0) { L.sn = 7; doGlitch(.18); }
  setPrompt(useLabel());
}
bkUses('levelm1a', {
  d0: bkAny('黒い扉を開ける', ['Level 0', 'Level 2'], '扉の向こうで、あの低いうなりが戻った。'),
  d2: bkAny('別の黒い扉を開ける', ['Level -2', 'Level -2 η'], '扉の先は、ひどく暗かった。'),
  far: bkNote('廊下の奥を見る', '行き止まりに見えた。……近づくと、廊下は続いている。'),
});
