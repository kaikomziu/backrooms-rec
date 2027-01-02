// ---------- 会話（字幕と選択肢） ----------
// say(名前, 文) / ask([選択肢], 名前, 文) / askText(案内) は、終わると続きへ進む（await で待つ）。会話中は state = 'talk'
// talkOpen() → say… → talkClose()。階層を移ると talkAbort() が呼ばれ、待っていた会話はそのまま捨てられる
// 操作：E・Enter・Space・クリック・タップで送る ／ ↑↓・数字キー・クリックで選ぶ
const TALK = { on: false, next: null, sel: 0, items: null, pick: null, timer: 0, full: null, token: 0, input: false, at: 0 };
const talkEl = () => $('talk');
function talkOpen() { TALK.on = true; TALK.token++; state = 'talk'; setPrompt(''); $('toast').classList.remove('show'); for (const k in keys) keys[k] = false; unlockMouse(); }
function talkClose() { talkHide(); if (state === 'talk') { state = 'game'; lockMouse(); } }
function talkHide() { TALK.on = false; TALK.next = TALK.items = TALK.pick = TALK.full = null; TALK.input = false; clearInterval(TALK.timer); talkEl().classList.remove('show'); }
function talkAbort() { if (TALK.on) { TALK.token++; talkHide(); } }
function talkDraw(who, text) {
  const e = talkEl(); e.classList.add('show'); e.querySelector('.who').textContent = who || ''; e.querySelector('.tx').textContent = text; e.querySelector('.ch').innerHTML = ''; e.querySelector('.go').textContent = ''; return e;
}
function say(who, text, voice = who) {
  return new Promise(done => {
    if (!TALK.on) return; text = tr(text); const e = talkDraw(who, ''), tx = e.querySelector('.tx'), go = e.querySelector('.go'); let i = 0; clearInterval(TALK.timer); TALK.items = null; TALK.at = performance.now();
    const end = () => { clearInterval(TALK.timer); tx.textContent = text; TALK.full = null; go.textContent = '▼'; };
    TALK.full = end; TALK.next = () => { TALK.next = null; done(); };
    TALK.timer = setInterval(() => { i++; tx.textContent = text.slice(0, i); if (voice && i % 3 === 1 && !'…。、　\n「」'.includes(text[i - 1])) blip(96 + Math.random() * 34, .045, 'triangle', .035); if (i >= text.length) (TALK.full || end)(); }, 38);
  });
}
// text を渡すと、言い終わったところで選択肢が出る
// 残された日記を 1 頁ずつ読む。途中で閉じられる
function readDiary(name, pages, i = 0) {
  const more = i < pages.length - 1;
  return ask({ name, text: pages[i], choices: more ? ['次の頁をめくる', '閉じる'] : ['閉じる'] }).then(c => (more && c === 0 ? readDiary(name, pages, i + 1) : undefined));
}
function ask(list, who, text) {
  // { name, text, choices } の形でも呼べる（会話を開いて、選んだら閉じる）
  if (!Array.isArray(list)) { const o = list; if (!TALK.on) talkOpen(); return ask(o.choices || o.options, o.name || o.title || '', o.text).then(i => { talkClose(); return i; }); }
  return new Promise(done => {
    if (!TALK.on) return; const e = talkEl(), ch = e.querySelector('.ch'), tk = TALK.token;
    const show = () => {
      if (tk !== TALK.token) return; clearInterval(TALK.timer); TALK.full = TALK.next = null; e.classList.add('show'); e.querySelector('.go').textContent = ''; ch.innerHTML = ''; TALK.items = list; TALK.sel = 0; TALK.at = performance.now();
      TALK.pick = i => { if (performance.now() - TALK.at < 180) return; TALK.items = TALK.pick = null; ch.innerHTML = ''; blip(700, .04, 'sine', .04); done(i); };
      list.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', ev => { ev.stopPropagation(); if (TALK.pick) TALK.pick(i); }); b.addEventListener('mouseenter', () => { TALK.sel = i; talkMark(); }); ch.appendChild(b); }); talkMark();
    };
    if (text === undefined) return show(); say(who, text); const end = TALK.full; TALK.next = null; TALK.full = () => { end(); show(); };
  });
}
function talkMark() { [...talkEl().querySelectorAll('.ch button')].forEach((b, i) => b.classList.toggle('sel', i === TALK.sel)); }
// 名前を付ける：入力欄（12 文字まで）
function askText(hint, max = 12) {
  return new Promise(done => {
    if (!TALK.on) return; const e = talkEl(), ch = e.querySelector('.ch'); ch.innerHTML = ''; TALK.next = null; TALK.input = true; const f = document.createElement('form'), i = document.createElement('input'), b = document.createElement('button'); i.maxLength = max; i.placeholder = hint; i.autocomplete = 'off'; i.setAttribute('aria-label', hint); b.textContent = '決める'; f.append(i, b); ch.appendChild(f); setTimeout(() => i.focus(), 60);
    f.addEventListener('submit', ev => { ev.preventDefault(); const v = i.value.trim().slice(0, max); TALK.input = false; ch.innerHTML = ''; done(v); });
  });
}
function talkKey(e) {
  if (TALK.input) return; if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Enter') e.preventDefault(); if (e.repeat) return;
  if (TALK.items) { const n = TALK.items.length, d = +e.key; if (e.code === 'ArrowUp' || e.code === 'KeyW') { TALK.sel = (TALK.sel + n - 1) % n; talkMark(); blip(900, .02, 'sine', .02); } else if (e.code === 'ArrowDown' || e.code === 'KeyS') { TALK.sel = (TALK.sel + 1) % n; talkMark(); blip(900, .02, 'sine', .02); } else if (d >= 1 && d <= n) TALK.pick(d - 1); else if (['Enter', 'Space', 'KeyE', 'KeyZ'].includes(e.code)) TALK.pick(TALK.sel); return; }
  if (['Enter', 'Space', 'KeyE', 'KeyZ', 'Escape'].includes(e.code)) talkGo();
}
function talkGo() { if (!TALK.on || TALK.items || TALK.input || performance.now() - TALK.at < 120) return; if (TALK.full) TALK.full(); else if (TALK.next) TALK.next(); }
$('talk').addEventListener('click', talkGo);
$('screen').addEventListener('click', e => { if (state === 'talk' && !talkEl().contains(e.target)) talkGo(); });
