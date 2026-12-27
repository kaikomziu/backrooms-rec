// ---------- 画面遷移 ----------
const $ = id => document.getElementById(id);
function doGlitch(t = .35) { glitch = t; staticBurst(t, .2); }

const INTRO_TEXT =
  '1996年11月、とある廃オフィスビルの床下から\n' +
  '一本のビデオテープが回収された。\n\n' +
  '撮影者の行方は、現在もわかっていない。\n\n' +
  '以下は、そのテープに残されていた映像である。';
let introTimer = null;

function startTape() {
  if (state !== 'boot') return;
  state = 'loading';
  initAudio();
  if (actx.state === 'suspended') actx.resume();
  if (bus) bus.gain.setTargetAtTime(1, actx.currentTime, .3);
  $('boot').classList.remove('show');
  $('play').classList.add('show');
  blip(300, .25, 'square', .05);
  setTimeout(() => { $('play').classList.remove('show'); doGlitch(.3); playIntro(); }, 1100);
}

// 回収テープの説明文をタイプ表示
function playIntro() {
  state = 'intro';
  const el = $('intro').querySelector('.txt');
  el.textContent = '';
  $('intro').classList.add('show');
  let i = 0;
  const tick = () => {
    if (state !== 'intro') return;
    el.textContent = INTRO_TEXT.slice(0, ++i);
    if (INTRO_TEXT[i - 1] !== '\n' && INTRO_TEXT[i - 1] !== ' ') blip(2200, .008, 'square', .015);
    if (i < INTRO_TEXT.length) introTimer = setTimeout(tick, INTRO_TEXT[i - 1] === '\n' ? 380 : 75);
    else introTimer = setTimeout(showTitle, 2400);
  };
  introTimer = setTimeout(tick, 600);
}

function showTitle() {
  clearTimeout(introTimer);
  state = 'loading';
  $('intro').classList.remove('show');
  doGlitch(.6);
  $('osd').style.display = '';
  $('recInd').textContent = 'STBY';
  recording = false;
  setTimeout(() => {
    burnTitle();
    $('title').classList.add('show');
    openMenu('main');
    state = 'title';
  }, 500);
  // 少し遅れて録画開始（ピピッ）
  setTimeout(() => {
    $('recInd').innerHTML = '<span class="dot blink">&#9679;</span> REC';
    recording = true;
    blip(1500, .07, 'square', .05);
    setTimeout(() => blip(1500, .07, 'square', .05), 120);
  }, 1500);
}

// 文の出る画面。SIGNAL LOST で始まるものは、テープが途切れる演出（lost.js）になる
function showMsg(html, onClose) {
  state = 'msg';
  const m = $('msg');
  m.classList.remove('lost', 'card', 'now');
  m.classList.add('show');
  const skip = html.startsWith('<div>SIGNAL LOST</div>') ? lostStart(m, html) : null;
  if (!skip) m.innerHTML = html;
  msgClose = () => {
    if (skip && !skip()) return;                               // まだ途中：先へ飛ばすだけ
    m.classList.remove('show'); msgClose = null; onClose && onClose(); };
}
let msgClose = null;

// PLAY：本編（Level 0）へ
function newTape() { if (burnHas()) burnTape(); else startGame(); }

function eject() {
  $('title').classList.remove('show');
  $('osd').style.display = 'none';
  recording = false;
  staticBurst(.25, .3);
  if (bus) bus.gain.setTargetAtTime(0, actx.currentTime, .15);
  const f = $('flash');
  f.style.transition = 'none'; f.style.background = '#000'; f.style.opacity = .8;
  requestAnimationFrame(() => { f.style.transition = 'opacity .4s'; f.style.opacity = 1; });
  state = 'msg';
  setTimeout(() => showMsg('&#9632; STOP\nTAPE EJECTED<div class="k">PRESS ANY KEY</div>', () => {
    f.style.opacity = 0;
    $('boot').classList.add('show'); state = 'boot';
  }), 500);
}
