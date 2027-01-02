// ---------- Level 97 η（階段と小ホール） ----------
// ・狭い通路と小さなホール。自販機やロッカーがある。気温はいつも16度。
let level97n = null;

function enterLevel97n(how) {
  const w = level97n = buildLevel97n(levelSeed()); w.seed = lastSeed;
  bkEnter('level97n', w, 'LEVEL 97η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '小さなホール。自販機の低い音。少し肌寒い。' });
  Object.assign(bkL, {  });
}
function updateLevel97n(dt) {
  const s = bkTick('level97n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level97n', {
  stay: bkAny('何日もここで過ごす', ['Level 98 η'], '日付が分からなくなった頃、景色が変わった。'),
  dark: bkAny('暗い通路を探る', ['Level 338 η'], '緑の灯りが見えてきた。'),
  cart: bkAny('カートに乗って階段を下る', ['Level 536 η'], 'ものすごい音を立てて、下へ下へ。'),
  tile: bkAny('黒いタイルを踏む', ['Level 52 η'], 'タイルが沈んだ。'),
  hall: bkAny('見慣れない廊下を進む', ['Level 966 η'], '廊下の先は、洋風の屋敷だった。'),
  marble: bkAny('大理石の扉を進む', ['Level -753 η'], '石の匂いがした。'),
  post: bkNote('ポストを調べる', '宛名の無い手紙が一通。'),
  vend: bkTake('自販機を使う', ['缶コーヒー', 'お茶'], i => `${i}が出てきた。`, 45),
});
