// ---------- Level 52（学校） ----------
// ・アメリカの高校のような白い廊下。両側に教室とロッカーが続く。
let level52 = null;

function enterLevel52(how) {
  const w = level52 = buildLevel52(levelSeed()); w.seed = lastSeed;
  bkEnter('level52', w, 'LEVEL ELECTRIC LIGHT η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白い廊下が、どこまでも。教室番号の札が並んでいる。' });
  Object.assign(bkL, { eye: 1 });
}
function updateLevel52(dt) {
  const s = bkTick('level52', dt); if (!s) return;
  const { L } = s;
  const dk = cam.y - BK_P < 10; lightLevel = dk ? .35 : 1; if (dk && (L.eye -= dt) < 0) { L.eye = 14; toast('後ろから、誰かに見られている気がする。', 3); }
  setPrompt(useLabel());
}
bkUses('level52', {
  front: bkAny('「入口」の大扉を開ける', ['Level 11'], '扉の先は、街の通りだった。'),
  exit: bkAny('「出口」の大扉を開ける', ['Level 53', 'Level 53 η'], '扉の先で、空気が変わった。'),
  sign: bkNote('掲示板を読む', '「M. David High School」。行事予定の日付は、どれも空欄だ。'),
  desk: bkNote('机の上を見る', '昔のアメリカの教科書が、新品のまま置いてある。'),
  snack: bkTake('机の上の食べ物を取る', ['ポテトチップス', '炭酸飲料'], i => `${i}を手に入れた。いつの間にか、そこにあった。`, 45),
});
