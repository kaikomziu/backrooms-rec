// ---------- Level 424 η（雪の工場通路） ----------
// ・薄く雪の積もった、工場のような通路と扉。昼と夜がある。
let level424n = null;

function enterLevel424n(how) {
  const w = level424n = buildLevel424n(levelSeed()); w.seed = lastSeed;
  bkSnow(w, w.tex.light);
  bkEnter('level424n', w, 'LEVEL 424η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '雪の通路。靴の跡が、自分の分だけついていく。' });
  Object.assign(bkL, {  });
}
function updateLevel424n(dt) {
  const s = bkTick('level424n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level424n', {
  food: bkAny('「食料はこちらから」の矢印を追う', ['Level 24 η'], '矢印の先は、甘くて冷たい匂いがした。'),
  net: bkAny('格子のネットを登り続ける', ['Level 249 η'], '登りきると、別の場所だった。'),
  fence: bkAny('不自然な金網に触れる', ['Level -620 η', 'Level 24 η'], '指先がしびれて、景色が切り替わった。'),
  pipe: bkNote('配管に触れる', '中を何かが流れている。少し温かい。'),
});
