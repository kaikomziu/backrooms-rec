// ---------- Level 41η（絹の道） ----------
// ・安全な取引の商店街。盗みや詐欺には、階層が罰を下す
// ・入口：Level 8η・43η・77η ほか ／ 出口：ネオンの街（77η・77.1η）・豪華な扉（420.1η）・「出口」（拡張都市）・噴水（103）
let level41n = null;

function enterLevel41n(how) {
  const w = level41n = buildLevel41n(levelSeed()); w.seed = lastSeed;
  bkEnter('level41n', w, 'LEVEL 41η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '硝子の丸天井の商店街。誰が店を出してもいい。盗みと詐欺だけは、いけない。' });
  Object.assign(bkL, { theft: 0, gaze: 0, look: 0 });
}
function updateLevel41n(dt) {
  const s = bkTick('level41n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 6 + Math.random() * 5; blip([392, 494, 587][Math.random() * 3 | 0], 1, 'triangle', .016); }
  setPrompt(useLabel());
}
const Q41_ITEMS = { zakka: ['手作りの小物', '石けん', '手帳'], book: ['古文書の翻訳本', '絶版の小説', '発禁になった本'], drug: ['傷薬', '胃薬', 'アーモンドウォーター'], cloth: ['革の鞄', '上着', '靴'], elec: ['乾電池', 'ゲームの入った記録棒', '番組の録画盤'], rest: ['温かい麺料理', '定食', '甘い飲み物'] };
const q41Shop = (id, name) => [`${name}を見る`, () => ask({ name, text: '対価を置けば、安全に取引できる。', choices: ['買う', '黙って持っていく', 'やめる'] }).then(i => {
  const item = Q41_ITEMS[id][Math.random() * 3 | 0];
  if (i === 0) { rustle(); toast(`${item}を手に入れた。`, 4); }
  else if (i === 1) { const n = ++bkL.theft; doGlitch(.4 + n * .3); noiseHit(.6, 'lowpass', 200, 1, .25, .02);
    if (n < 3) toast(n === 1 ? `${item}を持っていった。……左手の指先が、透けて消えかけている。` : `${item}を持っていった。手首から先の感覚が、無くなった。`, 6);
    else { bkL.theft = 0; doGlitch(2); toast('三度目の盗み。足元から火が上がった。……気がつくと、商店街の入口に倒れていた。', 7); placePlayer({ x: BK_P + 16, y: BK_P + 18, a: -Math.PI / 2 }); } }
})];
bkUses('level41n', {
  ...Object.fromEntries(Q41_SHOPS.map(([id, name]) => [id, q41Shop(id, name)])),
  talk: bkTalk(['「やあ！　何を探してる？　なんでも話そう」', '「誰かに指図されるのは、もうまっぴらだ」', '「ここは自由だ。店を出すのも自由だよ」']),
  trade: bkTalk(['「その靴、どこで手に入れた？　交換しないか」', '「詐欺をした店は、次の日には跡形も無いんだ」']),
  back: bkDoor('来た道を引き返す', 'Level 11', '看板の並ぶ道を戻ると、元の街だった。'),
  neon: ['ネオンに輝く街へ歩く', () => { const t = l20Has('Level 77.1 η') && Math.random() < .5 ? 'Level 77.1 η' : 'Level 77 η'; bkGo(t, '光の粒が、通りいっぱいに広がった。'); }],
  lux: ['豪華な扉を開ける', () => bkGo('Level 420.1 η', '色硝子の光が差した。')], exit: ['「出口」の扉を開ける', () => bkGo('The Backrooms Expansion City η', '夜景の街に出た。')],
  fountain: ['噴水を眺める', () => { if (l20Has('Level 103') && ++bkL.look >= 3) bkGo('Level 103', '水の向こうに扉が現れて、くぐった。'); else toast('水の音を聞いていると、時間を忘れる。', 3.5); }],
});
