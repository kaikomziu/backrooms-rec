// ---------- Level 24 η（氷菓子の洞窟） ----------
// ・氷菓子の壁と、色のついた液体の流れる極寒の洞窟。水はアーモンドウォーター。／ 出口：相互移動のポータル（420η・1216η）・金属の扉（8η）・黒い扉（26η）・石の扉（66η・-753η）
let level24n = null;

function enterLevel24n(how) {
  const w = level24n = buildLevel24n(levelSeed()); w.seed = lastSeed;
  bkEnter('level24n', w, 'LEVEL 24η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '氷菓子でできた洞窟。息が白い。色のついた水が、足もとを流れている。' });
  Object.assign(bkL, { cold: 30 });
}
function updateLevel24n(dt) {
  const s = bkTick('level24n', dt); if (!s) return;
  const { L } = s;
  if ((L.cold -= dt) < 0) { L.cold = 55; toast('指先の感覚が鈍い。長くは居られない寒さだ。', 3.5); }
  if (Math.random() < dt * .6) blip(900 + Math.random() * 700, .06, 'sine', .018);
  setPrompt(useLabel());
}
bkUses('level24n', {
  metal: bkDoor('金属の扉を開ける', 'Level 8 η', '扉の向こうは、地下の通路だった。'), black: bkDoor('黒い扉を開ける', 'Level 26 η', '黒鉛のにおいがした。'),
  stone: bkAny('石の扉を開ける', ['Level 66 η', 'Level -753 η'], '石段を上がると、古い城だった。'), portal: bkAny('光る枠をくぐる', ['Level 420 η', 'Level 1216 η'], '光を抜けると、寒さが消えた。'),
  spring: bkTake('湧き水を飲む', ['金色の水'], i => `${i}は甘い。体の痛みが引いていく。`, 60),
});
