// ---------- Level 160 η（蒸し暑い柱の階） ----------
// ・黒い柱とベージュの壁が点在する、蒸し暑い空間。顔のない人形がいる。
let level160n = null;

function enterLevel160n(how) {
  const w = level160n = buildLevel160n(levelSeed()); w.seed = lastSeed;
  bkEnter('level160n', w, 'LEVEL 160 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'じっとりと暑い。柱の陰に、人の形をした何かが立っている。' });
  Object.assign(bkL, {  });
}
function updateLevel160n(dt) {
  const s = bkTick('level160n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level160n', {
  yellow: bkAny('黄ばんだ扉に入る', ['Level 0 η', 'Level 1 η'], '扉の先は、見慣れた黄色だった。'),
  iron: bkAny('鉄の扉に入る', ['Level 8 η', 'Level 18 η'], '重い扉が閉まった。'),
  train: bkAny('電車の扉の形をした扉に入る', ['Level 20 η', 'Level 53 η'], '発車の音がした。'),
  doll: bkNote('顔のない人形を見る', '口もないのに、こちらを向いて会釈した。'),
});
