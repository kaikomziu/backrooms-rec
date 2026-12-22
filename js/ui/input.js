// ---------- 入力 ----------
addEventListener('keydown', e => {
  if (state === 'boot') { startTape(); return; }
  if (state === 'intro') { showTitle(); return; }
  if (state === 'msg') { if (msgClose) msgClose(); return; }

  // 本編
  if (state === 'game') {
    keys[e.code] = true;
    if (e.code === 'KeyE') interact();
    if (e.code === 'KeyF') toggleVideoLight();
    if (MP.active && (e.code === 'KeyT' || e.code === 'Enter')) { e.preventDefault(); mpChatOpen(); }
    if (MP.active && e.code === 'KeyV') mpToggleMic();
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
  if (state === 'pause') {
    if (e.code === 'KeyQ') backToTitle();
    else if (e.code === 'KeyL') pauseToggleLdm();
    else if (e.code === 'Enter' || e.code === 'Space') resumeGame();
    return;
  }

  // タイトルメニュー
  if (state !== 'title') return;
  const k = e.key;
  if (k === 'ArrowUp' || k === 'w' || k === 'W') move(-1);
  else if (k === 'ArrowDown' || k === 's' || k === 'S') move(1);
  else if (k === 'ArrowLeft' || k === 'a' || k === 'A') side(-1);
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') side(1);
  else if (k === 'Enter' || k === ' ' || k === 'z' || k === 'Z') { e.preventDefault(); activate(); }
  else if (k === 'Escape' && menuMode === 'settings') { blip(600, .05); openMenu('main', 3); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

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
$('pause').addEventListener('click', resumeGame);
$('pauseLdm').addEventListener('click', e => { e.stopPropagation(); if (state === 'pause') pauseToggleLdm(); });
// 一時停止中の「タイトルへ戻る」はクリック・タップでも押せる
$('pauseQuit').addEventListener('click', e => { e.stopPropagation(); if (state === 'pause') backToTitle(); });
