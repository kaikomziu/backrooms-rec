// ---------- Level 77η（ネオンの街） ----------
// ・時刻は夜 8 時のまま。店員の代わりに、妖怪の姿をしたロボットが歩く
// ・入口：Level 8η・6.1η ほか ／ 出口：各ビルの扉・地上駅（20η）・地下鉄と急行（11・拡張都市 η・13η・420η・966η・-753η）
let level77n = null;

function enterLevel77n(how) {
  const w = level77n = buildLevel77n(levelSeed()); w.seed = lastSeed;
  bkEnter('level77n', w, 'LEVEL 77η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'ネオンに照らされた街。時計は、夜の 8 時を指したままだ。' });
}
function updateLevel77n(dt) {
  const s = bkTick('level77n', dt); if (!s) return; const { L } = s, rain = L.t % 110 > 70;
  level77n.rain.off = !rain; if (rain) { bkSay('rain' + (L.t / 110 | 0), '雨が降りだした。ネオンが、路面ににじむ。'); if ((L.drip -= dt) < 0) { L.drip = .9; noiseHit(1.1, 'highpass', 2600, 1, .02, .2); } }
  setPrompt(useLabel());
}
const q77Door = (label, to, text) => [label, () => bkGo(to, text)];
bkUses('level77n', {
  y: q77Door('黄色い部屋の扉を開ける', 'Level 0', '蛍光灯の唸りが、戻ってきた。'), play: q77Door('屋内の遊び場に入る', 'Level 4 η', '子供向けの音楽が聞こえた。'),
  eat: q77Door('食堂に入る', 'Level 6.1 η', '湯気と、料理の匂い。'), church: q77Door('教会に入る', 'Level 23 η', '静かな光の中へ出た。'),
  temple: q77Door('寺院に入る', 'Level 23.1 η', '線香の匂いがした。'), alley: q77Door('暗い路地裏へ入る', 'Level 43 η', 'ネオンの光が、届かなくなった。'),
  wood: q77Door('木造の建物に入る', 'Level 519 η', '磨かれた板の匂いがした。'), dark: q77Door('灯りのない通りを進む', 'Level 6 η', '壊れかけた街に出た。'),
  station: bkDoor('地上駅のホームへ上がる', 'Level 20 η', '発車のベルが鳴った。山あいの空気がした。'),
  subway: ['地下鉄に乗る', () => {
    const list = [['各駅停車：中心街', 'Level 11'], ['直通：拡張都市', 'The Backrooms Expansion City η'], ['急行：山の手', 'Level 13 η'], ['急行：ルテティア', 'Level 77.1 η'], ['急行：草原', 'Level 420 η'], ['急行：長屋の街', 'Level 966 η'], ['急行：古い浴場', 'Level -753 η']].filter(x => l20Has(x[1]));
    ask({ name: '地下鉄の時刻表', text: 'どの電車も、定刻どおりに来る。', choices: [...list.map(x => x[0]), '乗らない'] }).then(i => { if (list[i]) bkGo(list[i][1], '扉が閉まり、車窓のネオンが流れていった。'); });
  }],
  shop: bkTake('商店の棚を見る', ['温かい缶のお茶', '菓子パン', '折りたたみ傘', '昔の雑誌'], i => `${i}を手に取った。棚はすぐに補充される。`, 60),
  robot: bkTalk(['「こんばんは。道に迷ったら、地下鉄へ」', '「この街の店員は、私たちだけなんです」', '「図書館には、何百万冊もありますよ」']),
});
