// ---------- サウンド（WebAudio で合成。カメラ内蔵マイクで拾った音のつもり） ----------
// bus：環境音をまとめる経路（内蔵マイク風の帯域制限つき）
let actx = null, master = null, bus = null, humGain = null, noiseBuf = null;
let micLPNode = null;   // 内蔵マイクの高音カット（Level 11.111η では音質がひどく落ちる）
function initAudio() {
  if (actx) return;
  actx = new (window.AudioContext || window.webkitAudioContext)();
  master = actx.createGain(); master.connect(actx.destination);
  // 内蔵マイクっぽく帯域を狭める
  const micHP = actx.createBiquadFilter(); micHP.type = 'highpass'; micHP.frequency.value = 90;
  const micLP = actx.createBiquadFilter(); micLP.type = 'lowpass'; micLP.frequency.value = 6500;
  micLPNode = micLP;
  bus = actx.createGain(); bus.connect(micHP); micHP.connect(micLP); micLP.connect(master);
  spaceInit();
  saveSettings();

  noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
  const wd = noiseBuf.getChannelData(0);
  for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;

  // 蛍光灯のハム音
  humGain = actx.createGain(); humGain.gain.value = .07;
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  const o1 = actx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 60;
  const o2 = actx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 120;
  const g2 = actx.createGain(); g2.gain.value = .6;
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(humGain); humGain.connect(bus);
  o1.start(); o2.start();
  // テープ走行モーターのかすかな唸り
  const o3 = actx.createOscillator(); o3.type = 'sine'; o3.frequency.value = 7800;
  const g3 = actx.createGain(); g3.gain.value = .003; o3.connect(g3); g3.connect(master); o3.start();
  // 部屋鳴り（ブラウンノイズ）
  const len = actx.sampleRate * 3, nb = actx.createBuffer(1, len, actx.sampleRate), d = nb.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  const ns = actx.createBufferSource(); ns.buffer = nb; ns.loop = true;
  const ng = actx.createGain(); ng.gain.value = .12; ns.connect(ng); ng.connect(bus); ns.start();
  // テープヒス
  const hs = actx.createBufferSource(); hs.buffer = noiseBuf; hs.loop = true;
  const hf = actx.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 4000;
  const hg = actx.createGain(); hg.gain.value = .012; hs.connect(hf); hf.connect(hg); hg.connect(master); hs.start();
  // 撮影者の息づかい（ゆっくり揺れるノイズ）
  const bs = actx.createBufferSource(); bs.buffer = noiseBuf; bs.loop = true;
  const bf = actx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 650; bf.Q.value = .8;
  const bg = actx.createGain(); bg.gain.value = .02;
  const lfo = actx.createOscillator(); lfo.frequency.value = .27;
  const lg = actx.createGain(); lg.gain.value = .02;
  lfo.connect(lg); lg.connect(bg.gain);
  bs.connect(bf); bf.connect(bg); bg.connect(bus); bs.start(); lfo.start();
}
// ノイズの一部を切り出して鳴らす
function noiseHit(dur, type, freq, q, vol, attack = .01) {
  if (!actx) return;
  const t = actx.currentTime;
  const s = actx.createBufferSource(); s.buffer = noiseBuf;
  const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = actx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfx);
  s.start(t, rnd() * 1.5, dur + .05);
}
// 湿ったカーペットを踏む足音
function footstep() {
  if (scene === 'level1' || scene === 'hub' || scene === 'level2' || scene === 'level3' || scene === 'level53' || scene === 'level20n' || scene === 'level201n') {
    // コンクリート：硬い足音が倉庫に反響する
    noiseHit(.09, 'bandpass', 1100 + rnd() * 400, 1.2, .22);
    noiseHit(.12, 'lowpass', 180, 1, .25);
    setTimeout(() => noiseHit(.25, 'bandpass', 900, 1, .06), 180);
  } else if (scene === 'level7') {
    l7Stroke();                                                      // 泳ぐ音
  } else if (scene === 'level8') {
    l8Step();                                                        // 岩の上・水の中
  } else if (scene === 'level9') {
    l9Step();                                                        // 濡れた路面・草・板の床
  } else if (scene === 'level10') {
    l10Step();                                                       // 麦・土の道・小屋の床
  } else if (scene === 'void') {
    return;                                                          // 足もとに、何も無い
  } else if (scene === 'level12') {
    l12Step();                                                       // 硬い、白い床
  } else if (scene === 'level13') {
    l13Step();                                                       // カーペット・台所の床・階段
  } else if (scene === 'level14') {
    l14Step();                                                       // 濡れた落ち葉
  } else if (scene === 'level14old') {
    l14oStep();                                                      // 砂利の散ったタイル・水たまり
  } else if (scene === 'level901n') {
    l901Step();                                                      // 床板・泥・水（フェーズごと）
  } else if (scene === 'level3008n') {
    l3Step();                                                        // コンクリート・木・絨毯
  } else if (scene === 'level4n') {
    l4nStep();
  } else if (scene === 'level5n') {
    l5nStep();
  } else if (scene === 'level420') {
    l420Step();
  } else if (scene === 'level394') {
    l394Step();                                                      // 花・荒れ地・小屋の床
  } else if (scene === 'level3999') {
    gcStep();                                                        // タイル・絨毯・プール
  } else if (scene === 'level421') {
    p421Stroke();                                                    // ボールをかき分ける音
  } else if (scene === 'levelm10000') {
    snStep();                                                        // すべる床・音を吸う深部
  } else if (scene === 'level72') {
    v72Step();                                                       // 草・タイル・水・砂
  } else if (scene === 'level107n') {
    c107Step();                                                      // クッキーを踏む音
  } else if (scene === 'levelfun') {
    pfStepSnd();                                                     // 薄いじゅうたん
  } else if (scene === 'gray') {
    grStep();                                                        // 落ち葉・雪・屋敷の床など（亜階層ごと）
  } else if (scene === 'level71') {
    v71Step();                                                       // 欠けた段・埃の積もった床
  } else if (scene === 'level01') {
    z01Step();                                                       // 赤いカーペット・ガラス・ダクト
  } else if (scene === 'level06n') {
    g6Step();                                                        // 灰の積もったカーペット
  } else if (scene === 'level188') {
    l188Step();                                                      // 石・苔・木の板・建物の床
  } else if (scene === 'downrooms') {
    dnStep();                                                        // 湿ったじゅうたん・古い床板。亜階層 3 では鳴らない
  } else if (scene === 'level61n') {
    bfStep();                                                        // 磨いた木の床
  } else if (scene === 'level43n') {
    n43Step();                                                       // ひびの入ったコンクリート・水たまり
  } else if (scene === 'level176') {
    y176Step();                                                      // アスファルト・鉄の階段
  } else if (scene === 'level263') {
    l63Step();                                                       // 土と砂利
  } else if (scene === 'levelbox') {
    lbStep();                                                        // 段ボールを敷いた固い床
  } else if (scene === 'levelrun') {
    runStep();                                                       // ビニルの床
  } else if (scene === 'fantasy') {
    fnStep();                                                        // 石畳・砂利・土・草
  } else if (scene === 'frontrooms') {
    frStep();                                                        // アスファルト
  } else if (scene === 'level333') {
    l33Step();                                                       // 厚いカーペット
  } else if (scene === 'level521') {
    l52Step();                                                       // カーペット・板・コンクリート
  } else if (scene === 'level334') {
    l34Step();                                                       // 粘るガムの床
  } else if (scene === 'levelm15') {
    m15Step();                                                       // 階とマスの床に合わせる
  } else if (scene === 'levelm1') {
    lm1Step();                                                       // 部屋ごとに床が違う（石・絨毯・タイル・鉄の段）
  } else if (scene === 'level64') {
    l64Step();                                                       // 磨かれた石の床
  } else if (scene === 'level63') {
    pg63Step();                                                       // 泥・鉄くず・格子の床・動く帯
  } else if (scene === 'level393') {
    l93Step();                                                       // 舗装・草・川原・浅い水
  } else if (scene === 'level162n') {
    noiseHit(.09, 'lowpass', 460 + Math.random() * 100, 1, .15);          // 黒い床
  } else if (scene === 'level399') {
    noiseHit(.1, 'lowpass', 520 + Math.random() * 120, 1, .16);          // 磨かれた床
  } else if (scene === 'levelfinal') {
    f807Step();                                                        // コンクリート
  } else if (scene === 'level178n') {
    r178Step();                                                       // 畳・板・砂利・水
  } else if (scene === 'level17n') {
    w17Step();                                                       // 落ち葉・石段・雪・ぬかるみ・小屋の床
  } else if (scene === 'level3645') {
    l36Step();                                                       // 落ち葉・小石・浅い水
  } else if (l0TunIn()) {
    l0TunStep();                                                     // Level 0 の、白いパネルの通路
  } else if (scene === 'expcity') {
    cnStep();
  } else if (scene === 'level18') {
    l18Step();                                                       // 思い出ごとの床
  } else if (scene === 'level17') {
    l17Step();                                                       // 鉄の床・客室の絨毯・水
  } else if (scene === 'level245') {
    l245Step();                                                      // 枯れ草・土・車道・雪・団地の床
  } else if (scene === 'level254') {
    l254Step();                                                      // コンクリートの廊下・階段の反響
  } else if (scene === 'level958') {
    s9Step();                                                        // 草・麦・土・川原の石
  } else if (scene === 'level14n') {
    l14nStep();
  } else if (scene === 'level8n') {
    l8nStep();                                                       // 通路の反響・木の床・岩
  } else if (scene === 'level206') {
    l206Step();                                                      // 浅い水・煉瓦の歩道・絨毯
  } else if (scene === 'level61') {
    l61Step();                                                       // 磨かれた床板・タイル
  } else if (scene === 'level336') {
    z6Step();                                                        // 石畳・落ち葉・山の岩
  } else if (scene === 'level338') {
    zhStep();                                                        // 磨かれた床
  } else if (scene === 'level382') {
    l382Step();                                                      // ホテルの絨毯・庭の草
  } else if (scene === 'level256') {
    l256Step();                                                      // 草・拠点の土
  } else if (scene === 'level22n') {
    l22nStep();                                                      // 遊園地の敷石・芝生
  } else if (scene === 'level37') {
    l37Step();                                                       // 水の中・濡れたタイル
  } else if (scene === 'level28') {
    l28Step();                                                       // 草・小道・石畳・嵐が石
  } else if (scene === 'level11') {
    l11Step();                                                       // 舗装・芝・地下街の床
  } else if (scene === 'level110') {
    noiseHit(.1, 'lowpass', 320, 1, .2);                         // 薄い絨毯の下の、鉄の床
  } else if (scene === 'manila') {
    noiseHit(.12, 'bandpass', 700 + rnd() * 200, 1.5, .2);       // フローリング
    noiseHit(.14, 'lowpass', 220, 1, .25);
  } else {
    noiseHit(.16, 'lowpass', 260 + rnd() * 120, 1, .35);          // 湿ったカーペット
    noiseHit(.22, 'bandpass', 1800 + rnd() * 800, 1.5, .05, .03);
  }
  if (rnd() < .15) rustle();
}
// カメラを握り直す衣擦れ
function rustle() { noiseHit(.35 + rnd() * .3, 'bandpass', 900 + rnd() * 900, .6, .07, .08); }

function blip(freq = 900, dur = .05, type = 'square', vol = .08) {
  if (!actx) return;
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
function staticBurst(dur = .4, vol = .25) {
  if (!actx) return;
  if (dur > .2) padRumble(vol * 1.6, vol * 2, Math.min(dur, .8));
  const len = actx.sampleRate * dur, b = actx.createBuffer(1, len, actx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = actx.createBufferSource(), g = actx.createGain(); g.gain.value = vol;
  s.buffer = b; s.connect(g); g.connect(master); s.start();
}

// ---------- 本編用の効果音 ----------
// 響きと方向（sfx・behindWall・soundFrom）は audio/space.js
// 獣の唸り声
function growl() {
  if (!actx) return;
  const t = actx.currentTime, dur = 1.6 + rnd() * 1.4, out = soundAny(380);
  padRumble(.12, .3, dur * .7);
  const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70 + rnd() * 30, t);
  o.frequency.linearRampToValueAtTime(48 + rnd() * 20, t + dur);
  const lfo = actx.createOscillator(); lfo.frequency.value = 9 + rnd() * 8;
  const lg = actx.createGain(); lg.gain.value = 18; lfo.connect(lg); lg.connect(o.frequency);
  const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .3);
  g.gain.linearRampToValueAtTime(.25, t + dur * .7); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(out); o.start(t); lfo.start(t); o.stop(t + dur + .1); lfo.stop(t + dur + .1);
}
// 遠くの人の叫び声
function scream() {
  if (!actx) return;
  const t = actx.currentTime, dur = 1 + rnd() * .8, out = soundAny(1400);
  padRumble(.15, .45, .5);
  const o = actx.createOscillator(); o.type = 'sawtooth';
  const f0 = 500 + rnd() * 300;
  o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 1.4, t + .25); o.frequency.linearRampToValueAtTime(f0 * .8, t + dur);
  const vib = actx.createOscillator(); vib.frequency.value = 6; const vg = actx.createGain(); vg.gain.value = 25;
  vib.connect(vg); vg.connect(o.frequency);
  const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 2;
  const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .1); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(bp); bp.connect(g); g.connect(out); o.start(t); vib.start(t); o.stop(t + dur + .1); vib.stop(t + dur + .1);
}
// 機械の音（規則的にガシャンと鳴る）
function machine() {
  if (!actx) return;
  const t = actx.currentTime, out = soundAny(700), n = 5 + (rnd() * 5 | 0);
  for (let k = 0; k < n; k++) {
    const s = actx.createBufferSource(); s.buffer = noiseBuf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260 + (k % 2) * 140; f.Q.value = 4;
    const g = actx.createGain(), tt = t + k * .42;
    g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.5, tt + .01); g.gain.exponentialRampToValueAtTime(.001, tt + .25);
    s.connect(f); f.connect(g); g.connect(out); s.start(tt, rnd(), .3);
  }
  const o = actx.createOscillator(); o.type = 'square'; o.frequency.value = 50;
  const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .3); g.gain.linearRampToValueAtTime(0, t + n * .42);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + n * .42 + .1);
}
// 壁に何かが頭を打ち付ける音
function thump(pan) {
  if (!actx) return;
  const t = actx.currentTime, out = behindWall(pan, 220);
  padRumble(.45, .1, .12);
  const o = actx.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + .15);
  const g = actx.createGain(); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .25);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + .3);
}
// 自分の心音
function heartbeat(vol = .25) {
  if (!actx) return;
  padRumble(vol * 1.4, 0, .09); setTimeout(() => padRumble(vol, 0, .08), 170);
  [0, .16].forEach((d, k) => {
    const t = actx.currentTime + d;
    const o = actx.createOscillator(); o.frequency.setValueAtTime(k ? 50 : 60, t); o.frequency.exponentialRampToValueAtTime(30, t + .12);
    const g = actx.createGain(); g.gain.setValueAtTime(vol * (k ? .7 : 1), t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + .2);
  });
}
// 水を飲む音
function gulp() {
  for (let k = 0; k < 3; k++) setTimeout(() => noiseHit(.18, 'bandpass', 380 + rnd() * 120, 3, .3, .02), k * 420);
}
// 落下：風を切る音 → 着地
function fallSound() {
  if (!actx) return;
  const t = actx.currentTime;
  const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .7;
  f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2500, t + 1.4);
  const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 1.45);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 1.5);
  setTimeout(() => { noiseHit(.5, 'lowpass', 160, 1, 1.2, .005); staticBurst(.6, .35); }, 1450);
}
// 階段を降りる足音（反響つき）
function stairStep(k) {
  noiseHit(.2, 'lowpass', 300 + k * 10, 1, .4);
  setTimeout(() => noiseHit(.3, 'lowpass', 260, 1, .12), 140);
}

// 天井から落ちる水滴（左右どこかで、反響つき）
function drip() {
  if (!actx) return;
  const t = actx.currentTime, p = soundAny(6000, 1);
  const vol = .03 + rnd() * .05;
  [0, .23, .46].forEach((d, k) => {
    const o = actx.createOscillator(), g = actx.createGain(), f0 = 1400 + rnd() * 900;
    o.frequency.setValueAtTime(f0, t + d); o.frequency.exponentialRampToValueAtTime(f0 * .45, t + d + .06);
    g.gain.setValueAtTime(vol * Math.pow(.35, k), t + d); g.gain.exponentialRampToValueAtTime(.0001, t + d + .08);
    o.connect(g); g.connect(p); o.start(t + d); o.stop(t + d + .1);
  });
}
// 暗闇の中、どこかを引きずるように歩く足音
function shuffleSteps() {
  if (!actx) return;
  const n = 4 + (rnd() * 4 | 0), out = soundAny(900);
  for (let k = 0; k < n; k++) {
    const t = actx.currentTime + k * (.5 + rnd() * .2);
    const s = actx.createBufferSource(); s.buffer = noiseBuf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500 + rnd() * 300; f.Q.value = 1;
    const g = actx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .35);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, rnd(), .4);
  }
}
