// ---------- Level 612 η（果てない道と草原） ----------
// ・どこまでも続く道路と草原。朝と夜が、短い周期でめぐる。
let level612n = null;

function enterLevel612n(how) {
  const w = level612n = buildLevel612n(levelSeed()); w.seed = lastSeed;
  bkEnter('level612n', w, 'LEVEL 612η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'まっすぐな道と、茶色の草原。車の音が、たまに遠くでする。' });
  Object.assign(bkL, { car: 16 });
}
function updateLevel612n(dt) {
  const s = bkTick('level612n', dt); if (!s) return;
  const { L } = s;
  const n = .5 + .5 * Math.cos(L.t / 22); lightLevel = .35 + .65 * n; if ((L.car -= dt) < 0) { L.car = 24; for (let i = 0; i < 14; i++) setTimeout(() => blip(100 + i * 6, .1, 'sawtooth', .014), i * 90); toast('車が来る。乗っているものは、見ないことにする。', 3.5); }
  setPrompt(useLabel());
}
bkUses('level612n', {
  forest: bkAny('草原の先の森に入る', ['Level -43 η'], '木の影が、急に濃くなった。'),
  phone: bkNote('小さな木箱の電話を取る', '番号を押すところがない。知らない言葉の低い声が、何かを言って切れた。'),
  cabin: bkTake('自動販売機を使う', ['アーモンドウォーター', '缶のお茶'], i => `${i}を手に入れた。`, 45),
});
