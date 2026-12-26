// ---------- 入力 ----------
addEventListener('keydown', e => {
  if (state === 'boot') { startTape(); return; }
  if (state === 'intro') { showTitle(); return; }
  if (state === 'talk') { talkKey(e); return; }                // 会話（talk.js）
  if (state === 'msg') { if (msgClose && !e.repeat) msgClose(); return; }   // 押しっぱなしでは閉じない

  if (state === 'photo') { shotKey(e); return; }               // 写真モード（photo.js）

  // 本編
  if (state === 'game') {
    keys[e.code] = true;
    if (e.code === 'KeyE') interact();
    if (e.code === 'KeyF') toggleVideoLight();
    if (e.code === 'KeyC' && !e.repeat) gestLow();
    if (/^Digit[123]$/.test(e.code) && !e.repeat && scene !== 'level110') gestDo(+e.code[5]);   // Level 110η の数字は、エレベーターのボタン
    if (e.code === 'KeyP' && !e.repeat) { shotOpen(); return; }
    if (MP.active && (e.code === 'KeyT' || e.code === 'Enter')) { e.preventDefault(); mpChatOpen(); }
    if (MP.active && e.code === 'KeyV') mpToggleMic();
    if (MP.active && e.code === 'KeyG' && !e.repeat) radioKey(true);
    if (e.code === 'Escape') pauseGame();
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    return;
  }
  if (state === 'reading') {
    if (['KeyE', 'Escape', 'Enter', 'Space'].includes(e.code)) closeReader();
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') flipPage(1);
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA') flipPage(-1);
    return;
  }

  // メニュー（タイトル・一時停止）
  if (!menuOpen()) return;
  const k = e.key.toLowerCase(), p = state === 'pause';
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  if (k === 'arrowup' || k === 'w') move(-1);
  else if (k === 'arrowdown' || k === 's') move(1);
  else if (k === 'arrowleft' || k === 'a') side(-1);
  else if (k === 'arrowright' || k === 'd') side(1);
  else if (k === 'enter' || k === ' ' || k === 'z') { e.preventDefault(); if (!e.repeat) activate(); }
  else if (k === 'escape' && !e.repeat) {
    if (menuMode === 'main' || (p && performance.now() - pausedAt < 300)) return;   // 止めたときの Esc が、続けて届くことがある
    blip(600, .05);
    if (menuMode === 'pause') resumeGame(); else menuBack();
  }
  else if (p && k === 'q') openMenu('quit');
  else if (p && k === 'l') { toggleLdm(); saveSettings(); blip(900, .03); buildMenu(); toast(`低負荷モード（LDM）：${settings.ldm ? 'ON' : 'OFF'}`, 2); }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyG') radioKey(false); });
addEventListener('blur', () => { radioKey(false); for (const k in keys) keys[k] = false; });

// マウスで視点を動かす（ポインターロック中のみ）
addEventListener('mousemove', e => {
  if (document.pointerLockElement && state === 'game') { mouseDX += e.movementX; mouseDY += e.movementY; }
});
$('screen').addEventListener('click', () => { if (state === 'game') lockMouse(); });
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && (state === 'game' || state === 'reading')) pauseGame();
});

$('boot').addEventListener('click', startTape);
$('intro').addEventListener('click', () => state === 'intro' && showTitle());
$('msg').addEventListener('click', () => msgClose && msgClose());
