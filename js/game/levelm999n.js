// ---------- Level -999η（最後の裏世界） ----------
// ・The Frontrooms へ帰れる、数少ない場所。生き物はいない
// ・入口：Level -753η・11・10η・2η ほか ／ 出口：下りきる（帰還）・飛び降りる（The Void・Level 0）・手すりを滑る（-10000η）・すり抜ける（11）
let levelm999n = null;

function enterLevelm999n(how) {
  const w = levelm999n = buildLevelm999n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm999n', w, 'LEVEL -999η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白い螺旋階段。下りた段は、振り返るともう見えない。' });
  Object.assign(bkL, { step: 0 });
}
function updateLevelm999n(dt) {
  const s = bkTick('levelm999n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 8 + Math.random() * 8; blip(520, 2.4, 'sine', .014); }
  setPrompt(useLabel());
}
const QM999_STEPS = ['一段ずつ下りる。横穴に、屋根の連なりが見える。', 'まだ下がある。草原を渡る風の音がした。', '足が重い。二キロは下りた気がする。どこかで、朝の町の音がする。'];
bkUses('levelm999n', {
  down: [(s, L) => L.step < 3 ? '[E] 階段を下りる' : '[E] 最後の段を下りる', (s, L) => {
    if (L.step < 3) { const q = L; fadeTo(.9, .8); toast(QM999_STEPS[L.step++], 4.5); setTimeout(() => { if (bkL === q && scene === 'levelm999n') fadeTo(0, 1.2); }, 1400); return; }
    L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 2, '#fffaf0'); const q = L; setTimeout(() => { if (bkL === q && scene === 'levelm999n') enterFrontrooms('lm999'); }, 2300);
  }],
  jump: ['階段の内側へ飛び降りる', () => ask({ name: '吹き抜け', text: '底は見えない。戻ることはできない。', choices: ['引き返す', '飛び降りる'] }).then(i => { if (i === 1) bkGo(Math.random() < .5 ? 'The Void' : 'Level 0', '体が浮いた。'); })],
  slide: ['手すりに乗って滑る', () => bkGo('Level -10000 η', '止まれない。景色が市松模様になっていく。')],
  window: bkNote('横穴をのぞく', ['住宅街が見える。向こうからは、こちらは見えないらしい。', '広い草原。手は届かない。']),
  noclip: ['壁の薄い所をすり抜ける', () => bkGo('Level 11', '気がつくと、街の歩道だった。')],
});
