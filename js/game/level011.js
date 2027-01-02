// ---------- Level 0.11（水浸しの部屋） ----------
// ・水に浸かったコンクリートの部屋。部屋の形は、ひとつも同じでない。
let level011 = null;

function enterLevel011(how) {
  const w = level011 = buildLevel011(levelSeed()); w.seed = lastSeed;
  bkEnter('level011', w, 'LEVEL 0.11', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '足元で水が鳴る。カーペットは、腐っている。' });
  Object.assign(bkL, {  });
}
function updateLevel011(dt) {
  const s = bkTick('level011', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level011', {
  beige: bkAny('ベージュの壁を抜ける', ['Level 35', 'Level 0 η'], '壁の向こうは、乾いていた。'),
  blue: bkAny('青く光る通り道に入る', ['Level 7.5', 'Level 7'], '光を抜けると、潮の匂いがした。'),
});
