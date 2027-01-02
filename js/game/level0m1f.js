// ---------- Level 0.-1（赤い月の野原） ----------
// ・星空と赤い月の野原。遠くに、どこまでも高い石の塔。夜は明けない。
let level0m1f = null;

function enterLevel0m1f(how) {
  const w = level0m1f = buildLevel0m1f(levelSeed()); w.seed = lastSeed;
  bkEnter('level0m1f', w, 'LEVEL 0.-1', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '赤い月。枝の小屋と、石の塔。' });
  Object.assign(bkL, {  });
}
function updateLevel0m1f(dt) {
  const s = bkTick('level0m1f', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level0m1f', {
  tower: bkAny('石の塔の戸を開ける', ['Level 0.-1', 'Level 0 η'], '塔の中は、黄色い廊下につながっていた。'),
  moon: bkNote('月を見上げる', '少しも動かない。'),
  light: bkTake('小屋の懐中電灯を調べる', ['予備の電池'], i => `${i}が入っていた。`, 45),
});
