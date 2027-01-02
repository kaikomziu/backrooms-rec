// ---------- Level 723η（暗闇と灯り） ----------
// ・灯りの外にいると、体が黒ずんでいく。街灯の下にいれば、元に戻る。遠くの人影は、近づくと消える
// ・入口：Level 3008η・8η・9 ／ 出口：街灯の下で眠る（11）・黒い金属の扉（999）
let level723n = null;

function enterLevel723n(how) {
  const w = level723n = buildLevel723n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level723n', w, 'LEVEL 723η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '真っ暗だ。寒い。灯りの外から、見られている気がする。' }); L.dark = 0; L.warn = 0;
}
function updateLevel723n(dt) {
  const s = bkTick('level723n', dt); if (!s) return; const { L, x, y } = s;
  const near = L723_LIGHTS.some(([a, b]) => { const dx = ((x - a) % 32 + 48) % 32 - 16, dy = ((y - b) % 32 + 48) % 32 - 16; return Math.hypot(dx, dy) < 3; });
  L.dark = Math.max(0, L.dark + (near ? -dt * 5 : dt));
  const stage = L.dark > 60 ? 3 : L.dark > 35 ? 2 : L.dark > 15 ? 1 : 0;
  if (stage > L.warn) toast(['', '影の中から、ささやき声がする。', '指先が、黒ずんできた。灯りへ。', '体が、影と見分けられなくなってきた。'][stage], 4);
  L.warn = stage; fxFilter = stage ? `brightness(${1 - stage * .16}) contrast(1.15)` : '';
  if (L.dark > 75 && !L.busy) { L.dark = 0; L.warn = 0; doGlitch(1); noiseHit(1.4, 'lowpass', 200, 2, .2, .02); placePlayer(level723n.spawn); fxFilter = ''; toast('……気がつくと、最初の街灯の下に倒れていた。', 4.5); }
  if ((L.drip -= dt) < 0) { L.drip = near ? 14 : 4 + Math.random() * 4; if (!near) for (let i = 0; i < 4; i++) setTimeout(() => bkL === L && noiseHit(.14, 'bandpass', 1800 + Math.random() * 900, 6, .03, .03), i * 170); }
  setPrompt(useLabel());
}
bkUses('level723n', {
  lamp: ['街灯の下で眠る', () => ask(['眠る', 'やめる'], '街灯', '灯りの下は、暖かい。少し眠りますか？').then(i => { talkClose(); if (i === 0) bkGo('Level 11', '目を覚ますと、昼の街の歩道にいた。'); })],
  black: bkDoor('黒い金属の扉を開ける', 'Level 999', '扉の向こうは、もっと静かだった。'),
});
