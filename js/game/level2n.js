// ---------- Level 2η（工場地帯） ----------
// ・無人で稼働し続ける真夜中の工場。汚染と獣に注意
// ・入口：Level 1η・-2η ほか ／ 出口：階段・扉・雪・液体（8η・6.1η・966η・424η・999η・-999η・2.07η・1η・-1η・3η）
let level2n = null;

function enterLevel2n(how) {
  const w = level2n = buildLevel2n(levelSeed()); w.seed = lastSeed;
  bkEnter('level2n', w, 'LEVEL 2η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '真夜中の工場地帯。薬品の匂いがする。装備を探したほうがいい。' });
  Object.assign(bkL, { mask: 0, pipe: 0, gas: 0, long: 0, beast: 0 });
}
function updateLevel2n(dt) {
  const s = bkTick('level2n', dt); if (!s) return; const { L, x, y } = s, gas = Q2_GAS.some(([gx, gy, r]) => Math.hypot(x - gx, y - gy) < r);
  L.gas = gas && !L.mask ? L.gas + dt : Math.max(0, L.gas - dt);
  if (gas) bkSay('gas' + L.mask, L.mask ? '防毒面越しに、黄緑の靄が流れていく。' : '目と喉が痛い。ここの空気は吸えない。');
  if (L.gas > 6) { L.gas = 0; doGlitch(1.4); placePlayer({ x: BK_P + 16, y: BK_P + 17, a: -Math.PI / 2 }); toast('意識が遠のいた。……咳きこみながら、元の場所まで這い戻っていた。', 5); }
  const near = !L.beast && Math.hypot(x - 9, y - 12) < 2;
  if (near) { bkSay('roar' + (L.t / 12 | 0), '低い唸り。獅子の頭が、こちらを向いた。'); if (Math.hypot(x - 9, y - 12) < 1.3 && !L.pipe) { doGlitch(1); noiseHit(.8, 'lowpass', 500, 1, .3, .05); placePlayer({ x: BK_P + 16, y: BK_P + 17, a: -Math.PI / 2 }); toast('炎が吐き出された。走って逃げた。……素手で近づくものではない。', 5); } }
  if ((L.long += dt) > 300) { L.long = 0; bkGo('Level 3 η', '歩き回るうちに、夕飯の匂いのする町に出ていた。'); }
  if ((L.drip -= dt) < 0) { L.drip = 2.4; noiseHit(2.2, 'lowpass', 110, 3, .09, .3); }
  setPrompt(useLabel());
}
const q2Door = (label, to, text) => [label, () => bkGo(to, text)];
bkUses('level2n', {
  gear: ['装備を身に着ける', () => { bkL.mask = 1; bkL.pipe = 1; rustle(); toast('防毒面と、鉄の棒を手に入れた。', 4); }],
  chimera: [(s, L) => L.beast ? '' : L.pipe ? '[E] 鉄の棒で追い払う' : '[E] 獣を見る', (s, L) => { if (L.beast) return; if (!L.pipe) return toast('獅子の頭、山羊の胴、蛇の尾。素手では無理だ。', 4); L.beast = 1; noiseHit(.5, 'lowpass', 300, 1, .3, .01); toast('何度か打ち据えると、獣は配管の奥へ逃げていった。', 5); }],
  doll: bkTalk(['「巡回中です」', '「理由ですか。分かりません」', '「気がついたら、工場の中を歩いていました」', '「道をふさがないでください」']),
  canteen: q2Door('「食堂」の扉を開ける', 'Level 6.1 η', '万国の料理の匂い。地上一階だ。'), ship: q2Door('造船所の従業員控室に入る', 'Level 966 η', '控室の奥は、石畳の中庭だった。'),
  up: q2Door('階段を上る', 'Level 999 η', 'どこまでも上った。'), down: q2Door('階段を下りる', 'Level -999 η', 'どこまでも下りた。'),
  base: q2Door('地下への階段を進む', 'Level 8 η', 'コンクリートの通路に出た。'), snow: q2Door('積雪の上に倒れこむ', 'Level 424 η', '雪の中へ、すり抜けた。'),
  liquid: q2Door('黒い液体に潜る', 'Level 2.07 η', '息を止めて潜った。'),
  pit: ['床の薄い所をすり抜ける', () => { const t = l20Has('Level 1 η') && Math.random() < .5 ? 'Level 1 η' : 'Level -1 η'; bkGo(t, '床が、無かった。'); }],
});
