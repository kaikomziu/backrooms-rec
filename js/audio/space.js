// ---------- 音の空間：部屋の響きと、物音の方向 ----------
// ・足音・物音・水滴などは bus に直接つながず sfx に入れる。sfx から bus へそのまま送る分と、響き（コンボルバー 2 本）を通す分に分かれる
// ・響き：周りの壁までの距離を少しずつ測り、狭い所は短く、広い所は長く響かせる。壁や床の柔らかさは SPACE_WET で決める
// ・方向：soundFrom(角度, こもり) が返す所につなぐと、鳴っているあいだに振り向いても、音はもとの場所に残る
// ・設定の「音の響きと方向」が OFF のときは、どちらも使わない。LDM では、長い響きと、耳の形の計算（HRTF）を省く
let sfx = null;
const SPACE = { small: null, large: null, d: new Array(12).fill(4), i: 0, size: .3, wet: 0, t: 0, src: [] };
// 響きの強さ（書いていない階層は 1。屋外は響かないが、ここに書いた階層は屋内とみなす）。じゅうたんや布の多い所は小さく、水場・洞窟・石は大きく
const SPACE_WET = { levelm27n: .4, levelm100n: .4, level966p11n: .4, level4635n: .4, level1250n: .4, levelerooms: .4, levelfog: .4, levelpancake: .4, level980n: .4, level906n: .4, level775n: .4, level695n: .4, level685n: .4, level616n: .4, level570n: .4, level568n: .4, level555n: .4, level545n: .4, level522n: .4, level386n: .4, level295n: .4, level195n: .4, level167n: .4, level158n: .4, level55n: .4, level40n: .4, level33n: .4, level135p1n: .4, level429n: .4, level221n: .4, level149n: .4, level07: .4, level066: .4, level001: .4, level25n: .4, level320n: .4, level825n: .4, level860n: .4, level160n: .4, level46: .4, level0002f: .4, level0m1f: .4, level00f: .4, level27: .4, level05w: .4, level02w: .4, level01w: .4, level098: .4, level08: .4, level041: .4, level011: .4, levelm01n: .4, levelm0n: .4, level091n: .4, level089n: .4, level07n: .4, level066n: .4, level043n: .4, level04n: .4, level012n: .4, level00n: .4, level001n: .4, level68n: .4, level612n: .4, level204n: .4, level399n: .4, level232n: .4, level600n: .4, level128n: .4, level226n: .4, level90n: .4, levelm1a: .4, level264n: .4, level75n: .4, level670n: .4, levelm14n: .4, level142: .4, level375n: .4, level810n: .4, level560n: .4, level1165n: .4, level294n: .4, level252n: .4, level140n: .4, level450: .4, level494n: .4, level46n: .4, level52: .4, level194n: .4, levelm111n: .4, level137n: .4, level774n: .4, level22cn: .4, level80n: .4, level750n: .4, level109n: .4, level999n: .4, level629n: .4, level364n: .4, level117n: .4, level97n: .4, level19n: .4, level543n: .4, level27n: .4, levelelightn: .4, level888n: .4, level500n: .4, level338n: .4, level31n: .4, level2x07n: .4, level665n: .4, level258n: .4, level676n: .4, level49n: .4, level696n: .4, level23x3n: .4, level693n: .4, level1x2n: .4, level424n: .4, level203n: .4, level478n: .4, level995n: .4, level340n: .4, level21n: .4, level10n: .4, level7n: .4, level99n: .4, level47n: .4, level101n: .4, level50n: .4, level45n: .4, level26n: .4, level44n: .4, level113n: .4, level28n: .4, level73n: .4, level57n: .4, level111n: .4, level24n: .4, level18n: .4, level11n: .4, levelm178n: .4, level77x2n: .4, level196n: .4, levelm999n: .4, level36n: .4, level666n: .4, level421x1n: .4, level7701n: .4, levelm25n: .4, level20x2n: .4, level1x1n: .4, level1x5n: .4, level35n: .4, level48n: .4, level41n: .4, level2n: .4, level771n: .4, level339n: .4, level100n: .4, levelm2n: .4, level1n: .4, level1781n: .4, level15n: .4, level4848: .4, level353n: .4, level42n: .4, level61x: .4, level30n: .4, level118: .4, level77n: .4, level56n: .4, level330: .4, level93n: .4, level335n: .4, level4201n: .4, levelm3n: .4, level1216n: .4, level4049n: .4, level231n: .4, level16n: .4, level723n: .4, level3n: .4, level66n: .4, level569n: .4, level69n: .4, level23n: .4, level200n: .4, level13n: .4, level9n: .4, level519n: .4, level966n: .4, level6n: .4, levelm753n: .9, level162n: .4, level399: .4, levelfinal: .4, level178n: .4, level17n: .4, leveltag: .4, levelm10000: 1.3, level72: .4, downrooms: .4, level0: .35, manila: .25, level02: .45, level03: .5, level06n: .6, level01: .6, levelfun: .45, level71: 1.3, level1005: .35, level111: .3, level4: .35, level5: .4, level13: .4, level61: .3, level382: .35, level18: .3, level63: .5, level421: .4, level3999: .5, levelbox: .25, level3008n: .9, level4n: .6, level338: 1.1, level110: .5,
  level14old: .8, level22n: .08, hub: 1.2, level1: 1.1, level2: 1.1, level8: 1.6, level8n: 1.5, level206: 1.6, level37: 1.6, level7: .9, level28: .8, level17: 1.2, level53: 1.2, level20n: .5, level201n: 1.3, level12: 1.3, level188: .8 };
const spaceOut = w => w.isVoid || w.suburb || w.forest || w.sky256 || (w.noCeil || w.sky || w.field || w.city && !w.under) && !w.pool && !w.singular && !w.cave && !w.tube && !w.neon;   // 屋外：響かない

function spaceIR(sec, dull, early) {
  const n = actx.sampleRate * sec | 0, b = actx.createBuffer(2, n, actx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let lp = 0;
    for (let i = 0; i < n; i++) { const t = i / n, k = dull + (1 - dull) * t * .8; lp += (Math.random() * 2 - 1 - lp) * (1 - k); d[i] = lp * Math.exp(-6.2 * t) * Math.min(1, i / (actx.sampleRate * .004)); }   // 後ろほど、高い音から消えていく
    for (const e of early) { const i = (e * (c ? 1.07 : 1) * actx.sampleRate) | 0; if (i < n) d[i] += .5 * (1 - e / sec); }
  }
  return b;
}
// initAudio から呼ぶ
function spaceInit() {
  sfx = actx.createGain(); sfx.connect(bus);
  const mk = buf => { const c = actx.createConvolver(), g = actx.createGain(); c.buffer = buf; g.gain.value = 0; c.connect(g); g.connect(bus); return { c, g, on: false }; };
  SPACE.small = mk(spaceIR(.45, .35, [.007, .013, .021, .034])); SPACE.large = mk(spaceIR(2.4, .45, [.031, .053, .083, .127, .19]));
}
// 使わない響きは線を外して、計算させない
function spaceGain(o, v) {
  const on = v > .004; if (on !== o.on) { o.on = on; if (on) sfx.connect(o.c); else setTimeout(() => { if (!o.on) try { sfx.disconnect(o.c); } catch (e) { /* もう外れている */ } }, 600); }
  o.g.gain.setTargetAtTime(on ? v : 0, actx.currentTime, .25);
}
function spaceTick(dt) {
  if (!sfx || !world) return;
  // 1 フレームに 1 方向だけ、壁までの距離を測る
  const S = SPACE, w = world, a = S.i / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), out = !(scene in SPACE_WET) && spaceOut(w), hit = w.open ? (x, y) => blockedAt(x, y) : solid;
  if (settings.space) {
    let d = .4; if (!out) while (d < 18 && !hit(cam.x + c * d, cam.y + s * d)) d += d < 4 ? .4 : .8;
    S.d[S.i] = d; S.i = (S.i + 1) % 12;
  }
  if ((S.t -= dt) < 0) {
    S.t = .25; const m = S.d.reduce((x, y) => x + y, 0) / 12; S.size = Math.max(0, Math.min(1, (m - 1.2) / 8));
    const wet = !settings.space || scene === 'title' ? 0 : out ? .04 : SPACE_WET[scene] ?? 1, big = settings.ldm ? 0 : S.size; S.wet = wet;
    spaceGain(S.small, wet * (1 - big * .75) * .55); spaceGain(S.large, wet * big * .75);
  }
  // 鳴っている音の向きを、いまの体の向きに合わせて直す
  if (S.src.length) { const now = actx.currentTime; S.src = S.src.filter(o => now < o.until); for (const o of S.src) spacePlace(o, .04); }
}
function spacePlace(o, tc) {
  const r = o.ang - cam.a, sn = Math.sin(r), cs = Math.cos(r), t = actx.currentTime, set = (p, v) => tc ? p.setTargetAtTime(v, t, tc) : p.setValueAtTime(v, t);
  if (o.p.positionX) { set(o.p.positionX, sn); set(o.p.positionZ, -cs); } else if (o.p.pan) set(o.p.pan, sn * .9);
  set(o.f.frequency, o.cut * (cs < 0 ? 1 + cs * .45 : 1));                             // うしろの音は、少しこもる
}
// ang：音のする方角（階層の中の向き。cam.a と同じ数え方）
function soundFrom(ang, cutoff = 500, sec = 9) {
  const f = actx.createBiquadFilter(); f.type = 'lowpass'; let p;
  if (settings.space && !settings.ldm) { p = actx.createPanner(); p.panningModel = 'HRTF'; p.rolloffFactor = 0; if (!p.positionX) p = null; }
  if (!p) p = actx.createStereoPanner();
  const o = { f, p, ang, cut: cutoff, until: actx.currentTime + sec }; spacePlace(o, 0); f.connect(p); p.connect(sfx);
  if (settings.space) { SPACE.src.push(o); if (SPACE.src.length > 24) SPACE.src.shift(); }
  return f;
}
const soundAny = (cutoff, sec) => soundFrom(rnd() * Math.PI * 2, cutoff, sec);          // どこか遠く（方角はまかせる）
// 壁の向こうから聞こえる音。pan は左右（-1〜1）。前後も分かるときは、正面から測った角度 rel を渡す
function behindWall(pan = 0, cutoff = 500, rel) { return soundFrom(cam.a + (rel ?? Math.asin(Math.max(-1, Math.min(1, pan)))), cutoff); }

// ほかの人の足音（look.js から）。離れるほど小さく、壁があるとこもる
function spaceStep(dx, dy) {
  const d = Math.hypot(dx, dy); if (!actx || d > 11 || d < .3) return;
  let wall = false; for (let k = .1; k < 1 && !wall; k += .5 / Math.max(d, .5)) wall = !world.open && solid(cam.x + dx * k, cam.y + dy * k);
  const out = soundFrom(Math.atan2(dy, dx), wall ? 420 : 2600, 1), s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), t = actx.currentTime;
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 480 + Math.random() * 260; f.Q.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3 * (1 - d / 11) ** 1.5, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .13);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.5, .16);
}
