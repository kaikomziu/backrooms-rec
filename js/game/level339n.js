// ---------- Level 339η（公共建造物群） ----------
// ・生き物のいない、安全な公共建築の街。8 日に一度の雨
// ・入口：Level 43η・178η ほか ／ 出口：広場で眠る（178η・35η）・扉と門と、生成の限界（340η）
let level339n = null;

function enterLevel339n(how) {
  const w = level339n = buildLevel339n(levelSeed()); w.seed = lastSeed;
  bkEnter('level339n', w, 'LEVEL 339η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '学校、病院、裁判所。どの建物も、同じ高さで切り取られている。' });
  bkL.gap = 0;
}
function updateLevel339n(dt) {
  const s = bkTick('level339n', dt); if (!s) return; const { L, x, y } = s;
  level339n.rain.off = !(L.t % 200 > 160);
  const between = y < 9 && (x > 11 && x < 13 || x > 19 && x < 21);
  L.gap = between ? L.gap + dt : 0; if (between) bkSay('gap', '建物の間は、やけに静かだ。');
  if (L.gap > 14) { L.gap = 0; if (Math.random() < .5) bkGo('Level 43 η', '建物のすき間が、どんどん狭い路地になっていった。'); }
  setPrompt(useLabel());
}
bkUses('level339n', {
  school: bkNote('学校に入る', '教室の電気が点いている。無線もつながる。'), hosp: bkNote('病院に入る', '薬の棚は補充されていた。'), court: bkNote('裁判所に入る', '誰もいない法廷に、自分の咳が響いた。'), city: bkNote('市役所に入る', '番号札の機械が、1 番を出した。'),
  stock: bkTake('物資の棚を見る', ['缶詰', '包帯', 'アーモンドウォーター', '乾電池'], i => `${i}を手に入れた。時間がたつと、また並ぶ。`, 40), field: bkTake('畑の野菜を採る', ['大根', 'トマト', '小松菜'], i => `${i}を採った。`, 60), gap: bkNote('建物の間をのぞく', 'しばらく立ち止まっていると、どこかへ抜けられそうだ。'),
  square: ['和風の広場で眠る', () => { const t = l20Has('Level 35 η') && Math.random() < .5 ? 'Level 35 η' : 'Level 178 η'; bkGo(t, '縁台に横になった。目が覚めると、畳の匂いがした。'); }],
  slot: ['ゲームセンターのスロットを回す', () => { if (Math.random() < .35) bkGo('Level 399', '7・7・7。画面の光が、あふれ出した。'); else { blip(220, .3, 'square', .05); toast('そろわなかった。', 2); } }],
  locker: ['ロッカーの中に入る', () => bkGo('Level 176 η', '扉を閉めて、開けると、コンテナの街だった。')],
  basement: ['何も無い建物の地下を探る', () => bkGo('Level The White Building η', '階段の先が、真っ白だった。')],
  homec: ['ホームセンターに入る', () => bkGo('Level 3008 η', '青と黄色の看板の下へ入った。')], portal: ['光る門をくぐる', () => bkGo('Level 420 η', '光の向こうに、草原があった。')],
  edge: ['建物が生まれる限界から飛び降りる', () => ask({ name: '生成の限界', text: 'この先には、まだ何も作られていない。下は見えない。', choices: ['引き返す', '飛び降りる'] }).then(i => { if (i !== 1) return; if (l20Has('Level 340 η')) bkGo('Level 340 η', '体が浮いて、落ちた。'); else bkGo('The Void', '体が浮いて、どこまでも落ちていった。'); })],
});
