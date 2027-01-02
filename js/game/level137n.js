// ---------- Level 137 η（杉沢村） ----------
// ・苔むした石段と鳥居の先の村。どこからか、わらべ歌が聞こえる。
let level137n = null;

function enterLevel137n(how) {
  const w = level137n = buildLevel137n(levelSeed()); w.seed = lastSeed;
  bkEnter('level137n', w, 'LEVEL 137η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '冷たい風と葉ずれの音。石の小路から、外れないほうがいい。' });
  Object.assign(bkL, { uta: 12 });
}
function updateLevel137n(dt) {
  const s = bkTick('level137n', dt); if (!s) return;
  const { L } = s;
  if ((L.uta -= dt) < 0) { L.uta = 20 + Math.random() * 12; [0, 2, 3, 2, 0].forEach((n, i) => setTimeout(() => blip(392 * Math.pow(2, n / 12), .5, 'sine', .03), i * 520)); if (L.t > 40) toast('遠くで、わらべ歌。……聞かないようにする。', 3.5); }
  setPrompt(useLabel());
}
bkUses('level137n', {
  woods: bkAny('森の奥へ分け入る', ['Level 494 η'], '木々の間を抜けると、小屋の明かりが見えた。'),
  torii: bkAny('鳥居をくぐる', ['Level 178 η', 'Level 66 η'], 'くぐった先は、別の夜だった。'),
  hut: bkAny('村の家の戸を開ける', ['Level 75 η', 'Level 324 η'], '戸の向こうは、畳の匂いがした。'),
  stone: bkNote('苔むした石碑を読む', '「この先、杉沢村」……下の行は削れている。'),
});
