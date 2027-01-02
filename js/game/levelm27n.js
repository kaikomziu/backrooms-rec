// ---------- Level -27 η（足元にご注意） ----------
// ・黄色いタイルの湿った通路と、果てのない階段室。走らないこと。
let levelm27n = null;

function enterLevelm27n(how) {
  const w = levelm27n = buildLevelm27n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm27n', w, 'LEVEL -27 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '蛍光灯のうなりと、カビの匂い。床が濡れている。' });
  Object.assign(bkL, {  });
}
function updateLevelm27n(dt) {
  const s = bkTick('levelm27n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelm27n', {
  wall: bkAny('壁をすり抜ける', ['Level 0'], '抜けた先は、見慣れた黄色だった。'),
  iron: bkAny('金属の扉をくぐる', ['Level 61 η', 'Level 67 η'], '踊り場の扉が、重く閉まった。'),
  deep: bkAny('階段の吹き抜けをのぞきこむ', ['Level 64 η', 'Level 115 η'], 'めまいがして、気づくと別の場所だった。'),
  mask: bkNote('落ちているマスクを拾う', '胞子よけに、かけておく。'),
});
