// ---------- Level 264 η（タイルの監獄） ----------
// ・四方をタイルに囲まれた、四メートル四方の部屋だけの階層。
let level264n = null;

function enterLevel264n(how) {
  const w = level264n = buildLevel264n(levelSeed()); w.seed = lastSeed;
  bkEnter('level264n', w, 'LEVEL 264η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'ドアも窓もない。どこかで、水が滴っている。' });
  Object.assign(bkL, { dr: 1, think: 1 });
}
function updateLevel264n(dt) {
  const s = bkTick('level264n', dt); if (!s) return;
  const { L } = s;
  if ((L.dr -= dt) < 0) { L.dr = 1.1; blip(760, .04, 'sine', .022); } if (L.t > 45 && (L.think -= dt) < 0) { L.think = 22; toast(['水の音が、自分の脈に聞こえる。', 'どちらが北だったか、もう分からない。', '出られる。まだ、そう思うことにする。'][Math.random() * 3 | 0], 4); }
  setPrompt(useLabel());
}
bkUses('level264n', {
  despair: bkAny('座りこんで、すべてを諦める', ['Level !'], '諦めた瞬間、床が抜けた。赤い警報が鳴っている。'),
  stay: bkAny('長い時間、じっと待つ', ['Level 0 η'], 'いつの間にか、黄色い部屋にいた。'),
  break: bkAny('床のタイルをはがす', ['The Void'], 'タイルの下は、暗い虚空だった。'),
  wallm: bkNote('壁の傷を読む', '「十三日目」……その先の正の字は、途中で終わっている。'),
});
