// ---------- みんなで遊ぶ：置き手紙・かくれんぼ ----------
// ・どちらもサーバーには何も残さない。いま一緒にいる人どうしで送り合う
// ・置き手紙は、見た人の端末がその日のあいだ持っていて、あとから来た人にも渡す。地形が変わる 4 時で消える
// ・知らない人から届くものは、形を確かめてから使う。文は safeText（連絡先と、ひどい言葉を隠す）を通す
const LT = { list: [], max: 40, mine: 3 };
const ltNew = () => Math.random().toString(36).slice(2, 10);
const ltDay = () => Math.floor((Date.now() + 5 * 36e5) / 864e5);
const ltClean = (s, n) => safeText(String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n)).t;
function ltTake(q, from) {
  if (!q || typeof q.id !== 'string' || q.id.length > 12 || typeof q.k !== 'string' || !Number.isFinite(q.x) || !Number.isFinite(q.y) || !Number.isFinite(q.s) || q.day !== ltDay()) return;
  if (LT.list.some(o => o.id === q.id) || LT.list.filter(o => o.from === from).length >= 12 || LT.list.length >= LT.max) return;
  const text = ltClean(q.text, 60); if (!text) return;
  LT.list.push({ id: q.id, k: q.k, s: q.s, x: q.x, y: q.y, z: Number.isFinite(q.z) ? q.z : 0, text, by: ltClean(q.by, 12) || '???', day: q.day, from });
}
const ltWire = () => LT.list.map(({ id, k, s, x, y, z, text, by, day }) => ({ id, k, s, x, y, z, text, by, day }));
const ltHello = id => { if (LT.list.length && MP.mesh) MP.mesh.sendTo(id, { t: 'lt', l: ltWire() }); };
{ const f = safeHello; safeHello = function (id) { f(id); ltHello(id); }; }
// いまの階層の手紙を、置物にする
function ltShow() {
  if (!MP.active || !world || scene === 'title') return;
  LT.list = LT.list.filter(o => o.day === ltDay());
  for (const o of LT.list) {
    const here = o.k === MP.cur.key && o.s === MP.cur.seed && !OW.mute.has(o.from), has = o.sprite && world.sprites.includes(o.sprite);
    if (here && !has) { o.sprite = o.sprite || { x: o.x, y: o.y, z: o.z, w: .35, h: .35, lit: .45, r: 0, use: 'jy', tex: JY_TEX.letter, label: '置き手紙を読む', act: () => { rustle(); toast(`「${o.text}」\n――${o.by}`, 7); } }; world.sprites.push(o.sprite); }
    else if (!here && has) jyDrop(o.sprite);
  }
}
const ltBox = document.createElement('div'); ltBox.id = 'ltBox';
ltBox.innerHTML = '<form><p>足もとに手紙を置きます（60 文字まで）</p><input maxlength="60" autocomplete="off" aria-label="手紙の文"><div><button type="submit">置く</button><button type="button">やめる</button></div></form>';
document.body.appendChild(ltBox);
const ltInput = ltBox.querySelector('input');
function ltOpen() {
  resumeGame(); if (state !== 'game') return; state = 'letter'; unlockMouse(); setPrompt(''); for (const k in keys) keys[k] = false;
  ltInput.value = ''; ltBox.classList.add('show'); setTimeout(() => ltInput.focus(), 50);
}
function ltClose() { ltBox.classList.remove('show'); ltInput.blur(); if (state === 'letter') { state = 'game'; lockMouse(); } }
ltBox.addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Escape') ltClose(); });
ltBox.addEventListener('click', e => e.stopPropagation());
ltBox.querySelector('button[type=button]').addEventListener('click', ltClose);
ltBox.querySelector('form').addEventListener('submit', e => {
  e.preventDefault(); const raw = ltInput.value.trim(); ltClose(); if (!raw || !MP.active) return;
  if (MP.open && !safeSend(raw)) return;                       // 公開ワールドでは、連絡先やひどい言葉は送らない
  if (LT.list.filter(o => o.from === MP.myId && o.day === ltDay()).length >= LT.mine) return toast(`手紙は、1 日に ${LT.mine} 通まで。`, 4);
  const q = { id: ltNew(), k: MP.cur.key, s: MP.cur.seed, x: +cam.x.toFixed(2), y: +cam.y.toFixed(2), z: +Math.max(0, cam.h - world.eye).toFixed(2), text: raw, by: MP.name, day: ltDay() };
  ltTake(q, MP.myId); mpSend({ t: 'lt', l: [q] }); rustle(); toast('手紙を置いた。', 3);
});

// ---------- かくれんぼ ----------
// 始めた人が隠れる。ほかの人（同じ階層）は 30 秒目を閉じて、そのあと 3 分で探す。1.3 マスまで近づけば「見つけた」
const KKR = { on: false, hider: '', name: '', t: 0, wait: 30, seek: 180, pos: null, k: '', s: 0 };
const hsEl = document.createElement('div'); hsEl.id = 'hsEl'; hsEl.translate = true; $('screen').insertBefore(hsEl, $('pause'));
function hsBegin(hider, name) {
  Object.assign(KKR, { on: true, hider, name, t: KKR.wait + KKR.seek, pos: hider === MP.myId ? null : { x: cam.x, y: cam.y }, k: MP.cur.key, s: MP.cur.seed });
  mpChatLine('かくれんぼ', hider === MP.myId ? 'あなたが隠れる番。30 秒のうちに隠れて。' : `${name} が隠れる番。30 秒、目を閉じて待つ。`);
}
function hsStart() {
  resumeGame(); if (state !== 'game' || KKR.on) return;
  hsBegin(MP.myId, MP.name); mpSend({ t: 'hs', op: 'start', k: MP.cur.key, s: MP.cur.seed });
}
function hsEnd(text) { if (!KKR.on) return; KKR.on = false; hsEl.className = ''; mpChatLine('かくれんぼ', text); blip(660, .25, 'triangle', .08); }
function hsMessage(id, m) {
  const p = MP.peers.get(id); if (!p) return;
  if (m.op === 'start') { if (!KKR.on && m.k === MP.cur.key && m.s === MP.cur.seed && !(MP.open && OW.mute.has(id))) hsBegin(id, p.name); }
  else if (!KKR.on) return;
  else if (m.op === 'found' && KKR.hider === MP.myId) { hsEnd(`${p.name} に見つかった。`); mpSend({ t: 'hs', op: 'end', w: 'found', n: p.name }); }
  else if (m.op === 'end' && id === KKR.hider) hsEnd(m.w === 'found' ? `${ltClean(m.n, 12)} が ${KKR.name} を見つけた。` : `時間切れ。${KKR.name} の勝ち。`);
}
function hsTick(dt) {
  if (!KKR.on) return;
  if (scene === 'title' || MP.cur.key !== KKR.k || KKR.hider !== MP.myId && !MP.peers.has(KKR.hider)) return hsEnd('かくれんぼは、途中で終わった。');
  KKR.t -= dt; const waiting = KKR.t > KKR.seek, me = KKR.hider === MP.myId;
  if (waiting && !me) { cam.x = KKR.pos.x; cam.y = KKR.pos.y; }
  const p = !me && MP.peers.get(KKR.hider);
  if (p && !waiting && p.spriteWorld === world && Math.hypot(p.x - cam.x, p.y - cam.y) < 1.3) { const who = MP.name; mpSend({ t: 'hs', op: 'found' }); KKR.t = Math.min(KKR.t, 3); if (!KKR.sent) { KKR.sent = true; toast('見つけた！', 3); } }
  else KKR.sent = false;
  if (p && p.tag) p.tag.style.display = 'none';                // 隠れている人の名札は出さない
  if (KKR.t <= 0) { if (me) { mpSend({ t: 'hs', op: 'end', w: 'time' }); hsEnd('時間切れ。見つからなかった。'); } else if (KKR.t < -5) hsEnd('かくれんぼは、終わった。'); return; }
  const cls = waiting && !me ? 'show blind' : 'show', n = Math.ceil(waiting ? KKR.t - KKR.seek : KKR.t), text = waiting ? me ? `隠れて　あと ${n} 秒` : `目を閉じて　あと ${n} 秒` : me ? `見つからないように　あと ${n} 秒` : `${KKR.name} を探して　あと ${n} 秒`;
  if (hsEl.className !== cls) hsEl.className = cls; if (hsEl.textContent !== text) hsEl.textContent = text;
}
{ const f = findDraw; findDraw = function (list) { f(KKR.on && KKR.hider !== MP.myId ? list.filter(o => o.name !== KKR.name) : list); }; }

// ---------- 受け取る・毎フレーム・メニュー ----------
function socialMessage(id, m) {
  if (m.t === 'lt') { if (Array.isArray(m.l) && !(MP.open && OW.mute.has(id))) for (const q of m.l.slice(0, LT.max)) ltTake(q, id); return true; }
  if (m.t === 'hs') { hsMessage(id, m); return true; }
  if (m.t === 'hello' && m.need) ltHello(id);
  return false;
}
{ const a = mpMessage; mpMessage = function (id, m) { if (!socialMessage(id, m)) a(id, m); }; const b = owMessage; owMessage = function (id, m) { if (!m || !socialMessage(id, m)) b(id, m); }; }
{ let t = 0; const f = mpUpdate; mpUpdate = function (dt) { f(dt); if (!MP.active) { KKR.on = false; hsEl.className = ''; LT.list = []; return; } hsTick(dt); if ((t -= dt) < 0) { t = .5; ltShow(); } }; }
{ const f = menus.pause; menus.pause = () => {
  const a = f(); if (!MP.active) return a;
  a.splice(a.length - 1, 0, { ic: '&#9993;', label: '手紙を置く', act: ltOpen }, { ic: '&#9673;', label: 'かくれんぼ（自分が隠れる）', note: KKR.on ? '遊んでいる' : '', disabled: KKR.on || !MP.peers.size, act: hsStart });
  return a;
}; }
