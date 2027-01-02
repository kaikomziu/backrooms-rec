// ---------- Level 695 η（川） ----------
// ・夜のように暗い、長い川。ほとりの民家には、番号の表札。
let level695n = null;

function enterLevel695n(how) {
  const w = level695n = buildLevel695n(levelSeed()); w.seed = lastSeed;
  bkEnter('level695n', w, 'LEVEL 695 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '水の流れる音。上流へ行くほど、少しずつ冷える。' });
  Object.assign(bkL, {  });
}
function updateLevel695n(dt) {
  const s = bkTick('level695n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level695n', {
  house: bkAny('表札のある民家に入る', ['Level 5 η', 'Level 8 η', 'Level 11'], '表札の番号の場所に出た。'),
  up: bkAny('上流へさかのぼる', ['The Frontrooms', 'Level 958'], '霧の向こうに、何かが見えた。'),
  down: bkAny('下流へ戻る', ['The Backrooms Expansion City η'], '町の灯りが近づいた。'),
  name: bkNote('表札を読む', '数字しか書かれていない。'),
});
