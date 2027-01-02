// ---------- The ηrooms（融合する中継地） ----------
// ・あらゆる階層の壁と床が混ざり合う中継地。ときどき、空間が組み変わる。
let levelerooms = null;

function enterLevelerooms(how) {
  const w = levelerooms = buildLevelerooms(levelSeed()); w.seed = lastSeed;
  bkEnter('levelerooms', w, 'THE ηROOMS', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '床も壁も、つぎはぎだ。長居すると、巻きこまれる。' });
  Object.assign(bkL, {  });
}
function updateLevelerooms(dt) {
  const s = bkTick('levelerooms', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelerooms', {
  white: bkAny('白いドアを開ける', ['The Frontrooms'], '白い扉の向こうへ。'),
  wall: bkAny('原型の残る壁をすり抜ける', ['Level 4', 'Level 37', 'Level 11'], '見覚えのある景色に出た。'),
  broken: bkAny('崩れかけた構造に触れる', ['The Void'], '足場が、ほどけた。'),
  alert: bkNote('緊急通達を読む', '「放浪者は即座に退出してください」。日付は、読めない。'),
});
