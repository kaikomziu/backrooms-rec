// ---------- Level 47 η（視線の監獄） ----------
// ・料理店、裏方、ロッカー室、室内プールの廃墟が継ぎはぎになった闇。見られている気がする。／ 出口：壊れたエレベーター（110η）・畳の部屋（48η）・歩き続ける（61η）・光の漏れる扉（629η は未作成）
let level47n = null;

function enterLevel47n(how) {
  const w = level47n = buildLevel47n(levelSeed()); w.seed = lastSeed;
  bkEnter('level47n', w, 'LEVEL 47η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '継ぎはぎの廃墟。黴のにおい。……どこかから、見られている。' });
  Object.assign(bkL, { eyes: 12, deep: 0 });
}
function updateLevel47n(dt) {
  const s = bkTick('level47n', dt); if (!s) return;
  const { L } = s;
  if ((L.eyes -= dt) < 0) { L.eyes = 20 + Math.random() * 20; doGlitch(.18); toast(['背中に視線を感じる。振り返っても、誰もいない。', '明かりを消してはいけない気がする。', '物陰で、何かが姿勢を変えた。'][Math.random() * 3 | 0], 3.5); }
  fxFilter = L.t > 90 ? 'contrast(1.15) saturate(.7)' : '';
  setPrompt(useLabel());
}
bkUses('level47n', {
  lift: ['壊れたエレベーターに乗る', () => { if (Math.random() < .35 || !l20Has('Level 110 η')) { doGlitch(.4); return toast('ワイヤーがきしむだけで、動かなかった。', 3); } bkGo('Level 110 η', '急に箱が上がり始めた。'); }],
  tatami: ['畳の部屋で眠る', () => bkGo('Level 48 η', '畳の匂いの中で目を閉じた。')], light: bkAny('光の漏れる扉を開ける', ['Level 629 η'], '光の向こうへ出た。'), walk: ['さらに奥へ探索する', () => { const L = bkL; if (++L.deep < 3) return toast('部屋の並びが、さっきと違う。', 3); L.deep = 0; bkGo('Level 61 η', '角を曲がると、知らない色の通路だった。'); }],
});
