// ---------- Level 50 η（静かな茶室） ----------
// ・畳の書斎と茶室と休憩室が続く。一人でしか入れない。／ 出口：人型の存在に頼む（1216η・420η・966η・4・11 など）
let level50n = null;

function enterLevel50n(how) {
  const w = level50n = buildLevel50n(levelSeed()); w.seed = lastSeed;
  bkEnter('level50n', w, 'LEVEL 50η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '畳と墨の匂い。とても静かだ。……自分のほかに、誰かが一人いる。' });
  Object.assign(bkL, {  });
}
function updateLevel50n(dt) {
  const s = bkTick('level50n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level50n', {
  to22cn: bkAny('鳴き声のする襖を開ける', ['Level 22 η'], '襖の先は、猫だらけの部屋だった。'),
  master: ['人型の存在に頼む', () => { const a = [['お任せします', ['Level 1216 η', 'Level 420 η', 'Level 966 η', 'Level 4', 'Level 11']], ['書斎のような所へ', ['Level 1216 η', 'Level 11.111 η']], ['自然のある所へ', ['Level 420 η', 'Level 3645 η']]];
    ask({ title: '人型の存在', text: '「お帰りでしたら、お送りいたします。どちらへ？」', options: a.map(t => t[0]).concat('まだ居る') }).then(i => { if (i == null || !a[i]) return; const l = a[i][1].filter(n => l20Has(n)); if (l.length) bkGo(l[Math.random() * l.length | 0], '深く頭を下げられた。顔を上げると、もう茶室ではなかった。'); }); }],
  scroll: bkNote('巻物を読む', ['難しい言葉が並んでいる。ところどころ、漢文が混じる。', '「現生人類全史」と題された本もある。']), tea: bkTake('お茶をいただく', ['抹茶', '煎茶', '和菓子'], i => `${i}をいただいた。背すじが伸びる。`, 45),
});
