// ---------- Level 3η（色褪せない記憶） ----------
// ・昭和の下町。長くいるほど懐かしさが強くなり、しまいには住みついてしまう
// ・入口：Level 8η・53η・2η・23η ／ 出口：公衆電話（4η）・食堂（6.1η）・マンホール（8η）・古民家（6η）・民宿（178η）・教会（23η）・住みつく（2η）
let level3n = null;

function enterLevel3n(how) {
  const w = level3n = buildLevel3n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level3n', w, 'LEVEL 3η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '蒸し暑い路地。どこかの家から、夕飯の支度の音がする。来たことがある気がする。' }); L.gauge = 0; L.stage = 0;
}
const V3N = [[120, '角を曲がるたびに、知っている景色だと思う。そんなはずはないのに。'], [240, '「おかえり」と声をかけられた。返事をしそうになった。'], [360, 'ここが自分の家だ。なぜ出ようとしていたのだろう。（公衆電話で、帰りたいと強く思えば出られる）']];
function updateLevel3n(dt) {
  const s = bkTick('level3n', dt); if (!s) return; const { L, x, y } = s;
  L.gauge += dt * (x > 13 && x < 19.5 && y > 10 && y < 15.5 ? 5 : 1);
  const n = V3N.findIndex(([t]) => L.gauge < t), stage = n < 0 ? 3 : n;
  if (stage > L.stage) { L.stage = stage; doGlitch(.3); toast(V3N[stage - 1][1], 6); }
  fxFilter = stage ? `sepia(${stage * .25})` : '';
  if (L.gauge > 450 && !L.busy && l20Has('Level 2 η')) return bkGo('Level 2 η', '「ここに、ずっと住もう」。そう思った瞬間、景色が変わった。');
  if ((L.drip -= dt) < 0) { L.drip = 6 + Math.random() * 7; if (Math.random() < .5) for (let i = 0; i < 6; i++) setTimeout(() => bkL === L && blip(2100, .05, 'square', .006), i * 90); else { blip(660, .6, 'sine', .02); setTimeout(() => bkL === L && blip(523, .9, 'sine', .016), 500); } }
  setPrompt(useLabel());
}
bkUses('level3n', {
  talk: bkTalk(['「今日も暑いねえ。お茶でも飲んでいきな」', 'こちらをじっと見て、何も言わない。', '「どこの子だい。……ああ、うちの子か」']),
  phone: ['公衆電話の前で、帰りたいと強く思う', () => bkGo('Level 4 η', '受話器の向こうで、知らない静けさがした。')],
  move: bkNote('町内の掲示板を読む', '色あせた紙に、盆踊りの知らせ。日付のところだけ、読めない。'),
  dining: bkDoor('「大衆食堂」の戸を開ける', 'Level 6.1 η', 'のれんをくぐると、広い食堂だった。'),
  church: bkDoor('教会の戸を開ける', 'Level 23 η', '扉の先は、静かな玄関だった。'),
  inn: bkDoor('「民宿」の戸を開ける', 'Level 178 η', '帳場の明かりと、木の匂い。'),
  oldhouse: bkDoor('古民家の戸を開ける', 'Level 6 η', '中は真っ暗だった。振り返ると、下町は無かった。'),
  hole: bkDoor('マンホールを開ける', 'Level 8 η', 'はしごを下りると、湿ったコンクリートの通路だった。'),
});
