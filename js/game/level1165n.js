// ---------- Level 1165 η（とある路地） ----------
// ・昔の繁華街の一本の路地と、そこからしか行けない通り。
let level1165n = null;

function enterLevel1165n(how) {
  const w = level1165n = buildLevel1165n(levelSeed()); w.seed = lastSeed;
  bkEnter('level1165n', w, 'LEVEL 1165η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '石畳の路地。信号も街灯も、どこかからの電気で点いている。' });
  Object.assign(bkL, {  });
}
function updateLevel1165n(dt) {
  const s = bkTick('level1165n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level1165n', {
  yellow: bkAny('建物の中の黄色い部屋に入る', ['Level 0'], '黄色い壁紙の部屋で、扉が消えた。'),
  hole: bkAny('マンホールを下りる', ['Level 8 η'], '下は、乾いた地下通路だった。'),
  stone: bkAny('古い石造りの建物に入る', ['Level 66 η', 'Level 450', 'Level 339 η'], '重い扉の先で、匂いが変わった。'),
  wander: bkAny('知らない四つ辻を曲がり続ける', ['Level 11', 'The Backrooms Expansion City η'], 'いつの間にか、看板の文字が違っていた。'),
  map: bkNote('市の記録の貼り紙を読む', '「この通りは、ほかのどの道からも行くことができない」'),
});
