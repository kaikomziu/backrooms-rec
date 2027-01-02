// ---------- Level 810 η（雪のトンネル） ----------
// ・巨大なトンネルの中に雪が降り、線路と森がある。
let level810n = null;

function enterLevel810n(how) {
  const w = level810n = buildLevel810n(levelSeed()); w.seed = lastSeed;
  bkSnow(w, w.tex.light);
  bkEnter('level810n', w, 'LEVEL 810η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'トンネルの中に、雪が降っている。寒い。' });
  Object.assign(bkL, { tr: 20 });
}
function updateLevel810n(dt) {
  const s = bkTick('level810n', dt); if (!s) return;
  const { L } = s;
  if ((L.tr -= dt) < 0) { L.tr = 45; for (let i = 0; i < 12; i++) setTimeout(() => blip(70 + Math.random() * 30, .12, 'sawtooth', .04), i * 120); toast('遠くを、列車が通る音。', 3); }
  setPrompt(useLabel());
}
bkUses('level810n', {
  hut: bkAny('小屋に入る', ['Level 571 η', 'Level 234 η'], '戸を閉めると、雪の音が消えた。'),
  drift: bkAny('深い雪に足を取られる', ['Level 0', 'Level 8 η', 'Level 424 η', 'Level 11'], '体が沈み、そのまま落ちた。'),
  rail: bkNote('線路を調べる', '錆びていない。いまも使われているらしい。'),
});
