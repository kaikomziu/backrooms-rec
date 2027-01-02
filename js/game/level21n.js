// ---------- Level 21 η（錆び果てた工場） ----------
// ・錆と瓦礫の工場。壊れた配管から有害な液が漏れ、廃材のゴーレムがいる。／ 出口：赤茶けた地面をすり抜ける（16η）・地下を歩き続ける（1.5η）
let level21n = null;

function enterLevel21n(how) {
  const w = level21n = buildLevel21n(levelSeed()); w.seed = lastSeed;
  bkEnter('level21n', w, 'LEVEL 21η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '錆びた工場。瓦礫の間を、配管が這っている。乾いた寒さ。' });
  Object.assign(bkL, { deep: 0 });
}
function updateLevel21n(dt) {
  const s = bkTick('level21n', dt); if (!s) return;
  const { L } = s;
  const d = Math.hypot(s.x - 11, s.y - 24);
  if (Math.hypot(s.x - 8, s.y - 9) < 1.6 || Math.hypot(s.x - 22, s.y - 10) < 1.2) { bkSay('acid' + (L.t / 20 | 0), '足もとの液から、鼻をつく匂いがする。踏まないほうがいい。', 3.5); }
  if (d < 4 && Math.random() < dt * 3) noiseHit(.12, 'bandpass', 2400, 3, .12, .02);
  if (d < 1.3) { doGlitch(.5); noiseHit(.5, 'sawtooth', 500, 2, .25, .1); placePlayer({ x: 48, y: 52, a: -Math.PI / 2 }); toast('丸鋸の音が迫って、走って逃げた。', 4); }
  setPrompt(useLabel());
}
bkUses('level21n', {
  ground: bkDoor('赤茶けた地面をすり抜ける', 'Level 16 η', '土の色が、そのまま葉の色になった。'), under: ['地下をずっと歩く', () => { const L = bkL; if (++L.deep < 3) return toast(L.deep === 1 ? '通路は、緩く下っている。' : '空気が変わってきた。もう少し。', 3); L.deep = 0; bkGo('Level 1.5 η', '長い地下道の先に、明かりがあった。'); }],
  leak: bkNote('漏れている配管を見る', '緑色の液が落ちて、床を溶かしている。'), junk: bkTake('廃材をあさる', ['使える電池', '軍手', '錆びたボルト'], i => `${i}が出てきた。`, 60),
});
