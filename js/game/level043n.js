// ---------- Level 0.43 η（落ちた日の景色） ----------
// ・外れ落ちた日の街並みが、そのまま広がる。いつも昼。
let level043n = null;

function enterLevel043n(how) {
  const w = level043n = buildLevel043n(levelSeed()); w.seed = lastSeed;
  bkEnter('level043n', w, 'LEVEL 0.43 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '見覚えのある道。……帰ってきた、わけではない。' });
  Object.assign(bkL, {  });
}
function updateLevel043n(dt) {
  const s = bkTick('level043n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level043n', {
  yellow: bkAny('黄色い扉に入る', ['Level 0.4 η'], '扉の先では、雨が降っていた。'),
  far: bkAny('ずっと遠くまで歩く', ['Level 0 η'], '道が、いつのまにか黄色い廊下になった。'),
  sign: bkNote('表札を読む', '知っている苗字のはずなのに、どうしても読めない。'),
  shadow: bkNote('遠くの人影を見る', '手招きしている。……瞬きをすると、いない。'),
});
