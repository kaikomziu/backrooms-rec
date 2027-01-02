// ---------- Level 111 η（繁華街） ----------
// ・看板だらけの雑居ビルが建ち並ぶ、日本の繁華街に似た街。比較的安全。／ 記事の出口（500η・888η・109η）はまだ無いので、駅の階段（20η・20.2η）を置いている
let level111n = null;

function enterLevel111n(how) {
  const w = level111n = buildLevel111n(levelSeed()); w.seed = lastSeed;
  bkEnter('level111n', w, 'LEVEL 111η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '看板の明かりに埋まった通り。蒸し暑い。人の気配はないのに、店は開いている。' });
  Object.assign(bkL, { jingle: 10 });
}
function updateLevel111n(dt) {
  const s = bkTick('level111n', dt); if (!s) return;
  const { L } = s;
  if ((L.jingle -= dt) < 0) { L.jingle = 22 + Math.random() * 20; [660, 784, 988].forEach((f, i) => setTimeout(() => blip(f, .16, 'triangle', .03), i * 170)); }
  setPrompt(useLabel());
}
bkUses('level111n', {
  to31n: bkAny('遊園地行きの停留所で待つ', ['Level 31 η'], 'バスを降りると、遊園地の前だった。'),
  station: bkAny('駅への階段を下りる', ['Level 20 η', 'Level 20.2 η'], '階段の下は、静かな駅だった。'), shop: bkTake('店先の物をもらう', ['おにぎり', '電池', '缶のお茶'], i => `${i}を手に入れた。`, 40),
  ramen: bkNote('食堂をのぞく', '湯気の立つ丼が置いてある。誰の分だろう。'), unsigned: bkNote('看板のないビルを調べる', '扉は開かない。中で、機械の低い音がする。'),
});
