// ---------- Level 570 η（レモン街） ----------
// ・空も家もレモン色の町。風が冷たい。
let level570n = null;

function enterLevel570n(how) {
  const w = level570n = buildLevel570n(levelSeed()); w.seed = lastSeed;
  bkEnter('level570n', w, 'LEVEL 570 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'すっぱい匂いの風。指先が冷える。' });
  Object.assign(bkL, {  });
}
function updateLevel570n(dt) {
  const s = bkTick('level570n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level570n', {
  cookie: bkAny('「Grandma」の店に入る', ['Level 107 η'], '焼きたての匂いがした。'),
  mall: bkAny('「symmetry」の店に入る', ['Level 131 η'], '左右そっくりの通路に出た。'),
  blue: bkAny('青い扉を通る', ['Level 571 η'], '青い扉の先へ。'),
  lemon: bkNote('レモンを拾う', 'よく冷えている。ポケットに入れた。'),
});
