// ============================================================
//  CheatMenu（管理者専用・公開版でも使える）
//  開き方：F9（パソコン） / タイトルの「v0.x.x」を 5 回タップ（スマホ）
//  合言葉で一度ロックを外すと、その端末では次から合言葉なしで開ける
//  合言葉の変更：node tools/admin-hash.js 新しい合言葉
// ============================================================
(() => {
  // 合言葉から作った鍵 K の SHA-256（コードには K そのものは書かない）
  const ADMIN_HASH = '72b73171a3e963150d04779fa88fd7c08ea12595f596af6949ca919eef34a884';
  const SALT = 'backrooms-rec/admin/v1', ITER = 200000, STORE = 'brrec_admin';

  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const sha = async bytes => hex(await crypto.subtle.digest('SHA-256', bytes));
  const fromHex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
  async function deriveKey(pass) {
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SALT), iterations: ITER, hash: 'SHA-256' }, base, 256));
  }
  // 端末に保存した鍵が正しいか
  async function savedKeyOk() {
    const k = localStorage.getItem(STORE);
    if (!k || !/^[0-9a-f]{64}$/.test(k) || !ADMIN_HASH) return false;
    return (await sha(fromHex(k))) === ADMIN_HASH;
  }

  // ---------- チートの状態 ----------
  const cheat = window.cheat = { admin: false, god: false, bright: false, battery: false };
  const fogSaved = new Map(); // 明るくする前の霧の濃さ（ワールドごと）
  // 「明るく」で足す明るさ。もともと明るい階層に足すと天井が白飛びするので、ライトマップの中央の値を見て決める
  const lifts = new WeakMap();
  function lift(w) {
    if (!lifts.has(w)) { const s = w.lmap ? Array.from(w.lmap).filter((v, i) => i % 7 === 0).sort((a, b) => a - b) : []; lifts.set(w, s.length && s[s.length >> 1] > .75 ? 1 : 1.6); }
    return lifts.get(w);
  }

  // 毎フレーム効かせるもの
  (function tick() {
    if (cheat.admin) {
      if (cheat.battery && typeof vlight !== 'undefined') vlight.battery = 1;
      if (cheat.bright && typeof world !== 'undefined' && world) {
        if (!fogSaved.has(world)) fogSaved.set(world, world.fogK);
        lightLevel = Math.max(lightLevel, lift(world));
        world.fogK = Math.min(world.fogK, .012);
      }
      if (cheat.god && typeof scene !== 'undefined' && scene === 'level2' && typeof l2 !== 'undefined') l2.walked = 0;
      if (cheat.god && typeof scene !== 'undefined' && scene === 'level03' && typeof l03 !== 'undefined' && l03) l03.cold = 0;
      if (cheat.god && typeof scene !== 'undefined' && scene === 'level6' && typeof l6 !== 'undefined' && l6) l6.fear = 0;
    }
    requestAnimationFrame(tick);
  })();
  function brightOff() {
    for (const [w, k] of fogSaved) w.fogK = k;
    fogSaved.clear();
    lightLevel = 1;
  }

  // 無敵：テープが途切れる処理を止める
  let godToast = 0;
  const godMsg = text => { if (performance.now() - godToast > 2500) { godToast = performance.now(); toast(text); } };
  function guard(name, onBlock) {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function (...a) {
      if (cheat.admin && cheat.god) { onBlock(...a); return; }
      return orig.apply(this, a);
    };
  }
  guard('boiled', () => { l2.walked = 0; godMsg('[無敵] 暑さを消しました'); });
  guard('frozen', () => { l03.cold = 0; godMsg('[無敵] 寒さを消しました'); });
  guard('l6Dead', () => { l6.fear = 0; godMsg('[無敵] 不安を消しました'); });
  guard('fxDead', () => { fxCalm(); godMsg('[無敵] 狐を追い払いました'); });
  guard('l53Dead', () => { l53.mind = 1; godMsg('[無敵] 声を遠ざけました'); });
  guard('l53Struck', () => godMsg('[無敵] 電車がすり抜けた'));
  guard('l7Dead', () => { if (l7.shadow) l7.shadow.leaving = true; godMsg('[無敵] 影を追い払いました'); });
  guard('l8Dead', () => { Object.assign(l8, { hp: 1, cold: 0, sink: 0 }); godMsg('[無敵] 傷を消しました'); });
  guard('l9Faint', () => { l9.cold = 0; godMsg('[無敵] 寒さを消しました'); });
  guard('l10Thrown', () => { level10.tor.pass = true; });
  guard('l61Attack', () => { l61.warned = 0; godMsg('[無敵] 店の人たちは、見逃してくれた'); });
  guard('blasted', () => godMsg('[無敵] 破裂を防ぎました'));
  guard('l5Dead', () => godMsg('[無敵] ロビーには入れません'));

  // ---------- 画面 ----------
  const root = document.createElement('div');
  root.id = 'cheat';
  root.className = 'osd-text';
  document.body.appendChild(root);
  const fab = document.createElement('div'); // スマホで本編中に開くボタン（管理者の端末だけ）
  fab.id = 'cheatFab'; fab.textContent = 'ADMIN';
  document.body.appendChild(fab);
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const showFab = () => { fab.style.display = cheat.admin && isTouch ? '' : 'none'; };
  showFab();

  // 開いている間は、ゲームに入力を渡さない
  for (const ev of ['mousedown', 'mouseup', 'click', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'wheel'])
    root.addEventListener(ev, e => e.stopPropagation());
  fab.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); open(); });
  fab.addEventListener('touchstart', e => e.stopPropagation());

  let isOpen = false, wasPaused = false;
  function open() {
    if (isOpen) return;
    isOpen = true;
    wasPaused = state === 'pause'; // 開くとマウスのロックが外れて一時停止になる。閉じたらそれを戻す
    if (typeof keys !== 'undefined') for (const k in keys) keys[k] = false;
    if (typeof unlockMouse === 'function') unlockMouse();
    root.classList.add('show');
    cheat.admin ? drawMenu() : drawLogin();
  }
  function close(relock = true) {
    if (!isOpen) return;
    isOpen = false;
    root.classList.remove('show');
    root.innerHTML = '';
    if (!relock) return;
    if (state === 'pause' && !wasPaused) resumeGame();
    else if (state === 'game' && !isTouch) lockMouse();
  }

  function drawLogin(err = '') {
    root.innerHTML = `<div class="box">
      <div class="hd">ADMIN ACCESS<span class="x" data-a="close">×</span></div>
      <div class="note">管理者専用です。合言葉を入れてください。</div>
      <form><input type="password" autocomplete="off" spellcheck="false" placeholder="合言葉"><button>OK</button></form>
      <div class="err">${err}</div></div>`;
    const input = root.querySelector('input');
    input.focus();
    root.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const pass = input.value;
      if (!pass) return;
      root.querySelector('.err').textContent = '確認中…';
      const k = await deriveKey(pass);
      if ((await sha(fromHex(k))) === ADMIN_HASH && ADMIN_HASH) {
        localStorage.setItem(STORE, k);
        await unlock();
        drawMenu();
      } else {
        input.value = '';
        root.querySelector('.err').textContent = '合言葉が違います';
        if (typeof blip === 'function' && typeof actx !== 'undefined' && actx) blip(180, .2);
      }
    };
  }

  // 階層の移動などは開発用コマンド（js/dev/console.js）を使う。公開版では管理者になったときに読み込む
  function loadDev() {
    if (window.dev) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'js/dev/console.js?v=' + VERSION;
      s.onload = res; s.onerror = rej;
      document.body.appendChild(s);
    });
  }
  async function unlock() {
    await loadDev();
    cheat.admin = true;
    showFab();
  }

  const WARPS = [
    ['Level 0', () => dev.start()], ['Manila Room', () => dev.enterManila()], ['Level 0.2', () => dev.level02()], ['L0 の白い扉', () => { if (scene !== 'level0') dev.start(); dev.remodel(); }], ['Level 0.3', () => dev.level03()], ['L0.2 のラジオ', () => dev.radio()], ['Level 1', () => dev.level1()],
    ['Level 2', () => dev.level2()], ['Level 3', () => dev.level3()], ['Level 4', () => dev.level4()],
    ['Level 5', () => dev.level5()], ['Level 6', () => dev.level6()], ['Level 6.1', () => dev.level61()], ['Level 7', () => dev.level7()], ['Level 8', () => dev.level8()], ['Level 9', () => dev.level9()], ['Level 10', () => dev.level10()], ['Level 11', () => dev.level11()], ['Level 12', () => dev.level12()], ['Level 13', () => dev.level13()], ['Level 14', () => dev.level14()], ['Level 14 旧（病院）', () => dev.level14old()], ['Level ZH 338', () => dev.level338()], ['Level 28（砦）', () => dev.level28()], ['Level 37', () => dev.level37()], ['The Void', () => dev.thevoid()], ['Level 1005η', () => dev.level1005()], ['Level 11.111η', () => dev.level111()], ['Level 20η（二月駅）', () => dev.level20n()], ['Level 20.1η（地下ホーム）', () => dev.level201n()], ['Level 901η（書物）', () => dev.level901n()], ['Level ZH 336（暇道）', () => dev.level336()], ['Level 53η', () => dev.level53()], ['Level 256η（空島）', () => dev.level256()], ['Level -382η', () => dev.level382()], ['Level ??? η（遊園地）', () => dev.level22n()], ['256η を夜にする', () => dev.night256()], ['L4 のエレベーター', () => dev.elev110()], ['Level 110η', () => dev.level110()], ['The Hub', () => dev.hub()],
  ];
  const L5EV = ['whisper', 'tap', 'face', 'voices', 'item', 'corner', 'phone', 'pa', 'machine'];
  let exitN = 0;
  const inGame = () => state === 'game';

  function drawMenu() {
    const on = b => b ? '<b class="on">ON</b>' : '<b>OFF</b>';
    const here = typeof scene !== 'undefined' ? scene : '-';
    root.innerHTML = `<div class="box wide">
      <div class="hd">CHEAT MENU <span class="sub">現在地：${here}</span><span class="x" data-a="close">×</span></div>
      ${MP.active ? '<div class="warn">マルチプレイ中：階層を移ると、部屋の全員が一緒に移動します</div>' : ''}
      <div class="sec">階層へ移動</div>
      <div class="grid">${WARPS.map((w, i) => `<button data-a="warp" data-i="${i}">${w[0]}</button>`).join('')}</div>
      <div class="sec">からだ</div>
      <div class="grid">
        <button data-a="god">無敵 ${on(cheat.god)}</button>
        <button data-a="noclip">壁抜け ${on(noclip)}</button>
        <button data-a="speed">速さ <b class="${speedMul > 1 ? 'on' : ''}">×${speedMul}</b></button>
        <button data-a="bright">明るく ${on(cheat.bright)}</button>
        <button data-a="battery">電池無限 ${on(cheat.battery)}</button>
        <button data-a="exit" ${inGame() ? '' : 'disabled'}>出口の前へ</button>
      </div>
      <div class="sec">今いる階層</div>
      <div class="grid">
        <button data-a="power" ${here === 'level3' ? '' : 'disabled'}>L3 ブレーカー全部</button>
        <button data-a="l5ev" ${here === 'level5' ? '' : 'disabled'}>L5 現象を起こす</button>
        <button data-a="tear" ${inGame() ? '' : 'disabled'}>テープの傷み</button>
      </div>
      <div class="sec">管理</div>
      <div class="grid">
        <button data-a="title">タイトルへ</button>
        <button data-a="logout">この端末から外す</button>
      </div>
      <div class="foot">F9 で開閉 · Esc で閉じる</div></div>`;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === 'close') return close();
    if (!cheat.admin) return;
    switch (a) {
      case 'warp': close(false); $('pause').classList.remove('show'); WARPS[+b.dataset.i][1](); if (!isTouch) lockMouse(); return;
      case 'title': close(false); dev.title(); return;
      case 'god': cheat.god = !cheat.god; break;
      case 'noclip': noclip = !noclip; break;
      case 'speed': speedMul = { 1: 2, 2: 4, 4: 1 }[speedMul] || 1; break;
      case 'bright': cheat.bright = !cheat.bright; if (!cheat.bright) brightOff(); break;
      case 'battery': cheat.battery = !cheat.battery; break;
      case 'exit': {
        const n = (world.exits || []).length;
        if (!n) { toast('この階層には出口がありません'); break; }
        dev.exit(exitN++ % n); close(); return;
      }
      case 'power': dev.power(); toast('ブレーカーを全部入れました'); break;
      case 'l5ev': { const ev = L5EV[Math.floor(Math.random() * L5EV.length)]; close(); dev.l5ev(ev); return; }
      case 'tear': close(); dev.tear(); return;
      case 'logout':
        localStorage.removeItem(STORE);
        Object.assign(cheat, { admin: false, god: false, battery: false });
        if (cheat.bright) { cheat.bright = false; brightOff(); }
        noclip = false; speedMul = 1; showFab();
        close(); toast('この端末の管理者を外しました'); return;
    }
    drawMenu();
  });

  // F9 で開閉、開いている間はキーをゲームに渡さない
  addEventListener('keydown', e => {
    if (e.code === 'F9') { e.preventDefault(); e.stopImmediatePropagation(); isOpen ? close() : open(); return; }
    if (!isOpen) return;
    if (e.code === 'Escape') { e.preventDefault(); close(); }
    e.stopImmediatePropagation();
  }, true);

  // スマホ：タイトルのバージョン表記を 3 秒以内に 5 回タップ
  let taps = [];
  document.getElementById('ver')?.parentElement?.addEventListener('pointerdown', () => {
    const t = performance.now();
    taps = taps.filter(x => t - x < 3000); taps.push(t);
    if (taps.length >= 5) { taps = []; open(); }
  });

  // 前にロックを外した端末なら、そのまま管理者
  savedKeyOk().then(ok => { if (ok) unlock(); }).catch(() => {});
})();
