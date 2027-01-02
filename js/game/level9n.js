// ---------- Level 9η（雨の公園） ----------
// ・いつも小雨の公園。長く居たり、ベンチやブランコに座っていると、なつかしい幻が見えてくる。アーモンドウォーターで元に戻る
// ・入口：Level 8η・17η・53η・256η・69η ／ 出口：真新しいマンホール（8η）・深い森（17η）・3 段階目の幻（The Void）
let level9n = null;

function enterLevel9n(how) {
  const w = level9n = buildLevel9n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level9n', w, 'LEVEL 9η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '細かい雨が降っている。広い公園だ。遠くで、ブランコの鎖が鳴った。' });
  L.gauge = 0; L.sit = false; L.stage = 0; L.wood = 0;
  L.rain = bkRain(w, l9nTex().paint); L.rain.off = false;
}
const V9N_STAGE = [[90, '子どものころの公園が、目の前の景色に重なって見えた。名前を呼ぶ声がした気がする。'], [180, 'いちばん楽しかった日のことばかり思い出す。……帰りたい。水を飲んだほうがいい。'], [270, '足もとが薄く見える。ここを出ないと、戻れなくなる。']];
function updateLevel9n(dt) {
  const s = bkTick('level9n', dt); if (!s) return; const { L, x, y } = s;
  if (L.sit && Math.hypot(cam.x - L.sitX, cam.y - L.sitY) > .12) { L.sit = false; cam.h = .5; toast('立ち上がった。', 2); }
  L.gauge += dt * (L.sit ? 3 : 1);
  const n = V9N_STAGE.findIndex(([t]) => L.gauge < t), stage = n < 0 ? 3 : n;
  if (stage > L.stage) { L.stage = stage; doGlitch(.3 + stage * .15); toast(V9N_STAGE[stage - 1][1], 6); }
  fxFilter = stage ? `sepia(${stage * .22}) blur(${stage === 3 ? 1.2 : 0}px)` : '';
  if (L.gauge > 330 && !L.busy) return bkGo('The Void', 'どうしても帰りたくて、地面に体を押しつけた。……すり抜けた。');
  if (x > 22 && y > 22) { bkSay('wood', '木が深くなる。空が、だんだん暗くなっていく。'); L.wood += dt; lightLevel = Math.max(.45, 1 - L.wood * .06); if (L.wood > 10 && !L.busy) return bkGo('Level 17 η', 'まっすぐ歩き続けると、背筋が冷えて、雨の夜の森にいた。'); }
  else { L.wood = 0; lightLevel = 1; }
  if ((L.drip -= dt) < 0) { L.drip = .35 + Math.random() * .4; noiseHit(.3, 'highpass', 3200, 1, .018, .08); }
  setPrompt(useLabel());
}
const v9nSit = s => { const L = bkL; L.sit = true; cam.h = .38; L.sitX = cam.x; L.sitY = cam.y; toast('腰を下ろした。雨の音が、遠くなる。', 4); };
bkUses('level9n', {
  swing: ['ブランコに座る', v9nSit],
  bench: ['ベンチに座る', v9nSit],
  slide: bkNote('すべり台をすべる', 'ぬれていて、思ったより速くすべった。'),
  water: ['水を飲む', (s, L) => { noiseHit(.5, 'bandpass', 1200, 3, .08, .05); L.gauge = 0; L.stage = 0; fxFilter = ''; toast('アーモンドウォーターだ。頭の中の霧が、すっと晴れた。', 4); }],
  hole: bkDoor('真新しいマンホールを開ける', 'Level 8 η', 'はしごを下りると、湿ったコンクリートの通路だった。'),
  oldhole: ['古いマンホールを開ける', () => { const to = ['Level 3 η', 'Level 8 η'].filter(n => l20Has(n)); bkGo(to[Math.random() * to.length | 0], 'はしごは、思ったよりずっと長かった。'); }],
});
