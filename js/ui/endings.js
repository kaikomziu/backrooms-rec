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
  gray: { kind: 'ENDING', name: 'TH3 SH4DY GR3Y', big: '<i class="moji" translate="no">TH3 ・H4繝Y G縺3Y</i>', hint: '奈落の地下室の、変な扉。……その先の、いちばん下。',
    // 文字化けした画面。読めるのは、最後の一言だけ
    broken: true, text: () => '<span class="moji" translate="no">髯ｰ繧翫ｆ縺冗・ｰ縺ｮ荳ｭ縺ｸ縺ｨ豸医∴縺ｦ繧・縺上・・</span><br><br><span class="moji" translate="no">繝・繝ｼ繝励・ｯ縺薙％縺ｧ邨ゅｏ縺｣縺ｦ縺・繧九・・</span><br><span class="moji" translate="no">谿九ｊ縺ｯ縲√☆縺ｹ縺ｦ轣ｰ濶ｲ縺・縲・</span><br><br><span class="one">私たちと一つになろう。</span>' },
};
const endData = k => { const d = (NOTE.d || {})[k] || {}; return k === 'keep' && !d.name ? { ...d, name: k28Load().name } : d; };
function endCard(k, d, done) {
  const o = ENDS[k]; if (o.broken) return endBroken(o, d, done); showMsg(`<div>${o.kind}</div><div class="jp">「 ${o.big} 」<br><br>${o.text(d)}</div><div class="k">${END_FOOT}<br><br>PRESS ENTER</div>`, done);
}
// 文字化けした結末の画面：文字は少しずつ化け続け、最後の一言だけが、おくれて浮かぶ。制作の表記は読めるままにする
const MOJI = '縺繧繝譁蟄怜喧髯ｰ轣ｰ荳霑郢ｧ郢晢ｽ螟ｱ隱ｭ▒░■□?�';
function mojiTick(root, k = .05) { for (const e of root.querySelectorAll('.moji')) { e.o = e.o || [...e.textContent]; e.textContent = e.o.map(c => c !== ' ' && Math.random() < k ? MOJI[Math.random() * MOJI.length | 0] : c).join(''); } }
function endBroken(o, d, done) {
  showMsg(`<div><i class="moji" translate="no">E縺DIN・</i></div><div class="jp">「 ${o.big} 」<br><br>${o.text(d)}</div><div class="k">${END_FOOT}<br><br>PRESS ENTER</div>`, done);
  const m = $('msg'), box = m.firstElementChild, t0 = Date.now(), close = msgClose; m.classList.add('broken'); m.classList.remove('oneNow');
  const iv = setInterval(() => { if (!box.isConnected || !m.classList.contains('show') || !m.classList.contains('broken')) { clearInterval(iv); m.classList.remove('broken', 'oneNow'); return; } mojiTick(m); }, settings.calm ? 420 : 130);
  msgClose = () => { if (Date.now() - t0 < 4500 && !m.classList.contains('oneNow')) { m.classList.add('oneNow'); return; } close(); };   // 早く閉じようとしたら、先に一言を見せる
}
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
