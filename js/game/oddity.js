// ---------- まれに起きる異変 ----------
// 歩いていると、8〜20 分に 1 度くらい、説明のつかないことが起きる。敵は出ない。体力も減らない
// ・足すときは ODD に 1 つ書く。in: 屋内だけ　calm: 逃げたり戦ったりする階層（ODD_BUSY）では起こさない　run(方角)
// ・部屋のマルチプレイでは、部屋主が起こして、みんなに同じものを送る。公開ワールドでは、ひとりずつ別
// ・明かりは oddLight() を、描く直前に lightLevel へ掛ける（main.js）。階層の側の値は変えない
const ODDS = { t: 420 + Math.random() * 420, dark: 0, len: 1, stamp: 0, rec: 0, last: '', said: new Set() };
const ODD_NO = new Set(['title', 'level72', 'levelm10000', 'leveltag', 'level17n', 'level178n', 'levelfinal', 'level399', 'level162n', 'manila', 'level28', 'level12', 'levelrun', 'frontrooms', 'void', 'level254', 'fantasy', 'downrooms', 'level1005', 'level111']);   // 物語や、静けさが大事な所
const ODD_BUSY = new Set(['level43n', 'level01', 'level71', 'gray', 'levelfun', 'level1', 'level3', 'level5', 'level6', 'level7', 'level8', 'level14old', 'level263', 'level3008n', 'level333', 'level334', 'level256', 'level107n', 'level420', 'level53']);
const oddLater = (ms, f) => { const s = scene; setTimeout(() => { if (scene === s && state !== 'title') f(); }, ms); };
const oddSay = (id, text) => { if (ODDS.said.has(id)) return; ODDS.said.add(id); toast(text, 5); };
function oddNoise(ang, dur, type, freq, q, vol, attack = .01, cut = 900) {
  if (!actx) return; const t = actx.currentTime, s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(soundFrom(ang, cut, dur + 1)); s.start(t, Math.random()); s.stop(t + dur + .05);
}
function oddTone(ang, freqs, dur, vol, type = 'sine', cut = 900) {
  if (!actx) return; const t = actx.currentTime, g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur); g.connect(soundFrom(ang, cut, dur + 1));
  for (const f of freqs) { const o = actx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + .02); }
}
const ODD = {
  dark: { in: 1, calm: 1, run() {
    ODDS.len = ODDS.dark = 6 + Math.random() * 4; noiseHit(.12, 'lowpass', 180, 1.2, .5, .002); blip(70, .3, 'square', .04); cap('明かりの落ちる音'); oddLater(1200, () => oddSay('dark', '……明かりが、一斉に消えた。'));
    oddLater((ODDS.len - .5) * 1000, () => { noiseHit(.08, 'highpass', 2400, 1, .2, .002); cap('明かりのつく音'); });
  } },
  phone: { in: 1, run(a) {
    const n = 3 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) oddLater(i * 3000, () => { cap('遠くの電話の音', a); for (let k = 0; k < 14; k++) oddLater(k * 70, () => oddTone(a, k & 1 ? [1180, 1420] : [980, 1240], .06, .05, 'triangle', 1500)); });
    oddLater(n * 3000 - 1500, () => { oddNoise(a, .08, 'bandpass', 1300, 3, .3, .002, 1400); cap('受話器を取る音', a); oddSay('phone', '……遠くで電話が鳴って、だれかが、取った。'); });
  } },
  knock: { in: 1, run(a) {
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) oddLater(r * 2600 + k * 340, () => { oddNoise(a, .16, 'bandpass', 260, 3, .9, .003, 700); if (!k) cap('壁の中から、叩く音', a); });
    oddLater(5200, () => oddSay('knock', '……壁の中から、3 回。もう一度、3 回。'));
  } },
  chime: { in: 1, run(a) {
    [659, 523, 587, 392].forEach((f, k) => oddLater(k * 620, () => oddTone(a, [f, f * 2.01], .9, .035, 'sine', 1300))); cap('放送のチャイム', a);
    oddLater(3000, () => { oddNoise(a, 3.4, 'bandpass', 1100, 1.4, .07, .3, 1500); cap('放送の、息を吸う音', a); }); oddLater(6800, () => { oddNoise(a, .1, 'bandpass', 900, 3, .2, .002, 1400); oddSay('chime', '……放送のチャイムが鳴った。だれも、何も言わずに、切れた。'); });
  } },
  door: { in: 1, run(a) {
    oddNoise(a, 1.5, 'bandpass', 420, 12, .3, .5, 1100); cap('扉のきしむ音', a); oddLater(1900, () => { oddNoise(a, .5, 'lowpass', 170, 1.2, 1, .004, 600); cap('遠くの扉の閉まる音', a); });
  } },
  stamp: { run() { ODDS.stamp = 9; doGlitch(.25); oddLater(5000, () => oddSay('stamp', '……画面の日付が、違う。')); } },
  rec: { run() { ODDS.rec = 6; blip(700, .06, 'square', .03); cap('録画の止まる音'); oddLater(3200, () => oddSay('rec', '……触っていないのに、録画が止まっている。')); oddLater(6000, () => { blip(1100, .06, 'square', .03); cap('録画の始まる音'); }); } },
};
const oddOk = k => { const o = ODD[k]; return o && state === 'game' && !ODD_NO.has(scene) && !animFn && (!o.in || !spaceOut(world)) && (!o.calm || !ODD_BUSY.has(scene) && lightLevel > .7) && !(k === 'rec' && scene === 'level338'); };
function oddRun(k, a, sent) {
  if (!settings.odd || !oddOk(k)) return false; ODDS.last = k; ODD[k].run(a);
  if (!sent && MP.active && !MP.open) mpSend({ t: 'odd', k, a }); return true;
}
function oddTick(dt) {
  if (state === 'pause' && !MP.active) return; if (ODDS.dark > 0) ODDS.dark -= dt; if (ODDS.stamp > 0) ODDS.stamp -= dt;
  if (ODDS.rec > 0) { ODDS.rec -= dt; document.body.classList.toggle('oddrec', ODDS.rec > 0 && scene !== 'title'); }
  if (state !== 'game' || !settings.odd || MP.active && !MP.open && !MP.isHost || ODD_NO.has(scene)) return;
  if ((ODDS.t -= dt) > 0) return; const list = Object.keys(ODD).filter(k => k !== ODDS.last && oddOk(k)); if (!list.length) { ODDS.t = 30; return; }
  ODDS.t = 480 + Math.random() * 720; oddRun(list[Math.random() * list.length | 0], cam.a + (Math.random() < .5 ? -1 : 1) * (.7 + Math.random() * 1.9));
}
// 明かりの落ち方：はじめと終わりだけ、少しちらつく（酔い対策では、なめらかに）
function oddLight() {
  if (ODDS.dark <= 0 || ODD_NO.has(scene)) return 1; const t = ODDS.len - ODDS.dark, e = ODDS.dark; if (settings.calm) return Math.max(.07, Math.min(1, Math.max(1 - t / 1.2, 1 - e / 1.2)));
  return t < .35 ? (t * 9 % 1 < .5 ? .15 : .7) : e < .5 ? (e * 8 % 1 < .5 ? .8 : .12) : .07;
}
const oddDate = () => ODDS.stamp > 0 ? `${ODDS.stamp % 1 < .06 ? '&nbsp;' : 'OCT.03.1974'}<br>AM 0:00:00` : '';   // updateOSD から
