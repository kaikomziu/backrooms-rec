// ---------- Level 75 η（重なる古い日本家屋） ----------
// ・畳と障子の部屋が、幾重にも連なる。暑い夏の匂い。
let level75n = null;

function enterLevel75n(how) {
  const w = level75n = buildLevel75n(levelSeed()); w.seed = lastSeed;
  bkEnter('level75n', w, 'LEVEL 75η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'お鈴の音と、かすかなピアノ。三十度を超える暑さだ。' });
  Object.assign(bkL, { rin: 6 });
}
function updateLevel75n(dt) {
  const s = bkTick('level75n', dt); if (!s) return;
  const { L } = s;
  if ((L.rin -= dt) < 0) { L.rin = 13 + Math.random() * 9; blip(1320, 1.2, 'sine', .02); }
  setPrompt(useLabel());
}
bkUses('level75n', {
  scroll: bkAny('「山城」の掛け軸にふれる', ['Level 178 η'], '墨の中へ、手が入っていった。'),
  glass: bkAny('ガラス戸を開ける', ['Level 76 η', 'Level 483 η'], '戸の先は、まぶしい別の座敷だった。'),
  floor: bkAny('床下を進み続ける', ['Level 95 η', 'Level 324 η'], '床下の闇を抜けた。'),
  altar: bkAny('仏壇の前で手を合わせる', ['Level 23.1 η'], '顔を上げると、線香の匂いが濃くなった。'),
  cold: bkAny('冷気の流れる戸を開ける', ['Level 42.1 η', 'Level 6.1 η'], '急に、寒くなった。'),
  tv: bkNote('テレビをつける', '白黒の画面に、誰もいない座敷が映った。'),
  sweet: bkTake('菓子鉢の菓子を取る', ['らくがん', '黒あめ'], i => `${i}を手に入れた。`, 45),
});
