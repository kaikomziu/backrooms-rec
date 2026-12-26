// ---------- キー割り当て ----------
// 押されたキーを、入り口で「もとのキー」に読み替える。input.js・player.js・各階層は、もとのキー（W で前、E で調べる）のまま書けばよい
// ・読み替えるのは、本編・読み物・会話の間だけ。メニューの操作と、写真モードのキーは変わらない
// ・Esc・Enter・数字・矢印・F キーは決まった役目があるので、割り当てには使えない
const KEY_LIST = [['KeyW', '前へ'], ['KeyS', '後ろへ'], ['KeyA', '左へ'], ['KeyD', '右へ'], ['ShiftLeft', '走る'], ['KeyE', '調べる'], ['KeyF', 'ライト'], ['KeyC', 'しゃがむ'], ['Space', '飛ぶ・上がる'], ['KeyP', '写真'], ['KeyT', 'チャット'], ['KeyV', 'マイク'], ['KeyG', 'トランシーバー']];
const KEYS = { wait: '', down: new Map() };
const KEY_NAME = { Space: 'Space', ShiftLeft: 'Shift', ControlLeft: 'Ctrl', AltLeft: 'Alt', Tab: 'Tab', CapsLock: 'Caps', Backspace: 'BackSpace', Minus: '-', Equal: '^', BracketLeft: '@', BracketRight: '[', Backslash: ']', Semicolon: ';', Quote: ':', Comma: ',', Period: '.', Slash: '/', Backquote: '半角', IntlYen: '¥', IntlRo: '\\', NonConvert: '無変換', Convert: '変換', KanaMode: 'かな' };
const keyBase = c => c === 'ShiftRight' ? 'ShiftLeft' : c === 'ControlRight' ? 'ControlLeft' : c === 'AltRight' ? 'AltLeft' : c;
const keyOf = code => settings.keys[code] || code;                                      // もとのキー → いま押すキー
const keyName = code => { const c = keyOf(code); return KEY_NAME[c] || c.replace(/^Key/, '').replace(/^Numpad/, 'テンキー'); };
const keyBad = c => !c || /^(Escape|Enter|NumpadEnter|Digit\d|Arrow\w+|F\d+|Meta\w+|OS\w+|ContextMenu|PrintScreen|ScrollLock|Pause|Unidentified)$/.test(c);
// 押したキー → もとのキー。どこにも割り当てていないキーは '' （もとの役目を別のキーに移したとき）
function keyLogic(phys) {
  const b = keyBase(phys), hit = KEY_LIST.find(k => keyOf(k[0]) === b); if (hit) return hit[0];
  return KEY_LIST.some(k => k[0] === b) ? '' : phys;
}
function keySet(code, phys) {
  const b = keyBase(phys), other = KEY_LIST.find(k => k[0] !== code && keyOf(k[0]) === b), old = keyOf(code); settings.keys = { ...settings.keys };
  if (other) settings.keys[other[0]] = old; settings.keys[code] = b; for (const k in settings.keys) if (settings.keys[k] === k) delete settings.keys[k];   // ほかの操作が使っていたら、入れ替える
  saveSettings(); return other;
}
// ゲームパッドから流したキー（e.isTrusted が false）は、もう「もとのキー」なので読み替えない
const keyReal = e => e.isTrusted || KEYS.test;
addEventListener('keydown', e => {
  if (!keyReal(e)) return;
  if (KEYS.wait) {
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const code = KEYS.wait, i = KEY_LIST.findIndex(k => k[0] === code), c = e.code;
    if (c !== 'Escape' && keyBad(c)) { KEYS.msg = 'そのキーは使えません。別のキーを押してください（Esc でやめる）'; blip(160, .15, 'sawtooth'); return buildMenu(); }
    KEYS.wait = KEYS.msg = ''; if (c !== 'Escape') { const o = keySet(code, c); KEYS.msg = o ? `「${o[1]}」と入れ替えました。` : ''; } blip(1200, .06); return openMenu('keys', i);
  }
  if (!['game', 'reading', 'talk'].includes(state) || e.target.closest && e.target.closest('input, textarea') || e.ctrlKey && !Object.values(settings.keys).includes('ControlLeft')) return;
  const l = keyLogic(e.code); KEYS.down.set(e.code, l); if (l === e.code) return; if (keyBase(e.code) === 'Tab' || keyBase(e.code) === 'AltLeft') e.preventDefault();
  Object.defineProperty(e, 'code', { value: l });
}, true);
addEventListener('keyup', e => {
  if (!keyReal(e) || !KEYS.down.has(e.code)) return; const l = KEYS.down.get(e.code); KEYS.down.delete(e.code); if (l !== e.code) Object.defineProperty(e, 'code', { value: l });
}, true);
addEventListener('blur', () => KEYS.down.clear());
addEventListener('pointerdown', () => { if (KEYS.wait) { KEYS.wait = KEYS.msg = ''; if (menuOpen() && menuMode === 'keys') buildMenu(); } }, true);

MENU_UP.keys = 'input';
menus.keys = () => [
  ...KEY_LIST.map(([c, label]) => ({ label, note: KEYS.wait === c ? '押してください…' : keyName(c), act() { KEYS.wait = c; KEYS.msg = ''; buildMenu(); } })),
  { label: 'すべて元に戻す', disabled: !Object.keys(settings.keys).length, act: () => { settings.keys = {}; KEYS.msg = ''; saveSettings(); openMenu('keys'); } },
  { ic: '&#8617;', label: '戻る', act: () => { KEYS.msg = ''; menuBack(); } },
];
menuHead.keys = () => `<p class="s">${KEYS.msg || (KEYS.wait ? '新しいキーを押してください（Esc でやめる）' : '変えたい操作を選んで、新しいキーを押します。')}</p>`;
