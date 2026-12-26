// ---------- スマホ・タブレットのタッチ操作 ----------
// 左側：移動スティック（いつも薄く出ている。触れた所に寄ってきて、端まで倒すと走る）
// 右側：ドラッグで視点
// ボタン：調べる / ライト / 一時停止
//
// どの Android ブラウザ（Chrome・Vivaldi・Samsung など）でも動くように:
// - 指の操作は touch イベントを主に使う（pointer イベントはジェスチャーに取られて pointercancel になりやすい）
// - touch イベントが来ない環境やマウス・ペンは pointer イベントで動かす（同じ指を二重に数えないよう整理する）
// - タッチ端末ではポインターロックを使わない（ロックが掛かると指の入力が届かなくなるブラウザがある）
// - 初期化の段階ごとに try/catch で守り、どこかで失敗しても操作だけは残す
const touchMove = { x: 0, y: 0, run: false };   // player.js が読む（x:左右 y:前後）

if (IS_TOUCH) (() => {
  const guard = (name, fn) => { try { fn(); } catch (e) { console.warn('[touch] ' + name + ' に失敗', e); } };

  guard('body', () => document.body.classList.add('touch'));

  // タッチ端末ではポインターロックを使わない（scene.js / input.js の lockMouse を空にする）
  guard('pointerlock', () => {
    lockMouse = function () {};
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
  });

  // 操作パネルを作る
  const ui = document.createElement('div');
  ui.id = 'touch';
  ui.innerHTML = `
    <div id="tStickZone"></div>
    <div id="tLookZone"></div>
    <div id="tStick"><i></i></div>
    <button id="tUse" class="osd-text" type="button">調べる</button>
    <button id="tLight" class="osd-text" type="button">ライト</button>
    <button id="tLow" class="osd-text" type="button">しゃがむ</button>
    <button id="tPause" class="osd-text" type="button">&#10074;&#10074;</button>`;
  const screenEl = $('screen');
  guard('panel', () => {
    const before = $('prompt');
    if (before && before.parentNode === screenEl) screenEl.insertBefore(ui, before); else screenEl.appendChild(ui);
  });
  const stick = ui.querySelector('#tStick'), knob = stick.querySelector('i');
  const STICK_R = 56;
  const STICK_SPLIT = .45;   // 画面の左 45% がスティック側

  // ---- スティックの置き場所（触っていないときの定位置） ----
  let homeX = 0, homeY = 0;
  const placeHome = () => {
    const w = screenEl.clientWidth || innerWidth, h = screenEl.clientHeight || innerHeight;
    homeX = Math.max(STICK_R + 24, w * .16);
    homeY = Math.min(h - STICK_R - 24, h * .68);
    if (stickSrc === null) { stick.style.left = homeX + 'px'; stick.style.top = homeY + 'px'; }
  };

  // ---- 指の割り当て ----
  // stick / look それぞれ、どの入力（'t:識別子' か 'p:pointerId'）が持っているか
  let stickSrc = null, sx = 0, sy = 0, stickAt = 0;
  let lookSrc = null, lx = 0, ly = 0, lookAt = 0;
  let touchEventsSeen = false;   // touch イベントが届いたら、以後は指の pointer イベントを無視する

  const local = (cx, cy) => {
    const r = screenEl.getBoundingClientRect();
    return [cx - r.left, cy - r.top];
  };
  const isStickSide = cx => {
    const r = screenEl.getBoundingClientRect();
    return (cx - r.left) < r.width * STICK_SPLIT;
  };

  const stickStart = (src, cx, cy) => {
    if (stickSrc !== null) return false;
    stickSrc = src; sx = cx; sy = cy; stickAt = performance.now();
    const [x, y] = local(cx, cy);
    stick.style.left = x + 'px'; stick.style.top = y + 'px';
    stick.classList.add('on'); knob.style.transform = '';
    return true;
  };
  const stickMove = (cx, cy) => {
    let dx = cx - sx, dy = cy - sy;
    const d = Math.hypot(dx, dy);
    if (d > STICK_R) { dx *= STICK_R / d; dy *= STICK_R / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    const k = Math.min(1, d / STICK_R);
    // 少し倒しただけでは動かない（遊び）
    const m = k < .18 ? 0 : (k - .18) / .82;
    touchMove.x = d ? dx / Math.min(d, STICK_R) * m : 0;
    touchMove.y = d ? -dy / Math.min(d, STICK_R) * m : 0;
    touchMove.run = k > .92;
  };
  const stickEnd = () => {
    stickSrc = null; touchMove.x = touchMove.y = 0; touchMove.run = false;
    stick.classList.remove('on'); knob.style.transform = '';
    stick.style.left = homeX + 'px'; stick.style.top = homeY + 'px';
  };

  const lookStart = (src, cx, cy) => {
    if (lookSrc !== null) return false;
    lookSrc = src; lx = cx; ly = cy; lookAt = performance.now();
    return true;
  };
  const lookMove = (cx, cy) => {
    // 画面の大きさに合わせて、横に画面幅ぶん動かすと約半回転
    const s = 1200 / (screenEl.clientWidth || innerWidth);
    if (state === 'game') { mouseDX += (cx - lx) * s; mouseDY += (cy - ly) * s; }
    lx = cx; ly = cy;
  };
  const lookEnd = () => { lookSrc = null; };

  // 入力を始める（左ならスティック、右なら視点）
  const begin = (src, cx, cy) => {
    if (state !== 'game') return false;
    return isStickSide(cx) ? stickStart(src, cx, cy) : lookStart(src, cx, cy);
  };
  const moveSrc = (src, cx, cy) => {
    if (src === stickSrc) stickMove(cx, cy);
    else if (src === lookSrc) lookMove(cx, cy);
  };
  const endSrc = src => {
    if (src === stickSrc) stickEnd();
    if (src === lookSrc) lookEnd();
  };
  const resetAll = () => { if (stickSrc !== null) stickEnd(); lookEnd(); };

  // ---- ボタン ----
  // pointer と touch の両方から呼ばれることがあるので、短い間の二重押しは無視する
  const buttons = [];
  const addButton = (id, fn) => {
    const el = ui.querySelector('#' + id);
    if (el) buttons.push({ el, fn, last: 0 });
  };
  addButton('tUse', () => { if (state === 'game') interact(); });
  addButton('tLow', () => gestLow());
  addButton('tPause', () => pauseGame());
  addButton('tLight', () => toggleVideoLight());
  const buttonOf = target => buttons.find(b => b.el === target || (target && b.el.contains(target)));
  const press = b => {
    const now = performance.now();
    if (now - b.last < 350) return;
    b.last = now;
    try { b.fn(); } catch (e) { console.warn('[touch] ボタンの処理に失敗', e); }
  };

  // ---- touch イベント（主） ----
  guard('touch events', () => {
    const opt = { passive: false };
    ui.addEventListener('touchstart', e => {
      if (!touchEventsSeen) {
        touchEventsSeen = true;
        // 直前に pointer イベントで始まっていた指は、touch 側に引き継ぐ
        for (const t of e.changedTouches) {
          if (buttonOf(t.target)) continue;
          if (isStickSide(t.clientX)) { if (stickSrc && stickSrc.startsWith('p:')) stickSrc = 't:' + t.identifier; }
          else if (lookSrc && lookSrc.startsWith('p:')) lookSrc = 't:' + t.identifier;
        }
      }
      if (e.cancelable) e.preventDefault();   // スクロール・ズーム・疑似クリック（ポインターロック）を止める
      for (const t of e.changedTouches) {
        const b = buttonOf(t.target);
        if (b) { press(b); continue; }
        const src = 't:' + t.identifier;
        if (src !== stickSrc && src !== lookSrc) begin(src, t.clientX, t.clientY);
      }
    }, opt);
    ui.addEventListener('touchmove', e => {
      if (e.cancelable) e.preventDefault();
      for (const t of e.changedTouches) moveSrc('t:' + t.identifier, t.clientX, t.clientY);
    }, opt);
    const end = e => { for (const t of e.changedTouches) endSrc('t:' + t.identifier); };
    ui.addEventListener('touchend', end, opt);
    ui.addEventListener('touchcancel', end, opt);
  });

  // ---- pointer イベント（マウス・ペン、touch イベントが来ない環境の指） ----
  const usePointer = e => !(e.pointerType === 'touch' && touchEventsSeen);
  guard('pointer events', () => {
    ui.addEventListener('pointerdown', e => {
      if (!usePointer(e)) return;
      const b = buttonOf(e.target);
      if (b) { e.preventDefault(); press(b); return; }
      if (begin('p:' + e.pointerId, e.clientX, e.clientY)) {
        try { ui.setPointerCapture(e.pointerId); } catch (_) { /* 取れなくても動く */ }
      }
    });
    ui.addEventListener('pointermove', e => { if (usePointer(e)) moveSrc('p:' + e.pointerId, e.clientX, e.clientY); });
    const end = e => { if (usePointer(e)) endSrc('p:' + e.pointerId); };
    ui.addEventListener('pointerup', end);
    ui.addEventListener('pointercancel', end);
    ui.addEventListener('lostpointercapture', end);
    // 右クリックメニュー・長押しメニューを出さない
    ui.addEventListener('contextmenu', e => e.preventDefault());
  });

  guard('reset hooks', () => {
    addEventListener('blur', resetAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) resetAll(); });
    addEventListener('resize', placeHome);
    addEventListener('orientationchange', () => setTimeout(placeHome, 300));
    if (window.visualViewport) visualViewport.addEventListener('resize', placeHome);
  });
  placeHome();

  // 本編中だけ表示。調べられる物があるときはボタンを目立たせる
  const useBtn = ui.querySelector('#tUse'), lightBtn = ui.querySelector('#tLight'), promptEl = $('prompt');
  let lastW = 0, lastH = 0;
  const tick = () => {
    try {
      const on = state === 'game';
      ui.classList.toggle('show', on);
      if (!on && (stickSrc !== null || lookSrc !== null)) resetAll();
      if (on && (screenEl.clientWidth !== lastW || screenEl.clientHeight !== lastH)) {
        lastW = screenEl.clientWidth; lastH = screenEl.clientHeight; placeHome();
      }
      if (useBtn) useBtn.classList.toggle('ready', !!promptEl && promptEl.classList.contains('show'));
      if (lightBtn) lightBtn.classList.toggle('ready', typeof vlight !== 'undefined' && !!vlight.on);
    } catch (e) { /* 1 フレームの失敗でループを止めない */ }
    requestAnimationFrame(tick);
  };
  tick();

  // パンフレット：左をタップで前、右で次、真ん中で閉じる
  guard('reader', () => {
    $('reader').addEventListener('click', e => {
      if (state !== 'reading') return;
      const x = e.clientX / innerWidth;
      if (x < .3) flipPage(-1); else if (x > .7) flipPage(1); else closeReader();
    });
  });

  // 最初のタップで全画面・横向き固定（対応している端末だけ。失敗しても何もしない）
  guard('fullscreen', () => {
    $('boot').addEventListener('click', () => {
      try {
        const el = document.documentElement;
        const fs = el.requestFullscreen || el.webkitRequestFullscreen;
        if (!fs) return;
        let p;
        try { p = fs.call(el, { navigationUI: 'hide' }); } catch (_) { p = null; }
        Promise.resolve(p)
          .then(() => { if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); })
          .catch(() => {})
          .then(() => setTimeout(placeHome, 300));
      } catch (e) { /* 使えない端末ではそのまま */ }
    }, { capture: true });
  });

  // 縦向きのときの案内（タップで閉じてそのまま遊べる）
  guard('rotate', () => {
    const rot = document.createElement('div');
    rot.id = 'rotate'; rot.className = 'osd-text';
    rot.innerHTML = '<div class="big">&#8635;</div><div>端末を横向きにしてください</div><div class="small">TAP TO CONTINUE</div>';
    rot.addEventListener('click', e => { e.stopPropagation(); rot.classList.add('dismissed'); });
    screenEl.appendChild(rot);
  });

  // 文言をタッチ向けに（要素が無くても止まらない）
  const setText = (sel, text, html) => guard('text ' + sel, () => {
    const el = document.querySelector(sel);
    if (el) { if (html) el.innerHTML = text; else el.textContent = text; }
  });
  setText('#title .hint', 'TAP TO SELECT', true);
  setText('#intro .skip', 'TAP TO SKIP');
  setText('#boot .small', 'TAP TO START');
})();
