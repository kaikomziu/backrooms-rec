// ---------- Level 888 η（終わらない縁日） ----------
// ・夏の夜の縁日。無人の屋台が並び、会場ごとゆっくり動いている。
let level888n = null;

function enterLevel888n(how) {
  const w = level888n = buildLevel888n(levelSeed()); w.seed = lastSeed;
  bkEnter('level888n', w, 'LEVEL 888η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '提灯の明かりと、祭りの匂い。人はいない。道ごと、ゆっくり流れていく。' });
  Object.assign(bkL, { drum: 1 });
}
function updateLevel888n(dt) {
  const s = bkTick('level888n', dt); if (!s) return;
  const { L } = s;
  cam.y -= dt * .18; if ((L.drum -= dt) < 0) { L.drum = 2.4; noiseHit(.2, 'lowpass', 130, 1, .2, .02); setTimeout(() => noiseHit(.15, 'lowpass', 180, 1, .14, .02), 420); }
  setPrompt(useLabel());
}
bkUses('level888n', {
  dead: bkAny('明かりの消えた区画の奥へ進む', ['Level 42 η', 'Level 138', 'Level 500 η'], '……どう歩いたのか、覚えていない。'),
  vanish: bkAny('屋台の裏の闇へ入る', ['The Void'], '足もとが消えた。'),
  stall: bkNote('屋台をのぞく', 'りんご飴が、作りたてのまま並んでいる。'),
  food: bkTake('屋台の物をもらう', ['焼きそば', 'ラムネ', 'りんご飴'], i => `${i}を手に取った。`, 45),
});
