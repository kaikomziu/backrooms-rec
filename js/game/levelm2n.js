// ---------- Level -2η（階層ホテル） ----------
// ・5 階建ての、客室の無いホテル。幻覚を見せる。生き物は襲ってこないが、3 体を倒すと道が開く
// ・入口：Level -1η・66η ／ 出口：客室の扉（0）・玄関（-3η・2η）・3 体を倒す（178η）
let levelm2n = null;

function enterLevelm2n(how) {
  const w = levelm2n = buildLevelm2n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm2n', w, 'LEVEL -2η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '立派なロビー。客室の扉はあるのに、部屋番号がどこにも無い。' });
  Object.assign(bkL, { armed: 0, down: {} });
}
function updateLevelm2n(dt) {
  const s = bkTick('levelm2n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 14 + Math.random() * 16; if (Math.random() < .5) { for (let i = 0; i < 5; i++) setTimeout(() => blip(600 + Math.random() * 500, .08, 'sawtooth', .025), i * 90); toast(['耳元で、甲高い声がした。', 'あの日の自分の声が、廊下の奥から聞こえた。', '「出口」と書いた扉が見えた気がした。瞬きをすると、ただの壁だった。'][Math.random() * 3 | 0], 4.5); } else noiseHit(.6, 'bandpass', 900, 3, .06, .05); }
  setPrompt(useLabel());
}
const qm2Foe = (name, id) => [(s, L) => L.down[id] ? '' : L.armed ? `[E] ${name}を倒す` : `[E] ${name}を見る`, (s, L) => {
  if (L.down[id]) return;
  if (!L.armed) return toast(`${name}は、こちらをじっと見ている。素手では近づきたくない。`, 4);
  L.down[id] = 1; doGlitch(.5); noiseHit(.4, 'lowpass', 260, 1, .3, .01);
  const n = Object.keys(L.down).length; toast(`${name}は動かなくなった。（${n} / 3）`, 4);
  if (n >= 3) setTimeout(() => bkGo('Level 178 η', '静かになった。奥の壁に、温かい明かりの戸が現れた。'), 2500);
}];
bkUses('levelm2n', {
  weapon: ['台の上の刃物を取る', () => { bkL.armed = 1; rustle(); toast('刃物を手に取った。', 3); }],
  vamp: qm2Foe('血を吸う人影', 'vamp'), slime: qm2Foe('ぬめる塊', 'slime'), native: qm2Foe('透けた体の男', 'native'),
  family: bkNote('見覚えのある顔に近づく', '家族にそっくりだ。名前を呼んでも、同じ言葉を返すだけだった。'),
  front: bkNote('受付の宿帳を開く', 'どの頁にも、自分の名前が自分の字で書いてある。'), sofa: bkNote('ソファで休む', '忘れていた表の世界の思い出が、急に浮かんできた。'),
  room: ['客室の扉を開ける', () => bkGo('Level 0', '扉の先は部屋ではなく、黄色い壁紙の迷路だった。')],
  entrance: ['玄関の床に体を沈める', () => { const t = l20Has('Level -3 η') && Math.random() < .6 ? 'Level -3 η' : l20Has('Level 2 η') ? 'Level 2 η' : 'Level 2'; bkGo(t, '絨毯が、水面のように沈んだ。'); }],
});
