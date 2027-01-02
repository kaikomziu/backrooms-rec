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
const LEVEL_LABEL = { levelm27n: 'LEVEL -27η', levelm100n: 'LEVEL -100η', level966p11n: 'LEVEL 966.11η', level4635n: 'LEVEL 4635η', level1250n: 'LEVEL 1250η', levelerooms: 'THE ηROOMS', levelfog: 'LEVEL FOGη', levelpancake: 'LEVEL 🥞η', level980n: 'LEVEL 980η', level906n: 'LEVEL 906η', level775n: 'LEVEL 775η', level695n: 'LEVEL 695η', level685n: 'LEVEL 685η', level616n: 'LEVEL 616η', level570n: 'LEVEL 570η', level568n: 'LEVEL 568η', level555n: 'LEVEL 555η', level545n: 'LEVEL 545η', level522n: 'LEVEL 522η', level386n: 'LEVEL 386η', level295n: 'LEVEL 295η', level195n: 'LEVEL 195η', level167n: 'LEVEL 167η', level158n: 'LEVEL 158η', level55n: 'LEVEL 55η', level40n: 'LEVEL 40η', level33n: 'LEVEL 33η', level135p1n: 'LEVEL 135.1η', level429n: 'LEVEL 429η', level221n: 'LEVEL 221η', level149n: 'LEVEL 149η', level07: 'LEVEL 0.7', level066: 'LEVEL 0.66', level001: 'LEVEL 0.01', level25n: 'LEVEL 25η', level320n: 'LEVEL 320η', level825n: 'LEVEL 825η', level860n: 'LEVEL 860η', level160n: 'LEVEL 160η', level46: 'LEVEL 46', level0002f: 'LEVEL 0.002', level0m1f: 'LEVEL 0.-1', level00f: 'LEVEL 0.0', level27: 'LEVEL 27', level05w: 'LEVEL 0.5', level02w: 'LEVEL 0.2 REMODELED MESS', level01w: 'LEVEL 0.1 ZENITH STATION', level098: 'LEVEL 0.98', level08: 'LEVEL 0.8', level041: 'LEVEL 0.41', level011: 'LEVEL 0.11', levelm01n: 'LEVEL -0.1η', levelm0n: 'LEVEL -0η', level091n: 'LEVEL 0.91η', level089n: 'LEVEL 0.89η', level07n: 'LEVEL 0.7η', level066n: 'LEVEL 0.66η', level043n: 'LEVEL 0.43η', level04n: 'LEVEL 0.4η', level012n: 'LEVEL 0.12η', level00n: 'LEVEL 0.0η', level001n: 'LEVEL 0.01η', level68n: 'LEVEL 68η', level612n: 'LEVEL 612η', level204n: 'LEVEL 204η', level399n: 'LEVEL 399η', level232n: 'LEVEL 232η', level600n: 'LEVEL 600η', level128n: 'LEVEL 128η', level226n: 'LEVEL 226η', level90n: 'LEVEL 90η', levelm1a: 'LEVEL -1', level264n: 'LEVEL 264η', level75n: 'LEVEL 75η', level670n: 'LEVEL 670η', levelm14n: 'LEVEL -14η', level142: 'LEVEL 142', level375n: 'LEVEL 375η', level810n: 'LEVEL 810η', level560n: 'LEVEL 560η', level1165n: 'LEVEL 1165η', level294n: 'LEVEL 294η', level252n: 'LEVEL 252η', level140n: 'LEVEL 140η', level450: 'LEVEL 450', level494n: 'LEVEL 494η', level46n: 'LEVEL 46η', level52: 'LEVEL 52', level194n: 'LEVEL 194η', levelm111n: 'LEVEL -111η', level137n: 'LEVEL 137η', level774n: 'LEVEL 774η', level22cn: 'LEVEL 22η', level80n: 'LEVEL 80η', level750n: 'LEVEL 750η', level109n: 'LEVEL 109η', level999n: 'LEVEL 999η', level629n: 'LEVEL 629η', level364n: 'LEVEL 364η', level117n: 'LEVEL 117η', level97n: 'LEVEL 97η', level19n: 'LEVEL 19η', level543n: 'LEVEL 543η', level27n: 'LEVEL 27η', levelelightn: 'LEVEL ELECTRIC LIGHTη', level888n: 'LEVEL 888η', level500n: 'LEVEL 500η', level338n: 'LEVEL 338η', level31n: 'LEVEL 31η', level2x07n: 'LEVEL 2.07η', level665n: 'LEVEL 665η', level258n: 'LEVEL 258η', level676n: 'LEVEL 676η', level49n: 'LEVEL 49η', level696n: 'LEVEL 696η', level23x3n: 'LEVEL 23.3η', level693n: 'LEVEL 693η', level1x2n: 'LEVEL 1.2η', level424n: 'LEVEL 424η', level203n: 'LEVEL 203η', level478n: 'LEVEL 478η', level995n: 'LEVEL 995η', level340n: 'LEVEL 340η', level21n: 'LEVEL 21η', level10n: 'LEVEL 10η', level7n: 'LEVEL 7η', level99n: 'LEVEL 99η', level47n: 'LEVEL 47η', level101n: 'LEVEL 101η', level50n: 'LEVEL 50η', level45n: 'LEVEL 45η', level26n: 'LEVEL 26η', level44n: 'LEVEL 44η', level113n: 'LEVEL 113η', level28n: 'LEVEL 28η', level73n: 'LEVEL 73η', level57n: 'LEVEL 57η', level111n: 'LEVEL 111η', level24n: 'LEVEL 24η', level18n: 'LEVEL 18η', level11n: 'LEVEL 11η', levelm178n: 'LEVEL -178η', level77x2n: 'LEVEL 77.2η', level196n: 'LEVEL 196η', levelm999n: 'LEVEL -999η', level36n: 'LEVEL 36η', level666n: 'LEVEL 666η', level421x1n: 'LEVEL 42.1η', level7701n: 'LEVEL 77.01η', levelm25n: 'LEVEL -25η', level20x2n: 'LEVEL 20.2η', level1x1n: 'LEVEL 1.1η', level1x5n: 'LEVEL 1.5η', level35n: 'LEVEL 35η', level48n: 'LEVEL 48η', level41n: 'LEVEL 41η', level2n: 'LEVEL 2η', level771n: 'LEVEL 77.1η', level339n: 'LEVEL 339η', level100n: 'LEVEL 100η', levelm2n: 'LEVEL -2η', level1n: 'LEVEL 1η', level1781n: 'LEVEL 178.1η', level15n: 'LEVEL 15η', level4848: 'LEVEL 4848', level353n: 'LEVEL 353η', level42n: 'LEVEL 42η', level61x: 'LEVEL 61η', level30n: 'LEVEL 30η', level118: 'LEVEL 118', level77n: 'LEVEL 77η', level56n: 'LEVEL 56η', level330: 'LEVEL 330', level93n: 'LEVEL 93η', level335n: 'LEVEL 335η', level4201n: 'LEVEL 420.1η', levelm3n: 'LEVEL -3η', level1216n: 'LEVEL 1216η', level4049n: 'LEVEL 4049η', level231n: 'LEVEL 23.1η', level16n: 'LEVEL 16η', level723n: 'LEVEL 723η', level3n: 'LEVEL 3η', level66n: 'LEVEL 66η', level569n: 'LEVEL 569η', level69n: 'LEVEL 69η', level23n: 'LEVEL 23η', level200n: 'LEVEL 200η', level13n: 'LEVEL 13η', level9n: 'LEVEL 9η', level519n: 'LEVEL 519η', level966n: 'LEVEL 966η', level6n: 'LEVEL 6η', levelm753n: 'LEVEL -753η', level162n: 'LEVEL 162η', level399: 'LEVEL 399', levelfinal: 'LEVEL 9223372036854775807', level178n: 'LEVEL 178η', level17n: 'LEVEL 17η', leveltag: 'THE T4G G 4M3η', levelm10000: 'LEVEL -10000η', level72: 'LEVEL 72', downrooms: 'LEVEL [REDACTED]', level61n: 'LEVEL 6.1η', level43n: 'LEVEL 43η', level107n: 'LEVEL 107η', level3999: 'LEVEL 3999', level01: 'LEVEL 0.1', levelfun: 'LEVEL FUN', level71: 'LEVEL 71', gray: 'TH3 SH4DY GR3Y', level06n: 'LEVEL 0.6η', level421: 'LEVEL 421', level188: 'LEVEL 188', level521: 'LEVEL 521', level18: 'LEVEL 18', level17: 'LEVEL 17', level245: 'LEVEL 245', level20n: 'LEVEL 20η', level201n: 'LEVEL 20.1η', level901n: 'LEVEL 901η', level4n: 'LEVEL 4η', level5n: 'LEVEL 5η', level14n: 'LEVEL 14η', level176: 'LEVEL 176η', level263: 'LEVEL 263η', level63: 'LEVEL 63η', level333: 'LEVEL 333η', fantasy: 'LEVEL FANTASY', levelrun: 'LEVEL !', levelm1: 'LEVEL -1η', level64: 'LEVEL 64η', levelm15: 'LEVEL -1.5η', levelbox: 'LEVEL 📦η', level334: 'LEVEL 334η', level393: 'LEVEL 393η', level3645: 'LEVEL 3645η', level958: 'LEVEL 958', level254: 'LEVEL 254η', expcity: 'THE BACKROOMS EXPANSION CITY η', level394: 'LEVEL 394η', level420: 'LEVEL 420η', level8n: 'LEVEL 8η', level3008n: 'LEVEL 3008η', level206: 'LEVEL -206', level336: 'LEVEL ZH 336', level22n: 'LEVEL ??? η', level382: 'LEVEL -382η', level37: 'LEVEL 37', level02: 'LEVEL 0.2', level03: 'LEVEL 0.3', level1: 'LEVEL 1', hub: 'THE HUB', level2: 'LEVEL 2', level3: 'LEVEL 3', level4: 'LEVEL 4', level5: 'LEVEL 5', level6: 'LEVEL 6', level61: 'LEVEL 6.1', level7: 'LEVEL 7', level8: 'LEVEL 8', level9: 'LEVEL 9', level10: 'LEVEL 10', level11: 'LEVEL 11', level13: 'LEVEL 13', level14: 'LEVEL 14', level14old: 'LEVEL 14 (OLD)', level338: 'LEVEL ZH 338', level28: 'LEVEL 28', level1005: 'LEVEL 1005η', level111: 'LEVEL 11.111η', level53: 'LEVEL 53η', level256: 'LEVEL 256η', level110: 'LEVEL 110η' };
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
    else if (s.level === 'levelm753n') { animFn = null; setPrompt(''); enterLevelm753n('rewind'); }
    else if (s.level === 'level6n') { animFn = null; setPrompt(''); enterLevel6n('rewind'); }
    else if (s.level === 'level966n') { animFn = null; setPrompt(''); enterLevel966n('rewind'); }
    else if (s.level === 'level519n') { animFn = null; setPrompt(''); enterLevel519n('rewind'); }
    else if (s.level === 'level9n') { animFn = null; setPrompt(''); enterLevel9n('rewind'); }
    else if (s.level === 'level13n') { animFn = null; setPrompt(''); enterLevel13n('rewind'); }
    else if (s.level === 'level200n') { animFn = null; setPrompt(''); enterLevel200n('rewind'); }
    else if (s.level === 'level23n') { animFn = null; setPrompt(''); enterLevel23n('rewind'); }
    else if (s.level === 'level69n') { animFn = null; setPrompt(''); enterLevel69n('rewind'); }
    else if (s.level === 'level569n') { animFn = null; setPrompt(''); enterLevel569n('rewind'); }
    else if (s.level === 'level66n') { animFn = null; setPrompt(''); enterLevel66n('rewind'); }
    else if (s.level === 'level3n') { animFn = null; setPrompt(''); enterLevel3n('rewind'); }
    else if (s.level === 'level723n') { animFn = null; setPrompt(''); enterLevel723n('rewind'); }
    else if (s.level === 'level16n') { animFn = null; setPrompt(''); enterLevel16n('rewind'); }
    else if (s.level === 'level231n') { animFn = null; setPrompt(''); enterLevel231n('rewind'); }
    else if (s.level === 'level4049n') { animFn = null; setPrompt(''); enterLevel4049n('rewind'); }
    else if (s.level === 'level1216n') { animFn = null; setPrompt(''); enterLevel1216n('rewind'); }
    else if (s.level === 'levelm3n') { animFn = null; setPrompt(''); enterLevelm3n('rewind'); }
    else if (s.level === 'level4201n') { animFn = null; setPrompt(''); enterLevel4201n('rewind'); }
    else if (s.level === 'level335n') { animFn = null; setPrompt(''); enterLevel335n('rewind'); }
    else if (s.level === 'level93n') { animFn = null; setPrompt(''); enterLevel93n('rewind'); }
    else if (s.level === 'level330') { animFn = null; setPrompt(''); enterLevel330('rewind'); }
    else if (s.level === 'level56n') { animFn = null; setPrompt(''); enterLevel56n('rewind'); }
    else if (s.level === 'level77n') { animFn = null; setPrompt(''); enterLevel77n('rewind'); }
    else if (s.level === 'level118') { animFn = null; setPrompt(''); enterLevel118('rewind'); }
    else if (s.level === 'level30n') { animFn = null; setPrompt(''); enterLevel30n('rewind'); }
    else if (s.level === 'level61x') { animFn = null; setPrompt(''); enterLevel61x('rewind'); }
    else if (s.level === 'level42n') { animFn = null; setPrompt(''); enterLevel42n('rewind'); }
    else if (s.level === 'level353n') { animFn = null; setPrompt(''); enterLevel353n('rewind'); }
    else if (s.level === 'level4848') { animFn = null; setPrompt(''); enterLevel4848('rewind'); }
    else if (s.level === 'level15n') { animFn = null; setPrompt(''); enterLevel15n('rewind'); }
    else if (s.level === 'level1781n') { animFn = null; setPrompt(''); enterLevel1781n('rewind'); }
    else if (s.level === 'level1n') { animFn = null; setPrompt(''); enterLevel1n('rewind'); }
    else if (s.level === 'levelm2n') { animFn = null; setPrompt(''); enterLevelm2n('rewind'); }
    else if (s.level === 'level100n') { animFn = null; setPrompt(''); enterLevel100n('rewind'); }
    else if (s.level === 'level339n') { animFn = null; setPrompt(''); enterLevel339n('rewind'); }
    else if (s.level === 'level771n') { animFn = null; setPrompt(''); enterLevel771n('rewind'); }
    else if (s.level === 'level2n') { animFn = null; setPrompt(''); enterLevel2n('rewind'); }
    else if (s.level === 'level41n') { animFn = null; setPrompt(''); enterLevel41n('rewind'); }
    else if (s.level === 'level48n') { animFn = null; setPrompt(''); enterLevel48n('rewind'); }
    else if (s.level === 'level35n') { animFn = null; setPrompt(''); enterLevel35n('rewind'); }
    else if (s.level === 'level1x5n') { animFn = null; setPrompt(''); enterLevel1x5n('rewind'); }
    else if (s.level === 'level1x1n') { animFn = null; setPrompt(''); enterLevel1x1n('rewind'); }
    else if (s.level === 'level20x2n') { animFn = null; setPrompt(''); enterLevel20x2n('rewind'); }
    else if (s.level === 'levelm25n') { animFn = null; setPrompt(''); enterLevelm25n('rewind'); }
    else if (s.level === 'level7701n') { animFn = null; setPrompt(''); enterLevel7701n('rewind'); }
    else if (s.level === 'level421x1n') { animFn = null; setPrompt(''); enterLevel421x1n('rewind'); }
    else if (s.level === 'level666n') { animFn = null; setPrompt(''); enterLevel666n('rewind'); }
    else if (s.level === 'level36n') { animFn = null; setPrompt(''); enterLevel36n('rewind'); }
    else if (s.level === 'levelm999n') { animFn = null; setPrompt(''); enterLevelm999n('rewind'); }
    else if (s.level === 'level196n') { animFn = null; setPrompt(''); enterLevel196n('rewind'); }
    else if (s.level === 'level77x2n') { animFn = null; setPrompt(''); enterLevel77x2n('rewind'); }
    else if (s.level === 'levelm178n') { animFn = null; setPrompt(''); enterLevelm178n('rewind'); }
    else if (s.level === 'level11n') { animFn = null; setPrompt(''); enterLevel11n('rewind'); }
    else if (s.level === 'level18n') { animFn = null; setPrompt(''); enterLevel18n('rewind'); }
    else if (s.level === 'level24n') { animFn = null; setPrompt(''); enterLevel24n('rewind'); }
    else if (s.level === 'level111n') { animFn = null; setPrompt(''); enterLevel111n('rewind'); }
    else if (s.level === 'level57n') { animFn = null; setPrompt(''); enterLevel57n('rewind'); }
    else if (s.level === 'level73n') { animFn = null; setPrompt(''); enterLevel73n('rewind'); }
    else if (s.level === 'level28n') { animFn = null; setPrompt(''); enterLevel28n('rewind'); }
    else if (s.level === 'level113n') { animFn = null; setPrompt(''); enterLevel113n('rewind'); }
    else if (s.level === 'level44n') { animFn = null; setPrompt(''); enterLevel44n('rewind'); }
    else if (s.level === 'level26n') { animFn = null; setPrompt(''); enterLevel26n('rewind'); }
    else if (s.level === 'level45n') { animFn = null; setPrompt(''); enterLevel45n('rewind'); }
    else if (s.level === 'level50n') { animFn = null; setPrompt(''); enterLevel50n('rewind'); }
    else if (s.level === 'level101n') { animFn = null; setPrompt(''); enterLevel101n('rewind'); }
    else if (s.level === 'level47n') { animFn = null; setPrompt(''); enterLevel47n('rewind'); }
    else if (s.level === 'level99n') { animFn = null; setPrompt(''); enterLevel99n('rewind'); }
    else if (s.level === 'level7n') { animFn = null; setPrompt(''); enterLevel7n('rewind'); }
    else if (s.level === 'level10n') { animFn = null; setPrompt(''); enterLevel10n('rewind'); }
    else if (s.level === 'level21n') { animFn = null; setPrompt(''); enterLevel21n('rewind'); }
    else if (s.level === 'level340n') { animFn = null; setPrompt(''); enterLevel340n('rewind'); }
    else if (s.level === 'level995n') { animFn = null; setPrompt(''); enterLevel995n('rewind'); }
    else if (s.level === 'level478n') { animFn = null; setPrompt(''); enterLevel478n('rewind'); }
    else if (s.level === 'level203n') { animFn = null; setPrompt(''); enterLevel203n('rewind'); }
    else if (s.level === 'level424n') { animFn = null; setPrompt(''); enterLevel424n('rewind'); }
    else if (s.level === 'level1x2n') { animFn = null; setPrompt(''); enterLevel1x2n('rewind'); }
    else if (s.level === 'level693n') { animFn = null; setPrompt(''); enterLevel693n('rewind'); }
    else if (s.level === 'level23x3n') { animFn = null; setPrompt(''); enterLevel23x3n('rewind'); }
    else if (s.level === 'level696n') { animFn = null; setPrompt(''); enterLevel696n('rewind'); }
    else if (s.level === 'level49n') { animFn = null; setPrompt(''); enterLevel49n('rewind'); }
    else if (s.level === 'level676n') { animFn = null; setPrompt(''); enterLevel676n('rewind'); }
    else if (s.level === 'level258n') { animFn = null; setPrompt(''); enterLevel258n('rewind'); }
    else if (s.level === 'level665n') { animFn = null; setPrompt(''); enterLevel665n('rewind'); }
    else if (s.level === 'level2x07n') { animFn = null; setPrompt(''); enterLevel2x07n('rewind'); }
    else if (s.level === 'level31n') { animFn = null; setPrompt(''); enterLevel31n('rewind'); }
    else if (s.level === 'level338n') { animFn = null; setPrompt(''); enterLevel338n('rewind'); }
    else if (s.level === 'level500n') { animFn = null; setPrompt(''); enterLevel500n('rewind'); }
    else if (s.level === 'level888n') { animFn = null; setPrompt(''); enterLevel888n('rewind'); }
    else if (s.level === 'levelelightn') { animFn = null; setPrompt(''); enterLevelelightn('rewind'); }
    else if (s.level === 'level27n') { animFn = null; setPrompt(''); enterLevel27n('rewind'); }
    else if (s.level === 'level543n') { animFn = null; setPrompt(''); enterLevel543n('rewind'); }
    else if (s.level === 'level19n') { animFn = null; setPrompt(''); enterLevel19n('rewind'); }
    else if (s.level === 'level97n') { animFn = null; setPrompt(''); enterLevel97n('rewind'); }
    else if (s.level === 'level117n') { animFn = null; setPrompt(''); enterLevel117n('rewind'); }
    else if (s.level === 'level364n') { animFn = null; setPrompt(''); enterLevel364n('rewind'); }
    else if (s.level === 'level629n') { animFn = null; setPrompt(''); enterLevel629n('rewind'); }
    else if (s.level === 'level999n') { animFn = null; setPrompt(''); enterLevel999n('rewind'); }
    else if (s.level === 'level109n') { animFn = null; setPrompt(''); enterLevel109n('rewind'); }
    else if (s.level === 'level750n') { animFn = null; setPrompt(''); enterLevel750n('rewind'); }
    else if (s.level === 'level80n') { animFn = null; setPrompt(''); enterLevel80n('rewind'); }
    else if (s.level === 'level22cn') { animFn = null; setPrompt(''); enterLevel22cn('rewind'); }
    else if (s.level === 'level774n') { animFn = null; setPrompt(''); enterLevel774n('rewind'); }
    else if (s.level === 'level137n') { animFn = null; setPrompt(''); enterLevel137n('rewind'); }
    else if (s.level === 'levelm111n') { animFn = null; setPrompt(''); enterLevelm111n('rewind'); }
    else if (s.level === 'level194n') { animFn = null; setPrompt(''); enterLevel194n('rewind'); }
    else if (s.level === 'level52') { animFn = null; setPrompt(''); enterLevel52('rewind'); }
    else if (s.level === 'level46n') { animFn = null; setPrompt(''); enterLevel46n('rewind'); }
    else if (s.level === 'level494n') { animFn = null; setPrompt(''); enterLevel494n('rewind'); }
    else if (s.level === 'level450') { animFn = null; setPrompt(''); enterLevel450('rewind'); }
    else if (s.level === 'level140n') { animFn = null; setPrompt(''); enterLevel140n('rewind'); }
    else if (s.level === 'level252n') { animFn = null; setPrompt(''); enterLevel252n('rewind'); }
    else if (s.level === 'level294n') { animFn = null; setPrompt(''); enterLevel294n('rewind'); }
    else if (s.level === 'level1165n') { animFn = null; setPrompt(''); enterLevel1165n('rewind'); }
    else if (s.level === 'level560n') { animFn = null; setPrompt(''); enterLevel560n('rewind'); }
    else if (s.level === 'level810n') { animFn = null; setPrompt(''); enterLevel810n('rewind'); }
    else if (s.level === 'level375n') { animFn = null; setPrompt(''); enterLevel375n('rewind'); }
    else if (s.level === 'level142') { animFn = null; setPrompt(''); enterLevel142('rewind'); }
    else if (s.level === 'levelm14n') { animFn = null; setPrompt(''); enterLevelm14n('rewind'); }
    else if (s.level === 'level670n') { animFn = null; setPrompt(''); enterLevel670n('rewind'); }
    else if (s.level === 'level75n') { animFn = null; setPrompt(''); enterLevel75n('rewind'); }
    else if (s.level === 'level264n') { animFn = null; setPrompt(''); enterLevel264n('rewind'); }
    else if (s.level === 'levelm1a') { animFn = null; setPrompt(''); enterLevelm1a('rewind'); }
    else if (s.level === 'level90n') { animFn = null; setPrompt(''); enterLevel90n('rewind'); }
    else if (s.level === 'level226n') { animFn = null; setPrompt(''); enterLevel226n('rewind'); }
    else if (s.level === 'level128n') { animFn = null; setPrompt(''); enterLevel128n('rewind'); }
    else if (s.level === 'level600n') { animFn = null; setPrompt(''); enterLevel600n('rewind'); }
    else if (s.level === 'level232n') { animFn = null; setPrompt(''); enterLevel232n('rewind'); }
    else if (s.level === 'level399n') { animFn = null; setPrompt(''); enterLevel399n('rewind'); }
    else if (s.level === 'level204n') { animFn = null; setPrompt(''); enterLevel204n('rewind'); }
    else if (s.level === 'level612n') { animFn = null; setPrompt(''); enterLevel612n('rewind'); }
    else if (s.level === 'level68n') { animFn = null; setPrompt(''); enterLevel68n('rewind'); }
    else if (s.level === 'level001n') { animFn = null; setPrompt(''); enterLevel001n('rewind'); }
    else if (s.level === 'level00n') { animFn = null; setPrompt(''); enterLevel00n('rewind'); }
    else if (s.level === 'level012n') { animFn = null; setPrompt(''); enterLevel012n('rewind'); }
    else if (s.level === 'level04n') { animFn = null; setPrompt(''); enterLevel04n('rewind'); }
    else if (s.level === 'level043n') { animFn = null; setPrompt(''); enterLevel043n('rewind'); }
    else if (s.level === 'level066n') { animFn = null; setPrompt(''); enterLevel066n('rewind'); }
    else if (s.level === 'level07n') { animFn = null; setPrompt(''); enterLevel07n('rewind'); }
    else if (s.level === 'level089n') { animFn = null; setPrompt(''); enterLevel089n('rewind'); }
    else if (s.level === 'level091n') { animFn = null; setPrompt(''); enterLevel091n('rewind'); }
    else if (s.level === 'levelm0n') { animFn = null; setPrompt(''); enterLevelm0n('rewind'); }
    else if (s.level === 'levelm01n') { animFn = null; setPrompt(''); enterLevelm01n('rewind'); }
    else if (s.level === 'level011') { animFn = null; setPrompt(''); enterLevel011('rewind'); }
    else if (s.level === 'level041') { animFn = null; setPrompt(''); enterLevel041('rewind'); }
    else if (s.level === 'level08') { animFn = null; setPrompt(''); enterLevel08('rewind'); }
    else if (s.level === 'level098') { animFn = null; setPrompt(''); enterLevel098('rewind'); }
    else if (s.level === 'level01w') { animFn = null; setPrompt(''); enterLevel01w('rewind'); }
    else if (s.level === 'level02w') { animFn = null; setPrompt(''); enterLevel02w('rewind'); }
    else if (s.level === 'level05w') { animFn = null; setPrompt(''); enterLevel05w('rewind'); }
    else if (s.level === 'level27') { animFn = null; setPrompt(''); enterLevel27('rewind'); }
    else if (s.level === 'level00f') { animFn = null; setPrompt(''); enterLevel00f('rewind'); }
    else if (s.level === 'level0m1f') { animFn = null; setPrompt(''); enterLevel0m1f('rewind'); }
    else if (s.level === 'level0002f') { animFn = null; setPrompt(''); enterLevel0002f('rewind'); }
    else if (s.level === 'level46') { animFn = null; setPrompt(''); enterLevel46('rewind'); }
    else if (s.level === 'level160n') { animFn = null; setPrompt(''); enterLevel160n('rewind'); }
    else if (s.level === 'level860n') { animFn = null; setPrompt(''); enterLevel860n('rewind'); }
    else if (s.level === 'level825n') { animFn = null; setPrompt(''); enterLevel825n('rewind'); }
    else if (s.level === 'level320n') { animFn = null; setPrompt(''); enterLevel320n('rewind'); }
    else if (s.level === 'level25n') { animFn = null; setPrompt(''); enterLevel25n('rewind'); }
    else if (s.level === 'level001') { animFn = null; setPrompt(''); enterLevel001('rewind'); }
    else if (s.level === 'level066') { animFn = null; setPrompt(''); enterLevel066('rewind'); }
    else if (s.level === 'level07') { animFn = null; setPrompt(''); enterLevel07('rewind'); }
    else if (s.level === 'level149n') { animFn = null; setPrompt(''); enterLevel149n('rewind'); }
    else if (s.level === 'level221n') { animFn = null; setPrompt(''); enterLevel221n('rewind'); }
    else if (s.level === 'level429n') { animFn = null; setPrompt(''); enterLevel429n('rewind'); }
    else if (s.level === 'level135p1n') { animFn = null; setPrompt(''); enterLevel135p1n('rewind'); }
    else if (s.level === 'level33n') { animFn = null; setPrompt(''); enterLevel33n('rewind'); }
    else if (s.level === 'level40n') { animFn = null; setPrompt(''); enterLevel40n('rewind'); }
    else if (s.level === 'level55n') { animFn = null; setPrompt(''); enterLevel55n('rewind'); }
    else if (s.level === 'level158n') { animFn = null; setPrompt(''); enterLevel158n('rewind'); }
    else if (s.level === 'level167n') { animFn = null; setPrompt(''); enterLevel167n('rewind'); }
    else if (s.level === 'level195n') { animFn = null; setPrompt(''); enterLevel195n('rewind'); }
    else if (s.level === 'level295n') { animFn = null; setPrompt(''); enterLevel295n('rewind'); }
    else if (s.level === 'level386n') { animFn = null; setPrompt(''); enterLevel386n('rewind'); }
    else if (s.level === 'level522n') { animFn = null; setPrompt(''); enterLevel522n('rewind'); }
    else if (s.level === 'level545n') { animFn = null; setPrompt(''); enterLevel545n('rewind'); }
    else if (s.level === 'level555n') { animFn = null; setPrompt(''); enterLevel555n('rewind'); }
    else if (s.level === 'level568n') { animFn = null; setPrompt(''); enterLevel568n('rewind'); }
    else if (s.level === 'level570n') { animFn = null; setPrompt(''); enterLevel570n('rewind'); }
    else if (s.level === 'level616n') { animFn = null; setPrompt(''); enterLevel616n('rewind'); }
    else if (s.level === 'level685n') { animFn = null; setPrompt(''); enterLevel685n('rewind'); }
    else if (s.level === 'level695n') { animFn = null; setPrompt(''); enterLevel695n('rewind'); }
    else if (s.level === 'level775n') { animFn = null; setPrompt(''); enterLevel775n('rewind'); }
    else if (s.level === 'level906n') { animFn = null; setPrompt(''); enterLevel906n('rewind'); }
    else if (s.level === 'level980n') { animFn = null; setPrompt(''); enterLevel980n('rewind'); }
    else if (s.level === 'levelpancake') { animFn = null; setPrompt(''); enterLevelpancake('rewind'); }
    else if (s.level === 'levelfog') { animFn = null; setPrompt(''); enterLevelfog('rewind'); }
    else if (s.level === 'levelerooms') { animFn = null; setPrompt(''); enterLevelerooms('rewind'); }
    else if (s.level === 'level1250n') { animFn = null; setPrompt(''); enterLevel1250n('rewind'); }
    else if (s.level === 'level4635n') { animFn = null; setPrompt(''); enterLevel4635n('rewind'); }
    else if (s.level === 'level966p11n') { animFn = null; setPrompt(''); enterLevel966p11n('rewind'); }
    else if (s.level === 'levelm100n') { animFn = null; setPrompt(''); enterLevelm100n('rewind'); }
    else if (s.level === 'levelm27n') { animFn = null; setPrompt(''); enterLevelm27n('rewind'); }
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
