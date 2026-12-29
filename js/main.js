// ============================================================
//  Backrooms:REC  エントリーポイント
//  方針：ゲームの画面ではなく「回収されたビデオテープ」に見せる
//  スクリプトは index.html に書いた順で読み込まれ、グローバルを共有する
// ============================================================

// ---------- メインループ ----------
let lastT = performance.now(), flickerT = 0, noiseFrame = 0, freeze = 0, nextTear = 18;

// Level 0 の蛍光灯のちらつき（たまに）
function updateFlicker(dt) {
  flickerT -= dt;
  if (flickerT < 0) {
    if (rnd() < .5) { lightLevel = .55 + rnd() * .2; if (humGain) humGain.gain.setValueAtTime(.03, actx.currentTime); }
    flickerT = rnd() < .3 ? .05 + rnd() * .08 : 2 + rnd() * 6;
  } else if (flickerT > .2 && lightLevel < 1) {
    lightLevel = 1; if (humGain) humGain.gain.setValueAtTime(.07, actx.currentTime);
  }
}

function loop(t) {
  logTick(t);
  const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;

  padTick(dt);                 // ゲームパッド（pad.js）
  const still = shotFrozen();   // 写真モード（photo.js）：階層の動きも、時計も、電池も止める
  if (burnNow()) burnTitleTick(dt);
  else if (scene === 'title') updateCam(dt);
  else if (state === 'game') updatePlayer(dt);
  if (animFn && !still) animFn(dt);
  if (!still) pfNear(dt);       // Level Fun の入口のそばの音（levelfun.js）
  shotTick(dt);
  n14Poster();                 // Level 14η への入口：階層に入ったとき、まれに壁へポスターを貼る

  if (still) { /* 止めておく */ }
  else if (scene === 'manila') updateManila(dt);
  else if (scene === 'level1') updateLevel1(dt);
  else if (scene === 'hub') updateHub(dt);
  else if (scene === 'level2') updateLevel2(dt);
  else if (scene === 'level3') updateLevel3(dt);
  else if (scene === 'level4') updateLevel4(dt);
  else if (scene === 'level5') updateLevel5(dt);
  else if (scene === 'level02') updateLevel02(dt);
  else if (scene === 'level03') updateLevel03(dt);
  else if (scene === 'level6') updateLevel6(dt);
  else if (scene === 'level61') updateLevel61(dt);
  else if (scene === 'level7') updateLevel7(dt);
  else if (scene === 'level8') updateLevel8(dt);
  else if (scene === 'level9') updateLevel9(dt);
  else if (scene === 'level10') updateLevel10(dt);
  else if (scene === 'level11') updateLevel11(dt);
  else if (scene === 'level12') updateLevel12(dt);
  else if (scene === 'level13') updateLevel13(dt);
  else if (scene === 'level14') updateLevel14(dt);
  else if (scene === 'level14old') updateLevel14old(dt);
  else if (scene === 'level338') updateLevel338(dt);
  else if (scene === 'level28') updateLevel28(dt);
  else if (scene === 'level37') updateLevel37(dt);
  else if (scene === 'level256') updateLevel256(dt);
  else if (scene === 'level22n') updateLevel22n(dt);
  else if (scene === 'level382') updateLevel382(dt);
  else if (scene === 'void') updateVoid(dt);
  else if (scene === 'level1005') updateLevel1005(dt);
  else if (scene === 'level72') updateLevel72(dt);
  else if (scene === 'levelm10000') updateLevelm10000(dt);
  else if (scene === 'leveltag') updateLeveltag(dt);
  else if (scene === 'level17n') updateLevel17n(dt);
  else if (scene === 'level178n') updateLevel178n(dt);
  else if (scene === 'levelfinal') updateLevelfinal(dt);
  else if (scene === 'level399') updateLevel399(dt);
  else if (scene === 'level162n') updateLevel162n(dt);
  else if (scene === 'level111') updateLevel111(dt);
  else if (scene === 'level53') updateLevel53(dt);
  else if (scene === 'level20n') updateLevel20n(dt);
  else if (scene === 'level201n') updateLevel201n(dt);
  else if (scene === 'level901n') updateLevel901n(dt);
  else if (scene === 'level8n') updateLevel8n(dt);
  else if (scene === 'level4n') updateLevel4n(dt);
  else if (scene === 'level5n') updateLevel5n(dt);
  else if (scene === 'level420') updateLevel420(dt);
  else if (scene === 'level394') updateLevel394(dt);
  else if (scene === 'level3645') updateLevel3645(dt);
  else if (scene === 'level393') updateLevel393(dt);
  else if (scene === 'level188') updateLevel188(dt);
  else if (scene === 'level06n') updateLevel06n(dt);
  else if (scene === 'level01') updateLevel01(dt);
  else if (scene === 'level421') updateLevel421(dt);
  else if (scene === 'levelfun') updateLevelfun(dt);
  else if (scene === 'level71') updateLevel71(dt);
  else if (scene === 'gray') updateGray(dt);
  else if (scene === 'level107n') updateLevel107n(dt);
  else if (scene === 'level3999') updateLevel3999(dt);
  else if (scene === 'level61n') updateLevel61n(dt);
  else if (scene === 'downrooms') updateDownrooms(dt);
  else if (scene === 'level43n') updateLevel43n(dt);
  else if (scene === 'level176') updateLevel176(dt);
  else if (scene === 'level263') updateLevel263(dt);
  else if (scene === 'level333') updateLevel333(dt);
  else if (scene === 'level63') updateLevel63(dt);
  else if (scene === 'level64') updateLevel64(dt);
  else if (scene === 'levelm1') updateLevelm1(dt);
  else if (scene === 'levelm15') updateLevelm15(dt);
  else if (scene === 'levelbox') updateLevelbox(dt);
  else if (scene === 'level334') updateLevel334(dt);
  else if (scene === 'level521') updateLevel521(dt);
  else if (scene === 'levelrun') updateLevelrun(dt);
  else if (scene === 'fantasy') updateFantasy(dt);
  else if (scene === 'frontrooms') updateFrontrooms(dt);
  else if (scene === 'level958') updateLevel958(dt);
  else if (scene === 'level17') updateLevel17(dt);
  else if (scene === 'level18') updateLevel18(dt);
  else if (scene === 'level245') updateLevel245(dt);
  else if (scene === 'level254') updateLevel254(dt);
  else if (scene === 'expcity') updateExpcity(dt);
  else if (scene === 'level14n') updateLevel14n(dt);
  else if (scene === 'level3008n') updateLevel3008n(dt);
  else if (scene === 'level206') updateLevel206(dt);
  else if (scene === 'level336') updateLevel336(dt);
  else if (scene === 'level110') updateLevel110(dt);
  else if (!burnNow()) updateFlicker(dt);
  if (scene === 'level0' && state === 'game') updateLevel0(dt);

  // ときどきテープが傷んでいる箇所を通過する（コマ止まり＋横ずれ）
  nextTear -= dt;
  if (nextTear < 0 && settings.vhs !== 'OFF' && (film('VHS') || film('CCTV')) && !settings.calm && state !== 'boot' && state !== 'photo') {
    freeze = .08 + rnd() * .15; glitch = Math.max(glitch, .2);
    if (actx) staticBurst(.15, .08);
    nextTear = 15 + rnd() * 25;
  }

  const hh = handheld(t / 1000);
  if (freeze > 0) freeze -= dt;
  else { const low = gestEye(), lit = lightLevel; cam.h -= low; lightLevel *= oddLight(); render(hh); lightLevel = lit; cam.h += low; present(hh); }   // しゃがんでいるあいだは、低い所から描く
  updateLens(dt);
  updateComfort(dt);
  if (glitch > 0) glitch -= dt;
  if ((noiseFrame++ & 1) === 0) drawNoise(dt * 2);
  if (state !== 'boot') updateOSD(still ? 0 : dt);
  updateVideoLight(still ? 0 : dt);
  spaceTick(dt);
  gestTick(dt);
  oddTick(still ? 0 : dt);
  mpUpdate(dt);
  capTick(); noteTick(dt); lostTick(dt);
  requestAnimationFrame(loop);
}
saveSettings();
requestAnimationFrame(loop);
