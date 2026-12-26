// ---------- OSD（時刻・カウンター・バッテリー・ズーム） ----------
const now = new Date();
const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
let clock = 3 * 3600 + 14 * 60 + 7, counter = 0, recording = false, zoomShow = 0;
const p2 = n => String(n).padStart(2, '0');
function updateOSD(dt) {
  clock += dt;
  if (recording) counter += dt;
  const h = Math.floor(clock / 3600) % 24, m = Math.floor(clock / 60) % 60, s = Math.floor(clock) % 60;
  // 砦で暮らす結末（Level 28）では、日付も時刻も、もう読めない
  document.getElementById('stamp').innerHTML = scene === 'level28' && l28 && l28.mode !== 'story' ? '---.--.----<br>-- --:--:--' :
    `${MON[now.getMonth()]}.${p2(now.getDate())}.1996<br>${h < 12 ? 'AM' : 'PM'} ${(h % 12) || 12}:${p2(m)}:${p2(s)}`;
  const c = Math.floor(counter);
  document.getElementById('counter').textContent = `${Math.floor(c / 3600)}:${p2(Math.floor(c / 60) % 60)}:${p2(c % 60)}`;
  if (ODDS.stamp > 0) document.getElementById('stamp').innerHTML = oddDate();   // 異変（oddity.js）
  if (pkNoNum) for (const id of ['stamp', 'counter']) { const e = document.getElementById(id); e.innerHTML = e.innerHTML.replace(/\d/g, '&nbsp;'); }   // 青い観覧車（Level ??? η）に乗ると、数字が読めなくなる
  if (g6Garble()) for (const id of ['stamp', 'counter']) { const e = document.getElementById(id); e.innerHTML = e.innerHTML.replace(/\d/g, d => Math.random() < .4 ? '#&%?8'[Math.random() * 5 | 0].replace('&', '&amp;') : d); }   // 電磁波（Level 0.6η）の間は、表示が乱れる
  const bat = document.getElementById('bat');
  bat.classList.toggle('low', counter > 90);
  bat.classList.toggle('empty', counter > 240);
  // ズームバー（ズーム中だけ表示）
  if (Math.abs(cam.tzoom - cam.zoom) > .02) zoomShow = 1.5;
  zoomShow -= dt;
  const z = document.getElementById('zoom');
  z.classList.toggle('show', zoomShow > 0);
  const lv = Math.max(0, Math.min(10, Math.round((cam.zoom - 1) * 10)));   // 望遠鏡は目盛りより大きい倍率になる
  z.innerHTML = 'W ' + '&#9646;'.repeat(lv + 1) + '&#9647;'.repeat(10 - lv) + ' T';
}

// ---------- 階層移動のときに左上に出す階層名カード ----------
// 暗転が明けてから出すための待ち時間（ミリ秒）と、表示しきる長さ（CSS のアニメーションと揃える）
const LV_CARD_DELAY = 800, LV_CARD_LEN = 4200;
let lvCardEl = null, lvCardTimer = null, lvCardEnd = null;

// 表示用の要素を作って #screen に入れる（#osd のすぐ後ろ＝一時停止などのレイヤーより下）
function lvCardInit() {
  if (lvCardEl) return lvCardEl;
  const el = document.createElement('div');
  el.id = 'lvCard';
  el.className = 'osd-text';
  el.setAttribute('aria-live', 'polite');
  el.innerHTML =
    '<div class="lv-kick"><span class="lv-mark">&#9656;</span> <span class="lv-jp">現在地</span> <span class="lv-time"></span></div>' +
    '<div class="lv-name"></div>' +
    '<div class="lv-line"></div>';
  const screen = document.getElementById('screen'), osd = document.getElementById('osd');
  screen.insertBefore(el, osd ? osd.nextSibling : document.getElementById('flash'));
  return (lvCardEl = el);
}

// カードを隠す（タイトルに戻ったときなど）
function hideLevelCard() {
  clearTimeout(lvCardTimer); clearTimeout(lvCardEnd);
  if (lvCardEl) lvCardEl.classList.remove('show');
}

// カードを最初から再生する
function showLevelCard(name) {
  const el = lvCardInit();
  hideLevelCard();
  lvCardTimer = setTimeout(() => {
    if (typeof scene !== 'undefined' && scene === 'title') return;  // 待っている間にタイトルへ戻った
    const h = Math.floor(clock / 3600) % 24, m = Math.floor(clock / 60) % 60, s = Math.floor(clock) % 60;
    el.querySelector('.lv-name').textContent = name;
    el.querySelector('.lv-time').textContent = `${h < 12 ? 'AM' : 'PM'} ${(h % 12) || 12}:${p2(m)}:${p2(s)}`;
    el.classList.remove('show');
    void el.offsetWidth;  // アニメーションを頭から再生し直すためにリフローさせる
    el.classList.add('show');
    lvCardEnd = setTimeout(() => el.classList.remove('show'), LV_CARD_LEN + 100);
  }, LV_CARD_DELAY);
}

// 右下の階層名（＋左上のカード）
const tapeLevels = new Set();   // このテープに映った階層（帰還の結末で、数を出す）
function setLevelName(name) {
  if (typeof GEST !== 'undefined') GEST.low = false;   // しゃがんだまま、次の階層へ行かない
  if (typeof moveMul !== 'undefined') moveMul = 1;   // 階層を移ったら、前の階層の足の重さ（泳ぎなど）を残さない
  if (typeof micLPNode !== 'undefined' && micLPNode) micLPNode.frequency.setTargetAtTime(6500, actx.currentTime, .1);   // 音質の劣化も残さない
  if (typeof l9Quiet === 'function' && name !== 'LEVEL 9') l9Quiet();   // Level 9 の雨と風の音も止める
  if (typeof l10Quiet === 'function' && name !== 'LEVEL 10') l10Quiet();
  if (typeof l11Quiet === 'function' && name !== 'LEVEL 11') l11Quiet();
  if (typeof l13Quiet === 'function' && name !== 'LEVEL 13') l13Quiet();
  if (typeof l14Quiet === 'function' && name !== 'LEVEL 14') l14Quiet();
  if (typeof hsQuiet === 'function' && name !== 'LEVEL 14 (OLD)') hsQuiet();
  if (typeof l28Quiet === 'function') { if (name !== 'LEVEL 28') l28Quiet(); else talkAbort(); }
  if (typeof l37Quiet === 'function' && name !== 'LEVEL 37') l37Quiet();
  if (typeof l256Quiet === 'function' && name !== 'LEVEL 256η') l256Quiet();
  if (typeof l22nQuiet === 'function' && name !== 'LEVEL ??? η') l22nQuiet();
  if (typeof l382Quiet === 'function' && name !== 'LEVEL -382η') l382Quiet();
  if (typeof zhQuiet === 'function' && name !== 'LEVEL ZH 338') zhQuiet();
  if (typeof l12Leave === 'function') l12Leave();
  if (typeof vdLeave === 'function' && name !== 'THE VOID') vdLeave();
  document.getElementById('levelName').textContent = name;
  if (typeof scene !== 'undefined' && scene === 'title') hideLevelCard();
  else { showLevelCard(name); tapeLevels.add(name); }
}
