// ---------- Level 1η（ザ・リミナルルームズ） ----------
// ・居るだけで心が削れる。時計を見ると持ちなおす。正気を失うと明かりが消えて、いなくなる
// ・入口：Level -3η・3008η ほか ／ 出口：壁と通路と色々な扉
let level1n = null;

function enterLevel1n(how) {
  const w = level1n = buildLevel1n(levelSeed()); w.seed = lastSeed;
  bkEnter('level1n', w, 'LEVEL 1η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '黄ばんだ壁、湿った床。蛍光灯が唸っている。時計を見ておいたほうがいい。' });
  Object.assign(bkL, { mind: 0, hours: 0 });
}
function updateLevel1n(dt) {
  const s = bkTick('level1n', dt); if (!s) return; const { L, x, y } = s;
  const seen = Q1_EYES.some(([ex, ey]) => { const d = Math.hypot(ex - x, ey - y); return d < 9 && Math.cos(Math.atan2(ey - y, ex - x) - cam.a) > .9; });
  L.mind += dt * (seen ? 4 : 1); L.hours += dt;
  if (seen) bkSay('seen' + (L.t / 30 | 0), '何かがこちらを見ている。目を合わせていると、頭が痛む。');
  if (L.mind > 60) bkSay('self' + (L.t / 60 | 0), '自分の名前が、すぐに出てこない。時計を探そう。');
  lightLevel = L.mind > 80 ? Math.max(.12, 1 - (L.mind - 80) / 25) : 1;
  if (L.mind > 105) { L.mind = 0; lightLevel = 1; doGlitch(1.2); noiseHit(1, 'lowpass', 120, 1, .25, .05); placePlayer({ x: BK_P + 16, y: BK_P + 16, a: -Math.PI / 2 }); toast('真っ暗になった。……明かりが点くと、最初の場所に立っていた。自分が誰かは、まだ分かる。', 6); }
  if (L.hours > 420) { L.hours = 0; bkGo('Level 15 η', '何時間も歩いた。気づくと、草を踏んでいた。'); }
  if ((L.drip -= dt) < 0) { L.drip = 3; noiseHit(2.8, 'bandpass', 120, 8, .03, .4); }
  setPrompt(useLabel());
}
const q1Door = (label, to, text) => [label, () => bkGo(to, text)];
bkUses('level1n', {
  clock: ['時計を見て時刻を確かめる', () => { bkL.mind = 0; blip(880, .12, 'square', .03); toast('秒針が動いている。時刻を声に出した。頭がはっきりした。', 4); }],
  concrete: ['コンクリートの壁に体を預ける', () => bkGo('Level 1.5 η', '壁が柔らかく沈んだ。')],
  passage: q1Door('コンクリートの通路を進む', 'Level 8 η', '足音が硬く響きはじめた。'), narrow: q1Door('狭い横道を通る', 'Level 1.2 η', '肩をこすりながら抜けた。'),
  station: bkDoor('駅の入口を下りる', 'Level 20 η', '発車のベルが鳴った。'), glitch: ['崩れた壁に触れる', () => bkGo('Level 2 η', '手が、壁の中に吸いこまれた。')],
  white: q1Door('白い扉を開ける', 'Level 30 η', '話し声があふれ出した。'), grass: q1Door('草の生えた扉に入る', 'Level 420 η', '風と、草の匂い。'),
  latin: q1Door('“Non amici sed pratum est.” の扉を開ける', 'Level 420.1 η', '色硝子の光が差した。'), blue: q1Door('青い扉を開ける', 'Level 1.1 η', '青い光の中へ出た。'),
  red: q1Door('赤い廊下を進む', 'Level 18 η', '橙色の街灯の下、地下へ出た。'), bluec: q1Door('青い廊下を進む', 'Level 334 η', '白い砂の光が見えた。'),
  green: q1Door('緑の廊下を進む', 'Level 338 η', '緑の光に包まれた。'), rust: q1Door('錆びた廊下を進む', 'Level 21 η', '鉄の匂いがした。'), ice: q1Door('氷の通路を進む', 'Level 24 η', '息が凍った。'),
});
