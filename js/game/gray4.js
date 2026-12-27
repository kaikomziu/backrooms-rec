// ---------- 結末「TH3 SH4DY GR3Y」のあと ----------
// ・結末を見ると印（BURN_KEY）が付き、タイトルの背景が炎になる（burnTitle）
// ・次の「PLAY」は、Level 0 ではなく、燃やされたまま始まる（burnTape）。もがくか、30 秒たつと炎が灰になり、いつもの Level 0 へ抜ける
// ・印は始めたときに消す。途中で閉じても、その次はふつうに始まる。続きから・マルチプレイ・設定は、いつもどおり
const BURN_KEY = 'brrec-burn', BURN_SEC = 30, BURN_HIT = .032;   // もがき 1 回で進む量
let burnW = null, burnT = { n: 0, L: { amb: 0 } };
const burnHas = () => { try { return !!localStorage.getItem(BURN_KEY); } catch (e) { return false; } };
const burnSet = () => { try { localStorage.setItem(BURN_KEY, '1'); } catch (e) { /* 残せないときは、ふつうのタイトルに戻るだけ */ } };
const burnNow = () => scene === 'title' && !!burnW && world === burnW;
function burnSound(dt, L, v = 1) { if (!actx || (L.amb -= dt) > 0) return; L.amb = 1.1; noiseHit(1.9, 'lowpass', 340, .7, .26 * v, .4); noiseHit(.12, 'highpass', 2600, 1, .1 * v, .002); setTimeout(() => noiseHit(.05, 'highpass', 3200, 1, .12 * v, .001), 300 + Math.random() * 500); }
function burnFire(S, t, burn) { S.burn = burn + Math.sin(t * 1.7) * .035 + Math.sin(t * 4.3) * .02; S.heat = 1 + Math.sin(t * 2.1) * .06 + Math.sin(t * 5.3) * .03; }

// ===== タイトル =====
const BURN_LOGO = ['BACKROOMS', 'B4CKR00MS', 'BACKR縺MS', '3ACK・OOM5', 'BURNR00MS'], BURN_SUB = ['RECOVERED FOOTAGE — DO NOT DUPLICATE', 'R3COV3R3D F00TAG3 — D0 N0T L3AV3', '縺繧郢ｧ F繝OTAGE — DO NO縺 LEAVE'];
function burnLogo(a, b) { const e = document.querySelector('#title .logo .main'), s = document.querySelector('#title .sub'); if (e.textContent !== a) { e.textContent = a; e.dataset.t = a; } if (s.textContent !== b) s.textContent = b; }
function burnTitle() {
  const on = burnHas(), was = $('title').classList.contains('burnt'); $('title').classList.toggle('burnt', on);
  if (on) { world = burnW = burnW || grEnd(1); placePlayer(burnW.spawn); lightLevel = 1; burnT.n = 0; $('levelName').textContent = 'TH3 3ND'; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .3); }
  else if (was) { burnLogo(BURN_LOGO[0], BURN_SUB[0]); if (scene === 'title') { world = titleWorld; resetTitleCam(); } if (humGain) humGain.gain.setTargetAtTime(.07, actx.currentTime, .3); }
}
function burnTitleTick(dt) {
  burnT.n += dt; walkAmt = 0; cam.a += dt * .05; cam.ta = cam.a; burnFire(burnW.shady, burnT.n, .5); if (state === 'title') burnSound(dt, burnT.L, .45);
  const k = burnT.n * (settings.calm ? 2 : 7) | 0, r = l2Hash(k, 5); if (k !== burnT.k) { burnT.k = k; const q = r > .8; burnLogo(BURN_LOGO[q ? 1 + (l2Hash(k, 9) * 4 | 0) : 1], BURN_SUB[l2Hash(k, 11) > .86 ? 2 : 1]); }
}

// ===== 新しいテープ：まだ、燃えている =====
function burnTape() {
  try { localStorage.removeItem(BURN_KEY); } catch (e) { /* 同上 */ }
  doGlitch(.6); $('title').classList.remove('show'); state = 'transition'; lockMouse(); resetVideoLight(); l110Reset(); clearSins();
  setTimeout(() => {
    const keep = localStorage.getItem(GR_SAVE); noteMem.skip = Date.now(); scene = 'gray'; setLevelName('LEVEL 0');   // 表示だけは、いつもの始まり
    grEnter('end', 'burn', 1, { curse: 1, p: 0, burn: .85, hits: 0, jolt: 0 }); if (keep === null) localStorage.removeItem(GR_SAVE); else localStorage.setItem(GR_SAVE, keep);   // 続きからの記録は変えない
    burnTitle(); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .1);
  }, 500);
}
function burnAny(dt, L, S) {
  L.jolt = Math.max(0, L.jolt - dt * 3); const a = L.over ? Math.min(1, (L.ot = (L.ot || 0) + dt) / 2.2) : 0; burnFire(S, L.t, .85 - L.p * .45 + L.jolt * .12);
  if (L.over) { S.ash = a; S.heat *= 1 - a * .55; S.dis = Math.max(0, L.ot - .8) * .5; }
}
// 移動の入力を押し直すたびに 1 回。スティックは、倒し直すか、向きを変えるたびに 1 回
function burnTug(L) {
  let n = 0; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown']) { if (keys[k] && !(L.dn = L.dn || {})[k]) n = 1; (L.dn = L.dn || {})[k] = !!keys[k]; }
  const m = Math.hypot(touchMove.x, touchMove.y), a = Math.atan2(touchMove.y, touchMove.x); if (m < .3) L.st = null; else if (m > .55 && (L.st == null || Math.cos(a - L.st) < .3)) { L.st = a; n = 1; } return n;
}
function burnRun(dt, L, w) {
  moveMul = 0; fxFilter = ''; burnSound(dt, L, 1 - L.p * .4); L.p += dt / BURN_SEC;
  if (burnTug(L)) { L.p += BURN_HIT; L.hits++; L.jolt = 1; cam.a += (Math.random() - .5) * .09; cam.ta = cam.a; cam.pitch += (Math.random() - .5) * 14; noiseHit(.16, 'bandpass', 480 + Math.random() * 300, 1.4, .3, .004); padRumble(.5, .3, .1); if (L.hits % 6 === 0) doGlitch(.25); }
  if (L.t > 2.4) grSay('b1', '……体が、動かない。まだ、燃えている。', 4); if (L.t > 8 && L.hits < 8) grSay('b2', IS_TOUCH ? 'スティックを何度も倒して、もがく。' : '移動キーを何度も押して、もがく。', 4.5); if (L.p > .5) grSay('b3', '炎が、少しずつ、はがれていく。', 3.5);
  if (L.p >= 1) { burnOut(L); return true; } return false;
}
// 炎が灰になって崩れ、いつもの Level 0 へ
function burnOut(L) {
  L.busy = L.over = true; state = 'transition'; setPrompt(''); noiseHit(3.4, 'highpass', 1800, .5, .18, .5); setTimeout(() => grOn(L) && fadeTo(1, 1.6, '#8a8a8a'), 2000);
  setTimeout(() => { if (!grOn(L)) return; grClean(); noteMem.drag = Date.now(); tapeBegin(); fadeTo(0, 2.2, '#8a8a8a'); }, 4300);
}
