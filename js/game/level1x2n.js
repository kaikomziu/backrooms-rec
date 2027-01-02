// ---------- Level 1.2 η（扉の続く廊下） ----------
// ・黄色い壁紙と、橙と白の市松の床。扉だらけの廊下。
let level1x2n = null;

function enterLevel1x2n(how) {
  const w = level1x2n = buildLevel1x2n(levelSeed()); w.seed = lastSeed;
  bkEnter('level1x2n', w, 'LEVEL 1.2η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '黄色い廊下に、扉がずっと並んでいる。ハム音が大きい。' });
  Object.assign(bkL, {  });
}
function updateLevel1x2n(dt) {
  const s = bkTick('level1x2n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * 1.6) blip(60 + Math.random() * 3, .45, 'sawtooth', .014);
  setPrompt(useLabel());
}
bkUses('level1x2n', {
  metal: bkAny('金属製の扉を開ける', ['Level 1.5 η'], '鉄の扉の先は、湿った地下だった。'),
  smell: bkAny('いい匂いのする扉を開ける', ['Level 411 η', 'Level 6.1 η'], '扉の向こうから、湯気が流れてきた。'),
  wander: bkAny('何日も歩き回る', ['Level 1 η'], '気がつくと、壁の柄が変わっていた。'),
  knob: bkNote('扉の把手を回す', ['鍵がかかっている。', '開けると、同じ廊下だった。', '向こうから、閉められた。']),
});
