// ---------- シーン管理・本編共通の画面処理 ----------
// scene：'title'（タイトル背景）/ 'level0' / 'manila'
let scene = 'title';
let animFn = null;   // 演出中だけ毎フレーム呼ばれる関数

// 画面全体を色で覆う / 戻す
function fadeTo(opacity, sec, color = '#000') {
  const f = $('flash');
  if (opacity > 0) f.style.background = color;
  f.style.transition = `opacity ${sec}s`;
  f.style.opacity = opacity;
}

// 画面下の短いお知らせ
let toastTimer = null;
function toast(text, sec = 4) {
  const t = $('toast');
  t.style.whiteSpace = 'pre-line';
  t.textContent = String(text).replace(/<br>/g, '\n').replace(/<\/?(span|b)\b[^>]*>/g, '');   // <br> は改行に。文字だけを出す
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), sec * 1000);
}
// 調べられる物の案内
function setPrompt(text) {
  text = tr(text);
  if (PAD.on) text = text.replace('[E]', `[${padName('a')}]`);
  else if (IS_TOUCH) text = text.replace(/^\[E\]\s*/, '');   // スマホは「調べる」ボタンで操作する
  else if (settings.keys.KeyE) text = text.replace('[E]', `[${keyName('KeyE')}]`);
  const p = $('prompt');
  if (p.textContent !== text) p.textContent = text;
  p.classList.toggle('show', !!text);
}

function placePlayer(p) {
  Object.assign(cam, { x: p.x, y: p.y, a: p.a, ta: p.a, pitch: 0, h: world.eye, zoom: 1, tzoom: 1 });
  walkAmt = 0;
}

// ---------- マウス（ポインターロック） ----------
function lockMouse() {
  const el = $('screen');
  if (!el.requestPointerLock || document.pointerLockElement) return;
  try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* 使えない環境ではキーボードだけで遊ぶ */ }
}
function unlockMouse() { if (document.pointerLockElement) document.exitPointerLock(); }

// ---------- 一時停止 ----------
let pausedAt = 0;
function pauseGame() {
  if (state !== 'game' && state !== 'reading') return;
  closeReader();
  state = 'pause';
  for (const k in keys) keys[k] = false;
  setPrompt('');
  unlockMouse();
  pausedAt = performance.now();
  $('pauseInfo').textContent = `${$('levelName').textContent}　${$('counter').textContent}`;
  openMenu('pause');
  $('pause').classList.add('show');
}
function resumeGame() {
  if (state !== 'pause') return;
  $('pause').classList.remove('show');
  state = 'game';
  lockMouse();
  // Esc で止めた直後は、ブラウザがマウスのロックを少しのあいだ断る。待ってからもう一度頼み、だめなら案内を出す
  if (!IS_TOUCH) setTimeout(() => {
    if (state !== 'game' || document.pointerLockElement) return;
    lockMouse();
    setTimeout(() => { if (state === 'game' && !document.pointerLockElement) toast('画面をクリックすると、マウスで見回せます', 3); }, 300);
  }, 1300);
}

// ---------- 本編の開始 / 終了 ----------
function startGame() {
  doGlitch(.6);
  $('title').classList.remove('show');
  state = 'transition';
  lockMouse(); // クリック・キー入力の直後でないと許可されない
  resetVideoLight();
  l110Reset(); clearSins();   // 新しいテープ：過ちも白紙に戻る
  setTimeout(tapeBegin, 500);
}
// Level 0 から始まる
function tapeBegin() {
  enterLevel0(true);
  placePlayer(level0.spawn);
  toast(IS_TOUCH ? '左：移動（端まで倒すと走る）　　右をドラッグ：視点　　調べる・ライト：ボタン'
    : `${['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(keyName).join('')} / ↑↓：移動　　マウス / ←→：視点　　${keyName('ShiftLeft')}：走る　　${keyName('KeyE')}：調べる　　${keyName('KeyF')}：ライト　　ESC：一時停止`, 8);
  state = 'game';
}

function backToTitle() {
  unlockMouse();
  animFn = null; fxFilter = '';
  setPrompt(''); closeReader();
  $('pause').classList.remove('show');
  world = titleWorld; scene = 'title';
  resetTitleCam(); lightLevel = 1;
  setLevelName('LEVEL 0'); burnTitle();
  fadeTo(0, .6);
  doGlitch(.4);
  $('title').classList.add('show');
  openMenu('main');
  state = 'title';
}

// Level 1 に着いた（階段を降りた / 穴に落ちた）
function arriveLevel1(how) {
  animFn = null;
  setPrompt('');
  enterLevel1(how);
}

// ---------- 階層の乱数の種 ----------
// 公開ワールドでは、日付・ワールドの番号・階層から決まる種を使う（net/openworld.js）
// マルチプレイでは部屋の主と同じ種で作る（同じ地形になる）。forcedSeed に入れておくと次の 1 回だけそれを使う
let forcedSeed = null, lastSeed = 0;
function levelSeed() {
  lastSeed = forcedSeed !== null ? forcedSeed : typeof MP !== 'undefined' && MP.open && MP.seedKey ? owSeed(MP.seedKey) : (Math.random() * 1e9) | 0;
  forcedSeed = null;
  return lastSeed;
}

// ---------- 記録（REWIND で続きから） ----------
// 新しい階層に着くたびに、その階層を localStorage に残す
const SAVE_KEY = 'brrec-save';
const LEVEL_LABEL = { level162n: 'LEVEL 162η', level399: 'LEVEL 399', levelfinal: 'LEVEL 9223372036854775807', level178n: 'LEVEL 178η', level17n: 'LEVEL 17η', leveltag: 'THE T4G G 4M3η', levelm10000: 'LEVEL -10000η', level72: 'LEVEL 72', downrooms: 'LEVEL [REDACTED]', level61n: 'LEVEL 6.1η', level43n: 'LEVEL 43η', level107n: 'LEVEL 107η', level3999: 'LEVEL 3999', level01: 'LEVEL 0.1', levelfun: 'LEVEL FUN', level71: 'LEVEL 71', gray: 'TH3 SH4DY GR3Y', level06n: 'LEVEL 0.6η', level421: 'LEVEL 421', level188: 'LEVEL 188', level521: 'LEVEL 521', level18: 'LEVEL 18', level17: 'LEVEL 17', level245: 'LEVEL 245', level20n: 'LEVEL 20η', level201n: 'LEVEL 20.1η', level901n: 'LEVEL 901η', level4n: 'LEVEL 4η', level5n: 'LEVEL 5η', level14n: 'LEVEL 14η', level176: 'LEVEL 176η', level263: 'LEVEL 263η', level63: 'LEVEL 63η', level333: 'LEVEL 333η', fantasy: 'LEVEL FANTASY', levelrun: 'LEVEL !', levelm1: 'LEVEL -1η', level64: 'LEVEL 64η', levelm15: 'LEVEL -1.5η', levelbox: 'LEVEL 📦η', level334: 'LEVEL 334η', level393: 'LEVEL 393η', level3645: 'LEVEL 3645η', level958: 'LEVEL 958', level254: 'LEVEL 254η', expcity: 'THE BACKROOMS EXPANSION CITY η', level394: 'LEVEL 394η', level420: 'LEVEL 420η', level8n: 'LEVEL 8η', level3008n: 'LEVEL 3008η', level206: 'LEVEL -206', level336: 'LEVEL ZH 336', level22n: 'LEVEL ??? η', level382: 'LEVEL -382η', level37: 'LEVEL 37', level02: 'LEVEL 0.2', level03: 'LEVEL 0.3', level1: 'LEVEL 1', hub: 'THE HUB', level2: 'LEVEL 2', level3: 'LEVEL 3', level4: 'LEVEL 4', level5: 'LEVEL 5', level6: 'LEVEL 6', level61: 'LEVEL 6.1', level7: 'LEVEL 7', level8: 'LEVEL 8', level9: 'LEVEL 9', level10: 'LEVEL 10', level11: 'LEVEL 11', level13: 'LEVEL 13', level14: 'LEVEL 14', level14old: 'LEVEL 14 (OLD)', level338: 'LEVEL ZH 338', level28: 'LEVEL 28', level1005: 'LEVEL 1005η', level111: 'LEVEL 11.111η', level53: 'LEVEL 53η', level256: 'LEVEL 256η', level110: 'LEVEL 110η' };
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    return s && LEVEL_LABEL[s.level] ? s : null;
  } catch (e) { return null; }
}
function saveProgress(level) {
  if (typeof MP !== 'undefined' && MP.active) return;   // マルチプレイ中は記録しない
  localStorage.setItem(SAVE_KEY, JSON.stringify({ level, t: Date.now() }));
}

// REWIND：テープを巻き戻して、最後に着いた階層の入口から再生する
function rewindTape() {
  const s = loadSave();
  if (!s) return;
  resetVideoLight();
  $('title').classList.remove('show');
  state = 'transition';
  lockMouse();
  doGlitch(.5);
  $('recInd').innerHTML = '&#9664;&#9664; REW';
  if (actx) noiseHit(1.3, 'bandpass', 2400, 3, .18, .05);   // 早戻しの音
  fadeTo(1, .5);
  setTimeout(() => {
    $('recInd').innerHTML = '<span class="dot blink">&#9679;</span> REC';
    blip(1500, .07, 'square', .05);
    if (s.level === 'level1') arriveLevel1('rewind');
    else if (s.level === 'level2') { animFn = null; setPrompt(''); enterLevel2('rewind'); }
    else if (s.level === 'level3') { animFn = null; setPrompt(''); enterLevel3('rewind'); }
    else if (s.level === 'level4') { animFn = null; setPrompt(''); enterLevel4('rewind'); }
    else if (s.level === 'level03') { animFn = null; setPrompt(''); enterLevel03('rewind'); }
    else if (s.level === 'level6') { animFn = null; setPrompt(''); enterLevel6('rewind'); }
    else if (s.level === 'level61') { animFn = null; setPrompt(''); enterLevel61('rewind'); }
    else if (s.level === 'level7') { animFn = null; setPrompt(''); enterLevel7('rewind'); }
    else if (s.level === 'level8') { animFn = null; setPrompt(''); enterLevel8('rewind'); }
    else if (s.level === 'level9') { animFn = null; setPrompt(''); enterLevel9('rewind'); }
    else if (s.level === 'level10') { animFn = null; setPrompt(''); enterLevel10('rewind'); }
    else if (s.level === 'level11') { animFn = null; setPrompt(''); enterLevel11('rewind'); }
    else if (s.level === 'level13') { animFn = null; setPrompt(''); enterLevel13('rewind'); }
    else if (s.level === 'level14') { animFn = null; setPrompt(''); enterLevel14('rewind'); }
    else if (s.level === 'level14old') { animFn = null; setPrompt(''); enterLevel14old('rewind'); }
    else if (s.level === 'level338') { animFn = null; setPrompt(''); enterLevel338('rewind'); }
    else if (s.level === 'level382') { animFn = null; setPrompt(''); enterLevel382('rewind'); }
    else if (s.level === 'level256') { animFn = null; setPrompt(''); enterLevel256('rewind'); }
    else if (s.level === 'level22n') { animFn = null; setPrompt(''); enterLevel22n('rewind'); }
    else if (s.level === 'level37') { animFn = null; setPrompt(''); enterLevel37('rewind'); }
    else if (s.level === 'level28') { animFn = null; setPrompt(''); enterLevel28('rewind'); }
    else if (s.level === 'level1005') { animFn = null; setPrompt(''); enterLevel1005('rewind'); }
    else if (s.level === 'level72') { animFn = null; setPrompt(''); enterLevel72('rewind'); }
    else if (s.level === 'levelm10000') { animFn = null; setPrompt(''); enterLevelm10000('rewind'); }
    else if (s.level === 'leveltag') { animFn = null; setPrompt(''); enterLeveltag('rewind'); }
    else if (s.level === 'level17n') { animFn = null; setPrompt(''); enterLevel17n('rewind'); }
    else if (s.level === 'level178n') { animFn = null; setPrompt(''); enterLevel178n('rewind'); }
    else if (s.level === 'levelfinal') { animFn = null; setPrompt(''); enterLevelfinal('rewind'); }
    else if (s.level === 'level399') { animFn = null; setPrompt(''); enterLevel399('rewind'); }
    else if (s.level === 'level162n') { animFn = null; setPrompt(''); enterLevel162n('rewind'); }
    else if (s.level === 'level111') { animFn = null; setPrompt(''); enterLevel111('rewind'); }
    else if (s.level === 'level53') { animFn = null; setPrompt(''); enterLevel53('rewind'); }
    else if (s.level === 'level901n') { animFn = null; setPrompt(''); enterLevel901n('rewind'); }
    else if (s.level === 'level3008n') { animFn = null; setPrompt(''); enterLevel3008n('rewind'); }
    else if (s.level === 'level4n') { animFn = null; setPrompt(''); enterLevel4n('rewind'); }
    else if (s.level === 'level5n') { animFn = null; setPrompt(''); enterLevel5n('rewind'); }
    else if (s.level === 'level420') { animFn = null; setPrompt(''); enterLevel420('rewind'); }
    else if (s.level === 'level394') { animFn = null; setPrompt(''); enterLevel394('rewind'); }
    else if (s.level === 'level521') { animFn = null; setPrompt(''); enterLevel521('rewind'); }
    else if (s.level === 'level334') { animFn = null; setPrompt(''); enterLevel334('rewind'); }
    else if (s.level === 'level3999') { animFn = null; setPrompt(''); enterLevel3999('rewind'); }
    else if (s.level === 'level107n') { animFn = null; setPrompt(''); enterLevel107n('rewind'); }
    else if (s.level === 'level421') { animFn = null; setPrompt(''); enterLevel421('rewind'); }
    else if (s.level === 'level01') { animFn = null; setPrompt(''); enterLevel01('rewind'); }
    else if (s.level === 'level71') { animFn = null; setPrompt(''); enterLevel71('rewind'); }
    else if (s.level === 'gray') { animFn = null; setPrompt(''); enterGray('rewind'); }
    else if (s.level === 'levelfun') { animFn = null; setPrompt(''); enterLevelfun('rewind'); }
    else if (s.level === 'level06n') { animFn = null; setPrompt(''); enterLevel06n('rewind'); }
    else if (s.level === 'level188') { animFn = null; setPrompt(''); enterLevel188('rewind'); }
    else if (s.level === 'level61n') { animFn = null; setPrompt(''); enterLevel61n('rewind'); }
    else if (s.level === 'downrooms') { animFn = null; setPrompt(''); enterDownrooms('rewind'); }
    else if (s.level === 'level43n') { animFn = null; setPrompt(''); enterLevel43n('rewind'); }
    else if (s.level === 'level176') { animFn = null; setPrompt(''); enterLevel176('rewind'); }
    else if (s.level === 'level263') { animFn = null; setPrompt(''); enterLevel263('rewind'); }
    else if (s.level === 'levelrun') { animFn = null; setPrompt(''); enterLevelrun('rewind'); }
    else if (s.level === 'fantasy') { animFn = null; setPrompt(''); enterFantasy('rewind'); }
    else if (s.level === 'level63') { animFn = null; setPrompt(''); enterLevel63('rewind'); }
    else if (s.level === 'level333') { animFn = null; setPrompt(''); enterLevel333('rewind'); }
    else if (s.level === 'levelm15') { animFn = null; setPrompt(''); enterLevelm15('rewind'); }
    else if (s.level === 'levelm1') { animFn = null; setPrompt(''); enterLevelm1('rewind'); }
    else if (s.level === 'level64') { animFn = null; setPrompt(''); enterLevel64('rewind'); }
    else if (s.level === 'levelbox') { animFn = null; setPrompt(''); enterLevelbox('rewind'); }
    else if (s.level === 'level393') { animFn = null; setPrompt(''); enterLevel393('rewind'); }
    else if (s.level === 'level3645') { animFn = null; setPrompt(''); enterLevel3645('rewind'); }
    else if (s.level === 'expcity') { animFn = null; setPrompt(''); enterExpcity('rewind'); }
    else if (s.level === 'level18') { animFn = null; setPrompt(''); enterLevel18('rewind'); }
    else if (s.level === 'level17') { animFn = null; setPrompt(''); enterLevel17('rewind'); }
    else if (s.level === 'level245') { animFn = null; setPrompt(''); enterLevel245('rewind'); }
    else if (s.level === 'level254') { animFn = null; setPrompt(''); enterLevel254('rewind'); }
    else if (s.level === 'level958') { animFn = null; setPrompt(''); enterLevel958('rewind'); }
    else if (s.level === 'level14n') { animFn = null; setPrompt(''); enterLevel14n('rewind'); }
    else if (s.level === 'level8n') { animFn = null; setPrompt(''); enterLevel8n('rewind'); }
    else if (s.level === 'level206') { animFn = null; setPrompt(''); enterLevel206('rewind'); }
    else if (s.level === 'level336') { animFn = null; setPrompt(''); enterLevel336('rewind'); }
    else if (s.level === 'level201n') { animFn = null; setPrompt(''); enterLevel201n('rewind'); }
    else if (s.level === 'level20n') { animFn = null; setPrompt(''); enterLevel20n('rewind'); }
    else if (s.level === 'level110') { animFn = null; setPrompt(''); enterLevel110('rewind'); }
    else if (s.level === 'level02') { animFn = null; setPrompt(''); enterLevel02('rewind'); }
    else if (s.level === 'level5') { animFn = null; setPrompt(''); enterLevel5('rewind'); }
    else if (s.level === 'hub') { animFn = null; setPrompt(''); enterHub('rewind'); }
  }, 1400);
}
