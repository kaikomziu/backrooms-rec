// ---------- Level 1250 η（民ノ道駅） ----------
// ・改札と売店の並ぶ、にぎやかな駅の中。切符なしで改札を通らないこと。
let level1250n = null;

function enterLevel1250n(how) {
  const w = level1250n = buildLevel1250n(levelSeed()); w.seed = lastSeed;
  bkEnter('level1250n', w, 'LEVEL 1250 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '団子の匂いと、ざわめき。みんな親切そうだ。' });
  Object.assign(bkL, {  });
}
function updateLevel1250n(dt) {
  const s = bkTick('level1250n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level1250n', {
  gate: bkAny('切符を持って改札を通る', ['Level 1250.1 η'], '改札が、ぱたんと鳴った。'),
  out: bkAny('「出口」の扉をくぐる', ['Level 11', 'The Backrooms Expansion City η'], '外は、大きな街だった。'),
  under: bkAny('地下通路への階段を降りる', ['Level 8 η', 'Level 6.1 η'], '階段の下は、静かだった。'),
  ticket: bkNote('券売機を使う', '切符が出てきた。運賃は、なぜか払い終わっている。'),
});
