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
  else if (scene === 'levelm753n') updateLevelm753n(dt);
  else if (scene === 'level6n') updateLevel6n(dt);
  else if (scene === 'level966n') updateLevel966n(dt);
  else if (scene === 'level519n') updateLevel519n(dt);
  else if (scene === 'level9n') updateLevel9n(dt);
  else if (scene === 'level13n') updateLevel13n(dt);
  else if (scene === 'level200n') updateLevel200n(dt);
  else if (scene === 'level23n') updateLevel23n(dt);
  else if (scene === 'level69n') updateLevel69n(dt);
  else if (scene === 'level569n') updateLevel569n(dt);
  else if (scene === 'level66n') updateLevel66n(dt);
  else if (scene === 'level3n') updateLevel3n(dt);
  else if (scene === 'level723n') updateLevel723n(dt);
  else if (scene === 'level16n') updateLevel16n(dt);
  else if (scene === 'level231n') updateLevel231n(dt);
  else if (scene === 'level4049n') updateLevel4049n(dt);
  else if (scene === 'level1216n') updateLevel1216n(dt);
  else if (scene === 'levelm3n') updateLevelm3n(dt);
  else if (scene === 'level4201n') updateLevel4201n(dt);
  else if (scene === 'level335n') updateLevel335n(dt);
  else if (scene === 'level93n') updateLevel93n(dt);
  else if (scene === 'level330') updateLevel330(dt);
  else if (scene === 'level56n') updateLevel56n(dt);
  else if (scene === 'level77n') updateLevel77n(dt);
  else if (scene === 'level118') updateLevel118(dt);
  else if (scene === 'level30n') updateLevel30n(dt);
  else if (scene === 'level61x') updateLevel61x(dt);
  else if (scene === 'level42n') updateLevel42n(dt);
  else if (scene === 'level353n') updateLevel353n(dt);
  else if (scene === 'level4848') updateLevel4848(dt);
  else if (scene === 'level15n') updateLevel15n(dt);
  else if (scene === 'level1781n') updateLevel1781n(dt);
  else if (scene === 'level1n') updateLevel1n(dt);
  else if (scene === 'levelm2n') updateLevelm2n(dt);
  else if (scene === 'level100n') updateLevel100n(dt);
  else if (scene === 'level339n') updateLevel339n(dt);
  else if (scene === 'level771n') updateLevel771n(dt);
  else if (scene === 'level2n') updateLevel2n(dt);
  else if (scene === 'level41n') updateLevel41n(dt);
  else if (scene === 'level48n') updateLevel48n(dt);
  else if (scene === 'level35n') updateLevel35n(dt);
  else if (scene === 'level1x5n') updateLevel1x5n(dt);
  else if (scene === 'level1x1n') updateLevel1x1n(dt);
  else if (scene === 'level20x2n') updateLevel20x2n(dt);
  else if (scene === 'levelm25n') updateLevelm25n(dt);
  else if (scene === 'level7701n') updateLevel7701n(dt);
  else if (scene === 'level421x1n') updateLevel421x1n(dt);
  else if (scene === 'level666n') updateLevel666n(dt);
  else if (scene === 'level36n') updateLevel36n(dt);
  else if (scene === 'levelm999n') updateLevelm999n(dt);
  else if (scene === 'level196n') updateLevel196n(dt);
  else if (scene === 'level77x2n') updateLevel77x2n(dt);
  else if (scene === 'levelm178n') updateLevelm178n(dt);
  else if (scene === 'level11n') updateLevel11n(dt);
  else if (scene === 'level18n') updateLevel18n(dt);
  else if (scene === 'level24n') updateLevel24n(dt);
  else if (scene === 'level111n') updateLevel111n(dt);
  else if (scene === 'level57n') updateLevel57n(dt);
  else if (scene === 'level73n') updateLevel73n(dt);
  else if (scene === 'level28n') updateLevel28n(dt);
  else if (scene === 'level113n') updateLevel113n(dt);
  else if (scene === 'level44n') updateLevel44n(dt);
  else if (scene === 'level26n') updateLevel26n(dt);
  else if (scene === 'level45n') updateLevel45n(dt);
  else if (scene === 'level50n') updateLevel50n(dt);
  else if (scene === 'level101n') updateLevel101n(dt);
  else if (scene === 'level47n') updateLevel47n(dt);
  else if (scene === 'level99n') updateLevel99n(dt);
  else if (scene === 'level7n') updateLevel7n(dt);
  else if (scene === 'level10n') updateLevel10n(dt);
  else if (scene === 'level21n') updateLevel21n(dt);
  else if (scene === 'level340n') updateLevel340n(dt);
  else if (scene === 'level995n') updateLevel995n(dt);
  else if (scene === 'level478n') updateLevel478n(dt);
  else if (scene === 'level203n') updateLevel203n(dt);
  else if (scene === 'level424n') updateLevel424n(dt);
  else if (scene === 'level1x2n') updateLevel1x2n(dt);
  else if (scene === 'level693n') updateLevel693n(dt);
  else if (scene === 'level23x3n') updateLevel23x3n(dt);
  else if (scene === 'level696n') updateLevel696n(dt);
  else if (scene === 'level49n') updateLevel49n(dt);
  else if (scene === 'level676n') updateLevel676n(dt);
  else if (scene === 'level258n') updateLevel258n(dt);
  else if (scene === 'level665n') updateLevel665n(dt);
  else if (scene === 'level2x07n') updateLevel2x07n(dt);
  else if (scene === 'level31n') updateLevel31n(dt);
  else if (scene === 'level338n') updateLevel338n(dt);
  else if (scene === 'level500n') updateLevel500n(dt);
  else if (scene === 'level888n') updateLevel888n(dt);
  else if (scene === 'levelelightn') updateLevelelightn(dt);
  else if (scene === 'level27n') updateLevel27n(dt);
  else if (scene === 'level543n') updateLevel543n(dt);
  else if (scene === 'level19n') updateLevel19n(dt);
  else if (scene === 'level97n') updateLevel97n(dt);
  else if (scene === 'level117n') updateLevel117n(dt);
  else if (scene === 'level364n') updateLevel364n(dt);
  else if (scene === 'level629n') updateLevel629n(dt);
  else if (scene === 'level999n') updateLevel999n(dt);
  else if (scene === 'level109n') updateLevel109n(dt);
  else if (scene === 'level750n') updateLevel750n(dt);
  else if (scene === 'level80n') updateLevel80n(dt);
  else if (scene === 'level22cn') updateLevel22cn(dt);
  else if (scene === 'level774n') updateLevel774n(dt);
  else if (scene === 'level137n') updateLevel137n(dt);
  else if (scene === 'levelm111n') updateLevelm111n(dt);
  else if (scene === 'level194n') updateLevel194n(dt);
  else if (scene === 'level52') updateLevel52(dt);
  else if (scene === 'level46n') updateLevel46n(dt);
  else if (scene === 'level494n') updateLevel494n(dt);
  else if (scene === 'level450') updateLevel450(dt);
  else if (scene === 'level140n') updateLevel140n(dt);
  else if (scene === 'level252n') updateLevel252n(dt);
  else if (scene === 'level294n') updateLevel294n(dt);
  else if (scene === 'level1165n') updateLevel1165n(dt);
  else if (scene === 'level560n') updateLevel560n(dt);
  else if (scene === 'level810n') updateLevel810n(dt);
  else if (scene === 'level375n') updateLevel375n(dt);
  else if (scene === 'level142') updateLevel142(dt);
  else if (scene === 'levelm14n') updateLevelm14n(dt);
  else if (scene === 'level670n') updateLevel670n(dt);
  else if (scene === 'level75n') updateLevel75n(dt);
  else if (scene === 'level264n') updateLevel264n(dt);
  else if (scene === 'levelm1a') updateLevelm1a(dt);
  else if (scene === 'level90n') updateLevel90n(dt);
  else if (scene === 'level226n') updateLevel226n(dt);
  else if (scene === 'level128n') updateLevel128n(dt);
  else if (scene === 'level600n') updateLevel600n(dt);
  else if (scene === 'level232n') updateLevel232n(dt);
  else if (scene === 'level399n') updateLevel399n(dt);
  else if (scene === 'level204n') updateLevel204n(dt);
  else if (scene === 'level612n') updateLevel612n(dt);
  else if (scene === 'level68n') updateLevel68n(dt);
  else if (scene === 'level001n') updateLevel001n(dt);
  else if (scene === 'level00n') updateLevel00n(dt);
  else if (scene === 'level012n') updateLevel012n(dt);
  else if (scene === 'level04n') updateLevel04n(dt);
  else if (scene === 'level043n') updateLevel043n(dt);
  else if (scene === 'level066n') updateLevel066n(dt);
  else if (scene === 'level07n') updateLevel07n(dt);
  else if (scene === 'level089n') updateLevel089n(dt);
  else if (scene === 'level091n') updateLevel091n(dt);
  else if (scene === 'levelm0n') updateLevelm0n(dt);
  else if (scene === 'levelm01n') updateLevelm01n(dt);
  else if (scene === 'level011') updateLevel011(dt);
  else if (scene === 'level041') updateLevel041(dt);
  else if (scene === 'level08') updateLevel08(dt);
  else if (scene === 'level098') updateLevel098(dt);
  else if (scene === 'level01w') updateLevel01w(dt);
  else if (scene === 'level02w') updateLevel02w(dt);
  else if (scene === 'level05w') updateLevel05w(dt);
  else if (scene === 'level27') updateLevel27(dt);
  else if (scene === 'level00f') updateLevel00f(dt);
  else if (scene === 'level0m1f') updateLevel0m1f(dt);
  else if (scene === 'level0002f') updateLevel0002f(dt);
  else if (scene === 'level46') updateLevel46(dt);
  else if (scene === 'level160n') updateLevel160n(dt);
  else if (scene === 'level860n') updateLevel860n(dt);
  else if (scene === 'level825n') updateLevel825n(dt);
  else if (scene === 'level320n') updateLevel320n(dt);
  else if (scene === 'level25n') updateLevel25n(dt);
  else if (scene === 'level001') updateLevel001(dt);
  else if (scene === 'level066') updateLevel066(dt);
  else if (scene === 'level07') updateLevel07(dt);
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
