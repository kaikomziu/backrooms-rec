// ---------- 写真モード ----------
// ・本編中の P か、一時停止の「写真を撮る」で入る。階層の動きを止めたまま、向き・位置・高さ・傾き・ズームを変えて撮る
// ・マルチプレイと公開ワールドでは、まわりは止まらない（自分のカメラだけが離れる）
// ・画像は端末に保存するだけで、どこにも送らない。ほかの人の名前は写さない
// ・画面に重ねる見本と、保存する画像は、同じ関数（shotDraw）で描く
const SHOT = { on: false, home: null, roll: 0, look: 0, shape: 0, hide: false, t: 0, fl: 0 };
const SHOT_LOOK = [['ビデオ', '日時・階層名・枠を入れる'], ['日時だけ', ''], ['なし', '']], SHOT_SHAPE = [['画面', 0], ['4:3', 4 / 3], ['正方形', 1], ['縦長', 9 / 16]];
const SHOT_MOVE = .9;                                        // もとの場所から動ける広さ（マス）
const shotFrozen = () => SHOT.on && !MP.active;               // main.js：階層の動きを止めるか
const shotCan = () => state === 'game' && scene !== 'title' || state === 'pause' && scene !== 'title';

const shotUI = document.createElement('div');
shotUI.id = 'shot';
shotUI.innerHTML = `<canvas id="shotCv"></canvas>
  <div class="sBox">
    <label>ズーム<input type="range" data-k="zoom" min="60" max="400" step="5"></label>
    <label>高さ<input type="range" data-k="h" min="-35" max="35" step="1"></label>
    <label>傾き<input type="range" data-k="roll" min="-30" max="30" step="1"></label>
    <div class="sRow"><button data-a="look"></button><button data-a="shape"></button></div>
    <div class="sRow"><button data-a="reset">もとに戻す</button><button data-a="exit">やめる</button></div>
  </div>
  <button class="sGo" data-a="go" aria-label="撮る"><i></i></button>
  <div class="sPad"><button data-m="KeyW">▲</button><button data-m="KeyA">◀</button><button data-m="KeyD">▶</button><button data-m="KeyS">▼</button></div>
  <div class="sKeys">ドラッグ：向き　　W A S D：位置　　ホイール：ズーム　　R F：高さ　　Z X：傾き　　H：操作を隠す　　Enter：撮る　　Esc：やめる</div>`;
$('screen').insertBefore(shotUI, $('pause'));

function shotOpen() {
  if (!shotCan()) return;
  for (const k in keys) keys[k] = false;
  Object.assign(SHOT, { on: true, roll: 0, hide: false, home: { x: cam.x, y: cam.y, a: cam.a, ta: cam.ta, pitch: cam.pitch, h: cam.h, zoom: cam.zoom, tzoom: cam.tzoom } });
  state = 'photo'; setPrompt(''); unlockMouse(); $('pause').classList.remove('show'); hideLevelCard(); $('toast').classList.remove('show');
  focus.t = 0; walkAmt = 0; document.body.classList.add('shooting'); shotUI.classList.remove('hide'); shotUI.classList.add('show'); shotSync(); blip(1500, .05, 'square', .04);
}
// もとの場所と向きに戻す
function shotReset() { Object.assign(cam, SHOT.home); SHOT.roll = 0; shotSync(); }
function shotClose() {
  if (!SHOT.on) return;
  const mine = state === 'photo'; SHOT.on = false; for (const k in keys) keys[k] = false;
  document.body.classList.remove('shooting'); shotUI.classList.remove('show');
  if (!mine) return;                                          // 撮っている途中で、階層の移動などが始まった：カメラはもう別の所にある
  Object.assign(cam, SHOT.home); state = 'pause'; resumeGame();
}
function shotSync() {
  const v = { zoom: cam.zoom * 100, h: (cam.h - SHOT.home.h) * 100, roll: SHOT.roll };
  shotUI.querySelectorAll('input').forEach(e => e.value = v[e.dataset.k]);
  shotUI.querySelector('[data-a=look]').textContent = '文字：' + SHOT_LOOK[SHOT.look][0];
  shotUI.querySelector('[data-a=shape]').textContent = '形：' + SHOT_SHAPE[SHOT.shape][0];
}
const shotClamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shotSet(k, v) {
  if (k === 'zoom') cam.zoom = cam.tzoom = shotClamp(v, .6, 4);
  else if (k === 'h') cam.h = SHOT.home.h + shotClamp(v, -.35, .35);
  else SHOT.roll = shotClamp(v, -30, 30);
}
function shotTurn(dx, dy) {                                   // つかんだ景色が、指についてくる向き
  const k = Math.tan(settings.fov * Math.PI / 360) / cam.zoom * 2 / innerWidth;
  cam.a = cam.ta = cam.a - dx * k; cam.pitch = shotClamp(cam.pitch + dy * k * PW / 2, -PH * .45, PH * .45);
}

// 毎フレーム（main.js から）
function shotTick(dt) {
  if (!SHOT.on) return;
  if (state !== 'photo') { shotClose(); return; }
  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), H0 = SHOT.home;
  if (f || s) {
    const c = Math.cos(cam.a), q = Math.sin(cam.a), sp = dt * .7 / Math.hypot(f, s), nx = cam.x + (c * f - q * s) * sp, ny = cam.y + (q * f + c * s) * sp;
    const ok = (x, y) => Math.hypot(x - H0.x, y - H0.y) < SHOT_MOVE && !blockedAt(x, y);
    if (ok(nx, cam.y)) cam.x = nx; if (ok(cam.x, ny)) cam.y = ny;
  }
  const t = (a, b) => (keys[a] ? 1 : 0) - (keys[b] ? 1 : 0); let ch = false;
  if (t('KeyR', 'KeyF')) { shotSet('h', cam.h - H0.h + t('KeyR', 'KeyF') * dt * .3); ch = true; }
  if (t('KeyX', 'KeyZ')) { shotSet('roll', SHOT.roll + t('KeyX', 'KeyZ') * dt * 22); ch = true; }
  if (t('KeyE', 'KeyQ')) { shotSet('zoom', cam.zoom * (1 + t('KeyE', 'KeyQ') * dt)); ch = true; }
  if (t('ArrowRight', 'ArrowLeft') || t('ArrowUp', 'ArrowDown')) shotTurn(-t('ArrowRight', 'ArrowLeft') * dt * innerWidth * .45, t('ArrowUp', 'ArrowDown') * dt * innerWidth * .3);
  if (ch) shotSync();
  // 見本：切り取る枠の外を暗くして、文字を重ねる
  const cv = $('shotCv'), w = innerWidth, h = innerHeight; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'), r = shotRect(w, h); g.clearRect(0, 0, w, h);
  if (r.w < w || r.h < h) { g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(0, 0, w, h); g.clearRect(r.x, r.y, r.w, r.h); }
  g.save(); g.translate(r.x, r.y); shotText(g, r.w, r.h); g.restore();
}
// 画面のうち、写真になる四角
function shotRect(w, h) {
  const a = SHOT_SHAPE[SHOT.shape][1] || w / h, rw = Math.min(w, h * a), rh = rw / a;
  return { x: Math.round((w - rw) / 2), y: Math.round((h - rh) / 2), w: Math.round(rw), h: Math.round(rh) };
}
// 日時・階層名・枠（撮るあいだ、もとの表示は隠している。innerText は隠れた文字を返さないので使わない）
function shotText(g, w, h) {
  if (SHOT.look === 2) return;
  const u = Math.min(w, h) / 100, fs = Math.max(11, u * 4.6), pad = u * 6;
  g.font = `${fs}px VT323, 'BIZ UDGothic', monospace`; g.textBaseline = 'alphabetic';
  const put = (t, x, y, al, col = '#f2f0e2') => {
    g.textAlign = al;
    for (const [c, d] of [['rgba(255,0,40,.55)', u * .22], ['rgba(0,190,255,.45)', -u * .22], [col, 0]]) { g.fillStyle = c; g.fillText(t, x + d, y); }
  };
  const lines = $('stamp').innerHTML.split('<br>').map(t => t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'));
  lines.forEach((t, i) => put(t.trim(), pad, h - pad - (lines.length - 1 - i) * fs, 'left'));
  if (SHOT.look === 1) return;
  g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(pad + fs * .22, pad + fs * .42, fs * .22, 0, 7); g.fill(); put('PHOTO', pad + fs * .7, pad + fs * .7, 'left'); put('SP', pad, pad + fs * 1.7, 'left');
  put($('counter').textContent, w - pad, pad + fs * .7, 'right'); put($('levelName').textContent, w - pad, h - pad, 'right');
  g.strokeStyle = 'rgba(242,240,226,.8)'; g.lineWidth = Math.max(1, u * .3); const m = u * 3, l = u * 6;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { g.beginPath(); g.moveTo(x + l * sx, y); g.lineTo(x, y); g.lineTo(x, y + l * sy); g.stroke(); }
}

// ---------- 撮る ----------
function shotDraw() {
  const r = shotRect(innerWidth, innerHeight), k = Math.max(1, 1600 / Math.max(r.w, r.h)), w = Math.round(r.w * k), h = Math.round(r.h * k);
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h;
  const vx = view.width / innerWidth, vy = view.height / innerHeight, lay = (c, a, op) => {   // 画面いっぱいの絵から、写る四角だけを取る
    g.globalAlpha = a; g.globalCompositeOperation = op || 'source-over'; const x = c.width / innerWidth, y = c.height / innerHeight; g.drawImage(c, r.x * x, r.y * y, r.w * x, r.h * y, 0, 0, w, h); };
  g.filter = view.style.filter.replace(/blur\([^)]*\)/g, '').trim() || 'none'; g.drawImage(view, r.x * vx, r.y * vy, r.w * vx, r.h * vy, 0, 0, w, h); g.filter = 'none';
  const bl = document.getElementById('bloodfx'); if (bl && bl.style.display === 'block') lay(bl, 1);
  if (settings.vhs !== 'OFF' && !film('CLEAN')) {
    const hi = settings.vhs === 'HIGH'; g.imageSmoothingEnabled = false; if (!LDM) lay(nz, (hi ? .12 : .06) * (film('8MM') ? 4 : 1), 'screen'); g.imageSmoothingEnabled = true;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = hi ? 1 : .5; g.fillStyle = 'rgba(0,0,0,.2)'; const q = Math.max(3, Math.round(4 * k)); if (!film('8MM')) for (let y = q - 1; y < h; y += q) g.fillRect(0, y, w, Math.max(1, q / 4 | 0));
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const R = Math.hypot(w, h) / 2; g.save(); g.translate(w / 2, h / 2); g.scale(w / 2 / R * Math.SQRT2, h / 2 / R * Math.SQRT2);   // 端の暗さ（画面の .vignette と同じ）
  const v = g.createRadialGradient(0, 0, R * .42, 0, 0, R); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = v; if (!film('CLEAN')) g.fillRect(-R, -R, R * 2, R * 2); g.restore();
  const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(.35, 'rgba(0,0,0,.05)'); sh.addColorStop(1, 'rgba(0,0,0,.45)'); if (document.querySelector('.shade') && !film('CLEAN')) { g.fillStyle = sh; g.fillRect(0, 0, w, h); }
  shotText(g, w, h);
  return cv;
}
let shotBusy = false;
async function shotGo() {
  if (shotBusy || state !== 'photo') return;
  shotBusy = true;
  try {
    const cv = shotDraw(), blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) throw new Error('画像にできなかった');
    noiseHit(.05, 'highpass', 2600, 1, .35); setTimeout(() => noiseHit(.07, 'bandpass', 1500, 2, .3), 90);
    shotUI.classList.remove('flash'); void shotUI.offsetWidth; shotUI.classList.add('flash');
    const d = new Date(), nm = `backrooms-rec-${$('levelName').textContent.replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'photo'}-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}.png`;
    await shotSave(blob, nm); noteAdd('photo');
  } catch (e) { console.warn('[photo]', e); toast('写真を保存できなかった。', 3); }
  shotBusy = false;
}
// スマホは共有の画面から写真アプリへ入れられる。使えないときと、パソコンは、ファイルとして保存する
async function shotSave(blob, nm) {
  if (IS_TOUCH && navigator.canShare) {
    const file = new File([blob], nm, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) try { await navigator.share({ files: [file] }); toast('写真を渡した。', 2); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = nm; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast('写真を保存した。', 2);
}

// ---------- 操作 ----------
function shotAct(a) {
  if (a === 'go') return shotGo();
  if (a === 'exit') return shotClose();
  if (a === 'reset') shotReset();
  else if (a === 'look') SHOT.look = (SHOT.look + 1) % SHOT_LOOK.length;
  else if (a === 'shape') SHOT.shape = (SHOT.shape + 1) % SHOT_SHAPE.length;
  blip(1100, .03); shotSync();
}
function shotKey(e) {                                         // input.js から
  if (e.code !== 'F8' && e.code !== 'F5') e.preventDefault();
  if (e.repeat) return;
  keys[e.code] = true;
  if (e.code === 'Escape' || e.code === 'KeyP') shotClose();
  else if (e.code === 'Enter' || e.code === 'Space') shotGo();
  else if (e.code === 'KeyH') shotUI.classList.toggle('hide');
}
{
  const pts = new Map(); let pinch = 0;                       // 1 本指で向き、2 本指でズーム
  const stop = e => e.stopPropagation();
  shotUI.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if (b) { b.blur(); shotAct(b.dataset.a); } });
  shotUI.addEventListener('input', e => { const k = e.target.dataset.k; if (k) shotSet(k, k === 'roll' ? +e.target.value : e.target.value / 100); });
  shotUI.querySelectorAll('input').forEach(e => e.addEventListener('change', () => e.blur()));
  shotUI.querySelectorAll('[data-m]').forEach(b => { const set = v => e => { e.preventDefault(); keys[b.dataset.m] = v; }; b.addEventListener('pointerdown', set(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, set(false)); });
  const cv = $('shotCv'), gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cv.addEventListener('pointerdown', e => { stop(e); if (shotUI.classList.contains('hide') && IS_TOUCH) shotUI.classList.remove('hide'); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* 取れなくても動く */ } if (pts.size === 2) pinch = gap(); });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p || state !== 'photo') return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 1) shotTurn(dx, dy); else if (pts.size === 2) { const g = gap(); if (pinch > 0) { shotSet('zoom', cam.zoom * g / pinch); shotSync(); } pinch = g; }
  });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => pts.delete(e.pointerId));
  shotUI.addEventListener('wheel', e => { e.preventDefault(); shotSet('zoom', cam.zoom * Math.exp(-e.deltaY * .001)); shotSync(); }, { passive: false });
}
