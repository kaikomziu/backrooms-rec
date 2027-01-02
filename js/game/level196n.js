// ---------- Level 196η（廃れし地域型商店街） ----------
// ・昭和の面影の、水に浸かった商店街。比較的安全
// ・入口：Level 100η ほか ／ 出口：地下鉄（101η）・裏路地（113η・132η）・黒猫について行く（420η）
let level196n = null;

function enterLevel196n(how) {
  const w = level196n = buildLevel196n(levelSeed()); w.seed = lastSeed;
  bkEnter('level196n', w, 'LEVEL 196η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '水に浸かった古い商店街。水は、どこかへゆっくり流れている。' });
  Object.assign(bkL, { follow: 0 });
}
function updateLevel196n(dt) {
  const s = bkTick('level196n', dt); if (!s) return; const { L, x } = s;
  if (Q196_CANAL(x | 0) && Math.random() < dt * 1.6) noiseHit(.14, 'lowpass', 700, 1, .05, .03);
  if ((L.drip -= dt) < 0) { L.drip = 14 + Math.random() * 14; for (let i = 0; i < 2; i++) setTimeout(() => blip(760 - i * 130, .18, 'triangle', .03), i * 190); }
  setPrompt(useLabel());
}
bkUses('level196n', {
  boat: bkNote('小舟を見る', '綱でつながれた木の舟。底に、少し水がたまっている。'), shop: bkTake('店の缶詰をもらう', ['果物の缶詰', '魚の缶詰', '瓶の飲み物'], i => `${i}があった。`, 45),
  can: bkNote('無線を確かめる', '通りには、誰でも使える無線の電波が来ている。'),
  cat: ['黒猫について行く', () => { const L = bkL; if (++L.follow < 3) { toast(L.follow === 1 ? '手を伸ばすと、するりと離れる。水の上を歩いていく。' : '振り返って鳴いた。待っているらしい。', 4); return; } L.follow = 0; bkGo('Level 420 η', '猫を追って角を曲がると、草の匂いがした。'); }],
  back: ['裏路地を進む', () => { const list = ['Level 113 η', 'Level 132 η'].filter(n => l20Has(n)); if (!list.length) return toast('同じ景色が続く。印をつけながら、本通りまで戻った。', 4.5); bkGo(list[Math.random() * list.length | 0], '路地の先は、別の町だった。'); }],
  metro: ['地下鉄の入口を進む', () => { if (l20Has('Level 101 η')) bkGo('Level 101 η', '階段の下は、乾いていた。'); else toast('階段の途中から水没している。進めない。', 3.5); }],
});
