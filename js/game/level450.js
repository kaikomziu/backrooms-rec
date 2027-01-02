// ---------- Level 450（叶えられた街） ----------
// ・望んだものが現れる街。叶うほど、帰れなくなる。
let level450 = null;

function enterLevel450(how) {
  const w = level450 = buildLevel450(levelSeed()); w.seed = lastSeed;
  bkEnter('level450', w, 'LEVEL ELECTRIC LIGHT η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '見覚えがあるような街。何かを欲しいと思わないように歩く。' });
  Object.assign(bkL, { wish: 18 });
}
function updateLevel450(dt) {
  const s = bkTick('level450', dt); if (!s) return;
  const { L } = s;
  if ((L.wish -= dt) < 0) { L.wish = 30; toast(['ふと、家のことを考える。角を曲がると、似た家があった。', '誰かに似た後ろ姿が、人混みに消えた。', '欲しかった物の看板が、増えている。'][Math.random() * 3 | 0], 4); }
  setPrompt(useLabel());
}
bkUses('level450', {
  blank: bkAny('見覚えのない無地の扉を開ける', ['Level 11', 'Level 0', 'Level 966 η'], '望んでいない場所を見つけた。扉は、消えなかった。'),
  shop: bkNote('コンビニをのぞく', '昔見たことのある商品だけが、きれいに並んでいる。'),
  home: bkNote('似ている家を見る', '表札の名前は、読めそうで読めない。'),
  food: bkTake('店先の食べ物を取る', ['好きだったパン', '温かい飲み物'], i => `${i}がちょうど置いてあった。`, 45),
});
