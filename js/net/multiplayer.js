// ---------- マルチプレイ（最大 4 人で同じ階層を探索する） ----------
// ・部屋の主（作った人。いなくなったら ID がいちばん小さい人）が地形の種・停電・通路の組み替えを決める
// ・誰かが別の階層へ移ると、全員が一緒にその階層へ移る（同じ種で作るので同じ地形になる）
// ・位置は 0.1 秒ごとに送り合う。声は WebRTC の音声で、近いほど大きく、左右にも振り分けて聞こえる
// ・文字のチャットは T キー（スマホは「チャット」ボタン）
const MP = {
  open: false, seedKey: '', near: 0,   // 公開ワールド（net/openworld.js）にいるか
  active: false, myId: '', name: '', roomId: '', isPublic: true, isHost: false, hostId: '',
  mesh: null, peers: new Map(), rows: new Map(), gone: new Map(), unsub: [], hb: null, sendT: 0, started: false, roomName: '', back: null, keepT: 0,
  cur: { key: '', seed: 0, at: 0 }, cellLog: {}, l2: null,
  mic: null, micOn: false, micLevel: 0, analyser: null, joinWait: null,
};

// 他のプレイヤーの姿と身ぶりは js/net/look.js

// ---------- 送る ----------
const mpBody = () => ({ lk: settings.look, g: GEST.g || undefined, c: GEST.low ? 1 : undefined, r: RADIO.on ? 1 : undefined });   // 見た目・身ぶり・しゃがみ・無線
function mpSend(obj) { if (MP.active && MP.mesh) MP.mesh.broadcast(obj); }
const mpKey = () => MP.cur.key + ':' + MP.cur.seed;
// 壁や扉の変化（鉄の扉を開けた など）を全員に。あとから来た人のために覚えておく
function mpCells(list) {
  if (!list.length) return;
  if (!MP.active) { if (world) (world.soloCells = world.soloCells || []).push(...list); return; }   // 一人の間の分は、あとで部屋を開いたときのために階層ごとに覚えておく
  const k = mpKey();
  (MP.cellLog[k] = MP.cellLog[k] || []).push(...list);
  mpSend({ t: 'cells', k, c: list });
}
// Level 2・Level 3 の通路の開け閉め（部屋の主だけが送る）
function mpL2Edges(w = level2) {
  if (!MP.active || !w) return;
  MP.l2 = { k: mpKey(), w: w.name, e: w.edges.map(e => e.open ? 1 : 0).join('') };
  mpSend({ t: 'l2', ...MP.l2 });
}

// ---------- 受け取った変化を今の階層に当てはめる ----------
function mpApplyCells(list) {
  if (!world || !world.map) return;
  for (const [i, v] of list) world.map[i] = v;
  world.nmask = null;
  if (world === level1 && level1.route) {
    const r = level1.route, MW = level1.MW;
    if (!level1.map[r.door[1] * MW + r.door[0]]) route.doorOpen = true;
    if (r.seals.every(([x, y]) => !level1.map[y * MW + x])) route.revealed = true;
  }
}
function mpApplyL2(e, wn) {
  const W = wn === 'level3' ? level3 : level2;
  if (!W || world !== W) return;
  W.edges.forEach((ed, i) => {
    const open = e[i] === '1';
    if (ed.open === open || ed.fixed) return;
    if (ed.cells.some(c => W.map[c] !== 0 && W.map[c] !== T_WALL)) return;
    for (const c of ed.cells) W.map[c] = open ? 0 : T_WALL;
    ed.open = open; l2Dirty(W, ed);
  });
  W.nmask = null; bakeLight(W); if (W === level3) esGuide(W);
}
// 階層に入ったとき、その階層でもう起きていた変化を当てはめる
function mpCatchUp() {
  const k = mpKey();
  if (MP.cellLog[k]) mpApplyCells(MP.cellLog[k]);
  if (MP.l2 && MP.l2.k === k) mpApplyL2(MP.l2.e, MP.l2.w);
}

// ---------- 階層の出入りを見張る ----------
// 自分が別の階層に入ったら、全員に知らせる（受け取って移ったときは MP.cur が先に合っているので送らない）
const MP_WORLDS = { levelm27n: () => levelm27n, levelm100n: () => levelm100n, level966p11n: () => level966p11n, level4635n: () => level4635n, level1250n: () => level1250n, levelerooms: () => levelerooms, levelfog: () => levelfog, levelpancake: () => levelpancake, level980n: () => level980n, level906n: () => level906n, level775n: () => level775n, level695n: () => level695n, level685n: () => level685n, level616n: () => level616n, level570n: () => level570n, level568n: () => level568n, level555n: () => level555n, level545n: () => level545n, level522n: () => level522n, level386n: () => level386n, level295n: () => level295n, level195n: () => level195n, level167n: () => level167n, level158n: () => level158n, level55n: () => level55n, level40n: () => level40n, level33n: () => level33n, level135p1n: () => level135p1n, level429n: () => level429n, level221n: () => level221n, level149n: () => level149n, level07: () => level07, level066: () => level066, level001: () => level001, level25n: () => level25n, level320n: () => level320n, level825n: () => level825n, level860n: () => level860n, level160n: () => level160n, level46: () => level46, level0002f: () => level0002f, level0m1f: () => level0m1f, level00f: () => level00f, level27: () => level27, level05w: () => level05w, level02w: () => level02w, level01w: () => level01w, level098: () => level098, level08: () => level08, level041: () => level041, level011: () => level011, levelm01n: () => levelm01n, levelm0n: () => levelm0n, level091n: () => level091n, level089n: () => level089n, level07n: () => level07n, level066n: () => level066n, level043n: () => level043n, level04n: () => level04n, level012n: () => level012n, level00n: () => level00n, level001n: () => level001n, level68n: () => level68n, level612n: () => level612n, level204n: () => level204n, level399n: () => level399n, level232n: () => level232n, level600n: () => level600n, level128n: () => level128n, level226n: () => level226n, level90n: () => level90n, levelm1a: () => levelm1a, level264n: () => level264n, level75n: () => level75n, level670n: () => level670n, levelm14n: () => levelm14n, level142: () => level142, level375n: () => level375n, level810n: () => level810n, level560n: () => level560n, level1165n: () => level1165n, level294n: () => level294n, level252n: () => level252n, level140n: () => level140n, level450: () => level450, level494n: () => level494n, level46n: () => level46n, level52: () => level52, level194n: () => level194n, levelm111n: () => levelm111n, level137n: () => level137n, level774n: () => level774n, level22cn: () => level22cn, level80n: () => level80n, level750n: () => level750n, level109n: () => level109n, level999n: () => level999n, level629n: () => level629n, level364n: () => level364n, level117n: () => level117n, level97n: () => level97n, level19n: () => level19n, level543n: () => level543n, level27n: () => level27n, levelelightn: () => levelelightn, level888n: () => level888n, level500n: () => level500n, level338n: () => level338n, level31n: () => level31n, level2x07n: () => level2x07n, level665n: () => level665n, level258n: () => level258n, level676n: () => level676n, level49n: () => level49n, level696n: () => level696n, level23x3n: () => level23x3n, level693n: () => level693n, level1x2n: () => level1x2n, level424n: () => level424n, level203n: () => level203n, level478n: () => level478n, level995n: () => level995n, level340n: () => level340n, level21n: () => level21n, level10n: () => level10n, level7n: () => level7n, level99n: () => level99n, level47n: () => level47n, level101n: () => level101n, level50n: () => level50n, level45n: () => level45n, level26n: () => level26n, level44n: () => level44n, level113n: () => level113n, level28n: () => level28n, level73n: () => level73n, level57n: () => level57n, level111n: () => level111n, level24n: () => level24n, level18n: () => level18n, level11n: () => level11n, levelm178n: () => levelm178n, level77x2n: () => level77x2n, level196n: () => level196n, levelm999n: () => levelm999n, level36n: () => level36n, level666n: () => level666n, level421x1n: () => level421x1n, level7701n: () => level7701n, levelm25n: () => levelm25n, level20x2n: () => level20x2n, level1x1n: () => level1x1n, level1x5n: () => level1x5n, level35n: () => level35n, level48n: () => level48n, level41n: () => level41n, level2n: () => level2n, level771n: () => level771n, level339n: () => level339n, level100n: () => level100n, levelm2n: () => levelm2n, level1n: () => level1n, level1781n: () => level1781n, level15n: () => level15n, level4848: () => level4848, level353n: () => level353n, level42n: () => level42n, level61x: () => level61x, level30n: () => level30n, level118: () => level118, level77n: () => level77n, level56n: () => level56n, level330: () => level330, level93n: () => level93n, level335n: () => level335n, level4201n: () => level4201n, levelm3n: () => levelm3n, level1216n: () => level1216n, level4049n: () => level4049n, level231n: () => level231n, level16n: () => level16n, level723n: () => level723n, level3n: () => level3n, level66n: () => level66n, level569n: () => level569n, level69n: () => level69n, level23n: () => level23n, level200n: () => level200n, level13n: () => level13n, level9n: () => level9n, level519n: () => level519n, level966n: () => level966n, level6n: () => level6n, levelm753n: () => levelm753n, level162n: () => level162n, level399: () => level399, levelfinal: () => levelfinal, level178n: () => level178n, level17n: () => level17n, leveltag: () => leveltag, levelm10000: () => levelm10000, level72: () => level72, downrooms: () => downrooms, level61n: () => level61n, level43n: () => level43n, level107n: () => level107n, level3999: () => level3999, level01: () => level01, levelfun: () => levelfun, level71: () => level71, gray: () => gray, level06n: () => level06n, level421: () => level421, level188: () => level188, level521: () => level521, level18: () => level18, level17: () => level17, level245: () => level245, level20n: () => level20n, level201n: () => level201n, level901n: () => level901n, level4n: () => level4n, level5n: () => level5n, level14n: () => level14n, level176: () => level176, level263: () => level263, level63: () => level63, level333: () => level333, fantasy: () => fantasy, frontrooms: () => frontrooms, levelrun: () => levelrun, levelm1: () => levelm1, level64: () => level64, levelm15: () => levelm15, levelbox: () => levelbox, level334: () => level334, level393: () => level393, level3645: () => level3645, level958: () => level958, level254: () => level254, expcity: () => expcity, level394: () => level394, level420: () => level420, level8n: () => level8n, level3008n: () => level3008n, level206: () => level206, level336: () => level336, level22n: () => level22n, level382: () => level382, level256: () => level256, level37: () => level37, level0: () => level0, level1: () => level1, hub: () => hub, level2: () => level2, level3: () => level3, level4: () => level4, level5: () => level5, level02: () => level02, level03: () => level03, level6: () => level6, level61: () => level61, level7: () => level7, level8: () => level8, level9: () => level9, level10: () => level10, level11: () => level11, level12: () => level12, level13: () => level13, level14: () => level14, level14old: () => level14old, level338: () => level338, level28: () => level28, void: () => theVoid, level1005: () => level1005, level111: () => level111, level53: () => level53, level110: () => level110, manila: () => null };
function mpWrap(name, key) {
  const orig = window[name];
  window[name] = function (...args) {
    let r; const outer = MP.seedKey;
    if (MP.open) { MP.seedKey = key; if (key === 'level13' && forcedSeed === null) forcedSeed = owSeed(key); }   // 公開ワールド：だれが入っても、同じ地形
    try { r = orig.apply(this, args); } finally { MP.seedKey = outer; }
    if (key !== 'manila') mpEntered(key, args[0]);
    else setTimeout(() => mpEntered('manila', args[0]), 450);   // Manila Room は少し遅れて切り替わる
    return r;
  };
}
function mpEntered(key, how) {
  const w = MP_WORLDS[key](), seed = w ? w.seed : 0;
  const same = MP.cur.key === key && MP.cur.seed === seed;
  MP.cur = { key, seed, at: same ? MP.cur.at : performance.now() };
  if (!MP.active) return;
  mpCatchUp();
  if (MP.open) return owMoved();            // 公開ワールドでは、ほかの人を連れて行かない
  if (same) return;
  mpSend({ t: 'go', key, seed, how, l0: level0 ? level0.seed : 0 });
  if (MP.isHost) mpBackend.updateRoom(MP.roomId, { level: key });
}
// 入る関数の名前から、階層のキーを作る（enterLevel206 → level206、enterHub → hub）。表を 2 つ並べると、書き忘れで全部ずれるため
['enterDownrooms', 'enterLevelm27n', 'enterLevelm100n', 'enterLevel966p11n', 'enterLevel4635n', 'enterLevel1250n', 'enterLevelerooms', 'enterLevelfog', 'enterLevelpancake', 'enterLevel980n', 'enterLevel906n', 'enterLevel775n', 'enterLevel695n', 'enterLevel685n', 'enterLevel616n', 'enterLevel570n', 'enterLevel568n', 'enterLevel555n', 'enterLevel545n', 'enterLevel522n', 'enterLevel386n', 'enterLevel295n', 'enterLevel195n', 'enterLevel167n', 'enterLevel158n', 'enterLevel55n', 'enterLevel40n', 'enterLevel33n', 'enterLevel135p1n', 'enterLevel429n', 'enterLevel221n', 'enterLevel149n', 'enterLevel07', 'enterLevel066', 'enterLevel001', 'enterLevel25n', 'enterLevel320n', 'enterLevel825n', 'enterLevel860n', 'enterLevel160n', 'enterLevel46', 'enterLevel0002f', 'enterLevel0m1f', 'enterLevel00f', 'enterLevel27', 'enterLevel05w', 'enterLevel02w', 'enterLevel01w', 'enterLevel098', 'enterLevel08', 'enterLevel041', 'enterLevel011', 'enterLevelm01n', 'enterLevelm0n', 'enterLevel091n', 'enterLevel089n', 'enterLevel07n', 'enterLevel066n', 'enterLevel043n', 'enterLevel04n', 'enterLevel012n', 'enterLevel00n', 'enterLevel001n', 'enterLevel68n', 'enterLevel612n', 'enterLevel204n', 'enterLevel399n', 'enterLevel232n', 'enterLevel600n', 'enterLevel128n', 'enterLevel226n', 'enterLevel90n', 'enterLevelm1a', 'enterLevel264n', 'enterLevel75n', 'enterLevel670n', 'enterLevelm14n', 'enterLevel142', 'enterLevel375n', 'enterLevel810n', 'enterLevel560n', 'enterLevel1165n', 'enterLevel294n', 'enterLevel252n', 'enterLevel140n', 'enterLevel450', 'enterLevel494n', 'enterLevel46n', 'enterLevel52', 'enterLevel194n', 'enterLevelm111n', 'enterLevel137n', 'enterLevel774n', 'enterLevel22cn', 'enterLevel80n', 'enterLevel750n', 'enterLevel109n', 'enterLevel999n', 'enterLevel629n', 'enterLevel364n', 'enterLevel117n', 'enterLevel97n', 'enterLevel19n', 'enterLevel543n', 'enterLevel27n', 'enterLevelelightn', 'enterLevel888n', 'enterLevel500n', 'enterLevel338n', 'enterLevel31n', 'enterLevel2x07n', 'enterLevel665n', 'enterLevel258n', 'enterLevel676n', 'enterLevel49n', 'enterLevel696n', 'enterLevel23x3n', 'enterLevel693n', 'enterLevel1x2n', 'enterLevel424n', 'enterLevel203n', 'enterLevel478n', 'enterLevel995n', 'enterLevel340n', 'enterLevel21n', 'enterLevel10n', 'enterLevel7n', 'enterLevel99n', 'enterLevel47n', 'enterLevel101n', 'enterLevel50n', 'enterLevel45n', 'enterLevel26n', 'enterLevel44n', 'enterLevel113n', 'enterLevel28n', 'enterLevel73n', 'enterLevel57n', 'enterLevel111n', 'enterLevel24n', 'enterLevel18n', 'enterLevel11n', 'enterLevelm178n', 'enterLevel77x2n', 'enterLevel196n', 'enterLevelm999n', 'enterLevel36n', 'enterLevel666n', 'enterLevel421x1n', 'enterLevel7701n', 'enterLevelm25n', 'enterLevel20x2n', 'enterLevel1x1n', 'enterLevel1x5n', 'enterLevel35n', 'enterLevel48n', 'enterLevel41n', 'enterLevel2n', 'enterLevel771n', 'enterLevel339n', 'enterLevel100n', 'enterLevelm2n', 'enterLevel1n', 'enterLevel1781n', 'enterLevel15n', 'enterLevel4848', 'enterLevel353n', 'enterLevel42n', 'enterLevel61x', 'enterLevel30n', 'enterLevel118', 'enterLevel77n', 'enterLevel56n', 'enterLevel330', 'enterLevel93n', 'enterLevel335n', 'enterLevel4201n', 'enterLevelm3n', 'enterLevel1216n', 'enterLevel4049n', 'enterLevel231n', 'enterLevel16n', 'enterLevel723n', 'enterLevel3n', 'enterLevel66n', 'enterLevel569n', 'enterLevel69n', 'enterLevel23n', 'enterLevel200n', 'enterLevel13n', 'enterLevel9n', 'enterLevel519n', 'enterLevel966n', 'enterLevel6n', 'enterLevelm753n', 'enterLevel162n', 'enterLevel399', 'enterLevelfinal', 'enterLevel178n', 'enterLevel17n', 'enterLeveltag', 'enterLevelm10000', 'enterLevel72', 'enterLevel61n', 'enterLevel43n', 'enterLevel3999', 'enterLevel01', 'enterLevelfun', 'enterLevel71', 'enterGray', 'enterLevel06n', 'enterLevel421', 'enterLevel107n', 'enterLevel188', 'enterLevel521', 'enterLevel18', 'enterLevel17', 'enterLevel245', 'enterLevel20n', 'enterLevel201n', 'enterLevel901n', 'enterLevel4n', 'enterLevel5n', 'enterLevel14n', 'enterLevel176', 'enterLevel263', 'enterLevel63', 'enterLevel333', 'enterFantasy', 'enterLevelrun', 'enterLevelm1', 'enterLevel64', 'enterLevelm15', 'enterLevelbox', 'enterLevel334', 'enterLevel393', 'enterLevel3645', 'enterLevel958', 'enterLevel254', 'enterExpcity', 'enterLevel394', 'enterLevel420', 'enterLevel8n', 'enterLevel3008n', 'enterLevel206', 'enterLevel336', 'enterLevel22n', 'enterLevel382', 'enterLevel256', 'enterLevel37', 'enterLevel0', 'enterLevel1', 'enterHub', 'enterLevel2', 'enterLevel3', 'enterLevel4', 'enterLevel5', 'enterLevel02', 'enterLevel03', 'enterLevel6', 'enterLevel61', 'enterLevel7', 'enterLevel8', 'enterLevel9', 'enterLevel10', 'enterLevel11', 'enterLevel12', 'enterLevel13', 'enterLevel14', 'enterLevel14old', 'enterLevel338', 'enterLevel28', 'enterVoid', 'enterLevel1005', 'enterLevel111', 'enterLevel53', 'enterLevel110', 'enterManila'].forEach(n => mpWrap(n, n[5].toLowerCase() + n.slice(6)));

// 誰かが別の階層へ移った → 一緒に移る
function mpGo(m, fromName) {
  if (scene === 'frontrooms') return;   // 現実へ帰った人は、もう引き戻されない（結末のあと、部屋を抜ける）
  if (MP.cur.key === m.key && MP.cur.seed === m.seed) return;
  // ほぼ同時に別々に移ったときは、種の小さい方にそろえる（全員が同じ結論になる）。Level 13 の階段は続けて上れるので、時間を短くする
  if (MP.cur.key === m.key && performance.now() - MP.cur.at < (m.key === 'level13' && (m.how === 'up' || m.how === 'down') ? 700 : 6000) && m.seed > MP.cur.seed) return;
  MP.cur = { key: m.key, seed: m.seed, at: performance.now() };
  if (scene !== m.key) noteMem.drag = Date.now();                  // ついて行った出口は、探索ノートに「見つけた」と書かない
  // 開いている画面を閉じて、移動の演出へ
  if (state === 'msg' && msgClose) { const c = msgClose; msgClose = null; $('msg').classList.remove('show'); }
  closeReader(); $('pause').classList.remove('show');
  if (state === 'chat') mpChatClose();
  talkAbort();
  animFn = null; setPrompt(''); moveMul = 1;
  if (scene === 'hub' && m.key !== 'hub') hubLeave();
  if (m.l0 && m.key !== 'level0' && (!level0 || level0.seed !== m.l0)) { forcedSeed = m.l0; level0 = buildLevel0(levelSeed()); level0.seed = lastSeed; }
  state = 'transition';
  doGlitch(.5);
  if (m.key === 'level0') {
    if (scene === 'manila' && level0 && level0.seed === m.seed) leaveManila('E');
    else { forcedSeed = m.seed; enterLevel0(true); placePlayer(level0.spawn); fadeTo(0, 1.5); state = 'game'; }
  } else if (m.key === 'manila') {
    enterManila();
  } else if (m.key === 'level1') {
    forcedSeed = m.seed; arriveLevel1(m.how === 'pit' ? 'pit' : m.how === 'hub' ? 'hub' : 'stairs');
  } else if (m.key === 'hub') {
    forcedSeed = m.seed; enterHub('a-door');
  } else if (m.key === 'level2') {
    forcedSeed = m.seed; enterLevel2(m.how === 'door' ? 'door' : 'elevator');
  } else if (m.key === 'level3') {
    forcedSeed = m.seed; enterLevel3(m.how === 'door' ? 'door' : 'stairs');
  } else if (m.key === 'level4') {
    forcedSeed = m.seed; enterLevel4(m.how === 'door' ? 'door' : 'exit');
  } else if (m.key === 'level03') {
    forcedSeed = m.seed; enterLevel03('radio');
  } else if (m.key === 'level6') {
    forcedSeed = m.seed; enterLevel6('door');
  } else if (m.key === 'level61') {
    forcedSeed = m.seed; enterLevel61('fall');
  } else if (m.key === 'level7') {
    forcedSeed = m.seed; enterLevel7(m.how === 'dive' ? 'dive' : 'door');
  } else if (m.key === 'level8') {
    forcedSeed = m.seed; enterLevel8(m.how === 'cave' ? 'cave' : 'fall');
  } else if (m.key === 'level9') {
    forcedSeed = m.seed; enterLevel9(m.how === 'con' ? 'con' : 'noclip');
  } else if (m.key === 'level10') {
    forcedSeed = m.seed; enterLevel10(m.how === 'field' ? 'field' : 'cave');
  } else if (m.key === 'level11') {
    forcedSeed = m.seed; enterLevel11(['back', 'arrow', 'wheat', 'elev', 'expcity'].includes(m.how) ? m.how : 'dev');
  } else if (m.key === 'level12') {
    forcedSeed = m.seed; enterLevel12('city');
  } else if (m.key === 'level13') {
    const st = scene === 'level13' && level13 && (m.how === 'up' || m.how === 'down');
    if (st) {                                                       // 誰かが階段を使った：自分もいちばん近い階段で移る
      let bd = 1e9; for (const q of level13.serv) { const [u, v] = apLocal(q, cam.x, cam.y), d = Math.hypot(u, v); if (d < bd) { bd = d; l13Via = q.n; } }
    }
    forcedSeed = m.seed; enterLevel13(st || ['apart', 'lost', 'fell'].includes(m.how) ? m.how : 'dev');
  } else if (m.key === 'level14') {
    forcedSeed = m.seed; enterLevel14(m.how === 'fell' ? 'fell' : 'dev');
  } else if (m.key === 'level14old') {
    forcedSeed = m.seed; enterLevel14old(m.how === 'glitch' ? 'glitch' : 'dev');
  } else if (m.key === 'level338') {
    forcedSeed = m.seed; enterLevel338(ZH_ZONE.includes(m.how) ? m.how : 'mall');
  } else if (m.key === 'level382') {
    forcedSeed = m.seed; enterLevel382(L382_DIR[m.how] || m.how === 'm15' ? m.how : 'dev');
  } else if (m.key === 'level256') {
    forcedSeed = m.seed; enterLevel256('dev');
  } else if (m.key === 'level22n') {
    forcedSeed = m.seed; enterLevel22n(['city', 'train', 'l18'].includes(m.how) ? m.how : 'dev');
  } else if (m.key === 'level37') {
    forcedSeed = m.seed; enterLevel37(m.how === 'up' ? 'up' : 'cave');
  } else if (m.key === 'level28') {
    forcedSeed = m.seed; enterLevel28(m.how);
  } else if (m.key === 'void') {
    forcedSeed = m.seed; enterVoid(m.how in VD_HOLE ? m.how : 'dev');
  } else if (m.key === 'level1005') {
    forcedSeed = m.seed; enterLevel1005('eyes');
  } else if (m.key === 'level72') {
    forcedSeed = m.seed; enterLevel72('dev');
  } else if (m.key === 'levelm10000') {
    forcedSeed = m.seed; enterLevelm10000('dev');
  } else if (m.key === 'leveltag') {
    forcedSeed = m.seed; enterLeveltag('dev');
  } else if (m.key === 'level17n') {
    forcedSeed = m.seed; enterLevel17n('dev');
  } else if (m.key === 'level178n') {
    forcedSeed = m.seed; enterLevel178n('dev');
  } else if (m.key === 'levelfinal') {
    forcedSeed = m.seed; enterLevelfinal('dev');
  } else if (m.key === 'level399') {
    forcedSeed = m.seed; enterLevel399('dev');
  } else if (m.key === 'level162n') {
    forcedSeed = m.seed; enterLevel162n('dev');
  } else if (m.key === 'levelm753n') {
    forcedSeed = m.seed; enterLevelm753n('dev');
  } else if (m.key === 'level6n') {
    forcedSeed = m.seed; enterLevel6n('dev');
  } else if (m.key === 'level966n') {
    forcedSeed = m.seed; enterLevel966n('dev');
  } else if (m.key === 'level519n') {
    forcedSeed = m.seed; enterLevel519n('dev');
  } else if (m.key === 'level9n') {
    forcedSeed = m.seed; enterLevel9n('dev');
  } else if (m.key === 'level13n') {
    forcedSeed = m.seed; enterLevel13n('dev');
  } else if (m.key === 'level200n') {
    forcedSeed = m.seed; enterLevel200n('dev');
  } else if (m.key === 'level23n') {
    forcedSeed = m.seed; enterLevel23n('dev');
  } else if (m.key === 'level69n') {
    forcedSeed = m.seed; enterLevel69n('dev');
  } else if (m.key === 'level569n') {
    forcedSeed = m.seed; enterLevel569n('dev');
  } else if (m.key === 'level66n') {
    forcedSeed = m.seed; enterLevel66n('dev');
  } else if (m.key === 'level3n') {
    forcedSeed = m.seed; enterLevel3n('dev');
  } else if (m.key === 'level723n') {
    forcedSeed = m.seed; enterLevel723n('dev');
  } else if (m.key === 'level16n') {
    forcedSeed = m.seed; enterLevel16n('dev');
  } else if (m.key === 'level231n') {
    forcedSeed = m.seed; enterLevel231n('dev');
  } else if (m.key === 'level4049n') {
    forcedSeed = m.seed; enterLevel4049n('dev');
  } else if (m.key === 'level1216n') {
    forcedSeed = m.seed; enterLevel1216n('dev');
  } else if (m.key === 'levelm3n') {
    forcedSeed = m.seed; enterLevelm3n('dev');
  } else if (m.key === 'level4201n') {
    forcedSeed = m.seed; enterLevel4201n('dev');
  } else if (m.key === 'level335n') {
    forcedSeed = m.seed; enterLevel335n('dev');
  } else if (m.key === 'level93n') {
    forcedSeed = m.seed; enterLevel93n('dev');
  } else if (m.key === 'level330') {
    forcedSeed = m.seed; enterLevel330('dev');
  } else if (m.key === 'level56n') {
    forcedSeed = m.seed; enterLevel56n('dev');
  } else if (m.key === 'level77n') {
    forcedSeed = m.seed; enterLevel77n('dev');
  } else if (m.key === 'level118') {
    forcedSeed = m.seed; enterLevel118('dev');
  } else if (m.key === 'level30n') {
    forcedSeed = m.seed; enterLevel30n('dev');
  } else if (m.key === 'level61x') {
    forcedSeed = m.seed; enterLevel61x('dev');
  } else if (m.key === 'level42n') {
    forcedSeed = m.seed; enterLevel42n('dev');
  } else if (m.key === 'level353n') {
    forcedSeed = m.seed; enterLevel353n('dev');
  } else if (m.key === 'level4848') {
    forcedSeed = m.seed; enterLevel4848('dev');
  } else if (m.key === 'level15n') {
    forcedSeed = m.seed; enterLevel15n('dev');
  } else if (m.key === 'level1781n') {
    forcedSeed = m.seed; enterLevel1781n('dev');
  } else if (m.key === 'level1n') {
    forcedSeed = m.seed; enterLevel1n('dev');
  } else if (m.key === 'levelm2n') {
    forcedSeed = m.seed; enterLevelm2n('dev');
  } else if (m.key === 'level100n') {
    forcedSeed = m.seed; enterLevel100n('dev');
  } else if (m.key === 'level339n') {
    forcedSeed = m.seed; enterLevel339n('dev');
  } else if (m.key === 'level771n') {
    forcedSeed = m.seed; enterLevel771n('dev');
  } else if (m.key === 'level2n') {
    forcedSeed = m.seed; enterLevel2n('dev');
  } else if (m.key === 'level41n') {
    forcedSeed = m.seed; enterLevel41n('dev');
  } else if (m.key === 'level48n') {
    forcedSeed = m.seed; enterLevel48n('dev');
  } else if (m.key === 'level35n') {
    forcedSeed = m.seed; enterLevel35n('dev');
  } else if (m.key === 'level1x5n') {
    forcedSeed = m.seed; enterLevel1x5n('dev');
  } else if (m.key === 'level1x1n') {
    forcedSeed = m.seed; enterLevel1x1n('dev');
  } else if (m.key === 'level20x2n') {
    forcedSeed = m.seed; enterLevel20x2n('dev');
  } else if (m.key === 'levelm25n') {
    forcedSeed = m.seed; enterLevelm25n('dev');
  } else if (m.key === 'level7701n') {
    forcedSeed = m.seed; enterLevel7701n('dev');
  } else if (m.key === 'level421x1n') {
    forcedSeed = m.seed; enterLevel421x1n('dev');
  } else if (m.key === 'level666n') {
    forcedSeed = m.seed; enterLevel666n('dev');
  } else if (m.key === 'level36n') {
    forcedSeed = m.seed; enterLevel36n('dev');
  } else if (m.key === 'levelm999n') {
    forcedSeed = m.seed; enterLevelm999n('dev');
  } else if (m.key === 'level196n') {
    forcedSeed = m.seed; enterLevel196n('dev');
  } else if (m.key === 'level77x2n') {
    forcedSeed = m.seed; enterLevel77x2n('dev');
  } else if (m.key === 'levelm178n') {
    forcedSeed = m.seed; enterLevelm178n('dev');
  } else if (m.key === 'level11n') {
    forcedSeed = m.seed; enterLevel11n('dev');
  } else if (m.key === 'level18n') {
    forcedSeed = m.seed; enterLevel18n('dev');
  } else if (m.key === 'level24n') {
    forcedSeed = m.seed; enterLevel24n('dev');
  } else if (m.key === 'level111n') {
    forcedSeed = m.seed; enterLevel111n('dev');
  } else if (m.key === 'level57n') {
    forcedSeed = m.seed; enterLevel57n('dev');
  } else if (m.key === 'level73n') {
    forcedSeed = m.seed; enterLevel73n('dev');
  } else if (m.key === 'level28n') {
    forcedSeed = m.seed; enterLevel28n('dev');
  } else if (m.key === 'level113n') {
    forcedSeed = m.seed; enterLevel113n('dev');
  } else if (m.key === 'level44n') {
    forcedSeed = m.seed; enterLevel44n('dev');
  } else if (m.key === 'level26n') {
    forcedSeed = m.seed; enterLevel26n('dev');
  } else if (m.key === 'level45n') {
    forcedSeed = m.seed; enterLevel45n('dev');
  } else if (m.key === 'level50n') {
    forcedSeed = m.seed; enterLevel50n('dev');
  } else if (m.key === 'level101n') {
    forcedSeed = m.seed; enterLevel101n('dev');
  } else if (m.key === 'level47n') {
    forcedSeed = m.seed; enterLevel47n('dev');
  } else if (m.key === 'level99n') {
    forcedSeed = m.seed; enterLevel99n('dev');
  } else if (m.key === 'level7n') {
    forcedSeed = m.seed; enterLevel7n('dev');
  } else if (m.key === 'level10n') {
    forcedSeed = m.seed; enterLevel10n('dev');
  } else if (m.key === 'level21n') {
    forcedSeed = m.seed; enterLevel21n('dev');
  } else if (m.key === 'level340n') {
    forcedSeed = m.seed; enterLevel340n('dev');
  } else if (m.key === 'level995n') {
    forcedSeed = m.seed; enterLevel995n('dev');
  } else if (m.key === 'level478n') {
    forcedSeed = m.seed; enterLevel478n('dev');
  } else if (m.key === 'level203n') {
    forcedSeed = m.seed; enterLevel203n('dev');
  } else if (m.key === 'level424n') {
    forcedSeed = m.seed; enterLevel424n('dev');
  } else if (m.key === 'level1x2n') {
    forcedSeed = m.seed; enterLevel1x2n('dev');
  } else if (m.key === 'level693n') {
    forcedSeed = m.seed; enterLevel693n('dev');
  } else if (m.key === 'level23x3n') {
    forcedSeed = m.seed; enterLevel23x3n('dev');
  } else if (m.key === 'level696n') {
    forcedSeed = m.seed; enterLevel696n('dev');
  } else if (m.key === 'level49n') {
    forcedSeed = m.seed; enterLevel49n('dev');
  } else if (m.key === 'level676n') {
    forcedSeed = m.seed; enterLevel676n('dev');
  } else if (m.key === 'level258n') {
    forcedSeed = m.seed; enterLevel258n('dev');
  } else if (m.key === 'level665n') {
    forcedSeed = m.seed; enterLevel665n('dev');
  } else if (m.key === 'level2x07n') {
    forcedSeed = m.seed; enterLevel2x07n('dev');
  } else if (m.key === 'level31n') {
    forcedSeed = m.seed; enterLevel31n('dev');
  } else if (m.key === 'level338n') {
    forcedSeed = m.seed; enterLevel338n('dev');
  } else if (m.key === 'level500n') {
    forcedSeed = m.seed; enterLevel500n('dev');
  } else if (m.key === 'level888n') {
    forcedSeed = m.seed; enterLevel888n('dev');
  } else if (m.key === 'levelelightn') {
    forcedSeed = m.seed; enterLevelelightn('dev');
  } else if (m.key === 'level27n') {
    forcedSeed = m.seed; enterLevel27n('dev');
  } else if (m.key === 'level543n') {
    forcedSeed = m.seed; enterLevel543n('dev');
  } else if (m.key === 'level19n') {
    forcedSeed = m.seed; enterLevel19n('dev');
  } else if (m.key === 'level97n') {
    forcedSeed = m.seed; enterLevel97n('dev');
  } else if (m.key === 'level117n') {
    forcedSeed = m.seed; enterLevel117n('dev');
  } else if (m.key === 'level364n') {
    forcedSeed = m.seed; enterLevel364n('dev');
  } else if (m.key === 'level629n') {
    forcedSeed = m.seed; enterLevel629n('dev');
  } else if (m.key === 'level999n') {
    forcedSeed = m.seed; enterLevel999n('dev');
  } else if (m.key === 'level109n') {
    forcedSeed = m.seed; enterLevel109n('dev');
  } else if (m.key === 'level750n') {
    forcedSeed = m.seed; enterLevel750n('dev');
  } else if (m.key === 'level80n') {
    forcedSeed = m.seed; enterLevel80n('dev');
  } else if (m.key === 'level22cn') {
    forcedSeed = m.seed; enterLevel22cn('dev');
  } else if (m.key === 'level774n') {
    forcedSeed = m.seed; enterLevel774n('dev');
  } else if (m.key === 'level137n') {
    forcedSeed = m.seed; enterLevel137n('dev');
  } else if (m.key === 'levelm111n') {
    forcedSeed = m.seed; enterLevelm111n('dev');
  } else if (m.key === 'level194n') {
    forcedSeed = m.seed; enterLevel194n('dev');
  } else if (m.key === 'level52') {
    forcedSeed = m.seed; enterLevel52('dev');
  } else if (m.key === 'level46n') {
    forcedSeed = m.seed; enterLevel46n('dev');
  } else if (m.key === 'level494n') {
    forcedSeed = m.seed; enterLevel494n('dev');
  } else if (m.key === 'level450') {
    forcedSeed = m.seed; enterLevel450('dev');
  } else if (m.key === 'level140n') {
    forcedSeed = m.seed; enterLevel140n('dev');
  } else if (m.key === 'level252n') {
    forcedSeed = m.seed; enterLevel252n('dev');
  } else if (m.key === 'level294n') {
    forcedSeed = m.seed; enterLevel294n('dev');
  } else if (m.key === 'level1165n') {
    forcedSeed = m.seed; enterLevel1165n('dev');
  } else if (m.key === 'level560n') {
    forcedSeed = m.seed; enterLevel560n('dev');
  } else if (m.key === 'level810n') {
    forcedSeed = m.seed; enterLevel810n('dev');
  } else if (m.key === 'level375n') {
    forcedSeed = m.seed; enterLevel375n('dev');
  } else if (m.key === 'level142') {
    forcedSeed = m.seed; enterLevel142('dev');
  } else if (m.key === 'levelm14n') {
    forcedSeed = m.seed; enterLevelm14n('dev');
  } else if (m.key === 'level670n') {
    forcedSeed = m.seed; enterLevel670n('dev');
  } else if (m.key === 'level75n') {
    forcedSeed = m.seed; enterLevel75n('dev');
  } else if (m.key === 'level264n') {
    forcedSeed = m.seed; enterLevel264n('dev');
  } else if (m.key === 'levelm1a') {
    forcedSeed = m.seed; enterLevelm1a('dev');
  } else if (m.key === 'level90n') {
    forcedSeed = m.seed; enterLevel90n('dev');
  } else if (m.key === 'level226n') {
    forcedSeed = m.seed; enterLevel226n('dev');
  } else if (m.key === 'level128n') {
    forcedSeed = m.seed; enterLevel128n('dev');
  } else if (m.key === 'level600n') {
    forcedSeed = m.seed; enterLevel600n('dev');
  } else if (m.key === 'level232n') {
    forcedSeed = m.seed; enterLevel232n('dev');
  } else if (m.key === 'level399n') {
    forcedSeed = m.seed; enterLevel399n('dev');
  } else if (m.key === 'level204n') {
    forcedSeed = m.seed; enterLevel204n('dev');
  } else if (m.key === 'level612n') {
    forcedSeed = m.seed; enterLevel612n('dev');
  } else if (m.key === 'level68n') {
    forcedSeed = m.seed; enterLevel68n('dev');
  } else if (m.key === 'level001n') {
    forcedSeed = m.seed; enterLevel001n('dev');
  } else if (m.key === 'level00n') {
    forcedSeed = m.seed; enterLevel00n('dev');
  } else if (m.key === 'level012n') {
    forcedSeed = m.seed; enterLevel012n('dev');
  } else if (m.key === 'level04n') {
    forcedSeed = m.seed; enterLevel04n('dev');
  } else if (m.key === 'level043n') {
    forcedSeed = m.seed; enterLevel043n('dev');
  } else if (m.key === 'level066n') {
    forcedSeed = m.seed; enterLevel066n('dev');
  } else if (m.key === 'level07n') {
    forcedSeed = m.seed; enterLevel07n('dev');
  } else if (m.key === 'level089n') {
    forcedSeed = m.seed; enterLevel089n('dev');
  } else if (m.key === 'level091n') {
    forcedSeed = m.seed; enterLevel091n('dev');
  } else if (m.key === 'levelm0n') {
    forcedSeed = m.seed; enterLevelm0n('dev');
  } else if (m.key === 'levelm01n') {
    forcedSeed = m.seed; enterLevelm01n('dev');
  } else if (m.key === 'level011') {
    forcedSeed = m.seed; enterLevel011('dev');
  } else if (m.key === 'level041') {
    forcedSeed = m.seed; enterLevel041('dev');
  } else if (m.key === 'level08') {
    forcedSeed = m.seed; enterLevel08('dev');
  } else if (m.key === 'level098') {
    forcedSeed = m.seed; enterLevel098('dev');
  } else if (m.key === 'level01w') {
    forcedSeed = m.seed; enterLevel01w('dev');
  } else if (m.key === 'level02w') {
    forcedSeed = m.seed; enterLevel02w('dev');
  } else if (m.key === 'level05w') {
    forcedSeed = m.seed; enterLevel05w('dev');
  } else if (m.key === 'level27') {
    forcedSeed = m.seed; enterLevel27('dev');
  } else if (m.key === 'level00f') {
    forcedSeed = m.seed; enterLevel00f('dev');
  } else if (m.key === 'level0m1f') {
    forcedSeed = m.seed; enterLevel0m1f('dev');
  } else if (m.key === 'level0002f') {
    forcedSeed = m.seed; enterLevel0002f('dev');
  } else if (m.key === 'level46') {
    forcedSeed = m.seed; enterLevel46('dev');
  } else if (m.key === 'level160n') {
    forcedSeed = m.seed; enterLevel160n('dev');
  } else if (m.key === 'level860n') {
    forcedSeed = m.seed; enterLevel860n('dev');
  } else if (m.key === 'level825n') {
    forcedSeed = m.seed; enterLevel825n('dev');
  } else if (m.key === 'level320n') {
    forcedSeed = m.seed; enterLevel320n('dev');
  } else if (m.key === 'level25n') {
    forcedSeed = m.seed; enterLevel25n('dev');
  } else if (m.key === 'level001') {
    forcedSeed = m.seed; enterLevel001('dev');
  } else if (m.key === 'level066') {
    forcedSeed = m.seed; enterLevel066('dev');
  } else if (m.key === 'level07') {
    forcedSeed = m.seed; enterLevel07('dev');
  } else if (m.key === 'level149n') {
    forcedSeed = m.seed; enterLevel149n('dev');
  } else if (m.key === 'level221n') {
    forcedSeed = m.seed; enterLevel221n('dev');
  } else if (m.key === 'level429n') {
    forcedSeed = m.seed; enterLevel429n('dev');
  } else if (m.key === 'level135p1n') {
    forcedSeed = m.seed; enterLevel135p1n('dev');
  } else if (m.key === 'level33n') {
    forcedSeed = m.seed; enterLevel33n('dev');
  } else if (m.key === 'level40n') {
    forcedSeed = m.seed; enterLevel40n('dev');
  } else if (m.key === 'level55n') {
    forcedSeed = m.seed; enterLevel55n('dev');
  } else if (m.key === 'level158n') {
    forcedSeed = m.seed; enterLevel158n('dev');
  } else if (m.key === 'level167n') {
    forcedSeed = m.seed; enterLevel167n('dev');
  } else if (m.key === 'level195n') {
    forcedSeed = m.seed; enterLevel195n('dev');
  } else if (m.key === 'level295n') {
    forcedSeed = m.seed; enterLevel295n('dev');
  } else if (m.key === 'level386n') {
    forcedSeed = m.seed; enterLevel386n('dev');
  } else if (m.key === 'level522n') {
    forcedSeed = m.seed; enterLevel522n('dev');
  } else if (m.key === 'level545n') {
    forcedSeed = m.seed; enterLevel545n('dev');
  } else if (m.key === 'level555n') {
    forcedSeed = m.seed; enterLevel555n('dev');
  } else if (m.key === 'level568n') {
    forcedSeed = m.seed; enterLevel568n('dev');
  } else if (m.key === 'level570n') {
    forcedSeed = m.seed; enterLevel570n('dev');
  } else if (m.key === 'level616n') {
    forcedSeed = m.seed; enterLevel616n('dev');
  } else if (m.key === 'level685n') {
    forcedSeed = m.seed; enterLevel685n('dev');
  } else if (m.key === 'level695n') {
    forcedSeed = m.seed; enterLevel695n('dev');
  } else if (m.key === 'level775n') {
    forcedSeed = m.seed; enterLevel775n('dev');
  } else if (m.key === 'level906n') {
    forcedSeed = m.seed; enterLevel906n('dev');
  } else if (m.key === 'level980n') {
    forcedSeed = m.seed; enterLevel980n('dev');
  } else if (m.key === 'levelpancake') {
    forcedSeed = m.seed; enterLevelpancake('dev');
  } else if (m.key === 'levelfog') {
    forcedSeed = m.seed; enterLevelfog('dev');
  } else if (m.key === 'levelerooms') {
    forcedSeed = m.seed; enterLevelerooms('dev');
  } else if (m.key === 'level1250n') {
    forcedSeed = m.seed; enterLevel1250n('dev');
  } else if (m.key === 'level4635n') {
    forcedSeed = m.seed; enterLevel4635n('dev');
  } else if (m.key === 'level966p11n') {
    forcedSeed = m.seed; enterLevel966p11n('dev');
  } else if (m.key === 'levelm100n') {
    forcedSeed = m.seed; enterLevelm100n('dev');
  } else if (m.key === 'levelm27n') {
    forcedSeed = m.seed; enterLevelm27n('dev');
  } else if (m.key === 'level111') {
    forcedSeed = m.seed; enterLevel111('dev');
  } else if (m.key === 'level901n') {
    forcedSeed = m.seed; enterLevel901n('dev');
  } else if (m.key === 'level3008n') {
    forcedSeed = m.seed; enterLevel3008n('dev');
  } else if (m.key === 'level4n') {
    forcedSeed = m.seed; enterLevel4n('dev');
  } else if (m.key === 'level5n') {
    forcedSeed = m.seed; enterLevel5n('dev');
  } else if (m.key === 'level420') {
    forcedSeed = m.seed; enterLevel420('dev');
  } else if (m.key === 'level394') {
    forcedSeed = m.seed; enterLevel394('dev');
  } else if (m.key === 'level521') {
    forcedSeed = m.seed; enterLevel521('dev');
  } else if (m.key === 'level334') {
    forcedSeed = m.seed; enterLevel334('dev');
  } else if (m.key === 'level3999') {
    forcedSeed = m.seed; enterLevel3999(m.how === 'l11' || m.how === 'red' ? m.how : 'dev');
  } else if (m.key === 'level107n') {
    forcedSeed = m.seed; enterLevel107n('dev');
  } else if (m.key === 'level421') {
    forcedSeed = m.seed; enterLevel421('dev');
  } else if (m.key === 'gray') {
    forcedSeed = m.seed; enterGray('dev');
  } else if (m.key === 'level71') {
    forcedSeed = m.seed; enterLevel71(m.how === 'l4' ? 'l4' : 'dev');
  } else if (m.key === 'levelfun') {
    forcedSeed = m.seed; enterLevelfun('dev');
  } else if (m.key === 'level01') {
    forcedSeed = m.seed; enterLevel01(m.how === 'l0' ? 'l0' : 'dev');
  } else if (m.key === 'level06n') {
    forcedSeed = m.seed; enterLevel06n(m.how === 'l0' || m.how === 'l4n' ? m.how : 'dev');
  } else if (m.key === 'level188') {
    forcedSeed = m.seed; enterLevel188(m.how === 'hub' ? 'hub' : m.how === 'l0' ? 'l0' : 'dev');
  } else if (m.key === 'downrooms') {
    forcedSeed = m.seed; enterDownrooms(m.how === 'void' || m.how === 'l61n' ? m.how : 'dev');
  } else if (m.key === 'level61n') {
    forcedSeed = m.seed; enterLevel61n(m.how === 'l4n' ? 'l4n' : 'dev');
  } else if (m.key === 'level43n') {
    forcedSeed = m.seed; enterLevel43n(m.how === 'l8n' ? 'l8n' : 'dev');
  } else if (m.key === 'level176') {
    forcedSeed = m.seed; enterLevel176('dev');
  } else if (m.key === 'level263') {
    forcedSeed = m.seed; enterLevel263('dev');
  } else if (m.key === 'levelrun') {
    forcedSeed = m.seed; enterLevelrun('dev');
  } else if (m.key === 'fantasy') {
    forcedSeed = m.seed; enterFantasy(m.how);
  } else if (m.key === 'level63') {
    forcedSeed = m.seed; enterLevel63('dev');
  } else if (m.key === 'level333') {
    forcedSeed = m.seed; enterLevel333(m.how === 'l263' || m.how === 'l334' || m.how === 'lbox' ? m.how : 'dev');
  } else if (m.key === 'levelbox') {
    forcedSeed = m.seed; enterLevelbox(m.how === 'l3n' ? m.how : 'dev');
  } else if (m.key === 'levelm15') {
    forcedSeed = m.seed; enterLevelm15(/^([we]\d\d|m1|l382|l25|l15|lf|l158|train)$/.test(m.how || '') ? m.how : 'dev');
  } else if (m.key === 'levelm1') {
    forcedSeed = m.seed; enterLevelm1(m.how === 'm15' ? 'm15' : 'dev');
  } else if (m.key === 'level64') {
    forcedSeed = m.seed; enterLevel64('dev');
  } else if (m.key === 'level393') {
    forcedSeed = m.seed; enterLevel393(m.how === 'l3645' ? 'l3645' : 'dev');
  } else if (m.key === 'level3645') {
    forcedSeed = m.seed; enterLevel3645('dev');
  } else if (m.key === 'expcity') {
    forcedSeed = m.seed; enterExpcity(m.how === 'rewind' ? 'dev:deck' : m.how);
  } else if (m.key === 'level18') {
    forcedSeed = m.seed; enterLevel18('dev');
  } else if (m.key === 'level17') {
    forcedSeed = m.seed; enterLevel17('dev');
  } else if (m.key === 'level245') {
    forcedSeed = m.seed; enterLevel245('dev');
  } else if (m.key === 'level254') {
    forcedSeed = m.seed; enterLevel254('dev');
  } else if (m.key === 'level958') {
    forcedSeed = m.seed; enterLevel958('dev');
  } else if (m.key === 'level14n') {
    forcedSeed = m.seed; enterLevel14n('dev');
  } else if (m.key === 'level8n') {
    forcedSeed = m.seed; enterLevel8n('dev');
  } else if (m.key === 'level206') {
    forcedSeed = m.seed; enterLevel206('dev');
  } else if (m.key === 'level336') {
    forcedSeed = m.seed; enterLevel336(Z6_ZONE.includes(m.how) ? m.how : 'dev');
  } else if (m.key === 'level201n') {
    forcedSeed = m.seed; enterLevel201n('dev');
  } else if (m.key === 'level20n') {
    forcedSeed = m.seed; enterLevel20n(m.how);
  } else if (m.key === 'level53') {
    forcedSeed = m.seed; enterLevel53('dev');
  } else if (m.key === 'level110') {
    forcedSeed = m.seed; enterLevel110('dev');
  } else if (m.key === 'level02') {
    forcedSeed = m.seed; enterLevel02('door');
  } else if (m.key === 'level5') {
    forcedSeed = m.seed; enterLevel5(['door', 'floor'].includes(m.how) ? m.how : 'elevator');
  }
  forcedSeed = null;
  mpCatchUp();
  if (fromName) setTimeout(() => toast(`${fromName} が ${MP_LABEL[m.key]} へ進んだ。……全員、一緒に移っていた。`, 4.5), 2600);
}
const MP_LABEL = { levelm27n: 'LEVEL -27η', levelm100n: 'LEVEL -100η', level966p11n: 'LEVEL 966.11η', level4635n: 'LEVEL 4635η', level1250n: 'LEVEL 1250η', levelerooms: 'THE ηROOMS', levelfog: 'LEVEL FOGη', levelpancake: 'LEVEL 🥞η', level980n: 'LEVEL 980η', level906n: 'LEVEL 906η', level775n: 'LEVEL 775η', level695n: 'LEVEL 695η', level685n: 'LEVEL 685η', level616n: 'LEVEL 616η', level570n: 'LEVEL 570η', level568n: 'LEVEL 568η', level555n: 'LEVEL 555η', level545n: 'LEVEL 545η', level522n: 'LEVEL 522η', level386n: 'LEVEL 386η', level295n: 'LEVEL 295η', level195n: 'LEVEL 195η', level167n: 'LEVEL 167η', level158n: 'LEVEL 158η', level55n: 'LEVEL 55η', level40n: 'LEVEL 40η', level33n: 'LEVEL 33η', level135p1n: 'LEVEL 135.1η', level429n: 'LEVEL 429η', level221n: 'LEVEL 221η', level149n: 'LEVEL 149η', level07: 'LEVEL 0.7', level066: 'LEVEL 0.66', level001: 'LEVEL 0.01', level25n: 'LEVEL 25η', level320n: 'LEVEL 320η', level825n: 'LEVEL 825η', level860n: 'LEVEL 860η', level160n: 'LEVEL 160η', level46: 'LEVEL 46', level0002f: 'LEVEL 0.002', level0m1f: 'LEVEL 0.-1', level00f: 'LEVEL 0.0', level27: 'LEVEL 27', level05w: 'LEVEL 0.5', level02w: 'LEVEL 0.2 REMODELED MESS', level01w: 'LEVEL 0.1 ZENITH STATION', level098: 'LEVEL 0.98', level08: 'LEVEL 0.8', level041: 'LEVEL 0.41', level011: 'LEVEL 0.11', levelm01n: 'LEVEL -0.1η', levelm0n: 'LEVEL -0η', level091n: 'LEVEL 0.91η', level089n: 'LEVEL 0.89η', level07n: 'LEVEL 0.7η', level066n: 'LEVEL 0.66η', level043n: 'LEVEL 0.43η', level04n: 'LEVEL 0.4η', level012n: 'LEVEL 0.12η', level00n: 'LEVEL 0.0η', level001n: 'LEVEL 0.01η', level68n: 'LEVEL 68η', level612n: 'LEVEL 612η', level204n: 'LEVEL 204η', level399n: 'LEVEL 399η', level232n: 'LEVEL 232η', level600n: 'LEVEL 600η', level128n: 'LEVEL 128η', level226n: 'LEVEL 226η', level90n: 'LEVEL 90η', levelm1a: 'LEVEL -1', level264n: 'LEVEL 264η', level75n: 'LEVEL 75η', level670n: 'LEVEL 670η', levelm14n: 'LEVEL -14η', level142: 'LEVEL 142', level375n: 'LEVEL 375η', level810n: 'LEVEL 810η', level560n: 'LEVEL 560η', level1165n: 'LEVEL 1165η', level294n: 'LEVEL 294η', level252n: 'LEVEL 252η', level140n: 'LEVEL 140η', level450: 'LEVEL 450', level494n: 'LEVEL 494η', level46n: 'LEVEL 46η', level52: 'LEVEL 52', level194n: 'LEVEL 194η', levelm111n: 'LEVEL -111η', level137n: 'LEVEL 137η', level774n: 'LEVEL 774η', level22cn: 'LEVEL 22η', level80n: 'LEVEL 80η', level750n: 'LEVEL 750η', level109n: 'LEVEL 109η', level999n: 'LEVEL 999η', level629n: 'LEVEL 629η', level364n: 'LEVEL 364η', level117n: 'LEVEL 117η', level97n: 'LEVEL 97η', level19n: 'LEVEL 19η', level543n: 'LEVEL 543η', level27n: 'LEVEL 27η', levelelightn: 'LEVEL ELECTRIC LIGHTη', level888n: 'LEVEL 888η', level500n: 'LEVEL 500η', level338n: 'LEVEL 338η', level31n: 'LEVEL 31η', level2x07n: 'LEVEL 2.07η', level665n: 'LEVEL 665η', level258n: 'LEVEL 258η', level676n: 'LEVEL 676η', level49n: 'LEVEL 49η', level696n: 'LEVEL 696η', level23x3n: 'LEVEL 23.3η', level693n: 'LEVEL 693η', level1x2n: 'LEVEL 1.2η', level424n: 'LEVEL 424η', level203n: 'LEVEL 203η', level478n: 'LEVEL 478η', level995n: 'LEVEL 995η', level340n: 'LEVEL 340η', level21n: 'LEVEL 21η', level10n: 'LEVEL 10η', level7n: 'LEVEL 7η', level99n: 'LEVEL 99η', level47n: 'LEVEL 47η', level101n: 'LEVEL 101η', level50n: 'LEVEL 50η', level45n: 'LEVEL 45η', level26n: 'LEVEL 26η', level44n: 'LEVEL 44η', level113n: 'LEVEL 113η', level28n: 'LEVEL 28η', level73n: 'LEVEL 73η', level57n: 'LEVEL 57η', level111n: 'LEVEL 111η', level24n: 'LEVEL 24η', level18n: 'LEVEL 18η', level11n: 'LEVEL 11η', levelm178n: 'LEVEL -178η', level77x2n: 'LEVEL 77.2η', level196n: 'LEVEL 196η', levelm999n: 'LEVEL -999η', level36n: 'LEVEL 36η', level666n: 'LEVEL 666η', level421x1n: 'LEVEL 42.1η', level7701n: 'LEVEL 77.01η', levelm25n: 'LEVEL -25η', level20x2n: 'LEVEL 20.2η', level1x1n: 'LEVEL 1.1η', level1x5n: 'LEVEL 1.5η', level35n: 'LEVEL 35η', level48n: 'LEVEL 48η', level41n: 'LEVEL 41η', level2n: 'LEVEL 2η', level771n: 'LEVEL 77.1η', level339n: 'LEVEL 339η', level100n: 'LEVEL 100η', levelm2n: 'LEVEL -2η', level1n: 'LEVEL 1η', level1781n: 'LEVEL 178.1η', level15n: 'LEVEL 15η', level4848: 'LEVEL 4848', level353n: 'LEVEL 353η', level42n: 'LEVEL 42η', level61x: 'LEVEL 61η', level30n: 'LEVEL 30η', level118: 'LEVEL 118', level77n: 'LEVEL 77η', level56n: 'LEVEL 56η', level330: 'LEVEL 330', level93n: 'LEVEL 93η', level335n: 'LEVEL 335η', level4201n: 'LEVEL 420.1η', levelm3n: 'LEVEL -3η', level1216n: 'LEVEL 1216η', level4049n: 'LEVEL 4049η', level231n: 'LEVEL 23.1η', level16n: 'LEVEL 16η', level723n: 'LEVEL 723η', level3n: 'LEVEL 3η', level66n: 'LEVEL 66η', level569n: 'LEVEL 569η', level69n: 'LEVEL 69η', level23n: 'LEVEL 23η', level200n: 'LEVEL 200η', level13n: 'LEVEL 13η', level9n: 'LEVEL 9η', level519n: 'LEVEL 519η', level966n: 'LEVEL 966η', level6n: 'LEVEL 6η', levelm753n: 'LEVEL -753η', level162n: 'LEVEL 162η', level399: 'LEVEL 399', levelfinal: 'LEVEL 9223372036854775807', level178n: 'LEVEL 178η', level17n: 'LEVEL 17η', leveltag: 'THE T4G G 4M3η', levelm10000: 'LEVEL -10000η', level72: 'LEVEL 72', downrooms: 'LEVEL [REDACTED]', level61n: 'LEVEL 6.1η', level43n: 'LEVEL 43η', level107n: 'LEVEL 107η', level3999: 'LEVEL 3999', level01: 'LEVEL 0.1', levelfun: 'LEVEL FUN', level71: 'LEVEL 71', gray: 'TH3 SH4DY GR3Y', level06n: 'LEVEL 0.6η', level421: 'LEVEL 421', level188: 'LEVEL 188', level521: 'LEVEL 521', level18: 'LEVEL 18', level17: 'LEVEL 17', level245: 'LEVEL 245', level12: 'LEVEL 12', level13: 'LEVEL 13', level14: 'LEVEL 14', level14old: 'LEVEL 14 (OLD)', level338: 'LEVEL ZH 338', level20n: 'LEVEL 20η', level201n: 'LEVEL 20.1η', level901n: 'LEVEL 901η', level4n: 'LEVEL 4η', level5n: 'LEVEL 5η', level14n: 'LEVEL 14η', level176: 'LEVEL 176η', level263: 'LEVEL 263η', level63: 'LEVEL 63η', level333: 'LEVEL 333η', fantasy: 'LEVEL FANTASY', frontrooms: 'THE FRONTROOMS', levelrun: 'LEVEL !', levelm1: 'LEVEL -1η', level64: 'LEVEL 64η', levelm15: 'LEVEL -1.5η', levelbox: 'LEVEL 📦η', level334: 'LEVEL 334η', level393: 'LEVEL 393η', level3645: 'LEVEL 3645η', level958: 'LEVEL 958', level254: 'LEVEL 254η', expcity: 'THE BACKROOMS EXPANSION CITY η', level394: 'LEVEL 394η', level420: 'LEVEL 420η', level8n: 'LEVEL 8η', level3008n: 'LEVEL 3008η', level206: 'LEVEL -206', level336: 'LEVEL ZH 336', level22n: 'LEVEL ??? η', level382: 'LEVEL -382η', level256: 'LEVEL 256η', level37: 'LEVEL 37', level28: 'LEVEL 28', level0: 'LEVEL 0', manila: 'THE MANILA ROOM', level1: 'LEVEL 1', hub: 'THE HUB', level2: 'LEVEL 2', level3: 'LEVEL 3', level4: 'LEVEL 4', level5: 'LEVEL 5', level02: 'LEVEL 0.2', level03: 'LEVEL 0.3', level6: 'LEVEL 6', level61: 'LEVEL 6.1', level7: 'LEVEL 7', level8: 'LEVEL 8', level9: 'LEVEL 9', level10: 'LEVEL 10', level11: 'LEVEL 11', void: 'THE VOID', level1005: 'LEVEL 1005η', level111: 'LEVEL 11.111η', level53: 'LEVEL 53η', level110: 'LEVEL 110η' };

// 高さのちがう所に立てる階層（空島・観覧車の上・駅のホームと電車の床）では、相手の高さも送る
// 1 つの階層の中が、いくつかの場所に分かれているとき、いまいる場所の名前（同じ場所の人だけが見える）
const mpZone = () => scene === 'expcity' && cnL ? (cnDeck() ? 'deck' : cnL.zone) : scene === 'levelm15' && lm15 ? 'b' + lm15.f : scene === 'level61n' && l61n ? 'f' + l61n.f : scene === 'gray' && grL ? grL.sub : scene === 'downrooms' && dnL ? 'd' + dnL.sub : undefined;
// 奥へ同じ地形をくり返す階層（Level 71。world.offY がくり返したぶん）では、くり返しも足した位置を送る
const mpPosY = () => cam.y + (world.offY || 0);
const mpHigh = () => scene === 'levelfinal' || scene === 'levelm10000' || scene === 'level72' || scene === 'gray' || scene === 'level8' || scene === 'level71' || scene === 'level107n' || scene === 'level188' || scene === 'levelm1' || scene === 'level63' || scene === 'fantasy' || scene === 'level393' || scene === 'level256' || scene === 'level254' || scene === 'level22n' || scene === 'level20n' || scene === 'level201n';
// 二月駅の電車で走っているあいだは別の場所にいるので、駅に残った人とは互いに見えない（-99 は「ここにはいない」の印）
const mpRiding = () => scene === 'level421' || scene === 'level06n' || scene === 'level521' || scene === 'frontrooms' || scene === 'level901n' || (scene === 'level201n' && !!(l21n && l21n.riding)) || scene === 'level20n' && !!(l20n && l20n.ride && l20n.ride.away);

// ---------- 部屋に入る / 作る / 抜ける ----------
function mpNewId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

async function mpCreateRoom(name, roomName, isPublic) {
  await mpBackend.init();
  MP.myId = mpNewId(); MP.name = name;
  const room = await mpBackend.createRoom({ name: roomName, isPublic, hostId: MP.myId, level: 'level0' });
  await mpJoin(room, true);
  MP.started = true;
  // 部屋の主はそのまま Level 0 から始める
  mpCloseLobby();
  startGame();
  setTimeout(() => toast(`部屋 ID：${room.$id}　${isPublic ? '（部屋一覧に出ています）' : '（ID を教えた人だけが入れます）'}`, 8), 9000);
}

// ---------- 一人で遊んでいる途中から、部屋を開く（ポーズメニュー） ----------
const mpSoloKey = () => MP_WORLDS[scene] ? scene : MP.cur.key;
const mpCanOpen = () => !MP.active && !!MP_LABEL[mpSoloKey()] && scene !== 'frontrooms';
async function mpOpenSolo(isPublic) {
  if (MP.active || MP.opening) return;
  MP.opening = true;
  const name = (localStorage.getItem('brrec-name') || 'CAM-' + Math.floor(1000 + Math.random() * 9000)).slice(0, 12);
  localStorage.setItem('brrec-name', name);
  toast('部屋を開いています……', 20);
  try {
    await mpBackend.init();
    MP.myId = mpNewId(); MP.name = name;
    const room = await mpBackend.createRoom({ name: `${name} の部屋`, isPublic, hostId: MP.myId, level: mpSoloKey() });
    if (scene === 'title') return;                           // 待っている間にタイトルへ戻った
    await mpJoin(room, true);
    if (!MP.active) return;
    if (scene === 'title') return mpLeave();
    // 今いる階層と、開けた扉などを、部屋の内容にする
    const key = mpSoloKey(), w = MP_WORLDS[key](), seed = w ? w.seed : 0;
    MP.cur = { key, seed, at: performance.now() };
    if (w && w.soloCells) MP.cellLog[mpKey()] = [...w.soloCells];
    if (level0 && level0 !== w && level0.soloCells) MP.cellLog['level0:' + level0.seed] = [...level0.soloCells];
    if (key === 'level2') mpL2Edges(level2); else if (key === 'level3') mpL2Edges(level3);
    MP.started = true;
    mpBackend.updateRoom(MP.roomId, { level: key });
    mpInfo();
    toast(`部屋 ID：${room.$id}　${isPublic ? '（部屋一覧に出ています）' : '（ID を教えた人だけが入れます）'}`, 10);
  } catch (e) {
    console.warn('[mp]', e); mpLeave();
    toast('部屋を開けませんでした。通信を確かめて、もう一度試してください。', 6);
  } finally { MP.opening = false; }
}

// ---------- 部屋の記録（途中でやめても、ロビーの「続きから」で戻れる） ----------
// ・一人用の記録（REWIND）とは別に、部屋ごとに localStorage へ残す。新しい順に 3 部屋まで
// ・全員がそれぞれ同じ内容を残すので、だれが最初に戻っても、同じ部屋 ID・同じ地形から始められる
// ・階層の作りは更新で変わることがあるので、バージョンが違うときは、開けた扉や立っていた場所は使わない
const MP_KEEP = 'brrec-mp', MP_BACK = ['level0', 'level1', 'level2', 'level3', 'level4', 'level6'];   // 後ろは、立っていた場所まで戻す階層（ほかは入口から）
function mpKept() {
  try { return JSON.parse(localStorage.getItem(MP_KEEP)).filter(r => r && r.id && MP_LABEL[r.key]).slice(0, 3); } catch (e) { return []; }
}
function mpForget(id) { try { localStorage.setItem(MP_KEEP, JSON.stringify(mpKept().filter(r => r.id !== id))); } catch (e) { /* 残せなくても遊べる */ } }
function mpKeep() {
  const { key, seed } = MP.cur;
  if (!MP.active || MP.open || !MP.started || !MP_LABEL[key]) return;
  const all = mpKept(), old = all.find(r => r.id === MP.roomId) || {}, same = old.key === key && old.seed === seed && old.v === VERSION;
  const l0 = level0 ? level0.seed : 0, cells = {};
  for (const k of [mpKey(), 'level0:' + l0]) if (MP.cellLog[k]) cells[k] = MP.cellLog[k];
  const here = scene === key && (state === 'game' || state === 'pause' || state === 'chat') && !MP.back;
  const rec = { id: MP.roomId, name: MP.roomName, pub: MP.isPublic, me: MP.myId, v: VERSION, t: Date.now(), key, seed, l0, cells, l2: MP.l2,
    who: [...new Set([...(old.who || []), ...[...MP.peers.values()].map(p => p.name).filter(n => n !== '……')])].slice(-3),
    pos: here ? [+cam.x.toFixed(2), +cam.y.toFixed(2), +cam.a.toFixed(2)] : same ? old.pos : null };
  try { localStorage.setItem(MP_KEEP, JSON.stringify([rec, ...all.filter(r => r.id !== MP.roomId)].slice(0, 3))); } catch (e) { /* 残せなくても遊べる */ }
}
// 立っていた場所へ戻す。入口から歩いて行ける所だけ（閉じた扉の向こうなどに出て、動けなくならないように）
function mpStepBack() {
  const r = MP.back; MP.back = null;
  if (r.v !== VERSION || !r.pos || r.key !== MP.cur.key || r.seed !== MP.cur.seed || scene !== r.key || !MP_BACK.includes(r.key)) return;
  const [x, y, a] = r.pos, { map, MW, MH } = world, goal = (y | 0) * MW + (x | 0), q = [(cam.y | 0) * MW + (cam.x | 0)], seen = new Uint8Array(MW * MH);
  seen[q[0]] = 1;
  for (let h = 0; h < q.length && !seen[goal]; h++) {
    const i = q[h], cx = i % MW;
    for (const j of [cx > 0 ? i - 1 : -1, cx < MW - 1 ? i + 1 : -1, i - MW, i + MW]) if (j >= 0 && j < seen.length && !seen[j] && !map[j]) { seen[j] = 1; q.push(j); }
  }
  if (!seen[goal] || blockedAt(x, y)) return;
  doGlitch(.4); cam.x = x; cam.y = y; cam.a = cam.ta = a;
}
// 記録・部屋の主からの知らせのとおりに、今の階層へ入る
function mpEnterAt(m, how) {
  MP.started = true; clearTimeout(MP.joinWait);
  MP.cellLog = m.cells || {}; MP.l2 = m.l2 || null;
  mpCloseLobby();
  $('title').classList.remove('show');
  resetVideoLight();
  lockMouse();
  mpGo({ key: m.key, seed: m.seed, l0: m.l0, how }, null);
}
const mpState = () => ({ t: 'state', f: 1, key: MP.cur.key, seed: MP.cur.seed, l0: level0 ? level0.seed : 0, cells: MP.cellLog, l2: MP.l2 });
// 続きから：部屋にまだ人がいれば合流する。だれもいなければ、自分が部屋の主になって記録から始める
async function mpResume(name, id) {
  const r = mpKept().find(k => k.id === id);
  if (!r) throw new Error('その部屋の記録が見つかりません');
  await mpBackend.init();
  let room = null;
  try { room = await mpBackend.getRoom(id); } catch (e) { /* 1 日たつと部屋は片付けられる。同じ ID で作り直す */ }
  const live = async () => (await mpBackend.listMembers(id)).filter(m => m.peerId !== r.me && m.peerId !== MP.myId);
  const beat = m => m.peerId + (m.seenAt || m.seen);
  const there = room ? await live() : [];
  if (there.length >= MP_CONF.maxMembers) throw new Error('満員です（最大 4 人）');
  MP.myId = mpNewId(); MP.name = name;
  const start = () => {
    MP.isHost = true; MP.hostId = MP.myId;
    mpBackend.updateRoom(id, { hostId: MP.myId, level: r.key });
    const ok = r.v === VERSION;
    mpEnterAt({ ...r, cells: ok ? r.cells : {}, l2: ok ? r.l2 : null }, 'rewind');
    mpSend(mpState());                                       // 先につながって待っている人へ
    setTimeout(() => toast(`部屋 ${id} の続きから再開した。ほかの人も「続きから」か、この ID で入れる。`, 7), 2600);
  };
  if (!there.length) {
    if (!room) {
      try { room = await mpBackend.createRoom({ id, name: r.name, isPublic: r.pub, hostId: MP.myId, level: r.key }); }
      catch (e) { if (e.code !== 409) throw e; room = await mpBackend.getRoom(id); }   // 同時に戻ってきた人が、先に作った
    }
    await mpJoin({ ...room, hostId: MP.myId }, true);
    if (MP.active && !MP.started) start();
    return;
  }
  await mpJoin(room, false);
  if (MP.started) return;
  mpLobbyStatus('部屋にいる人とつないでいます……');
  const before = new Set(there.map(beat));
  MP.joinWait = setTimeout(async () => {
    if (MP.started) return;
    // 生存確認が止まっている＝急に落ちた人の名前が残っているだけなので、自分が始める
    let now = null; try { now = await live(); } catch (e) { /* 下で案内を出す */ }
    if (MP.started || !MP.active) return;
    if (now && now.every(m => before.has(beat(m)))) return start();
    mpLeave();
    mpLobbyStatus('つながりませんでした。回線の都合で直接つながらないことがあります。', true);
  }, 20000);
}

async function mpJoinById(name, code) {
  await mpBackend.init();
  let room;
  try { room = await mpBackend.getRoom(code); } catch (e) { throw new Error('その ID の部屋は見つかりません'); }
  const members = await mpBackend.listMembers(room.$id);
  if (!members.length) throw new Error('その部屋には誰もいません');
  if (members.length >= (room.maxMembers || MP_CONF.maxMembers)) throw new Error('満員です（最大 4 人）');
  MP.myId = mpNewId(); MP.name = name;
  await mpJoin(room, false);
  if (!MP.active) return;
  // 部屋の主から今の階層を教えてもらうまで待つ
  mpLobbyStatus('接続しています……');
  MP.joinWait = setTimeout(() => {
    if (MP.started) return;
    mpLeave();
    mpLobbyStatus('つながりませんでした。回線の都合で直接つながらないことがあります。', true);
  }, 20000);
}

async function mpJoin(room, asHost) {
  MP.active = true; MP.started = false;
  MP.roomId = room.$id; MP.isPublic = room.isPublic; MP.hostId = room.hostId; MP.isHost = asHost;
  MP.cellLog = {}; MP.l2 = null; MP.cur = { key: '', seed: 0, at: 0 };
  MP.roomName = room.name; MP.keepT = 3;
  MP.back = mpKept().find(r => r.id === room.$id) || null;   // 前にいた部屋なら、同じ階層にいるときだけ立っていた場所へ戻る
  MP.mesh = new MpMesh({
    myId: MP.myId,
    send: (to, payload) => mpBackend.sendSignal(MP.roomId, MP.myId, to, payload),
    getAudio: () => (MP.micOn && MP.mic ? MP.mic.getAudioTracks()[0] : null),
    on: { open: mpPeerOpen, message: mpMessage, close: mpPeerClose, stream: mpPeerStream },
  });
  MP.rows = new Map(); MP.gone = new Map();
  const me = MP.myId, mine = () => MP.active && MP.myId === me;
  MP.unsub.push(mpBackend.onSignals(MP.myId, async s => {
    mpBackend.deleteSignal(s.id);
    try { await MP.mesh.handle(s.from, s.payload); } catch (e) { console.warn('[mp] signal', e); }
  }));
  MP.unsub.push(mpBackend.onMembers((kind, m) => {
    if (!MP.active || m.roomId !== MP.roomId || m.peerId === MP.myId) return;
    if (kind === 'delete') { MP.rows.delete(m.peerId); mpInfo(); return; }
    mpRow(m); mpInfo(); MP.mesh.meet(m.peerId);
  }));
  await Promise.all(MP.unsub.map(u => u.ready));            // 受け取れるようになる前に知らせると、相手からの呼びかけを取りこぼす
  if (!mine()) return;
  await mpBackend.upsertMember(me, { roomId: MP.roomId, name: MP.name });
  if (!asHost && mine()) {                                   // 同時に入って定員を超えたら、あとから入った方が抜ける
    const all = (await mpBackend.listMembers(MP.roomId)).sort((a, b) => String(a.$createdAt).localeCompare(String(b.$createdAt)) || (a.peerId < b.peerId ? -1 : 1));
    if (mine() && all.findIndex(m => m.peerId === me) >= MP_CONF.maxMembers) { mpLeave(); throw new Error('満員です（最大 4 人）'); }
  }
  if (!mine()) { mpBackend.removeMember(me); return; }
  const heartbeat = async () => {
    if (!MP.active || MP.myId !== me) return;
    try {
      await mpBackend.upsertMember(me, { roomId: MP.roomId, name: MP.name });
      if (!MP.active || MP.myId !== me) return mpBackend.removeMember(me);   // 送っているあいだに抜けていたら、書き戻してしまった自分を消す
      const list = await mpBackend.listMembers(MP.roomId); if (!mine()) return;
      MP.rows.clear(); for (const m of list) if (m.peerId !== me) { mpRow(m); MP.mesh.meet(m.peerId); }
      mpInfo();
      if (MP.isHost) mpBackend.updateRoom(MP.roomId, { hostId: MP.myId });
    } catch (e) { /* 次の回にやり直す */ }
  };
  MP.hb = setInterval(heartbeat, MP_CONF.heartbeat * 1000);
  heartbeat();
  mpBackend.sweep();
  mpInfo();
}

// ---------- 人数 ----------
// 部屋：在室の記録にある人と、つながっている人を合わせて数える（だれの画面でも、部屋一覧でも、同じ人数になる）
// 公開ワールド：SFU につながっている人を数える（落ちた人の記録が残っていても、数えない）
function mpRow(m) { const at = Date.parse(m.$updatedAt) || m.seen; if (!(at <= MP.gone.get(m.peerId))) MP.rows.set(m.peerId, at); }   // 急に落ちた人は、次の生存確認が来るまで数えない
function mpCount() {
  const ids = new Set(MP.open ? [] : MP.rows.keys());
  for (const p of MP.peers.values()) if (p.on) ids.add(p.id);
  ids.delete(MP.myId);
  return ids.size + 1;
}

function mpLeave() {
  if (!MP.active) return;
  mpKeep();
  MP.active = false; MP.back = null;
  clearInterval(MP.hb); clearTimeout(MP.joinWait);
  for (const u of MP.unsub) { try { u(); } catch (e) { /* 無視 */ } }
  MP.unsub = [];
  if (MP.mesh) MP.mesh.closeAll();
  for (const id of [...MP.peers.keys()]) mpRemovePeer(id);
  if (MP.open) mpBackend.openLeave(MP.myId); else mpBackend.removeMember(MP.myId);
  MP.open = false; MP.seedKey = ''; MP.mesh = null; MP.analyser = null;
  if (MP.mic) { MP.mic.getTracks().forEach(t => t.stop()); MP.mic = null; }
  MP.micOn = false; RADIO.on = RADIO.own = false; findDraw([]);
  mpInfo();
}
addEventListener('pagehide', () => { if (MP.active) { mpKeep(); if (MP.open) mpBackend.removeMemberNow(MP.myId, MP_CONF.open); else mpBackend.removeMemberNow(MP.myId); if (MP.mesh) MP.mesh.closeAll(); } });   // 通信も閉じるので、一緒にいる人の画面からもすぐ消える

// タイトルに戻ったら部屋から抜ける
{
  const orig = backToTitle;
  window.backToTitle = function () { mpLeave(); return orig.apply(this, arguments); };
}

// ---------- 相手とのやりとり ----------
function mpPeer(id) {
  let p = MP.peers.get(id);
  if (!p) {
    const tag = document.createElement('div');
    tag.className = 'mpTag osd-text';
    tag.translate = false; tag.append(document.createElement('i'), document.createElement('span'));   // 上：選んだ実績　下：名前
    $('screen').appendChild(tag);
    p = { id, name: '……', key: '', seed: 0, x: 0, y: 0, a: 0, tx: 0, ty: 0, ta: 0, light: 0, talk: 0,
      look: '00010', g: 0, low: false,
      sprite: { x: 0, y: 0, w: LOOK_W, h: LOOK_H, tex: lookSprite('00010', 0, 'stand'), mp: true }, spriteWorld: null, tag, audio: null };
    MP.peers.set(id, p);
  }
  return p;
}
function mpPeerOpen(id) {
  mpPeer(id).on = true;
  MP.mesh.sendTo(id, { t: 'hello', n: MP.name, need: !MP.started && !MP.isHost, h: MP.isHost ? 1 : 0 });
  mpInfo();
}
function mpPeerClose(id) {
  const p = MP.peers.get(id);
  if (MP.open) { if (p) OW.gone.set(id, p.sid); if (p && p.on && MP.started && p.name !== '……') owLine(`${p.name} がいなくなった。`); mpRemovePeer(id); return mpInfo(); }
  mpRemovePeer(id);
  if (!p || !p.on) return mpInfo();                          // つながる前に失敗しただけ。相手は部屋にいるので、人数はそのままで、かけ直す
  if (MP.started) toast(`${p.name} との通信が途切れた。`, 3.5);
  MP.gone.set(id, Date.now() + mpBackend.skew() + 500); MP.rows.delete(id);
  // 部屋の主がいなくなったら、残った中で ID がいちばん小さい人が引き継ぐ
  if (id === MP.hostId) {
    const ids = [MP.myId, ...MP.peers.keys()].sort();
    MP.hostId = ids[0]; MP.isHost = MP.hostId === MP.myId;
    if (MP.isHost) mpBackend.updateRoom(MP.roomId, { hostId: MP.myId, level: MP.cur.key });
  }
  mpInfo();
}
function mpRemovePeer(id) {
  const p = MP.peers.get(id);
  if (!p) return;
  if (p.spriteWorld) { const i = p.spriteWorld.sprites.indexOf(p.sprite); if (i >= 0) p.spriteWorld.sprites.splice(i, 1); }
  p.tag.remove();
  radioDrop(p.audio);
  if (p.audio) { try { p.audio.src.disconnect(); p.audio.el.srcObject = null; } catch (e) { /* 無視 */ } }
  MP.peers.delete(id);
}

function mpMessage(id, m) {
  const p = mpPeer(id);
  if (m.t === 'hello') {
    const first = p.name === '……';
    p.name = String(m.n || '???').slice(0, 12);
    if (first && MP.started && m.need) toast(`${p.name} が入ってきた。`, 3.5);
    // 入ってきたばかりの人には、部屋の主が今の様子を教える
    if (m.need && MP.isHost && MP.started) {
      MP.mesh.sendTo(id, mpState());
    }
    // 同時に「続きから」で戻って、部屋の主が 2 人になった：ID が小さい方に合わせる
    if (m.h && MP.isHost) {
      if (id < MP.myId) { MP.isHost = false; MP.hostId = id; }
      else { mpBackend.updateRoom(MP.roomId, { hostId: MP.myId }); if (MP.started && MP.cur.key) MP.mesh.sendTo(id, mpState()); }
    }
  } else if (m.t === 'state') {
    if (MP.started) {
      if (!m.f || MP.isHost || id !== MP.hostId || (m.key === MP.cur.key && m.seed === MP.cur.seed)) return;
      MP.cellLog = m.cells || {}; MP.l2 = m.l2 || null; MP.cur.at = -1e9;
      mpGo({ key: m.key, seed: m.seed, l0: m.l0, how: 'stairs' }, p.name);
      return;
    }
    mpEnterAt(m, 'stairs');
    setTimeout(() => toast(`部屋 ${MP.roomId} に入った。${keyName('KeyT')}：チャット　${keyName('KeyV')}：マイク`, 6), 2600);
  } else if (m.t === 'p') {
    p.tx = m.x; p.ty = m.y; p.ta = m.a; p.key = m.k; p.seed = m.s; p.light = m.l; p.talk = m.m; p.tz = m.z; p.zn = m.zn; p.badge = badgeName(m.b);
    p.look = lookParse(m.lk) ? m.lk : '00010'; p.g = [1, 2, 3].includes(m.g) ? m.g : 0; p.low = m.c === 1; p.rd = m.r === 1;
    if (!p.seen) { p.x = m.x; p.y = m.y; p.a = m.a; p.seen = true; }
  } else if (m.t === 'go') {
    if (MP.started) mpGo(m, p.name);
  } else if (m.t === 'cells') {
    (MP.cellLog[m.k] = MP.cellLog[m.k] || []).push(...m.c);
    if (m.k === mpKey()) mpApplyCells(m.c);
  } else if (m.t === 'l2') {
    MP.l2 = { k: m.k, e: m.e, w: m.w };
    if (m.k === mpKey()) mpApplyL2(m.e, m.w);
  } else if (m.t === 'ev') {
    if (m.k === mpKey() && typeof mpOnEvent === 'function') mpOnEvent(m);
  } else if (m.t === 'bo') {
    if (scene === 'level1' && blackout.phase === 'none') { blackout.phase = 'warn'; blackout.t = 2.4; }
  } else if (m.t === 'odd') {
    oddRun(m.k, m.a, true);   // 異変（oddity.js）
  } else if (m.t === 'chat') {
    mpChatLine(p.name, String(m.x || '').slice(0, 120));
  }
}

// ---------- 声 ----------
function mpPeerStream(id, stream) {
  if (!actx) return;
  const p = mpPeer(id);
  if (p.audio) return;
  // Chrome では、受け取った音を一度 audio 要素につながないと WebAudio に流れてこない
  const el = new Audio(); el.srcObject = stream; el.muted = true; el.play().catch(() => {});
  const src = actx.createMediaStreamSource(stream), gain = actx.createGain(), pan = actx.createStereoPanner();
  gain.gain.value = 0;
  src.connect(gain); gain.connect(pan); pan.connect(master);
  p.audio = { el, src, gain, pan };
}
async function mpToggleMic() {
  if (!MP.active) return;
  if (MP.open && !MP.micOn && safeQuiet()) return owLine(`通報が重なったため、あと ${safeQuiet()} 分、声を送れません。`);
  if (!MP.mic) {
    try {
      MP.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      const src = actx.createMediaStreamSource(MP.mic);
      MP.analyser = actx.createAnalyser(); MP.analyser.fftSize = 256;
      src.connect(MP.analyser);
    } catch (e) { toast('マイクが使えません（ブラウザの許可を確かめてください）。', 4); return; }
  }
  MP.micOn = !MP.micOn;
  MP.mic.getAudioTracks().forEach(t => t.enabled = MP.micOn);
  MP.mesh.refreshAudio();
  blip(MP.micOn ? 1500 : 900, .04, 'square', .04);
  mpInfo();
}

// ---------- 文字のチャット ----------
let mpChatPrev = 'game';
function mpChatOpen() {
  if (!MP.active || state !== 'game') return;
  mpChatPrev = state; state = 'chat';
  for (const k in keys) keys[k] = false;
  touchMove.x = touchMove.y = 0;
  const box = $('mpChat');
  box.classList.add('show');
  const inp = box.querySelector('input');
  inp.value = '';
  setTimeout(() => inp.focus(), 0);
}
function mpChatClose(send) {
  const box = $('mpChat'), inp = box.querySelector('input');
  const text = inp.value.trim();
  box.classList.remove('show'); inp.blur();
  if (send && text && (!MP.open || safeSend(text))) { mpSend({ t: 'chat', x: text.slice(0, 120) }); mpChatLine(MP.name, text.slice(0, 120)); }
  if (state === 'chat') { state = 'game'; lockMouse(); }
}
function mpChatLine(name, text) {
  const log = $('mpLog'), line = document.createElement('div');
  line.translate = false; const n = document.createElement('b'); n.textContent = name + '：';
  line.appendChild(n); line.appendChild(document.createTextNode(text));
  log.appendChild(line);
  while (log.children.length > 6) log.firstChild.remove();
  setTimeout(() => line.classList.add('old'), 12000);
  blip(1700, .02, 'triangle', .03);
}

// ---------- 画面右上の部屋の表示 ----------
function mpInfo() {
  const el = $('mpInfo');
  if (!MP.active) { el.classList.remove('show'); $('mpTouch').classList.remove('show'); return; }
  el.classList.add('show');
  $('mpTouch').classList.toggle('show', IS_TOUCH);
  const wait = mpCount() - 1 - [...MP.peers.values()].filter(p => p.on).length;   // 部屋にいるが、まだつながっていない人
  if (MP.open) el.textContent = `OPEN WORLD ${owNo()}  ${mpCount()}/${OW.max}  HERE ${(MP.near || 0) + 1}  MIC ${MP.micOn ? 'ON' : 'OFF'}`;
  else el.textContent = `ROOM ${MP.roomId}${MP.isPublic ? '' : ' (PRIVATE)'}  ${mpCount()}/${MP_CONF.maxMembers}${wait > 0 ? `  CONNECTING ${wait}` : ''}  MIC ${MP.micOn ? 'ON' : 'OFF'}`;
  $('mpMicBtn').classList.toggle('ready', MP.micOn);
  if (RADIO.on) el.textContent += '  RADIO';
}

// ---------- 毎フレーム ----------
function mpUpdate(dt) {
  if (!MP.active) return;
  if (MP.open) { if (!MP.started) return; owUpdate(dt); }
  if (MP.back && MP.started && state === 'game' && !animFn) mpStepBack();
  if ((MP.keepT -= dt) < 0) { MP.keepT = 3; mpKeep(); }
  // 自分の声の大きさ（話しているか）
  if (MP.analyser && MP.micOn) {
    const a = new Uint8Array(MP.analyser.fftSize); MP.analyser.getByteTimeDomainData(a);
    let s = 0; for (const v of a) s += (v - 128) ** 2;
    MP.micLevel = Math.sqrt(s / a.length);
  } else MP.micLevel = 0;
  // 位置を送る
  MP.sendT -= dt;
  if (MP.sendT < 0 && MP.started && MP.cur.key) {
    MP.sendT = MP.open && !MP.near ? 1 : .1;               // 同じ階層にだれもいなければ、ゆっくり送る
    if (MP.open) owSendPos(); else mpSend({ t: 'p', x: mpRiding() ? -99 : +cam.x.toFixed(2), y: mpRiding() ? -99 : +mpPosY().toFixed(2), a: +cam.a.toFixed(2), k: MP.cur.key, s: MP.cur.seed, l: vlight.on ? 1 : 0, m: MP.micLevel > 6 ? 1 : 0, z: mpHigh() ? +(cam.h - world.eye).toFixed(2) : undefined, zn: mpZone(), b: noteBadge(), ...mpBody() });
  }
  // 他のプレイヤーを動かして描く
  radioTick(); const find = [];
  const rect = $('view').getBoundingClientRect(), sx = rect.width / W, sy = rect.height / H;
  const dirX = Math.cos(cam.a), dirY = Math.sin(cam.a), fov = Math.tan(settings.fov * Math.PI / 360) / cam.zoom, F = (W / 2) / fov;
  const plX = -dirY * fov, plY = dirX * fov, det = dirX * plY - plX * dirY;
  for (const p of MP.peers.values()) {
    // Level 110η・Level 18（思い出の中）・Level ! は一人ずつ別々の空間なので、ほかの人は見えない（声も届かない）
    const here = scene !== 'level110' && scene !== 'level18' && scene !== 'levelrun' && p.seen && p.key === MP.cur.key && p.seed === MP.cur.seed && scene !== 'title' && !mpRiding() && !(p.tx < -90) && p.zn === mpZone();
    const s = p.sprite;
    if (here && p.spriteWorld !== world) {
      if (p.spriteWorld) { const i = p.spriteWorld.sprites.indexOf(s); if (i >= 0) p.spriteWorld.sprites.splice(i, 1); }
      world.sprites.push(s); p.spriteWorld = world; p.x = p.tx; p.y = p.ty;
    } else if (!here && p.spriteWorld) {
      const i = p.spriteWorld.sprites.indexOf(s); if (i >= 0) p.spriteWorld.sprites.splice(i, 1);
      p.spriteWorld = null;
    }
    const k = Math.min(1, dt * 10);
    // 端で反対側へつながる階層（wrapP が一周の長さ）では、相手を自分にいちばん近い側に置く
    const wp = here && world.wrapP, near = (v, c) => wp ? v - Math.round((v - c) / wp) * wp : v, gx = near(p.tx, cam.x), gy = world.wrapQ ? p.ty - world.offY : near(p.ty, cam.y);
    if (wp) { p.x = near(p.x, gx); p.y = world.wrapQ ? gy + Math.max(-2, Math.min(2, p.y - gy)) : near(p.y, gy); }
    p.x += (gx - p.x) * k; p.y += (gy - p.y) * k;
    s.x = p.x; s.y = p.y; s.lit = p.light ? .5 : 0;
    if (mpHigh()) { s.z = here && p.tz !== undefined ? (s.z || p.tz) + (p.tz - (s.z || p.tz)) * k : 0; s.noShadow = true; } else if (s.noShadow) { s.z = 0; s.noShadow = false; }   // 空島は高さがばらばらなので、相手の高さも送る
    if (scene === 'expcity') s.z = cnDeck() ? CN.DECK : 0;   // 展望台の床は高い所にある
    if (here && scene === 'level206') { s.z = n6At(world.neon.hf, p.x, p.y); s.noShadow = true; }   // Level -206 は階段で床の高さが変わる
    // 声：同じ階層にいて、近いほど大きい。左右にも振り分ける
    const dx = p.x - cam.x, dy = p.y - cam.y; if (here) lookPeer(p, dt, dx, dy);
    const d = Math.hypot(dx, dy, mpHigh() ? (s.z || 0) - (cam.h - world.eye) : 0);
    if (p.audio) {
      const vol = here ? Math.max(0, Math.min(1, 1.25 - d / 12)) : 0;
      p.audio.gain.gain.setTargetAtTime(vol * 1.4, actx.currentTime, .08);
      let rel = Math.atan2(dy, dx) - cam.a; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      p.audio.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, Math.sin(rel) * 1.2)) * (d > .5 ? 1 : d * 2), actx.currentTime, .08);
    }
    radioPeer(p, here, d);
    // 名札：画面上の頭の位置に出す（壁の向こうなら出さない）
    let show = false;
    if (here && d < 16) {
      const depth = (dx * plY - plX * dy) / det;
      if (depth > .2) {
        const camX = (dirX * dy - dx * dirY) / det / depth, scrX = (camX + 1) * W / 2;
        const xi = Math.round(scrX);
        if (xi >= 0 && xi < W && depth < zbuf[xi] + .05) {
          const horizon = H / 2 + cam.pitch * RK, top = horizon + F * (cam.h - gestEye() - (s.z || 0)) / depth - F * s.h * (p.low ? .77 : 1) / depth;
          p.tag.style.transform = `translate(${(scrX * sx).toFixed(0)}px, ${(top * sy - 4).toFixed(0)}px) translate(-50%, -100%)`;
          p.tag.style.opacity = Math.max(.25, 1 - d / 16).toFixed(2);
          show = true;
        }
      }
    }
    const tagText = [p.badge ? '★ ' + tr(p.badge) : '', p.name + (p.air ? ' ((•))' : p.talk ? ' ◀))' : '')];
    tagText.forEach((t, i) => { const e = p.tag.children[i]; if (e.textContent !== t) e.textContent = t; });
    p.tag.style.display = show ? '' : 'none';
    if (here && !show && d > 1.5) { let rel = Math.atan2(dy, dx) - cam.a; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); find.push({ name: p.name, d, rel, dz: mpHigh() ? (s.z || 0) - (cam.h - world.eye) : 0, air: p.air }); }
  }
  findDraw(find);
}
