// ---------- Level 693 η（蝕の夜の街） ----------
// ・いつまでも夜の、日本の街。空に蝕の天体がある。
let level693n = null;

function enterLevel693n(how) {
  const w = level693n = buildLevel693n(levelSeed()); w.seed = lastSeed;
  bkEnter('level693n', w, 'LEVEL 693η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '夜の街。空の一点に、欠けたままの天体が浮かんでいる。' });
  Object.assign(bkL, {  });
}
function updateLevel693n(dt) {
  const s = bkTick('level693n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level693n', {
  clock: bkAny('時計を逆に回す', ['Level 339 η', 'Level 5 η'], '針を戻すと、街の音が戻ってきた。'),
  tunnel: bkAny('端のトンネルを抜ける', ['Level 4049 η'], 'トンネルの先は、長い地下道だった。'),
  sleep: bkAny('道ばたで眠る', ['Level 629 η', 'Level -7596 η', 'Level Growth η'], '目を閉じて、開けると、知らない町だった。'),
  sky: bkNote('空を見上げる', '蝕は、いつまで経っても終わらない。'),
});
