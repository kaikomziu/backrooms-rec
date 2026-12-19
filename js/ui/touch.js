// ---------- スマホ・タブレットのタッチ操作 ----------
// 左半分：触れた所にスティックが出て移動（端まで倒すと走る）
// 右半分：ドラッグで視点
// ボタン：調べる / 一時停止
const touchMove = { x: 0, y: 0, run: false };   // player.js が読む（x:左右 y:前後）

if (IS_TOUCH) {
  document.body.classList.add('touch');

  // 操作パネルを作る
  const ui = document.createElement('div');
  ui.id = 'touch';
  ui.innerHTML = `
    <div id="tStickZone"></div>
    <div id="tLookZone"></div>
    <div id="tStick"><i></i></div>
    <button id="tUse" class="osd-text">調べる</button>
    <button id="tPause" class="osd-text">&#10074;&#10074;</button>`;
  $('screen').insertBefore(ui, $('prompt'));
  const stick = $('tStick'), knob = stick.querySelector('i');
  const STICK_R = 56;

  // 移動スティック
  let stickId = null, sx = 0, sy = 0;
  const zone = $('tStickZone');
  zone.addEventListener('pointerdown', e => {
    if (stickId !== null) return;
    stickId = e.pointerId; sx = e.clientX; sy = e.clientY;
    try { zone.setPointerCapture(e.pointerId); } catch (_) { /* 取れなくても動く */ }
    stick.style.left = sx + 'px'; stick.style.top = sy + 'px';
    stick.classList.add('on'); knob.style.transform = '';
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== stickId) return;
    let dx = e.clientX - sx, dy = e.clientY - sy;
    const d = Math.hypot(dx, dy);
    if (d > STICK_R) { dx *= STICK_R / d; dy *= STICK_R / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    const k = Math.min(1, d / STICK_R);
    // 少し倒しただけでは動かない（遊び）
    const m = k < .18 ? 0 : (k - .18) / .82;
    touchMove.x = d ? dx / Math.min(d, STICK_R) * m : 0;
    touchMove.y = d ? -dy / Math.min(d, STICK_R) * m : 0;
    touchMove.run = k > .92;
  });
  const stickEnd = e => {
    if (e.pointerId !== stickId) return;
    stickId = null; touchMove.x = touchMove.y = 0; touchMove.run = false;
    stick.classList.remove('on');
  };
  zone.addEventListener('pointerup', stickEnd);
  zone.addEventListener('pointercancel', stickEnd);

  // 視点ドラッグ
  const look = $('tLookZone');
  let lookId = null, lx = 0, ly = 0;
  look.addEventListener('pointerdown', e => {
    if (lookId !== null) return;
    lookId = e.pointerId; lx = e.clientX; ly = e.clientY;
    try { look.setPointerCapture(e.pointerId); } catch (_) { /* 取れなくても動く */ }
  });
  look.addEventListener('pointermove', e => {
    if (e.pointerId !== lookId) return;
    // 画面の大きさに合わせて、横に画面幅ぶん動かすと約半回転
    const s = 1200 / innerWidth;
    if (state === 'game') { mouseDX += (e.clientX - lx) * s; mouseDY += (e.clientY - ly) * s; }
    lx = e.clientX; ly = e.clientY;
  });
  const lookEnd = e => { if (e.pointerId === lookId) lookId = null; };
  look.addEventListener('pointerup', lookEnd);
  look.addEventListener('pointercancel', lookEnd);

  // ボタン
  const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
  tap($('tUse'), () => { if (state === 'game') interact(); });
  tap($('tPause'), () => pauseGame());

  // 本編中だけ表示。調べられる物があるときはボタンを目立たせる
  const tick = () => {
    const on = state === 'game';
    ui.classList.toggle('show', on);
    if (!on && stickId !== null) { stickId = null; touchMove.x = touchMove.y = 0; touchMove.run = false; stick.classList.remove('on'); }
    $('tUse').classList.toggle('ready', $('prompt').classList.contains('show'));
    requestAnimationFrame(tick);
  };
  tick();

  // パンフレット：左をタップで前、右で次、真ん中で閉じる
  $('reader').addEventListener('click', e => {
    if (state !== 'reading') return;
    const x = e.clientX / innerWidth;
    if (x < .3) flipPage(-1); else if (x > .7) flipPage(1); else closeReader();
  });

  // 最初のタップで全画面・横向き固定（対応している端末だけ）
  $('boot').addEventListener('click', () => {
    const el = document.documentElement;
    const fs = el.requestFullscreen || el.webkitRequestFullscreen;
    try {
      const p = fs && fs.call(el, { navigationUI: 'hide' });
      Promise.resolve(p).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
    } catch (e) { /* 使えない端末ではそのまま */ }
  }, { capture: true });

  // 縦向きのときの案内（タップで閉じてそのまま遊べる）
  const rot = document.createElement('div');
  rot.id = 'rotate'; rot.className = 'osd-text';
  rot.innerHTML = '<div class="big">&#8635;</div><div>端末を横向きにしてください</div><div class="small">TAP TO CONTINUE</div>';
  rot.addEventListener('click', e => { e.stopPropagation(); rot.classList.add('dismissed'); });
  $('screen').appendChild(rot);

  // 文言をタッチ向けに
  document.querySelector('#title .hint').innerHTML = 'TAP TO SELECT';
  document.querySelector('#intro .skip').textContent = 'TAP TO SKIP';
  document.querySelector('#boot .small').textContent = 'TAP TO START';
  document.querySelector('#pause .small').textContent = 'TAP TO RESUME';
}
