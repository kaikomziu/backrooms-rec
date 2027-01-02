// ---------- Level 194 η（ザ・プレイルーム） ----------
// ・幼い子向けの待合室。大きなテディベアが、じっと座っている。
let level194n = null;

function enterLevel194n(how) {
  const w = level194n = buildLevel194n(levelSeed()); w.seed = lastSeed;
  bkEnter('level194n', w, 'LEVEL 194η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'かすかに童謡が流れている。大きなぬいぐるみが、こちらを向いている。' });
  Object.assign(bkL, { box: 5 });
}
function updateLevel194n(dt) {
  const s = bkTick('level194n', dt); if (!s) return;
  const { L } = s;
  if ((L.box -= dt) < 0) { L.box = 16; [7, 4, 0, 4, 7, 12].forEach((n, i) => setTimeout(() => blip(523 * Math.pow(2, n / 12), .24, 'triangle', .02), i * 260)); }
  setPrompt(useLabel());
}
bkUses('level194n', {
  slide: bkAny('すべり台の穴に入る', ['Level 0', 'Level 283 η', 'Level 521'], 'すべり降りた先は、黄色い壁だった。'),
  staff: bkAny('「オフィス」の扉を開ける', ['Level 4', 'Level 4 η'], '大人向けの、そっけない部屋に出た。'),
  rule: bkNote('「プレイルームのルール」を読む', '「ほごしゃの　そばを　はなれないこと」「ないている　こを　みつけても　こえを　かけないこと」'),
  guard: bkNote('「保護者」を見る', '大きなテディベアだ。目が合った気がする。……動かない。'),
  key: bkTake('落ちているカードキーを拾う', ['カードキー'], i => `${i}を拾った。どこの扉のものかは分からない。`, 45),
});
