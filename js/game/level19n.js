// ---------- Level 19 η（熱帯の島） ----------
// ・森と浜の大きな島。午後は豪雨。前線基地がある。
let level19n = null;

function enterLevel19n(how) {
  const w = level19n = buildLevel19n(levelSeed()); w.seed = lastSeed;
  bkEnter('level19n', w, 'LEVEL 19η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '潮風と緑の匂い。遠くの雲が、黒くなり始めている。' });
  Object.assign(bkL, {  });
}
function updateLevel19n(dt) {
  const s = bkTick('level19n', dt); if (!s) return;
  const { L } = s;
  if (!L.rain) L.rain = bkRain(level19n, level19n.tex.light); const st = (L.t % 120) > 85; L.rain.off = !st; lightLevel = st ? .72 : 1; if (st && Math.random() < dt * 14) noiseHit(.12, 'highpass', 1600, .6, .07, .02);
  setPrompt(useLabel());
}
bkUses('level19n', {
  sea: bkAny('海の上を進む', ['Level 7', 'Level 100', 'Level 3314', 'Level 81 η', 'Level 316 η'], '水の上を歩き続けると、知らない景色になった。'),
  gate: bkAny('前線基地の転移ゲートに入る', ['Level -753 η', 'Level 200 η', 'Level 420 η'], 'ゲートの光を抜けた。'),
  base: bkNote('基地の掲示を読む', '「豪雨の間は外に出ないこと」。'),
  coco: bkTake('椰子の実を拾う', ['冷たい果汁'], i => `${i}で喉を潤した。`, 45),
});
