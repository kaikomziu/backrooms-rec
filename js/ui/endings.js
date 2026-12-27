// ---------- エンディング集 ----------
// 見た結末を、探索ノートから見返せる。結末の画面の文は、ここにまとめて書く（level28.js と frontrooms.js は endShow を呼ぶ）
// ・見た日は NOTE.e、そのときの記録（録画時間・通ってきた階層）は NOTE.d に残る
// ・結末を足すときは ENDS に 1 つ足して、その場面で endShow(id, 記録, 閉じたあと) を呼ぶ
const END_FOOT = 'Backrooms:REC　制作：かるわか<br>AI（Claude Code）で作成 ・ 非公式ファンゲーム';
const endTape = d => 'テープは、玄関の明かりを映したところで終わっている。<br>最後の数秒に、「おかえり」という声が入っている。' + (d.time ? `<br><br>記録した時間　${d.time}<br>通ってきた階層　${d.n}` : '');
const ENDS = {
  home: { kind: 'ENDING', name: '帰還', big: '帰　還', text: endTape, hint: 'どこかに、現実の世界へ帰れる場所がある。', walk: 'end' },
  keep: { kind: 'ENDING', name: 'ここで暮らす', big: 'ここで暮らす', hint: '帰らないことを選べる場所がある。……ひとりではない所だ。', after: '砦の石碑の前に立つと、物語をはじめから見直せます（Level 28）。',
    text: d => 'テープの最後には、だれかが、うれしそうに自分の名前を練習する声が<br>残っていた。' + (d.name ? `――「${noteEsc(d.name)}」` : '') },
  true: { kind: 'THE TRUE ENDING', name: '本当の終わり', big: '本 当 の 終 わ り', text: endTape, hint: '遊び尽くした先に、もう 1 つの窓がある。', walk: 'l3999' },
  gray: { kind: 'ENDING', name: 'TH3 SH4DY GR3Y', big: 'TH3 SH4DY GR3Y', hint: '奈落の地下室の、変な扉。……その先の、いちばん下。',
    text: d => '陰りゆく灰の中へと消えてゆく。<br><br>テープはここで終わっている。残りは、すべて灰色だ。' + (d.time ? `<br>――録画 ${d.time}` : '') },
};
const endData = k => { const d = (NOTE.d || {})[k] || {}; return k === 'keep' && !d.name ? { ...d, name: k28Load().name } : d; };
function endCard(k, d, done) { const o = ENDS[k]; showMsg(`<div>${o.kind}</div><div class="jp">「 ${o.big} 」<br><br>${o.text(d)}</div><div class="k">${END_FOOT}<br><br>PRESS ENTER</div>`, done); }
function endShow(k, d, done) { NOTE.d = NOTE.d || {}; NOTE.d[k] = NOTE.d[k] || d; noteEnd(k); endCard(k, d, done); }   // 残すのは、はじめて見たときの記録

let endPick = 'home';
MENU_UP.endings = 'note'; MENU_UP.endOne = 'endings';
menus.endings = () => [{ ic: '&#8617;', label: '戻る', act: menuBack }, ...Object.keys(ENDS).map(k => NOTE.e[k] ? { ic: '&#9670;', label: ENDS[k].name, note: noteDay(NOTE.e[k]), act: () => { endPick = k; openMenu('endOne'); } } : { ic: '&#9671;', label: '？？？', note: 'まだ見ていない', disabled: true })];
menuHead.endings = () => { const l = Object.keys(ENDS), n = l.filter(k => NOTE.e[k]).length; return `<p>結末　${n} / ${l.length}</p><p class="s">${n < l.length ? l.filter(k => !NOTE.e[k]).map(k => '・' + ENDS[k].hint).join('<br>') : 'すべての結末を見ました。'}</p>`; };
menus.endOne = () => [
  { ic: '&#9654;', label: '結末の画面を見る', act() { const s = state, box = $(s === 'pause' ? 'pause' : 'title'); box.classList.remove('show'); endCard(endPick, endData(endPick), () => { state = s; box.classList.add('show'); openMenu('endOne'); }); } },
  ...(state === 'title' && ENDS[endPick].walk ? [{ ic: '&#9673;', label: '最後の場面を歩く', act: endWalk }] : []),
  { ic: '&#8617;', label: '戻る', act: () => { openMenu('endings', 1 + Object.keys(ENDS).indexOf(endPick)); } },
];
menuHead.endOne = () => { const o = ENDS[endPick]; return `<p>${o.name}</p><p class="s">${noteDay(NOTE.e[endPick])} に見た結末<br><br>${o.text(endData(endPick))}${o.after ? '<br><br>' + o.after : ''}</p>`; };
// 朝の住宅街から、もう一度。REWIND の記録は変わらない
function endWalk() {
  doGlitch(.6); $('title').classList.remove('show'); state = 'transition'; lockMouse(); noteMem.skip = Date.now();
  setTimeout(() => enterFrontrooms(ENDS[endPick].walk), 500);
}
