// ---------- Level 36η（暗き病院） ----------
// ・見た目は陰鬱だが、怪我や病気を治してくれる。医師のことは記憶にも記録にも残らない
// ・出口：治療のあと、好きな階層へ ／ すり抜ける（44.4η）
let level36n = null;

function enterLevel36n(how) {
  const w = level36n = buildLevel36n(levelSeed()); w.seed = lastSeed;
  bkEnter('level36n', w, 'LEVEL 36η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '暗い病院の廊下。遠くで、車輪の音がする。ここは、傷を治してくれる。' });
  Object.assign(bkL, { healed: 0 });
}
function updateLevel36n(dt) {
  const s = bkTick('level36n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 5 + Math.random() * 8; for (let i = 0; i < 3; i++) setTimeout(() => noiseHit(.06, 'bandpass', 900, 6, .05, .005), i * 220); }
  setPrompt(useLabel());
}
const Q36_TO = [['The Hub', 'Hub'], ['Level 0', '黄色い部屋'], ['Level 4', '無人のオフィス'], ['Level 11', '終わらない街'], ['Level 420 η', '草原'], ['Level -25 η', '住宅街']];
bkUses('level36n', {
  treat: ['治療を受ける', () => { fadeTo(1, 1, '#f4f8f4'); const q = bkL; setTimeout(() => { if (bkL !== q || scene !== 'level36n') return; fadeTo(0, 1.4); q.healed = 1; toast('傷は、跡も残っていない。誰が治してくれたのか、思い出せない。受付で行き先を選べるらしい。', 6); }, 1600); }],
  doctor: ['受付に声をかける', () => { if (!bkL.healed) return toast('「まず、治療室へどうぞ」', 3.5); const list = Q36_TO.filter(a => l20Has(a[0])); ask({ name: '受付', text: '「どちらまで、お送りしますか」', choices: [...list.map(a => a[1]), 'まだいる'] }).then(i => { if (list[i]) bkGo(list[i][0], '「お大事に」'); }); }],
  bed: bkNote('病室で休む', '清潔なシーツ。よく眠れそうだ。'), photos: bkNote('壁の写真を見る', '退院した人たちの写真。どれも、顔を覚えられない。'),
  clip: ['床の暗がりをすり抜ける', () => bkGo('Level 44.4 η', '床が、無かった。')],
});
