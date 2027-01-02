// ---------- Level 26 η（グラファイトの商店街） ----------
// ・黒鉛でできた商店街。空は完全な闇で、動くと明かりが点く。／ 出口：マンホール（6η）・色のついたベンチで眠る（53η）・金庫（27η は未作成）
let level26n = null;

function enterLevel26n(how) {
  const w = level26n = buildLevel26n(levelSeed()); w.seed = lastSeed;
  bkEnter('level26n', w, 'LEVEL 26η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '黒鉛の商店街。空は真っ暗だ。歩くと、近くの明かりが点いていく。' });
  Object.assign(bkL, { px: 0, py: 0, glow: .6 });
}
function updateLevel26n(dt) {
  const s = bkTick('level26n', dt); if (!s) return;
  const { L } = s;
  const moving = Math.hypot(cam.x - L.px, cam.y - L.py) > dt * .4; L.px = cam.x; L.py = cam.y;
  L.glow = Math.max(.7, Math.min(1.25, L.glow + (moving ? dt * 1.2 : -dt * .35))); lightLevel = L.glow;
  setPrompt(useLabel());
}
bkUses('level26n', {
  safe: bkNote('金庫を調べる', 'カリグラフィーのような模様に覆われている。暗証番号は分からない。壊すのはやめておいた。'), hole: bkDoor('マンホールの蓋を開けて入る', 'Level 6 η', 'はしごの下は、橙色の通りだった。'),
  bench: ['色のついたベンチで眠る', () => bkGo('Level 53 η', 'まぶたを閉じると、遠くで発車のベルが鳴った。')], walk: bkNote('通りの先を見る', '同じ店の形が、どこまでも並んでいる。'),
});
