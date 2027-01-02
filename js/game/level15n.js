// ---------- Level 15η（草原） ----------
// ・曇り空の草原。ときどき雷雨。遮るものはほとんどない
// ・入口：Level 30η・42η ほか ／ 出口：木（97η）・同じ方向へ歩き続ける（16η）・黒い木（-1η）・まれに 420η・117η
let level15n = null;

function enterLevel15n(how) {
  const w = level15n = buildLevel15n(levelSeed()); w.seed = lastSeed;
  bkEnter('level15n', w, 'LEVEL 15η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '曇り空の草原。木の枝に、麻紐で物がぶら下がって揺れている。' });
  Object.assign(bkL, { walk: 0, dir: null, px: cam.x, py: cam.y, rare: 70 + Math.random() * 90 });
}
function updateLevel15n(dt) {
  const s = bkTick('level15n', dt); if (!s) return; const { L, x, y } = s, rain = L.t % 90 > 55;
  level15n.rain.off = !rain;
  if (rain) { bkSay('rain' + (L.t / 90 | 0), '激しい雨になった。雷が近い。'); if ((L.drip -= dt) < 0) { L.drip = 2 + Math.random() * 4; noiseHit(2, 'lowpass', 140, 1, .22, .05); vlight.on = false; } }
  // 同じ向きに歩き続けた距離を数える（区画の送り返しは無視する）
  let dx = cam.x - L.px, dy = cam.y - L.py; L.px = cam.x; L.py = cam.y; dx -= Math.round(dx / BK_P) * BK_P; dy -= Math.round(dy / BK_P) * BK_P;
  const d = Math.hypot(dx, dy);
  if (d > .001) { const a = Math.atan2(dy, dx); if (L.dir == null || Math.abs(Math.atan2(Math.sin(a - L.dir), Math.cos(a - L.dir))) > .6) { L.dir = a; L.walk = 0; } L.walk += d; }
  if (L.walk > 55) bkSay('far', '同じ方角へ歩き続けている。景色の色が、少しずつ変わってきた。');
  if (L.walk > 110) { L.walk = 0; bkGo('Level 16 η', '草原が途切れ、赤い葉が舞いはじめた。'); }
  if (Math.hypot(x - Q15_BLACK[0], y - Q15_BLACK[1]) < 3) bkSay('near', '黒い木の周りは、足元の感覚がおかしい。');
  if (L.t > L.rare) { L.rare += 120; if (Math.random() < .25) { const t = l20Has('Level 117 η') && Math.random() < .5 ? 'Level 117 η' : 'Level 420 η'; bkGo(t, '歩いているうちに、いつのまにか知らない場所にいた。'); } }
  setPrompt(useLabel());
}
bkUses('level15n', {
  hang: bkTake('吊るされた物を取る', ['すっぱくなったパン', '壊れやすそうなナイフ', 'ぬるい缶詰', '数字の刻まれた鍵'], i => `${i}を取った。どれも、少し質が悪い。`, 90),
  black: ['黒い木の根元に体を預ける', () => bkGo('Level -1 η', '地面が抜けた。蛍光灯の無い地下に落ちていた。')],
  trunk: ['木の幹に体を預ける', () => { if (l20Has('Level 97 η')) bkGo('Level 97 η', '幹の中へ、すり抜けた。'); else { doGlitch(.3); toast('幹がわずかに沈んだ。まだ、向こう側は無いらしい。', 4); } }],
});
