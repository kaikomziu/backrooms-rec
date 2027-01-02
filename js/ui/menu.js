// ---------- メニュー（タイトルと一時停止で共通） ----------
// menus[モード]() が項目の一覧を返す。項目は次のものを持てる
//   label / ic（絵） / note（右の小さい字） / act（決定）か to（開く一覧の名前） / disabled
//   設定の項目：val()（右に出す値） / tint()（値の下に引く色の見本） / step(d)（◀ ▶ で変える） / meter: [最小, 最大], set(v)（つまみ） / desc（説明）
// menuHead[モード]() は、項目の上に出す文（操作方法の表、確認の文など）
document.getElementById('ver').textContent = VERSION;
let state = 'boot', menuMode = 'main', sel = 0, menuEl = document.getElementById('menu');
const setMeter = (label, key, min, max, desc) => ({ label, desc, meter: [min, max], val: () => settings[key], set: v => settings[key] = Math.max(min, Math.min(max, v)), step(d) { this.set(settings[key] + d); } });
const onOff = (label, key, desc) => ({ label, desc, val: () => settings[key] ? 'ON' : 'OFF', step: () => settings[key] = !settings[key] });
// 1 つ前の一覧へ。開いた項目（to か pick）を選んだ状態で戻る
const MENU_UP = { who: 'world', log: 'settings', comfort: 'settings', mpset: 'settings', video: 'settings', sound: 'settings', input: 'settings', noteLv: 'note', ach: 'note' };
function menuBack() {
  const from = menuMode; openMenu(MENU_UP[from] || (state === 'pause' ? 'pause' : 'main'));
  const i = items.findIndex(it => it.to === from || from === 'noteLv' && it.pick === noteMem.pick); if (i > 0) { sel = i; drawMenu(); }
}
const menus = {
  main: () => [
    { ic: '&#9654;', label: 'PLAY', note: 'TAPE 01', act: newTape },
    (s => s
      ? { ic: '&#9664;&#9664;', label: 'REWIND', note: LEVEL_LABEL[s.level], act: rewindTape }
      : { ic: '&#9664;&#9664;', label: 'REWIND', note: 'NO RECORDING', disabled: true })(loadSave()),
    { ic: '&#8644;', label: 'MULTIPLAYER', note: '4 人まで', act: () => mpOpenLobby() },
    { ic: '&#9673;', label: 'OPEN WORLD', note: 'だれでも', act: () => mpOpenLobby('world') },
    { ic: '&#9998;', label: 'NOTE', note: '記録・実績', to: 'note' },
    { ic: '&#9881;', label: 'SETUP', to: 'settings' },
    { ic: '&#8801;', label: 'HISTORY', note: '更新履歴', to: 'history' },
    { ic: '&#9167;', label: 'EJECT', act: eject },
  ],
  pause: () => [
    { ic: '&#9654;', label: '再開する', act: resumeGame },
    { ic: '&#9673;', label: '写真を撮る', note: IS_TOUCH ? '' : keyName('KeyP'), act: shotOpen },
    { ic: '&#9998;', label: '探索ノート', note: '実績', to: 'note' },
    { ic: '&#9881;', label: '設定', to: 'settings' },
    { ic: '?', label: '操作方法', to: 'controls' },
    { ic: '&#8801;', label: '更新履歴', to: 'history' },
    ...(MP.open ? [{ ic: '&#9673;', label: 'みんなの居場所', note: `${mpCount()} 人`, to: 'world' }] : []),
    ...(mpCanOpen() ? [{ ic: '&#8644;', label: 'マルチにする', note: '4 人まで', to: 'host' }] : []),
    ...(gcRedHas() ? [{ ic: '&#9679;', label: '3999', note: '赤いボタン', act: gcRed }] : []),
    { ic: '&#9167;', label: 'タイトルへ戻る', to: 'quit' },
  ],
  host: () => [
    { label: 'ID を教えた人だけ', act: () => { resumeGame(); mpOpenSolo(false); } },
    { label: '部屋一覧にも出す', act: () => { resumeGame(); mpOpenSolo(true); } },
    { ic: '&#8617;', label: 'やめておく', act: menuBack },
  ],
  settings: () => [
    setMeter('音量', 'volume', 0, 10, 'ゲーム全体の音の大きさ'),
    { label: '画面', desc: 'ビデオの効果と質感、低負荷モード、錯視の模様、血の色', to: 'video' },
    { label: '音と字幕', desc: '音の響きと方向、物音を文字で出す字幕', to: 'sound' },
    { label: '操作', desc: '視点の速さ、キー割り当て、ゲームパッド', to: 'input' },
    { label: '酔い対策', note: comfortState(), desc: '画面の揺れ・映像の乱れ・視野の広さなど、酔いにくくする設定', to: 'comfort' },
    { label: 'マルチプレイ', desc: '見た目、仲間のいる方向の表示、トランシーバー', to: 'mpset' },
    onOff('コンパス', 'compass', '近くの出口や調べられる所の方向を、画面の上にうっすら出す。迷ったとき用'),
    onOff('まれに起きる異変', 'odd', '歩いていると、ごくたまに、説明のつかないことが起きる。敵は出ない'),
    ...(appCan() ? [{ label: 'アプリのように入れる', desc: 'ホーム画面やアプリの一覧から、全画面で開けるようにする', to: 'app' }] : []),
    { label: 'Language / 言語', desc: settings.lang === 'en' ? 'Menus and the levels up to Level 6 are in English. Later levels, the wiki and the changelog are still in Japanese' : '画面の文を英語に切り替える（階層の文は、いまは Level 6 まで）', val: () => settings.lang === 'en' ? 'ENGLISH' : '日本語', step: () => { settings.lang = settings.lang === 'en' ? 'ja' : 'en'; langApply(); } },
    { label: 'ログ', desc: '動きがおかしいときの記録を、見る・書き出す', to: 'log' },
    { ic: '&#8617;', label: '戻る', act: menuBack },
  ],
  video: () => [
    { label: 'ビデオの効果', desc: '砂嵐・走査線・ぼけの強さ。OFF がいちばん見やすい', val: () => ({ OFF: 'OFF', LOW: '弱', HIGH: '強' })[settings.vhs], step: cycleVhs },
    { label: 'ビデオの質感', desc: '映像の見た目。VHS・8 ミリフィルム・監視カメラ・加工なし', val: () => FILM_NAME[settings.film], step: d => settings.film = FILMS[(FILMS.indexOf(settings.film) + d + 4) % 4] },
    { label: '低負荷モード', desc: 'LDM：映像を粗くして軽くする。動きが重いときに ON', val: () => settings.ldm ? 'ON' : 'OFF', step: toggleLdm },
    { label: '錯視の模様', desc: 'Level -10000η の、白黒の強い模様。片頭痛のある人・模様で気分が悪くなる人は「シンプル」に（形は同じ）', val: opticName, step: cycleOptic },
    { label: '血の色', desc: '血が出る場面の色。「なし」にすると、血を描かない（文章には残る所がある）', val: bloodName, tint: () => BLOOD.off ? '' : BLOOD.rgb, step: cycleBlood },
    { ic: '&#8617;', label: '戻る', act: menuBack },
  ],
  sound: () => [
    onOff('音の響きと方向', 'space', '部屋の広さで響きが変わり、物音のする方向が分かる。イヤホンがおすすめ'),
    onOff('音の字幕', 'caps', '物音の種類と、聞こえてくる方向を、文字と矢印で出す'),
    { ic: '&#8617;', label: '戻る', act: menuBack },
  ],
  input: () => [
    setMeter('視点の速さ', 'sens', 1, 10, IS_TOUCH ? '指でなぞったときに、向きが変わる速さ' : 'マウスを動かしたときに、向きが変わる速さ'),
    { label: 'キー割り当て', desc: 'キーボードの操作を、好きなキーに変える', to: 'keys' },
    { label: 'ゲームパッド', desc: 'ボタンの一覧と、振動・スティックの設定', to: 'pad' },
    { ic: '&#8617;', label: '戻る', act: menuBack },
  ],
  comfort: () => [
    { label: 'まとめて切り替え', desc: '下の対策を、全部まとめて ON / OFF（視野の広さは変わらない）', val: comfortState, step: toggleComfort },
    onOff('画面の揺れ', 'bob', '手ぶれと、歩くときの上下の揺れ。酔いやすい人は OFF'),
    onOff('映像の乱れを抑える', 'calm', '残像・ぼけ・横ずれ・色の揺らぎを出さない'),
    { label: '錯視の模様', desc: 'Level -10000η の、白黒の強い模様。片頭痛のある人・模様で気分が悪くなる人は「シンプル」に（形は同じ）', val: opticName, step: cycleOptic },
    onOff('勝手に動く視点を止める', 'steady', 'めまいや手の震えなどで、視点がひとりでに揺れるのを止める'),
    onOff('視界の端を暗くする', 'tunnel', '歩く・向きを変えるあいだだけ、画面の端を暗くする'),
    onOff('中央の点', 'dot', '画面の真ん中に、目を休める小さな点を出す'),
    { ...setMeter('視野の広さ', 'fov', 60, 105, '見える範囲の角度。標準は 87。酔うときは、画面が小さいなら狭く、大きいなら広く'), step(d) { this.set(settings.fov + d * 3); } },
    { ic: '&#8617;', label: '戻る', act: menuBack },
  ],
  mpset: () => [
    { label: '見た目', desc: 'ほかの人から見える服や持ち物', to: 'look' },
    onOff('仲間のいる方向', 'finder', '見えない所にいる仲間の方向と距離を、画面の端に出す'),
    onOff('トランシーバーを聞く', 'radio', '離れた仲間の、無線の声を聞く。OFF にすると、近くの声だけになる'),
    { ic: '&#8617;', label: '戻る', act: menuBack },
  ],
  log: () => [
    { label: 'ファイルに保存', note: IS_TOUCH ? '' : 'F8', act: logSave },
    { label: 'コピー', act: logCopy },
    { label: '記録を消す', act: () => { logClear(); openMenu('log', 2); } },
    { ic: '&#8617;', label: '戻る', act: menuBack },
  ],
  controls: () => [{ ic: '&#8617;', label: '戻る', act: menuBack }],
  history: () => [{ ic: '&#8617;', label: '戻る', act: menuBack }],
  quit: () => [
    { label: 'やめておく', act: menuBack },
    { label: 'タイトルへ戻る', act: backToTitle },
  ],
};
const menuHead = {
  controls: () => {
    const rows = IS_TOUCH
      ? [['移動', '画面の左側でスティック'], ['走る', 'スティックを端まで倒す'], ['見回す', '画面の右側をなぞる'], ['調べる・ライト・しゃがむ', '右下のボタン']]
      : [['移動', `${['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(keyName).join(' ')} ／ ↑ ↓`], ['見回す', 'マウス ／ ← →'], ['走る', keyName('ShiftLeft')], ['調べる', keyName('KeyE')], ['ライト', keyName('KeyF')], ['写真', keyName('KeyP')], ['しゃがむ', keyName('KeyC')], ['一時停止', 'Esc'], ['ログを保存', 'F8']];
    if (MP.active) rows.push(...(IS_TOUCH ? [['チャット・マイク・身ぶり・無線', '画面のボタン']] : [['チャット', keyName('KeyT')], ['マイク', keyName('KeyV')], ['トランシーバー', `${keyName('KeyG')} を押しながら話す`], ['手を振る・指さす・ライトで合図', '1 ・ 2 ・ 3']]));
    return '<table>' + rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('') + '</table>';
  },
  host: () => '<p>今の場所のまま、部屋を開きます。</p><p class="s">入った人は、あなたと同じ階層に来ます。名前は MULTIPLAYER の画面で変えられます。</p>',
  history: () => { loadHistory(); return `<div class="mHist">${histHtml || '<p>読み込んでいます……</p>'}</div>`; },
  log: () => `<p class="s">エラーや階層の移動、動作の軽さの記録です。この端末の中にだけあり、どこにも送りません。名前・チャット・部屋 ID は入りません。</p><pre class="mLog">${LOG.lines.slice(-60).join('\n').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</pre>`,
  quit: () => {
    const s = loadSave();
    return '<p>タイトルへ戻りますか？</p><p class="s">' + (MP.open ? '公開ワールドから抜けます。' : MP.active ? 'マルチプレイの部屋から抜けます。ここまでの様子は残り、<br>MULTIPLAYER の「続きから」で、同じ部屋に戻れます。' : s ? `次は REWIND で、${LEVEL_LABEL[s.level]} の始めから続けられます。` : '') + '</p>';
  },
};
// 更新履歴：CHANGELOG.md をそのまま読んで見せる（書く場所は 1 か所だけ）。いちばん新しい版だけ開いておく
let histHtml = '';
function mdHistory(md) {
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  return '<p class="s">階層の入口や出口など、ネタバレを含みます。</p>' + md.replace(/\r/g, '').split(/^## /m).slice(1).map((v, i) => {
    const [head, ...ls] = v.split('\n');
    return `<details${i ? '' : ' open'}><summary>${esc(head)}</summary>${ls.filter(l => l.trim()).map(l => { const m = l.match(/^(\s*)- (.*)/); return m ? `<div class="li" style="margin-left:${m[1].length * .5}em">${esc(m[2])}</div>` : `<div>${esc(l)}</div>`; }).join('')}</details>`;
  }).join('');
}
function loadHistory() {
  if (histHtml) return;
  const put = h => { const e = menuEl.querySelector('.mHist'); if (e) e.innerHTML = h; };
  fetch('CHANGELOG.md?v=' + VERSION).then(r => r.ok ? r.text() : Promise.reject()).then(t => put(histHtml = mdHistory(t))).catch(() => put('<p>更新履歴を読み込めませんでした。通信を確かめて、もう一度開いてください。</p>'));
}
function cycleVhs(d) { const o = ['OFF', 'LOW', 'HIGH']; settings.vhs = o[(o.indexOf(settings.vhs) + d + 3) % 3]; }
function toggleLdm() { settings.ldm = !settings.ldm; }
const menuOpen = () => state === 'title' || state === 'pause';
let items = [];
function buildMenu() {
  menuEl = $(menuMode !== 'main' && state === 'pause' ? 'pauseMenu' : 'menu');
  items = menus[menuMode]();
  menuEl.dataset.mode = menuMode;
  $('title').classList.toggle('setup', menuMode !== 'main');
  menuEl.innerHTML = (menuHead[menuMode] ? `<div class="mHead">${menuHead[menuMode]()}</div>` : '') + '<ul></ul>' + (items.some(i => i.desc) ? '<div class="mDesc"></div>' : '');
  const ul = menuEl.querySelector('ul'), lg = menuEl.querySelector('.mLog');
  if (lg) lg.scrollTop = lg.scrollHeight;
  items.forEach((it, i) => {
    const li = it.el = document.createElement('li');
    li.innerHTML = `<span>${it.ic !== undefined ? `<span class="ic">${it.ic}</span>` : ''}${it.label}</span>` + (it.note ? `<small>${it.note}</small>` : '') +
      (it.val ? `<span class="mVal"><b data-d="-1">&#9664;</b>${it.meter ? '<span class="mBar"><i></i></span>' : ''}<em></em><b data-d="1">&#9654;</b></span>` : '');
    if (it.disabled) li.classList.add('disabled');
    li.addEventListener('mousemove', e => { if ((e.movementX || e.movementY) && !it.disabled && sel !== i && menuOpen()) { sel = i; blip(700, .03); drawMenu(); } });
    li.addEventListener('click', e => {
      e.stopPropagation();
      if (!menuOpen() || e.target.closest('.mBar')) return;
      sel = i;
      const b = e.target.closest('[data-d]');
      if (b) side(+b.dataset.d); else if (it.meter) drawMenu(); else activate();
    });
    // 音量などのつまみ：押した所・なぞった所の値にする
    const bar = li.querySelector('.mBar');
    if (bar) {
      const at = e => {
        const r = bar.getBoundingClientRect(), [a, z] = it.meter, old = it.val();
        it.set(Math.round(a + (z - a) * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))));
        if (it.val() !== old) { saveSettings(); blip(900, .03); }
        drawMenu();
      };
      bar.addEventListener('pointerdown', e => { if (!menuOpen()) return; sel = i; try { bar.setPointerCapture(e.pointerId); } catch (_) { /* 取れなくても、押した所にはなる */ } at(e); });
      bar.addEventListener('pointermove', e => { if (e.buttons && bar.hasPointerCapture(e.pointerId)) at(e); });
    }
    ul.appendChild(li);
  });
  drawMenu();
}
// 選んでいる所と値だけを書き直す（作り直すと、押している途中の指やマウスが外れるため）
function drawMenu() {
  items.forEach((it, i) => {
    it.el.classList.toggle('sel', i === sel);
    if (!it.val) return;
    it.el.querySelector('em').textContent = it.val();
    if (it.tint) { const c = it.tint(); it.el.querySelector('em').style.boxShadow = c ? `0 .16em rgb(${c})` : ''; }   // 値の下に、色の見本を引く
    if (it.meter) it.el.querySelector('.mBar i').style.width = (it.val() - it.meter[0]) / (it.meter[1] - it.meter[0]) * 100 + '%';
  });
  if (items[sel]) items[sel].el.scrollIntoView({ block: 'nearest' });
  const d = menuEl.querySelector('.mDesc');
  if (d) d.textContent = items[sel].desc || '\u00a0';
}
function openMenu(mode, s = 0) { menuMode = mode; sel = s; buildMenu(); }
function move(d) {
  const page = menuEl.querySelector('.mHist'); if (page) { page.scrollBy({ top: d * 90 }); return; }   // ↑↓ で読み進める
  let n = sel;
  do { n = (n + d + items.length) % items.length; } while (items[n].disabled && n !== sel);
  sel = n; blip(700, .03); drawMenu();
}
function activate() {
  const it = items[sel];
  if (!it || it.disabled) { blip(160, .15, 'sawtooth'); return; }
  if (it.step) { if (!it.meter) side(1); return; }
  blip(1200, .06);
  if (it.to) openMenu(it.to); else it.act();
}
function side(d) {
  const it = items[sel];
  if (it.step) { it.step(d); blip(900, .03); saveSettings(); drawMenu(); }
}
