// ---------- Level 226 η（終わらないトイレ通路） ----------
// ・商業施設のトイレへ続く通路。何度進んでも、同じ場所に出る。
let level226n = null;

function enterLevel226n(how) {
  const w = level226n = buildLevel226n(levelSeed()); w.seed = lastSeed;
  bkEnter('level226n', w, 'LEVEL 226η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '清潔な通路。「巡回強化中」の黄色い貼り紙。なつかしい気がする。' });
  Object.assign(bkL, { loops: 0, step: 15 });
}
function updateLevel226n(dt) {
  const s = bkTick('level226n', dt); if (!s) return;
  const { L } = s;
  const y = cam.y; if (L.py !== undefined && Math.abs(y - L.py) > 10) { L.loops++; if (L.loops % 2 === 0) toast(L.loops >= 4 ? '通路の脇に、見覚えのないドアがある。' : '……また、同じ貼り紙。', 3); } L.py = y; if ((L.step -= dt) < 0) { L.step = 24; for (let i = 0; i < 4; i++) setTimeout(() => blip(120, .05, 'square', .02), i * 420); }
  setPrompt(useLabel());
}
bkUses('level226n', {
  poster: bkNote('貼り紙を読む', '「巡回強化中」。日付の欄は、空白だ。'),
  loopdoor: [(s, L) => L.loops >= 4 ? '[E] 現れたドアに入る' : '', (s, L) => { if (L.loops >= 4) { const a = ['Level 8 η', 'Level 41 η', 'Level 6.1 η', 'Level 151 η'].filter(n => l20Has(n)); if (a.length) bkGo(a[Math.random() * a.length | 0], 'ドアの先は、通路ではなかった。'); } }],
});
