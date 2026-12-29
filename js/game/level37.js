// ---------- Level 37（Sublimity：Pool Rooms） ----------
// ・白いタイルと、ぬるい青緑の水がどこまでも続く。低い日の光が、窓から差し込んでいる。生き物も、敵もいない
// ・らせん階段を上りきると、また別の Pool Rooms に出る（上に、終わりは無い）
// ・入口：Level 7 の洞窟の奥（ほかは Level 30・Level 330＝どちらも未作成）
// ・出口：めったに無い長い廊下 → Level 4 ／ 小さなトンネル → Level 43（引き返してしまうこともある） ／ 色のちがう出口 → Level 330（どちらも、行き先を作ると現れる） ／ 「-206」と表示された扉 → Level -206
//        深部へ続く穴に潜ると、外れ落ちて Level 7 の上空へ
let level37 = null, l37 = null;

function enterLevel37(how) {
  const seed = levelSeed(), up = how === 'up'; level37 = buildLevel37(seed); const w = level37; world = w; scene = 'level37';
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l37 = { msg: up && l37 ? l37.msg : {}, floor: up && l37 ? l37.floor + 1 : 0, t: 0, walk: 0, dripT: 2, lapT: 1, px: 0, py: 0, busy: false, kind: '', feet: 0 };
  setLevelName('LEVEL 37'); saveProgress('level37');
  placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; L.feet = w.feet = p37Ground(w, cam.x, cam.y, 0); cam.h = L.feet + w.eye;
  l37Audio(); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition'; doGlitch(up ? .2 : .4); fadeTo(0, up ? 2.6 : 2.2, up ? '#f4f2e4' : '#000');
  setTimeout(() => { if (scene === 'level37' && l37 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。水の音と、塩素の匂い。' : up ? '上りきった先も、同じタイルのプールだった。……振り返ると、階段は、また上へ続いている。' : how === 'cave' ? '岩の壁が、いつの間にか白いタイルに変わっていた。……水が、ぬるい。' : '白いタイルの部屋に、ぬるい水が張ってある。……だれも、いない。';
  setTimeout(() => { if (scene === 'level37' && l37 === L) toast(msg, 6); }, 1900);
}
const l37Say = (id, s, sec = 5) => { if (l37.msg[id]) return false; l37.msg[id] = true; toast(s, sec); return true; };

// ---------- 音：水のゆれと、遠くで落ちるしずく（タイルに長く響く） ----------
let l37Snd = null;
function l37Audio() {
  if (!actx || l37Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(); return { g, f }; };
  const mk = actx.createBuffer(2, actx.sampleRate * 3.2, actx.sampleRate); for (let c = 0; c < 2; c++) { const d = mk.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2) * .5; }
  const cv = actx.createConvolver(); cv.buffer = mk; const g = actx.createGain(); g.gain.value = 0; cv.connect(g); g.connect(bus);
  l37Snd = { room: loop('lowpass', 150, 1), lap: loop('bandpass', 520, .8), echo: { g, input: cv } };
}
function l37Quiet() { if (l37Snd) for (const k in l37Snd) l37Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
function l37Drop(vol, far) {
  if (!actx || !l37Snd) return; const t = actx.currentTime, f0 = (far ? 620 : 900) + Math.random() * 700, o = actx.createOscillator(), g = actx.createGain(), p = actx.createStereoPanner ? actx.createStereoPanner() : null; o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.9, t + .05);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0004, t + .14); o.connect(g); if (p) { p.pan.value = Math.random() * 1.6 - .8; g.connect(p); p.connect(l37Snd.echo.input); if (!far) p.connect(bus); } else g.connect(l37Snd.echo.input); o.start(t); o.stop(t + .2);
}
function l37Splash(vol) {
  if (!actx || !l37Snd) return; const t = actx.currentTime; for (const [f, v, len] of [[480 + Math.random() * 160, vol, .34], [1700 + Math.random() * 900, vol * .3, .24]]) { const s = actx.createBufferSource(); s.buffer = noiseBuf; const b = actx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(f * 1.5, t + len); b.Q.value = 1; const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(b); b.connect(g); g.connect(bus); g.connect(l37Snd.echo.input); s.start(t, Math.random()); s.stop(t + len + .05); }
}
const l37Water = () => { const c = p37Cell(level37, cam.x, cam.y), wl = c.kind === 'pit' ? c.hole.wl : P37.WL; return wl - level37.feet; };
function l37Step() { const d = l37Water(); if (d > .02) { l37Splash(.1 + Math.min(.12, d * .5)); if (Math.random() < .3) l37Drop(.03); } else { noiseHit(.05, 'bandpass', 1500 + Math.random() * 500, 2, .1, .002); noiseHit(.08, 'lowpass', 420, 1, .24); if (l37Snd) l37Drop(.012, true); } }

function updateLevel37(dt) {
  if (!l37 || !level37) return; const w = level37, L = l37, c = p37Cell(w, cam.x, cam.y); w.t += dt; L.t += dt;
  if (!L.busy) { w.feet = p37Ground(w, cam.x, cam.y, w.feet); L.feet += (w.feet - L.feet) * (1 - Math.exp(-dt * 11)); if (!animFn) cam.h = L.feet + w.eye; }
  if (l37Snd) { const n = actx.currentTime, a = p37Amb(w, cam.x, cam.y); l37Snd.room.g.gain.setTargetAtTime(.1 + (1 - a) * .1, n, .5); l37Snd.lap.g.gain.setTargetAtTime(.018 + .014 * Math.sin(w.t * .9) * Math.sin(w.t * .37), n, .3); l37Snd.lap.f.frequency.setTargetAtTime(480 + 160 * Math.sin(w.t * .6), n, .3); l37Snd.echo.g.gain.setTargetAtTime(.9, n, .3); }
  if ((L.dripT -= dt) < 0) { L.dripT = 1.4 + Math.random() * 5; l37Drop(.05 + Math.random() * .05, Math.random() < .7); }
  if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; const dep = l37Water(); moveMul = dep > .02 ? Math.max(.62, .9 - dep * .7) : .95; w.amp = 1 + Math.min(.7, moved / Math.max(dt, .001) * .3);
  // ---- 気づき ----
  if (L.walk > 6) l37Say('warm', '水は、体温と同じくらいだ。どこまでが自分の足か、分からなくなる。', 5.5);
  if (L.walk > 26) l37Say('sun', '窓の外は、白くて何も見えない。日の光だけが、いつまでも同じ角度で差し込んでいる。', 6);
  if (L.walk > 60) l37Say('echo', '自分の立てた水音が、ずいぶん遅れて、遠くから返ってくる。', 5);
  if (p37Amb(w, cam.x, cam.y) < .12 && L.walk > 8) l37Say('dark', 'ここまでは、光が届かない。……黒い水の先に、丸い門が並んでいる。', 5);
  if (c.kind === 'pit') { l37Say('pit', '床に、大きな丸い穴が開いている。階段が、緑色の水の底へ続いている。', 5.5); if (dep > .15) l37Say('deep', '底が見えない。……ここから先は、潜るしかない。', 4); }
  if (c.kind === 'spiral' && w.feet > .5) l37Say('spiral', '上から、もっと明るい光が降りてくる。', 4);
  if (c.kind === 'hall') { const d = cam.x - c.x0; if (d > 2) l37Say('hall', '長い廊下だ。……ほかの場所とは、何かが違う。', 4.5); if (d > 21) l37Say('hall2', '水の匂いが薄れて、紙とカーペットの匂いがしてきた。', 4.5); if (d > 32.5) return l37Go('#fff', 1.6, () => enterLevel4('pool')); }
  // らせん階段の上へ
  if (c.kind === 'spiral' && w.feet > c.cz + .45) return l37Go('#f4f2e4', 1.2, () => enterLevel37('up'));
  setPrompt(useLabel());
}
function l37Go(col, sec, f) { const L = l37; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col); setTimeout(() => { if (scene === 'level37' && l37 === L) { moveMul = 1; f(); } }, sec * 1000 + 150); }

// ---------- 深部へ続く穴：潜ると、外れ落ちて Level 7 の空へ ----------
const l37CanDive = () => { if (scene !== 'level37' || !l37 || l37.busy) return false; const c = p37Cell(level37, cam.x, cam.y); return c.kind === 'pit' && l37Water() > .15; };
FLOOR_USE.push({ label: () => l37CanDive() ? '[E] 深いところへ潜る' : '', use: () => {
  const L = l37, c = p37Cell(level37, cam.x, cam.y), h0 = cam.h, x0 = cam.x, y0 = cam.y; L.busy = true; state = 'transition'; setPrompt(''); l37Splash(.4); toast('息を止めて、頭まで沈んだ。……階段は、どこまでも下へ続いている。', 4); let t = 0;
  animFn = dt => { t += dt; const q = Math.min(1, t / 1.5); cam.x = x0 + (c.cx - x0) * q * .8; cam.y = y0 + (c.cy - y0) * q * .8; cam.h = Math.max(c.hole.wl + .03, h0 - t * .3); cam.pitch += (-95 - cam.pitch) * dt * 1.5; }; fadeTo(1, 1.5, '#02201a');
  setTimeout(() => { if (scene === 'level37' && l37 === L) toast('どれだけ沈んだだろう。……ふいに、水の重さが消えた。底が、抜けている。', 4.5); }, 3600);
  setTimeout(() => { if (scene === 'level37' && l37 === L) { animFn = null; moveMul = 1; if (l20Has('Level 399') && Math.random() < .2) l20Go('Level 399', 'l37'); else if (l20Has('Level 178 η') && Math.random() < .2) l20Go('Level 178 η', 'l37'); else enterLevel7('sky'); } }, 6800);   // まれに、温泉へ
} });

// ---------- まだ無い階層への出口 ----------
function l37NotYet(name, text, back, sp) {
  const L = l37; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4); l37Splash(.2);
  setTimeout(() => { if (scene !== 'level37' || l37 !== L) return; const done = () => { if (scene !== 'level37' || l37 !== L) return; L.busy = false; cam.a = Math.atan2(sp.ny, sp.nx); cam.ta = cam.a; cam.pitch = 0; state = 'game'; fadeTo(0, 1.5); toast(back, 5); }; if (!name) return done(); l20Gate(name, text, done, 'l37'); }, 1600);
}
SPRITE_LABEL.l37tunnel = () => l37 && !l37.busy ? '[E] 小さなトンネルを進む' : '';
SPRITE_USE.l37tunnel = s => { if (Math.random() < .35) l37NotYet('', '', '腹ばいで進んだはずなのに、同じ部屋へ戻っていた。', s); else l37NotYet('Level 43', '腹ばいで、暗いトンネルを進む。タイルの継ぎ目が、だんだん数えられなくなる。', '後ろ向きに這って、元の部屋へ戻った。', s); };
SPRITE_LABEL.l37neon = () => l37 && !l37.busy ? '[E] 「-206」と表示された扉を開ける' : '';
SPRITE_USE.l37neon = () => { noiseHit(.5, 'bandpass', 420, 5, .2, .08); toast('下水網への扉らしい。……なのに、隙間から漏れてくるのは、きれいな色の光だ。', 4); l37Go('#000', 1.8, () => enterLevel206('l37')); };
SPRITE_LABEL.l37door = () => l37 && !l37.busy ? '[E] 暗い出口へ入る' : '';
SPRITE_USE.l37door = s => l37NotYet('Level 330', '出口の奥で、水の色が少しずつ変わっていく。', '引き返すと、同じプールの部屋だった。', s);
