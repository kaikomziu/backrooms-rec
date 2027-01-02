// ---------- Level 399 η（無限の銭湯） ----------
// ・広い和風の銭湯。休憩所と湯船が続く。ずっと眠い。
let level399n = null;

function enterLevel399n(how) {
  const w = level399n = buildLevel399n(levelSeed()); w.seed = lastSeed;
  bkEnter('level399n', w, 'LEVEL 399η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '湯気と、畳の匂い。まぶたが重い。行儀よくしていたい。' });
  Object.assign(bkL, { nm: 22 });
}
function updateLevel399n(dt) {
  const s = bkTick('level399n', dt); if (!s) return;
  const { L } = s;
  if (L.t > 20) fxFilter = 'brightness(' + (1 - .18 * Math.max(0, Math.sin(L.t * .35))).toFixed(2) + ')'; if ((L.nm -= dt) < 0) { L.nm = 30; toast('……眠い。まだ寝てはいけない。', 3); }
  setPrompt(useLabel());
}
bkUses('level399n', {
  puddle: bkAny('水たまりに足を入れる', ['Level 400 η'], '足首までのはずが、全身が沈んだ。'),
  sleep: bkAny('風呂場で眠る', ['Level -753 η'], '目覚めると、湯の匂いは消えていた。'),
  guest: bkAny('「客室はこちら」の道を進む', ['Level 178 η'], 'のれんの先に、宿の廊下が続いていた。'),
  rule: bkNote('「お願い」の札を読む', '「走らない・騒がない・湯船に物を入れない」。破るとよくないらしい。'),
  milk: bkTake('飲食ブースの品を取る', ['コーヒー牛乳', 'おにぎり'], i => `${i}を手に入れた。`, 45),
});
