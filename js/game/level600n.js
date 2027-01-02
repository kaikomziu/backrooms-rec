// ---------- Level 600 η（冷たい海の廃墟） ----------
// ・広い海に囲まれた陸地と、廃れた建物。肌寒い夕焼け。
let level600n = null;

function enterLevel600n(how) {
  const w = level600n = buildLevel600n(levelSeed()); w.seed = lastSeed;
  bkEnter('level600n', w, 'LEVEL 600η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '波の音と、赤い空。息が少し苦しい。' });
  Object.assign(bkL, { wv: 2 });
}
function updateLevel600n(dt) {
  const s = bkTick('level600n', dt); if (!s) return;
  const { L } = s;
  if ((L.wv -= dt) < 0) { L.wv = 5; for (let i = 0; i < 8; i++) setTimeout(() => blip(90 + Math.random() * 60, .25, 'sawtooth', .008), i * 90); }
  setPrompt(useLabel());
}
bkUses('level600n', {
  sea: bkAny('海にもぐる', ['Level 7'], '水の底で、別の水面が見えた。'),
  pray: bkAny('建物の中で祈る', ['Level 23 η'], '目を開けると、波の音が消えていた。'),
  horizon: bkNote('水平線を見る', 'どこまで見ても、船も鳥もいない。'),
  can: bkTake('廃墟の棚を探る', ['古い缶詰'], i => `${i}を見つけた。`, 45),
});
