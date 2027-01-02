// ---------- Level 10 η（落下地点） ----------
// ・壁の続く直径 10m ほどの穴。体が浮くように軽く、壊れた照明と配管、漂うがらくた。／ 出口：扉（30η）・鉄の扉（8η）・木の扉（6.1η）・意識が遠のく（7η）
let level10n = null;

function enterLevel10n(how) {
  const w = level10n = buildLevel10n(levelSeed()); w.seed = lastSeed;
  bkEnter('level10n', w, 'LEVEL 10η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '丸い穴の中。体がふわりと軽い。壊れた部品が、ゆっくり漂っている。' });
  Object.assign(bkL, { hit: 14 });
}
function updateLevel10n(dt) {
  const s = bkTick('level10n', dt); if (!s) return;
  const { L } = s;
  if (!L.bob) L.bob = 1; cam.pitch += Math.sin(L.t * .9) * dt * 6; moveMul = .6;
  if ((L.hit -= dt) < 0) { L.hit = 16 + Math.random() * 16; doGlitch(.3); noiseHit(.2, 'lowpass', 600, 1, .2, .05); toast('漂ってきた破片が、肩をかすめた。', 3); }
  setPrompt(useLabel());
}
bkUses('level10n', {
  door: bkDoor('ときどき現れる扉を開ける', 'Level 30 η', '扉の向こうで、重力が戻った。'), iron: bkDoor('鉄の扉を開ける', 'Level 8 η', '地下の通路に出た。'), wood: bkDoor('木の扉を開ける', 'Level 6.1 η', '木の扉の先は、明るい食堂だった。'),
  faint: ['力を抜いて漂う', () => bkGo('Level 7 η', '意識が遠のいて……松の匂いで目が覚めた。')],
});
