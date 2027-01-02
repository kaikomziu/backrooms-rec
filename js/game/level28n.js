// ---------- Level 28 η（図書館つき研究所） ----------
// ・研究室が廊下で連なり、上の階は果てのない図書館。／ 出口：専用通路（1216η）・エレベーター（性格で行き先が変わる）
let level28n = null;

function enterLevel28n(how) {
  const w = level28n = buildLevel28n(levelSeed()); w.seed = lastSeed;
  bkEnter('level28n', w, 'LEVEL 28η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白い研究室と、どこまでも続く本棚。機械の小さな音だけがする。' });
  Object.assign(bkL, {  });
}
function updateLevel28n(dt) {
  const s = bkTick('level28n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * .35) blip(1300 + Math.random() * 600, .04, 'sine', .015);
  setPrompt(useLabel());
}
bkUses('level28n', {
  to676n: bkAny('古い紙の匂いのする通路へ', ['Level 676 η'], '本棚の間を抜けると、畳の通路だった。'),
  passage: bkDoor('専用通路を進む', 'Level 1216 η', '通路の先は、見覚えのあるオフィスだった。'),
  lift: ['エレベーターに乗る', () => { const T = [['考えるより、感じるほうだ', ['Level 23 η', 'Level 230 η']], ['人と話すのが好きだ', ['Level 41 η', 'Level 77.01 η', 'Level 200 η', 'Level 420 η', 'Level 420.3 η']], ['筋道を立てて考えたい', ['Level 1216 η']], ['決まったとおりに進めたい', ['Level 11', 'Level 66 η', 'Level 519 η']]];
    ask({ title: '注意書き', text: '扉の前の注意書き：「あなたに近いのはどれですか」', options: T.map(t => t[0]) }).then(i => { if (i == null || !T[i]) return; const a = T[i][1].filter(n => l20Has(n)); if (a.length) bkGo(a[Math.random() * a.length | 0], 'エレベーターが、静かに動き出した。'); }); }],
  vend: bkTake('自販機を使う', ['コーヒー', 'アーモンドウォーター', '栄養ゼリー'], i => `${i}が出てきた。`, 30), book: bkNote('本を読む', ['見たことのある言語の本だ。階層の記録らしい。', '「知りたいと思う人だけが、ここへ来る」と書き込みがある。']),
});
