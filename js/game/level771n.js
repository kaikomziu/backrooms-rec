// ---------- Level 77.1η（ネオンのルテティア） ----------
// ・パリ、マルセイユ、マドリード、古代ローマとアテネが混ざった夜の街。陽気なロボットが歩く
// ・入口：Level 162η・6.1η・77η ほか ／ 出口：扉・地下鉄・地上駅・地下・路地・暗い部屋・仮装
let level771n = null;

function enterLevel771n(how) {
  const w = level771n = buildLevel771n(levelSeed()); w.seed = lastSeed;
  bkEnter('level771n', w, 'LEVEL 77.1η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '紫の夜空。ネオンと石柱と鉄の塔が、同じ通りに並んでいる。' });
}
function updateLevel771n(dt) {
  const s = bkTick('level771n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = .5; blip([262, 330, 392, 523][(L.t * 2 | 0) % 4], .3, 'triangle', .02); }
  setPrompt(useLabel());
}
const q771List = (title, text, list) => { const l = list.filter(a => l20Has(a[1])); ask({ name: title, text, choices: [...l.map(a => a[0]), 'やめる'] }).then(i => { if (l[i]) bkGo(l[i][1], '車窓のネオンが、線になって流れた。'); }); };
bkUses('level771n', {
  club: bkDoor('「ナイトクラブ」の建物に入る', 'Level 77.01 η', '低い音が、腹に響いた。'),
  yellow: ['黄色い部屋で何日も過ごす', () => bkGo('Level 0', '黄色い壁を見つめているうちに、唸りが聞こえてきた。')],
  station: ['地上駅から列車に乗る', () => q771List('時刻表', '優等列車と直通列車が出る。', [['ホームの乗り換え', 'Level 20 η'], ['急行：山の手', 'Level 13 η'], ['急行：草原', 'Level 420 η'], ['急行：長屋の街', 'Level 966 η'], ['直通：古い浴場', 'Level -753 η']])],
  subway: ['ゴムタイヤの地下鉄に乗る', () => q771List('地下鉄', 'どの電車も静かに滑りこんでくる。', [['中心街', 'Level 11'], ['工場の街', 'Level 450'], ['ネオンのウッジ', 'Level 77 η'], ['拡張都市', 'The Backrooms Expansion City η']])],
  under: bkDoor('地下へ下りる', 'Level -753 η', '湯気の匂いが上がってきた。'), alley: bkDoor('路地裏に入る', 'Level -753 η', '路地の突き当たりは、石造りの一室だった。'),
  dark: ['暗い部屋に留まり続ける', () => q771List('暗い部屋', '目が慣れない。どこかへ引かれる。', [['闇のほうへ', 'Level 6'], ['街灯の気配のほうへ', 'Level 9']])],
  parade: ['路上で仮装大会を始める', () => bkGo('Level 9', 'ロボットたちと練り歩くうちに、静かな郊外に出ていた。')],
  temple: bkNote('神殿を見上げる', '駅舎ほどもある神殿。供え物の棚は、いつも満たされている。'), tower: bkNote('鉄の塔を見る', '本物によく似ているが、足元の銘板は読めない。'),
  robot: bkTalk(['「ボンソワール！　踊っていかないか？」', '「静かに過ごしたいなら、地下の浴場がいいよ」', '「長くいると、約束を忘れっぽくなるんだ。気をつけてね！」']),
});
