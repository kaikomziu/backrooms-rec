// ---------- Level 42.1η（雪の箱庭） ----------
// ・雪の降り続く町。物資は時間がたつと戻る。吹雪のときは屋内へ
// ・入口：Level 48η・118 ほか ／ 出口：建物・通り・水・祈り
let level421x1n = null;

function enterLevel421x1n(how) {
  const w = level421x1n = buildLevel421x1n(levelSeed()); w.seed = lastSeed;
  bkEnter('level421x1n', w, 'LEVEL 42.1η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '雪の降る住宅街。足音が、すぐに消える。' });
  Object.assign(bkL, { storm: 0, next: 60 });
}
function updateLevel421x1n(dt) {
  const s = bkTick('level421x1n', dt); if (!s) return; const { L } = s;
  if (L.storm > 0) { if ((L.storm -= dt) <= 0) { lightLevel = 1; L.next = 90 + Math.random() * 60; toast('吹雪がやんだ。', 3); } }
  else if ((L.next -= dt) < 0) { L.storm = 20; lightLevel = .6; toast('猛吹雪だ。背中のあたりで、何かが風よけになってくれている気がする。', 6); }
  if ((L.drip -= dt) < 0) { L.drip = L.storm > 0 ? 1.4 : 7; noiseHit(L.storm > 0 ? 2 : 1, 'bandpass', 500, .7, L.storm > 0 ? .14 : .04, .5); }
  setPrompt(useLabel());
}
const q421Go = (label, to, text) => [label, () => bkGo(to, text)];
bkUses('level421x1n', {
  home: bkTake('家の食料をもらう', ['缶詰', '毛布', '温かいお茶', '救急箱'], i => `${i}があった。しばらくすると、また戻るらしい。`, 60),
  office: ['オフィスのある建物を進む', () => { const t = l20Has('Level 966.11 η') && Math.random() < .5 ? 'Level 966.11 η' : 'Level 4'; bkGo(t, '廊下の先は、見覚えのある事務所だった。'); }],
  alley: q421Go('黒く狭い通りを進む', 'Level 26 η', '黒い壁のあいだを抜けた。'), ghost: q421Go('お化け屋敷に入る', 'Level 45 η', '提灯が、ひとりでにともった。'), cafe: q421Go('喫茶店に入る', 'Level 50 η', '珈琲の匂いがした。'),
  water: q421Go('水浸しの所を進む', 'Level 113 η', '靴の中まで冷たい。'), sun: q421Go('太陽に向かって祈る', 'Level 420 η', '光の中で、目を閉じた。'), western: q421Go('洋風の建物に入る', 'Level 966 η', '石畳の中庭に出た。'),
});
