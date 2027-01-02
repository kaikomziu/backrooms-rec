// ---------- Level 140 η（衣装の部屋々） ----------
// ・生活感のない部屋に、新しい服がびっしり掛かっている。
let level140n = null;

function enterLevel140n(how) {
  const w = level140n = buildLevel140n(levelSeed()); w.seed = lastSeed;
  bkEnter('level140n', w, 'LEVEL 140η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '新しい服の、糊の匂い。部屋はどれも、空っぽで整っている。' });
  Object.assign(bkL, {  });
}
function updateLevel140n(dt) {
  const s = bkTick('level140n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level140n', {
  ward: bkAny('ワードローブに入って扉を開け閉めする', ['Level -16 η', 'Level 140.1 η', 'Level 0'], '扉を開けると、部屋が違っていた。'),
  booth: bkAny('撮影ブースでシャッターを切る', ['Level -16 η', 'Level 142'], '白い光。まぶたを開けると、別の場所だった。'),
  bed: bkAny('ベッドで眠る', ['Level 4112', 'Level 5'], '目が覚めると、天井が違っていた。'),
  coat: bkNote('服を手に取る', 'どれも新品だ。値札も、洗濯の表示もない。'),
});
