// ---------- Level 167 η（ホームメイロ） ----------
// ・一軒家の部屋が、様式もばらばらに続く迷路。敵はいない。
let level167n = null;

function enterLevel167n(how) {
  const w = level167n = buildLevel167n(levelSeed()); w.seed = lastSeed;
  bkEnter('level167n', w, 'LEVEL 167 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '知らない家の匂いが、部屋ごとに変わる。' });
  Object.assign(bkL, {  });
}
function updateLevel167n(dt) {
  const s = bkTick('level167n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level167n', {
  west: bkAny('洋風の玄関を開ける', ['Level 420 η', 'Level 420.3 η'], '扉の外は、明るい景色だった。'),
  east: bkAny('和風の引き戸を開ける', ['Level 178 η', 'Level 178.1 η'], '引き戸の先から、湯の匂いがした。'),
  gold: bkAny('豪華な扉を開ける', ['Level 420.1 η'], '金の取っ手が、あたたかかった。'),
  tap: bkNote('蛇口をひねる', 'アーモンドウォーターが出た。ひと口もらう。'),
});
