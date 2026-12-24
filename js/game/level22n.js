// ---------- Level ??? η（見覚えのある遊園地。電車の運行表では Level -22 η） ----------
// ・空はいつも青い。着いた人は、ここに来たことがあると錯覚する。敵は出ない
// ・観覧車は実際に乗れる：普通＝景色だけ ／ 青＝数字の記憶が消える ／ 緑＝ここが現実だと思いこみ、家族の幻が見える（日付が変わると終わり） ／ 黄＝Level Fun ／ 赤＝血がにじむ ／ 紫＝紫の花が咲く
// ・コースターは無限に続く。頭が痛くなり、それでも乗り続けると意識が遠のく
// ・入口：Level 11 の遊園地の門・Level 18 の遊園地の切符売り場（ほかは Level 9223372036854775807・Level Fog η・Level 20η の電車）
// ・出口：水たまり → Level 37 ／ 行き先を作ると現れる：紫の花 → Level 512063 η ／ コースター → Level 200 η ／ 黄色の観覧車 → Level Fun
let level22n = null, l22n = null, pkNoNum = false;
const L22N = { GREEN: 120, RED: 50, OUT: 78 };   // 緑：日付が変わるまでの秒数 / 赤：血がにじむ秒数 / コースター：意識が途切れるまでの秒数

function enterLevel22n(how) {
  const seed = levelSeed(); level22n = buildLevel22n(seed); const w = level22n; world = w; scene = 'level22n';
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; l22nClear();
  const L = l22n = { msg: {}, t: 0, walk: 0, px: 0, py: 0, busy: false, green: 0, red: 0, blue: false, purple: false, tune: 0, note: 0, clack: 0, beat: 0 };
  setLevelName('LEVEL ??? η'); saveProgress('level22n'); placePlayer(w.spawn); cam.pitch = 84; L.px = cam.x; L.py = cam.y;
  l22nAudio(); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.6, '#cfe6ea');
  setTimeout(() => { if (l22nOn(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。だれもいない、青い空の遊園地。' : how === 'train' ? '電車を降りると、改札の先は遊園地だった。……振り返っても、もう駅は無い。' : how === 'l18' ? '門をくぐると、暗闇が消えた。……思い出の中と、同じ観覧車だ。大きさだけが、違う。' : how === 'city' ? '門をくぐると、街の音が消えた。……大きな観覧車が、ゆっくり回っている。' : '青い空。だれもいない遊園地で、大きな観覧車が、ゆっくり回っている。';
  setTimeout(() => { if (l22nOn(L)) toast(msg, 6); }, 1900);
  setTimeout(() => { if (l22nOn(L)) l22nSay('know', '……ここに、来たことがある。いつだったかは、思い出せない。', 6); }, 9500);
}
const l22nOn = L => scene === 'level22n' && l22n === L;
const l22nSay = (id, s, sec = 5) => { if (l22n.msg[id]) return false; l22n.msg[id] = true; toast(s, sec); return true; };

// ---------- 画面の効果（色のふち・数字・「現実」） ----------
let l22nFx = null;
function l22nTint(css, op) {
  if (!l22nFx) { l22nFx = document.createElement('div'); l22nFx.id = 'l22nfx'; $('screen').insertBefore(l22nFx, $('osd')); }
  if (css && l22nFx.dataset.k !== css) { l22nFx.dataset.k = css; l22nFx.className = css; } l22nFx.style.opacity = op;
}
function l22nClear() { pkNoNum = false; if (l22nFx) l22nFx.style.opacity = 0; $('screen').classList.remove('l22real'); }
function l22nQuiet() { if (l22nSnd) for (const k in l22nSnd) l22nSnd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); l22nClear(); }

// ---------- 音 ----------
let l22nSnd = null;
function l22nAudio() {
  if (!actx || l22nSnd) return; const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  l22nSnd = { wind: loop('lowpass', 240, .6), roll: loop('bandpass', 180, .9), rush: loop('bandpass', 900, .5) };
}
function l22nTone(f, dur, vol, type = 'sine') { if (!actx || vol < .0006) return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0003, t + dur); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .03); }
// 回転木馬のオルゴール（このゲームのために作った、三拍子の節）。少しだけ音が狂っている
const L22N_TUNE = [67, 0, 72, 76, 0, 74, 72, 0, 69, 67, 0, 0, 65, 0, 69, 74, 0, 72, 71, 0, 67, 72, 0, 0, 76, 0, 79, 77, 0, 74, 72, 0, 76, 74, 0, 0, 69, 0, 72, 71, 0, 74, 72, 0, 0, 0, 0, 0];
function l22nStep() { const w = level22n, k = w.pav[((cam.y * PK.K) & 1023) << 10 | (cam.x * PK.K) & 1023]; if (k > 128) { noiseHit(.07, 'bandpass', 1250 + Math.random() * 400, 1.3, .15); noiseHit(.1, 'lowpass', 200, 1, .22); } else { noiseHit(.17, 'bandpass', 2300 + Math.random() * 700, .7, .09, .03); noiseHit(.11, 'lowpass', 240, 1, .18); } }

// ---------- 毎フレーム ----------
function updateLevel22n(dt) {
  if (!l22n || !level22n) return; const w = level22n, L = l22n, P = PK.P; w.t += dt; L.t += dt;
  for (const o of w.wheels) o.rot += o.sp * dt;
  pkTrain(dt); if (w.ride) pkRiding(dt);
  // 端まで歩くと、また同じ遊園地に着く
  if (!w.ride) { const x = P + pkMod(cam.x, P), y = P + pkMod(cam.y, P); if (Math.abs(x - cam.x) > 1 || Math.abs(y - cam.y) > 1) { L.px += x - cam.x; L.py += y - cam.y; cam.x = x; cam.y = y; if (L.walk > 40) l22nSay('loop', '同じ観覧車が、また見えてきた。……まっすぐ歩いていたはずなのに。', 5.5); } if (!L.busy) cam.h = w.eye; }
  l22nEffects(dt); l22nMusic(dt);
  if (l22nSnd) { const n = actx.currentTime, r = w.ride, up = Math.min(1, Math.max(0, cam.h - 1) / 20), v = r && r.kind === 'coaster' && r.on ? Math.min(1, w.train.v / 8) : 0; l22nSnd.wind.g.gain.setTargetAtTime((.05 + .02 * Math.sin(w.t * .4) + up * .13), n, .4); l22nSnd.roll.g.gain.setTargetAtTime(v * .5, n, .12); l22nSnd.roll.f.frequency.setTargetAtTime(120 + v * 160, n, .15); l22nSnd.rush.g.gain.setTargetAtTime(v * v * .2, n, .15); }
  if (state !== 'game') return;
  if (w.ride) { setPrompt(pkRideLabel()); return; }
  const m = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += m; L.px = cam.x; L.py = cam.y; moveMul = L.red > 0 ? .82 : 1.12;
  if (L.walk > 16) l22nSay('who', 'あの観覧車に、だれかと一緒に乗った気がする。……だれとだったか。', 5.5);
  if (L.walk > 60) l22nSay('run', '乗り物はみんな動いているのに、係員も、客も、どこにもいない。', 5.5);
  // ---- 水たまり ----
  for (const u of w.puds) { const q = pkPud(u, cam.x, cam.y); if (q < 2.6) l22nSay('pud', '遠くからは水色に見えた水たまりが、近くで見ると、赤い。', 5); if (q < .62) return l22nSink(u); }
  setPrompt(useLabel());
}
function l22nMusic(dt) {
  const w = level22n, L = l22n; if ((L.tune -= dt) > 0) return; L.tune = .27; const P = PK.P, n = v => v - P * Math.round(v / P), d = Math.hypot(n(cam.x - w.horse.x), n(cam.y - w.horse.y), cam.h), k = L.note++ % L22N_TUNE.length, m = L22N_TUNE[k], v = .05 * Math.max(0, 1 - d / 42) ** 1.6;
  if (m) l22nTone(440 * Math.pow(2, (m + 12 - 69) / 12) * (1 + Math.sin(L.note * 1.7) * .006), .7, v, 'triangle'); if (k % 3 === 0) l22nTone(440 * Math.pow(2, ((k % 12 < 6 ? 48 : 43) + 12 - 69) / 12), .5, v * .6);
}

// ---------- 観覧車の効果 ----------
function l22nEffects(dt) {
  const w = level22n, L = l22n, go = state === 'game' || state === 'chat'; w.purple += ((L.purple ? 1 : 0) - w.purple) * (1 - Math.exp(-dt * .9)); let css = '', op = 0;
  if (L.red > 0) { if (go) L.red -= dt; css = 'red'; op = Math.min(1, L.red / 6) * (.72 + .16 * Math.sin(L.t * 3.2)); if ((L.beat -= dt) < 0) { L.beat = 1.15; heartbeat(.12); } if (L.red <= 0) toast('血は、いつの間にか止まっていた。……傷は、どこにも無い。', 4.5); }
  if (L.purple) { css = L.red > 0 && op > .5 ? 'red' : 'purple'; if (css === 'purple') op = w.purple; }
  if (L.green > 0) {
    css = 'real'; op = .5; if (go && !L.busy) L.green -= dt; w.clock = Math.max(.01, Math.min(120, L.green)); const g = L.green;
    if (w.folk) for (const p of w.folk) p.k = Math.min(1, p.k + dt * .4);
    if (g < 88) l22nSay('g1', '向こうで、だれかが手を振っている。……家族だ。みんな、待っていてくれた。', 6);
    if (g < 58) l22nSay('g2', 'もう帰ろう。……帰る？　ここが、家のそばの遊園地なのに。', 5.5);
    if (g < 34) l22nSay('g3', '広場の時計が、もうすぐ 12 時をさす。……今日は、もう終わりだ。', 5.5);
    if (g < 11 && (L.beat -= dt) < 0) { L.beat = 1; l22nTone(880, .12, .06, 'square'); }
    if (g <= 0) { if (cheat.god) l22nWake('時計は 12 時を過ぎた。……何も、起きなかった。'); else return l22nEnd(); }
  }
  if (w.ride && w.ride.kind === 'coaster' && w.ride.on) { const t = w.ride.t, k = Math.max(0, Math.min(1, (t - 14) / 40)), p = .5 + .5 * Math.sin(t * 2.6), z = Math.max(0, Math.min(1, (t - 44) / 32)); fxFilter = k > 0 ? `blur(${(k * p * 1.6 + z * 2.2).toFixed(2)}px) saturate(${(1 - z * .55).toFixed(2)}) ` : ''; if (z > 0) { css = 'faint'; op = z * (.7 + .3 * p); } }
  else if (fxFilter) fxFilter = '';
  if (css || l22nFx) l22nTint(css, op);
}
function l22nWake(text) { const w = level22n, L = l22n; L.green = 0; w.clock = 0; w.folk = null; $('screen').classList.remove('l22real'); doGlitch(.7); staticBurst(.4, .12); toast(text, 6); }
function l22nEnd() {
  const L = l22n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); for (let k = 0; k < 3; k++) setTimeout(() => { if (l22nOn(L)) for (const f of [262, 524, 786]) l22nTone(f, 2.4, .1); }, k * 900); fadeTo(1, 3, '#f4f4ee');
  setTimeout(() => {
    if (!l22nOn(L)) return; unlockMouse(); l22nClear(); showMsg('<div>SIGNAL LOST</div><div class="jp">日付が、変わった。<br>撮影者は、家に帰ったつもりのまま、二度と戻らなかった。</div><div class="k">PRESS ENTER</div>', () => { if (!MP.active) return backToTitle(); if (!l22nOn(L)) return; l22nLeaveRide(); L.busy = false; l22nWake('……気がつくと、門の前に立っていた。'); placePlayer(level22n.spawn); L.px = cam.x; L.py = cam.y; state = 'game'; fadeTo(0, 2); });
  }, 3300);
}
// 家族の幻：顔の無い、逆光の人影が 3 つ
function l22nFolk() {
  const w = level22n, P = PK.P, fig = (h, top, leg) => { const B = pkKit(), T = PKT, s = h / .58; for (const e of [-1, 1]) B.tube(e * .035 * s, 0, 0, .026 * s, .27 * s, .034 * s, 6, T.white, leg); B.tube(0, 0, .25 * s, .062 * s, .46 * s, .085 * s, 8, T.white, top); B.tube(0, 0, .46 * s, .085 * s, .485 * s, .03 * s, 8, T.white, top); B.bar([-.085 * s, 0, .45 * s], [-.1 * s, -.01, .25 * s], .018 * s, T.white, { col: top }); B.bar([.085 * s, 0, .45 * s], [.15 * s, -.02, .6 * s], .018 * s, T.white, { col: top }); B.tube(0, 0, .48 * s, .02 * s, .5 * s, .042 * s, 8, T.white, [92, 78, 70]); B.tube(0, 0, .5 * s, .042 * s, .55 * s, .046 * s, 8, T.white, [92, 78, 70]); B.tube(0, 0, .55 * s, .048 * s, .585 * s, .02 * s, 8, T.white, [52, 46, 46]); return B.Q; };
  w.folk = [[97.4, 103.2, .59, [84, 96, 120], [58, 58, 66]], [98.5, 103, .55, [156, 104, 100], [92, 84, 88]], [98, 103.7, .38, [170, 148, 84], [74, 84, 100]]].map(([x, y, h, a, b]) => ({ x: P + x, y: P + y, k: 0, q: fig(h, a, b) }));
}
const L22N_FX = {
  plain: L => l22nSay('plain', '前に乗った観覧車と、何も変わらない。……窓の外に、街が無いことのほかは。', 6),
  blue: L => { L.blue = pkNoNum = true; doGlitch(.3); toast('頭の中から、何かが抜け落ちた。……今、何時だ？　録画時刻の、読み方が分からない。', 6); },
  green: L => { L.green = L22N.GREEN; for (const k of ['g1', 'g2', 'g3']) L.msg[k] = false; $('screen').classList.add('l22real'); l22nFolk(); toast('……そうだ。今日は、家族と遊園地に来ていたんだった。', 6); },
  red: L => { L.red = L22N.RED; toast('指先が、ぬるりとした。……どこも切っていないのに、血がにじんでいる。', 5.5); },
  purple: L => { L.purple = true; toast('窓の外が、紫に染まっていく。……地面いっぱいに、紫色の花が咲いた。', 6); },
  yellow: () => toast('どこかから、陽気な笛の音がする。ゴンドラの壁に「安全なレベルに =)」と書いてある。', 6),
};

// ---------- 観覧車に乗る ----------
const pkDown = (o, i) => { const a = o.rot + i / o.N * 6.2832 + Math.PI / 2; return Math.atan2(Math.sin(a), Math.cos(a)); };   // いちばん下からの角度（近づいてくるあいだはマイナス）
const pkGond = (o, i) => { const a = o.rot + i / o.N * 6.2832; return { x: o.x + o.tx * Math.cos(a) * o.R, y: o.y + o.ty * Math.cos(a) * o.R, z: o.hub + Math.sin(a) * o.R }; };
const l22nFree = () => l22n && !l22n.busy && !level22n.ride;
SPRITE_LABEL.pkwheel = s => l22nFree() ? `[E] ${PK_JP[s.wheel.kind]}に乗る` : '';
SPRITE_USE.pkwheel = s => {
  if (!l22nFree()) return; const w = level22n, o = s.wheel; let i = 0; for (let k = 1; k < o.N; k++) if (Math.abs(pkDown(o, k)) < Math.abs(pkDown(o, i))) i = k;
  setPrompt(''); noiseHit(.3, 'bandpass', 640, 4, .2, .02); w.ride = { kind: 'wheel', o, i, t: 0, turn: 0, on: false, x: cam.x, y: cam.y, h: cam.h, p: cam.pitch, keep: w.sprites.filter(q => q.pk) }; w.sprites = w.sprites.filter(q => !q.pk);
};
function pkRiding(dt) {
  const w = level22n, r = w.ride, L = l22n; r.t += dt; moveMul = 0; if (r.kind === 'coaster') return pkCoasting(dt);
  const o = r.o, g = pkGond(o, r.i), k = Math.min(1, r.t / 1.3), e = k * k * (3 - 2 * k), sway = Math.sin(w.t * .9) * .01 * (r.on ? 1 : 0); cam.x = r.x + (g.x - r.x) * e; cam.y = r.y + (g.y - r.y) * e; cam.h = r.h + (g.z + o.gz + .6 + sway - r.h) * e; if (k < 1) cam.pitch = r.p * (1 - e); walkAmt = 0;
  if (!r.on && k === 1) { r.on = true; r.t = 1.3; noiseHit(.12, 'bandpass', 1500, 5, .14, .004); toast('扉が閉まり、ゴンドラが、ゆっくり上がっていく。', 3.5); }
  if (!r.on || L.busy) return; r.turn += o.sp * dt; if ((r.cr = (r.cr || 3) - dt) < 0) { r.cr = 3 + Math.random() * 5; noiseHit(.5, 'bandpass', 420 + Math.random() * 300, 14, .1, .15); }
  if (!r.fx && r.turn > .75) { r.fx = true; L22N_FX[o.kind](L); }
  if (o.kind === 'yellow' && r.turn > 2.1 && l20Has('Level Fun')) return l22nNotYet('Level Fun', 'てっぺんに近づくと、空に色とりどりの風船が見えた。だれかが、うれしそうに手招きしている。=)', '……目を開けると、黄色の観覧車の前に立っていた。', () => l22nLeaveRide(), '#f2d24a');
  if (r.turn > 2.6 && r.turn < 3.6) l22nSay('top-' + o.kind, o.big ? 'てっぺんだ。園内が、ぜんぶ見える。……その外側にも、同じ遊園地が並んでいる。' : 'いちばん高い所まで来た。遊園地の向こうに、また、同じ観覧車が見える。', 6);
}
const pkCanOff = () => { const r = level22n && level22n.ride; if (!r || !r.on || l22n.busy) return false; return r.kind === 'wheel' ? Math.abs(pkDown(r.o, r.i)) < .36 && (r.turn > 5.6 || r.turn < .3) : level22n.train.v < .25 && r.t > 2; };
const pkRideLabel = () => pkCanOff() ? '[E] 降りる' : '';
function l22nLeaveRide() {
  const w = level22n, r = w.ride; if (!r) return; w.ride = null; w.sprites.push(...r.keep.filter(s => !w.sprites.includes(s))); fxFilter = ''; moveMul = 1;
  if (r.kind === 'wheel') { cam.x = r.o.deck.x; cam.y = r.o.deck.y; cam.a = r.o.deck.a; } else { cam.x = PK.P + 112.5; cam.y = PK.P + 61.4; cam.a = Math.PI / 2; w.train.s = w.trk.st; w.train.v = 0; w.train.go = false; }
  cam.h = w.eye; cam.pitch = 0; l22n.px = cam.x; l22n.py = cam.y;
}
FLOOR_USE.push({ label: () => scene === 'level22n' && level22n.ride ? pkRideLabel() : '', use: () => { const r = level22n.ride; noiseHit(.2, 'bandpass', 900, 4, .16, .01); l22nLeaveRide(); toast(r.kind === 'coaster' ? '地面に降りた。……足もとが、まだ揺れている気がする。' : l22n.green > 0 ? '観覧車を降りた。……みんな、どこで待っているんだっけ。' : 'ゴンドラを降りた。', 4); } });

// ---------- コースター ----------
// 高さに合わせて速さが変わる。はじめの坂だけは、鎖でゆっくり引き上げられる
function pkTrain(dt) {
  const w = level22n, t = w.train, T = w.trk, L = T.len, r = w.ride && w.ride.kind === 'coaster' ? w.ride : null, s = pkMod(t.s, L), q = pkMod(s - T.st, L);
  if (!t.go) { t.v = 0; if (r ? r.on && !l22n.busy && (t.wait -= dt) < 0 : Math.hypot(cam.x - PK.P - 112, cam.y - PK.P - 60) > 34 && (t.wait -= dt) < 0) { t.go = true; t.gone = 0; } return; }
  // 乗っていない人が駅へ近づいたら、見えていない車両は駅で待っている
  if (!r && Math.hypot(cam.x - PK.P - 112, cam.y - PK.P - 60) < 30 && q > 30 && q < L - 45) { t.s = T.st - 14; t.gone = 99; }
  const p = pkOnTrack(T, t.s), left = L - q, lift = q > 16 && p.x > PK.P + 129 && p.x < PK.P + 162; let v = lift ? 2.5 : Math.sqrt(3 + 5.6 * Math.max(0, 9.9 - p.z)); if (q < 22 && !lift) v = Math.min(v, 2.4); if (t.gone > 20 && left < 15) v = Math.min(v, Math.sqrt(2 * 1.9 * Math.max(0, left)) + .12);
  t.v += Math.max(-7 * dt, Math.min(3.6 * dt, v - t.v)); t.s += t.v * dt; t.gone += t.v * dt; t.lift = lift; if (t.gone > 20 && (left < .06 || q < 5)) { t.s = T.st; t.v = 0; t.go = false; t.wait = r ? 6 : 12; }
}
SPRITE_LABEL.pkcoaster = () => !l22nFree() ? '' : level22n.train.go ? '……車両が戻ってくるのを待つ' : '[E] ジェットコースターに乗る';
SPRITE_USE.pkcoaster = () => {
  const w = level22n; if (!l22nFree() || w.train.go) return; setPrompt(''); noiseHit(.3, 'bandpass', 500, 4, .22, .02); w.train.wait = 2.2; w.ride = { kind: 'coaster', t: 0, on: false, x: cam.x, y: cam.y, h: cam.h, a: cam.a, p: cam.pitch, laps: 0, keep: w.sprites.filter(q => q.pk) }; w.sprites = w.sprites.filter(q => !q.pk);
};
function pkCoasting(dt) {
  const w = level22n, L = l22n, r = w.ride, t = w.train, o = pkOnTrack(w.trk, t.s), c = Math.cos(o.a), s = Math.sin(o.a), l = Math.hypot(1, o.g), k = Math.min(1, r.t / 1.1), e = k * k * (3 - 2 * k), up = .62, bx = -.3, X = o.x + c * (bx - up * o.g) / l, Y = o.y + s * (bx - up * o.g) / l, Z = o.z + (up + bx * o.g) / l, sh = Math.min(1, t.v / 8); walkAmt = 0;
  if (k < 1) { let d = o.a - r.a; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.x = r.x + (X - r.x) * e; cam.y = r.y + (Y - r.y) * e; cam.h = r.h + (Z - r.h) * e; cam.a = r.a + d * e; cam.pitch = r.p * (1 - e); r.la = o.a; r.lg = 0; return; }
  if (!r.on) { r.on = true; r.t = 1.1; noiseHit(.15, 'bandpass', 1300, 5, .2, .004); toast('安全バーが下りた。……だれも、動かしていないのに。', 4); }
  let da = o.a - r.la; da = Math.atan2(Math.sin(da), Math.cos(da)); cam.a += da; r.la = o.a; const g = o.g * 175; cam.pitch += g - r.lg; r.lg = g; cam.x = X; cam.y = Y; cam.h = Z + (Math.random() - .5) * .02 * sh; cam.x = PK.P + pkMod(cam.x, PK.P); L.px = cam.x; L.py = cam.y;
  if (L.busy) return; if (t.lift && (L.clack -= dt) < 0) { L.clack = .2; noiseHit(.05, 'bandpass', 1900, 6, .16, .002); noiseHit(.07, 'lowpass', 300, 2, .2); } else if (!t.lift && t.v > 2 && (L.clack -= dt) < 0) { L.clack = 1.3 / t.v; noiseHit(.05, 'lowpass', 420, 2, .22 * sh); }
  if (!t.go && r.was) { r.laps++; if (r.laps === 1) toast('駅に、戻ってきた。……線路は、まだ先へ続いている。降りるなら、今だ。', 5.5); } r.was = t.go;
  if (!l20Has('Level 200 η')) return;
  if (r.t > 16) l22nSay('head', '頭が、痛い。こめかみの奥で、何かが脈を打っている。', 5); if (r.t > 46) l22nSay('head2', '同じ観覧車が、何度も通りすぎていく。……どこまで行っても、終わりが無い。', 5.5); if (r.t > 62) l22nSay('head3', '意識が、遠のいていく。……指に、力が入らない。', 5);
  if (r.t > L22N.OUT) l22nNotYet('Level 200 η', '最後に覚えているのは、レールの音だけだった。……座席の感触が、いつの間にか消えている。', '気がつくと、駅のホームに座っていた。', () => { l22nLeaveRide(); for (const m of ['head', 'head2', 'head3']) L.msg[m] = false; });
}

// ---------- 出口 ----------
function l22nSink(u) {
  const L = l22n; L.busy = true; state = 'transition'; setPrompt(''); let t = 0; const h = cam.h, x = cam.x, y = cam.y; noiseHit(.7, 'bandpass', 620, 1, .3, .04); toast('底が、無い。……赤い水が、すぐに青緑へ変わっていく。', 4);
  animFn = dt => { t += dt; const k = Math.min(1, t / 1.2); cam.x = x + (u.x - x) * k; cam.y = y + (u.y - y) * k; cam.h = Math.max(.05, h - t * .4); cam.pitch += (-60 - cam.pitch) * dt * 2; }; setTimeout(() => { if (l22nOn(L)) fadeTo(1, 1, '#0c4a48'); }, 500);
  setTimeout(() => { if (l22nOn(L)) { animFn = null; moveMul = 1; fxFilter = ''; enterLevel37('puddle'); } }, 1900);
}
function l22nNotYet(name, text, back, put, col = '#000') {
  const L = l22n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.5, col);
  setTimeout(() => { if (!l22nOn(L)) return; l20Gate(name, text, () => { if (!l22nOn(L)) return; if (put) put(); L.busy = false; state = 'game'; fadeTo(0, 1.6, col); toast(back, 5); }, 'l22n', l22nClear); }, 1700);
}
function l22nBloom() { if (scene !== 'level22n' || !l22n || !l22n.purple || !l22nFree() || !l20Has('Level 512063 η')) return null; let r = null, b = 1.1; const fx = Math.cos(cam.a), fy = Math.sin(cam.a); pkFlowers(level22n, (x, y, g, h, key) => { const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy); if (d < b && (dx * fx + dy * fy) / (d || 1) > .1) { b = d; r = key; } }); return r; }
FLOOR_USE.push({ label: () => l22nBloom() ? '[E] 紫色の花を摘む' : '', use: () => { const k = l22nBloom(); if (!k) return; level22n.picked.add(k); rustle(); l22nNotYet('Level 512063 η', '茎を折ると、甘い匂いがした。……花びらが一枚ずつほどけて、視界を紫で埋めていく。', '花は、手の中から消えていた。元の遊園地に立っている。', () => { l22n.purple = false; }, '#5a2f86'); } });

// ---------- 調べられる物 ----------
SPRITE_LABEL.pkclock = () => l22n && l22n.green > 0 ? '[E] 時計を見上げる' : '[E] 時計塔を見る';
SPRITE_USE.pkclock = () => { if (l22n.green > 0) return l22nWake('この時計は、ずっと止まっていたはずだ。……思い出した。ここは、現実じゃない。'); toast(l22n.blue ? '文字盤に、何か並んでいる。……読み方が、分からない。' : '12 時の少し手前で、針が止まっている。秒針は、はじめから無い。', 5); };
SPRITE_LABEL.pkbench = '[E] ベンチに座って休む';
SPRITE_USE.pkbench = () => { rustle(); toast(l22n.green > 0 ? 'お弁当を広げた日も、この席だった。……そんな日が、あっただろうか。' : pick(['少し休んだ。空の色は、いつまでたっても変わらない。', 'ベンチは、ほんのり温かい。ついさっきまで、だれかが座っていたように。']), 5); };
const L22N_LOOK = {
  ticket: ['券売所をのぞく', '券は一枚だけ残っていた。日付の所に、自分の生まれた町の名前が書いてある。'], stall: ['売店を見る', '紙コップが並んでいる。中身は、まだ冷たい。……値段の札は、裏返しになっている。'], horse: ['メリーゴーラウンドを見る', '木馬が、ゆっくり上下している。白い馬の鞍に、小さな手の跡が付いていた。'],
  cup: ['コーヒーカップを見る', 'だれも乗っていないカップが、くるくる回っている。……ひとつだけ、逆に回るのがあった。'], chair: ['空中ブランコを見上げる', '空の座席が、輪になって飛んでいる。鎖のきしむ音だけが、降ってくる。'], slide: ['すべり台にさわる', 'すべる所だけが、ぴかぴかに磨かれている。……子どもの頃、ここで転んだ。たぶん。'], swing: ['ブランコを止めてみる', '手を離すと、片方だけが、また揺れはじめた。'],
};
SPRITE_LABEL.pklook = s => '[E] ' + L22N_LOOK[s.k][0]; SPRITE_USE.pklook = s => { rustle(); toast(L22N_LOOK[s.k][1], 5.5); };
