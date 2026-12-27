// ---------- TH3 SH4DY GR3Y（陰りゆく灰） ----------
// ・Level 71 の「変な扉」の先。8 つの亜階層を順に落ちていき、最後は結末になる（ほかの階層への出口は無い）
//   zero 0Zero（密林の小屋）→ one 1One（屋敷）→ two 2Two（雪の森）→ three 3three（時計の海）→ four 4Four（川の街）→ lost L0ST H0P3 → far 2 F4R → end TH3 3ND → 結末
//   時計の海では、ふつうに進む時計は 2Two へ戻り、針が逆に回る時計だけが 4Four へ進む
// ・亜階層ごとの処理は GR_UP（毎フレーム）と GR_IN（着いたとき）に登録する。ここには共通の土台と 0Zero・1One、続きは js/game/gray2.js と gray3.js
// ・着いた亜階層は、いつもの記録とは別に覚えておき（GR_SAVE）、REWIND でそこから始まる
// ・色は無い。例外は、最後の炎だけ
let gray = null, grL = null;
const GR_SAVE = 'brrec-gray', GR_UP = {}, GR_IN = {}, GR_BUILD = {};
const grOn = (L, sub) => scene === 'gray' && grL === L && (!sub || L.sub === sub), grOk = sub => scene === 'gray' && grL && !grL.busy && state === 'game' && (!sub || grL.sub === sub);
const grSay = (id, s, sec = 5) => { const L = grL; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + .8; toast(s, sec); return true; };
const grTell = (s, sec = 4.5) => { grL.quiet = grL.t + sec + .6; toast(s, sec); };
const GR_TITLE = { zero: '0ZERO', one: '1ONE', two: '2TWO', three: '3THREE', four: '4FOUR', lost: 'L0ST H0P3', far: '2 F4R', end: 'TH3 3ND' };

function enterGray(how) {
  const seed = levelSeed(); scene = 'gray'; let sub = 'zero'; if (how === 'rewind') sub = localStorage.getItem(GR_SAVE) || 'zero'; else if (/^dev:/.test(how || '')) sub = how.slice(4); if (!GR_SUB.includes(sub)) sub = 'zero';
  setLevelName(GR_NAME); saveProgress('gray'); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4); grEnter(sub, how, seed);
}
// 亜階層に入る。seed は 1 つのまま（マルチでは、同じ亜階層にいる人どうしが同じ地形になる）
function grEnter(sub, how, seed = gray.seed, keep = {}) {
  const w = GR_BUILD[sub](seed); gray = w; world = w; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; setPrompt(''); grText(''); talkAbort();
  const L = grL = { sub, how, t: 0, msg: {}, quiet: 0, busy: false, hp: 1, hitT: 0, beat: 0, px: 0, py: 0, sp: 0, walk: 0, amb: 3, radio: 35 + Math.random() * 40, h: w.eye, ...keep };
  if (!(typeof MP !== 'undefined' && MP.active)) localStorage.setItem(GR_SAVE, sub); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; if (GR_IN[sub]) GR_IN[sub](L, w); grNearUse(w);
  state = 'transition'; doGlitch(.4); fadeTo(0, sub === 'lost' ? .5 : 1.6); setTimeout(() => { if (grOn(L) && state === 'transition' && !L.busy) state = 'game'; }, 800);
}
// 次の亜階層へ。画面を暗くして（明るくして）から、世界を入れかえる
function grGo(sub, text, col = '#000', sec = 1.4, keep) {
  const L = grL; if (L.busy) return; L.busy = true; if (state === 'game' || state === 'talk') state = 'transition'; setPrompt(''); if (text) toast(text, 4.5); fadeTo(1, sec, col); const seed = gray.seed;
  setTimeout(() => { if (grOn(L)) grEnter(sub, L.sub, seed, keep); }, sec * 1000 + (text ? 1500 : 500));
}
function grClean() { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.zoom = cam.tzoom = 1; cam.pitch = 0; grText(''); }
function grDead(text) {
  const L = grL; if (L.dead || L.busy) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1); staticBurst(.7, .28); noiseHit(.8, 'lowpass', 160, 1, .7, .01); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.max(Math.min(.1, h0), h0 - t * .4); }; fadeTo(1, 1.1);
  setTimeout(() => { if (!grOn(L)) return; grClean(); unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => { if (!MP.active) return backToTitle(); const sub = L.sub, s = gray.seed; grEnter(sub, 'rewind', s); }); }, 1900);
}
// 傷つく。返り値：もう動けない
function grHurt(v, text, end) { const L = grL; if (L.hitT > 0 || cheat.god) return false; L.hitT = 1.6; L.hp -= v; doGlitch(.6); staticBurst(.2, .16); noiseHit(.22, 'lowpass', 260, 1, .6, .004); if (L.hp <= 0) { grDead(end); return true; } if (text) grTell(text, 3); return false; }

// 画面いっぱいの文字（終わりのほうの亜階層）。flip：上下が逆
let grTextEl = null;
function grText(s, o = {}) {
  if (!grTextEl) { if (!s) return; grTextEl = document.createElement('div'); grTextEl.id = 'grtext'; $('toast').parentNode.appendChild(grTextEl); }
  const e = grTextEl; clearTimeout(e.tm); if (!s) { e.className = ''; e.textContent = ''; return; } e.className = 'show' + (o.flip ? ' flip' : '') + (o.big ? ' big' : ''); e.innerHTML = ''; [...s].forEach((c, i) => { if (c === '\n') return e.appendChild(document.createElement('br')); const p = document.createElement('span'); p.textContent = c; p.style.animationDelay = `${i * .045}s, ${-(i * 37 % 100) / 40}s`; e.appendChild(p); }); if (o.sec) e.tm = setTimeout(() => { e.classList.add('out'); e.tm = setTimeout(() => grText(''), 1500); }, o.sec * 1000);
}

// ================= 毎フレーム =================
function updateGray(dt) {
  const L = grL, w = gray; if (!L || !w) return; L.t += dt; const S = w.shady; S.inv = Math.max(0, S.inv - dt); if (S.out) grWrap(L, w); grNearUse(w); if (GR_UP[L.sub].any) GR_UP[L.sub].any(dt, L, w); if (state !== 'game' || L.busy) return;
  const mv = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += mv; L.sp += (mv / Math.max(dt, .001) - L.sp) * Math.min(1, dt * 6); L.px = cam.x; L.py = cam.y; L.hitT -= dt; L.hp = Math.min(1, L.hp + dt * .016); fxFilter = L.hp < .8 ? `brightness(${(.6 + L.hp * .5).toFixed(2)})` : '';
  grRadio(dt, L); if (GR_UP[L.sub].run(dt, L, w) || !grOn(L)) return; if (state === 'game' && !L.busy) setPrompt(useLabel());
}
// 一周する地形：カメラを真ん中の 1 周ぶんの中に保つ。動く物は、描くときにいちばん近い写しになる
function grWrap(L, w) { const P = GR.P; for (const k of ['x', 'y']) { let d = 0; if (cam[k] < P) d = P; else if (cam[k] >= P * 2) d = -P; if (d) { cam[k] += d; L['p' + k] += d; } } }
function grNearUse(w) { for (const s of w.shady.use || []) { s.x = grNear(s.X, cam.x); s.y = grNear(s.Y, cam.y); } if (w.shady.use) w.sprites = w.sprites.filter(s => s.X === undefined).concat(w.shady.use.filter(s => !s.gone && Math.abs(s.x - cam.x) < 3 && Math.abs(s.y - cam.y) < 3)); }   // 一緒に遊ぶ人の姿（X を持たない）は残す
const grD = (o, fx = cam.x, fy = cam.y) => { const dx = grNear(o.x, fx) - fx, dy = grNear(o.y, fy) - fy; return [dx, dy, Math.hypot(dx, dy) || .001]; };

// 無線：Level 71 とは、ここのどこにいても話せる
const GR_RADIO = { zero: ['……こちら、Level 71。……聞こえるか。その小屋の時計を、信じろ', '……泥と、枝だ。前の人は、星を描いて、落ちていった'], one: ['……その家の主に、話は通じない。……扉は、壊すしかない', '……触るな。家具の形が、合っていない'], two: ['……太陽が近すぎる。日陰か、冷えた天幕を探せ', '……羽のある人たちに、「地下室」の話をするな'], three: ['……時計が見えるか。針の向きを、よく見ろ', '……小さい時計の、文字盤の前には出るな'], four: ['……欲しがる者には、渡してしまえ。服でも、何でもいい', '……遠くに見える背の高いものには、近づくな'], lost: ['……聞こ……るか。……だれも、助けに……け……'], far: [], end: [] };
function grRadio(dt, L) { const l = GR_RADIO[L.sub]; if ((L.radio -= dt) > 0 || !l.length) return; if (L.quiet > L.t) { L.radio = 2; return; } L.radio = 80 + Math.random() * 50; L.rn = (L.rn ?? -1) + 1; if (L.rn >= l.length) return; noiseHit(.5, 'bandpass', 1900, 2, .1, .01); setTimeout(() => { if (grOn(L)) { noiseHit(3.4, 'bandpass', 1500, 1.4, .035, .1); blip(1250, .05, 'square', .02); } }, 380); grTell('無線：「' + l[L.rn] + '」', 6); }
function grStep() {
  const s = grL.sub, L = grL; if (s === 'three') return; if (s === 'zero' || s === 'four') { const wet = L.wet; if (wet) { noiseHit(.22, 'bandpass', 700 + Math.random() * 300, 1, .22, .02); noiseHit(.3, 'highpass', 2600, 1, .05, .05); return; } if (s === 'zero') { noiseHit(.12, 'bandpass', 1500 + Math.random() * 900, .8, .11, .01); noiseHit(.1, 'lowpass', 200, 1, .2); return; } noiseHit(.07, 'bandpass', 900, 1.2, .13, .003); noiseHit(.1, 'lowpass', 210, 1, .2); return; }
  if (s === 'two') { noiseHit(.16, 'bandpass', 2100 + Math.random() * 700, 1.1, .12, .02); noiseHit(.12, 'lowpass', 260, 1, .14); return; } if (s === 'one') { noiseHit(.09, 'lowpass', 300, 2, .3, .004); if (Math.random() < .16) noiseHit(.3, 'bandpass', 520 + Math.random() * 300, 12, .07, .05); return; }
  if (s === 'end') { noiseHit(.2, 'bandpass', 500, 1, .16, .01); return; } noiseHit(.09, 'bandpass', 600, 3, .16, .003); noiseHit(.5, 'bandpass', 420, 6, .05, .02);
}

// ================= 0Zero =================
GR_BUILD.zero = grZero;
GR_IN.zero = (L, w) => { L.clock = 42600 + Math.random() * 100; L.nextHowl = 0; L.half = '昼'; const O = L.beast = { x: 0, y: 0, a: 0, ph: 0, st: 'off', t: 0, hidden: true }, S = w.shady, o = L.bo = { x: 0, y: 0, r: 1.2, far: 26, hidden: true, dyn: () => grBeast(O) }; S.objs.push(o); cam.pitch = 0;
  setTimeout(() => { if (grOn(L, 'zero') && !L.busy) grTell(L.how === 'rewind' ? '……テープはここから続いている。トタンの小屋の中だ。' : '扉は、もう無い。……トタンの小屋の中に立っている。何もかも、白と黒だけだ。', 6); }, 1500); };
// 時計は本物の速さ。12 時になると、昼と夜が、何の前ぶれもなく入れ替わる
function gr0Flip(L, w) { const S = w.shady; S.night = !S.night; S.sky = S.skies[S.night ? 1 : 0]; S.amb = S.night ? .34 : GR0.day; w.lightBoost = S.night ? 2.8 : 1; S.skyK = S.night ? 1 : 2.2; S.inv = settings.calm ? 0 : .16; const M = S.mats[1]; M.v = S.night ? 9 : 26; M.sky = S.night ? 14 : 60; M.glint = S.night ? 0 : 520; w.fog = S.night ? [2, 2, 2] : [30, 30, 30]; noiseHit(.09, 'highpass', 1200, 1, .4, .002); blip(60, .8, 'sine', .25); L.quiet = 0; L.dark = 0; if (S.night) { grTell('昼が、消えた。……まばたきより早く、夜になっている。', 5); L.howl = 45 + Math.random() * 40; } }
GR_UP.zero = {
  any(dt, L, w) { const S = w.shady, D = S.door, b = L.clock; L.clock += dt; if (b < 43200 && L.clock >= 43200) { L.clock -= 43200; gr0Flip(L, w); } D.a += ((D.open ? 1 : 0) - D.a) * Math.min(1, dt * 5); D.rect.off = D.open; const k = performance.now() * .012 | 0; S.gl0.forEach((o, i) => { o.hidden = l2Hash(i, k >> 4) > .32 || (k + i & 3) === 0; const f = o.t.q[0]; f.U = [l2Hash(k, i), 0, l2Hash(k, i) + 1, 0, l2Hash(k, i) + 1, 1, l2Hash(k, i), 1]; }); },
  run(dt, L, w) {
    const S = w.shady, X = grMod(cam.x), Y = grMod(cam.y), rv = Y - gr0River(X), inHut = L.inHut = Math.abs(X - GR0.X) < GR0.hw && Math.abs(Y - GR0.Y) < GR0.hd; L.wet = Math.abs(rv) < 1.15; moveMul = L.wet ? .62 : 1; const s = S.spring; s.X = X; s.Y = gr0River(X) - Math.sign(rv || 1) * -.9; if (Math.abs(rv) > 3) s.X = -50;
    if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 3; const d = Math.abs(rv); if (actx && d < 16) { const o = soundFrom(rv > 0 ? -Math.PI / 2 : Math.PI / 2, 1700, 6), t = actx.currentTime, n = actx.createBufferSource(), g = actx.createGain(); n.buffer = noiseBuf; n.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09 * (1 - d / 17), t + 1.5); g.gain.linearRampToValueAtTime(0, t + 5.4); n.connect(g); g.connect(o); n.start(t); n.stop(t + 5.5); } noiseHit(4, 'highpass', 3000, .5, .014, 1.6); }
    if (S.night) { if (!L.nap) { L.nap = 1; } if (L.wet && grHurt(.16, '水が、粘つく。……足の皮が、焼けるようだ。', '重く粘つく水に、足を取られた。<br>……灰色の映像では、それが何の色だったのかは、分からない。')) return true; if (gr0Beast(dt, L, w)) return true; }
    if (L.t > 9 && !inHut) grSay('out', '見渡すかぎりの密林だ。……木と木のすき間が、ときどき、砂嵐のように乱れる。', 5); if (L.t > 30 && !S.night && 43200 - L.clock < 180) grSay('soon', '小屋の時計は、もうすぐ 12 時だったはずだ。……何が起きるのだろう。', 5);
    if (!inHut && L.walk > 14) grSay('riv', '水の音がする。……小屋の扉の、向いているほうだ。', 5); if (L.stick && S.muds.some(m => grD(m)[2] < 5)) grSay('md', '川べりの泥が、広く平らになっている。……枝の先が、よく沈みそうだ。', 5); return false;
  } };
// 夜の生き物：手足の長い、四つ足の黒いもの。戦えない。小屋の扉を閉めていれば、入ってこない
function gr0Beast(dt, L, w) {
  const O = L.beast, S = w.shady; O.t += dt; L.bo.x = grMod(O.x); L.bo.y = grMod(O.y); L.bo.hidden = O.st === 'off';
  if (O.st === 'off') { if ((L.howl -= dt) < 0) { O.st = 'come'; O.t = 0; const a = Math.random() * 6.283; O.x = cam.x + Math.cos(a) * 46; O.y = cam.y + Math.sin(a) * 46; gr0Howl(a); L.quiet = 0; grTell('遠吠えが、密林を渡ってきた。……こちらに、気付いている。', 4.5); } return false; }
  const [dx, dy, d] = grD(O), X = O.x + dx, a = Math.atan2(-dy, -dx), safe = L.inHut && S.door.a < .3, sp = O.t < 60 ? 1.45 : 2.05; const near = { x: cam.x + dx, y: cam.y + dy };
  const want = safe && d < 2.6 ? a + 1.57 : a; O.a = z01Turn(O.a, want, dt * 4); const v = safe && d < 1.9 ? 0 : sp; let nx = near.x + Math.cos(O.a) * v * dt, ny = near.y + Math.sin(O.a) * v * dt; const HX = grNear(GR0.X, nx), HY = grNear(GR0.Y, ny); if (Math.abs(nx - HX) < GR0.hw + .45 && Math.abs(ny - HY) < GR0.hd + .45 && !(L.inHut && !safe)) { nx = near.x; ny = near.y; O.a += dt * 3; } O.x = nx; O.y = ny; O.ph += v * dt * 6;
  if ((L.beat -= dt) < 0) { L.beat = Math.min(1.4, .36 + d * .05); if (d < 22) heartbeat(.26); if (d < 14) { const o = actx && soundFrom(Math.atan2(dy, dx), 700, 2); if (o) z01Breath(o, .3 * (1 - d / 15)); } } if (d < 9) grSay('bs', '木のあいだを、背の高い、黒いものが来る。……四つ足だ。', 4);
  if (safe) { if ((L.scr = (L.scr ?? 2) - dt) < 0 && d < 4) { L.scr = 4 + Math.random() * 5; noiseHit(.5, 'bandpass', 2300, 5, .2, .03); setTimeout(() => grOn(L) && noiseHit(.12, 'lowpass', 160, 1, .5, .004), 500); grSay('sc', 'トタンの壁を、長い爪がなでていく。……扉が閉まっているあいだは、入ってこないらしい。', 5); } return false; }
  if (d < .62 && !cheat.god) { grDead('黒い手足が、木のあいだから伸びた。<br>……テープには、枝の折れる音だけが、長く残っている。'); return true; } return false;
}
function gr0Howl(a) { if (!actx) return; const t = actx.currentTime, o = soundFrom(a, 1100, 6), g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .7); g.gain.linearRampToValueAtTime(.2, t + 2); g.gain.linearRampToValueAtTime(0, t + 3.6); for (const m of [1, 1.503, 2.02]) { const s = actx.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(130 * m, t); s.frequency.linearRampToValueAtTime(260 * m, t + 1); s.frequency.linearRampToValueAtTime(170 * m, t + 3.6); s.connect(g); s.start(t); s.stop(t + 3.7); } g.connect(o); }
// 手足の長い獣。背中が高く、頭は低い
function grBeast(O) {
  const T = grTex(), B = grKit({ lo: .5, hi: .9 }), V = B.col(110), c = Math.cos(O.a), s = Math.sin(O.a), P = (f, l, z) => [c * f - s * l, s * f + c * l, z], ph = O.ph, sw = Math.sin(performance.now() * .002) * .02;
  B.tube([P(-.42, 0, .62), P(-.2, 0, .86 + sw), P(.12, 0, .92 + sw), P(.36, 0, .78), P(.6, 0, .56 + sw)], .085, T.hair, V, 8, .12); B.lathe(P(.56, 0, .56 + sw), [c * .86, s * .86, -.5], [[.03, 0], [.075, .06], [.06, .16], [.028, .3], [0, .33]], T.hair, V, 8); for (const e of [-1, 1]) { const p = P(.67, e * .045, .56 + sw); B.lathe(p, [c, s, 0], [[.011, 0], [.009, .008], [0, .011]], T.white, B.col(200), 6, [1.1, 1.1, 1.1]); }
  [[-.36, 1, 0], [-.36, -1, 3.1], [.26, 1, 3.1], [.26, -1, 0]].forEach(([f, e, o]) => { const q = Math.sin(ph + o), u = Math.max(0, Math.cos(ph + o)) * .16; B.tube([P(f, e * .07, .8), P(f - .12 + q * .12, e * .2, .52 + u), P(f + .08 + q * .26, e * .17, .2 + u), P(f + .02 + q * .32, e * .17, .02 + u * .7)], .032, T.hair, V, 6, .05); for (let k = -1; k < 2; k++) B.tube([P(f + .02 + q * .32, e * .17, .02 + u * .7), P(f + .15 + q * .32, e * .17 + k * .045, .012 + u * .6)], .009, T.hair, V, 4); }); return B.Q;
}
SPRITE_LABEL.grdoor0 = () => grOk('zero') ? `[E] 扉を${gray.shady.door.open ? '閉める' : '開ける'}` : '';
SPRITE_USE.grdoor0 = () => { const D = gray.shady.door; if (!grOk('zero')) return; D.open = !D.open; noiseHit(.4, 'bandpass', 640, 7, .22, .04); noiseHit(.1, 'highpass', 2200, 1, .12, .01); if (D.open) { grSay('sign', '扉の外に、木の板が打ちつけてある。……「0zero」。', 5); } };
SPRITE_LABEL.grclock0 = () => grOk('zero') ? '[E] 時計を見る' : '';
SPRITE_USE.grclock0 = () => { if (!grOk('zero')) return; const s = grL.clock, h = Math.floor(s / 3600) || 12, m = Math.floor(s % 3600 / 60); blip(1700, .02, 'square', .02); grTell(`${gray.shady.night ? '夜' : '昼'}の ${h} 時 ${m} 分。……針は、本物の時間と同じ速さで進んでいる。${gray.shady.night ? '\n数字と針だけが、暗闇で光っている。' : ''}`, 5); };
SPRITE_LABEL.grbook0 = () => grOk('zero') ? '[E] 机の手帳を読む' : '';
SPRITE_USE.grbook0 = () => { const L = grL; if (!grOk('zero')) return; rustle(); L.pg = (L.pg ?? -1) + 1; grTell(['「時計が 12 時を指すと、昼と夜が入れ替わる。前ぶれは無い。昼は何もいない。夜は、外にいてはいけない」', '「湧き水と川は、昼のうちに飲むこと。夜の水には、触れるな」', '「出口は、下にしか無い。木の枝で、川べりの泥に、星を描く。五本の線を、つなげて描くこと」'][L.pg % 3], 7); };
SPRITE_LABEL.grbox0 = s => grOk('zero') && !s.n ? '[E] 缶の中を調べる' : '';
SPRITE_USE.grbox0 = s => { if (!grOk('zero') || s.n) return; s.n = 1; addBattery(1); rustle(); grTell('布に包まれた、新しい電池だ。ライトの電池を、入れ替えた。', 4); };
SPRITE_LABEL.grstick = s => grOk('zero') && !grL.stick && !s.o.hidden ? '[E] 落ちている枝を拾う' : '';
SPRITE_USE.grstick = s => { if (!grOk('zero') || grL.stick) return; grL.stick = 1; s.o.hidden = true; s.gone = true; noiseHit(.12, 'bandpass', 1100, 3, .2, .004); grTell('まっすぐで、先のとがった枝だ。……泥になら、線が引けそうだ。', 4); };
SPRITE_LABEL.grwater = () => grOk('zero') && Math.abs(grMod(cam.y) - gr0River(grMod(cam.x))) < 1.9 ? '[E] 川の水を飲む' : '';
SPRITE_USE.grwater = () => { if (!grOk('zero')) return; if (gray.shady.night) { grHurt(.3, 'どろりとして、鉄の臭いがする。……吐き出した。口の中が、しびれる。', '飲みこんだものが、喉の奥で固まっていった。'); return; } noiseHit(.5, 'bandpass', 900, 2, .16, .06); grL.hp = 1; grTell('冷たくて、かすかに甘い。……アーモンドウォーターだ。', 4); };
SPRITE_LABEL.grmud = () => { const L = grL; if (!grOk('zero') || L.draw) return ''; return L.stick ? `[E] 枝で、泥に星を描く（${L.star || 0}/5）` : '[E] 泥を調べる'; };
SPRITE_USE.grmud = s => {
  const L = grL, S = gray.shady; if (!grOk('zero') || L.draw) return; if (!L.stick) { noiseHit(.2, 'lowpass', 500, 1, .16, .02); return grTell('なめらかな泥だ。指で書いた古い線が、いくつも残っている。……枝か何かが要る。', 4.5); } if (L.starAt && L.starAt !== s.m) { L.star = 0; S.star = null; } L.starAt = s.m; L.star = (L.star || 0) + 1;
  // 星の 5 本の線：1 本ずつ引く
  if (!S.star) { S.star = { n: 0, k: 0 }; const T = grTex(), o = { x: grMod(s.m.x), y: grMod(s.m.y), r: 1.2, far: 16, dyn: () => { const A = S.star, Q = []; if (!A) return Q; const v = k => { const a = -1.57 + k * 2.5133; return [Math.cos(a) * .72, Math.sin(a) * .72]; }; for (let k = 0; k < A.n; k++) { const p = v(k), q = v(k + 1), f = k === A.n - 1 ? A.k : 1, x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f, l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * .028, ny = (q[0] - p[0]) / l * .028; Q.push({ P: [p[0] + nx, p[1] + ny, .004, x + nx, y + ny, .004, x - nx, y - ny, .004, p[0] - nx, p[1] - ny, .004], U: GR_U, L: Array(12).fill(A.hole ? 2.4 : .12), nx: 0, ny: 0, nz: 1, tex: A.hole ? T.white : T.black, cr: 1, cg: 1, cb: 1, two: true, em: !!A.hole }); } if (A.hole) for (let k = 0; k < 14; k++) { const a = k * .4488, b = a + .4488, r = A.hole; Q.push({ P: [0, 0, .006, Math.cos(a) * r, Math.sin(a) * r, .006, Math.cos(b) * r, Math.sin(b) * r, .006, 0, 0, .006], U: GR_U, L: Array(12).fill(0), nx: 0, ny: 0, nz: 1, tex: T.black, cr: 1, cg: 1, cb: 1, two: true, em: true }); } return Q; } }; S.objs.push(o); }
  const A = S.star; A.n = L.star; A.k = 0; L.draw = 1; noiseHit(.9, 'bandpass', 480, 1.4, .2, .1); const iv = setInterval(() => { if (!grOn(L, 'zero')) return clearInterval(iv); A.k = Math.min(1, A.k + .05); if (A.k < 1) return; clearInterval(iv); L.draw = 0; if (L.star === 5) gr0Fall(L, A, s.m); else if (L.star === 1) grTell('泥に、深い線が 1 本。……下で、何かが身じろぎした。', 3.4); }, 40);
};
function gr0Fall(L, A, m) {
  L.busy = true; state = 'transition'; setPrompt(''); blip(48, 2.4, 'sine', .3); noiseHit(2, 'lowpass', 120, 1, .5, .3); toast('線がつながった。……星の内側の泥が、音もなく落ちていく。', 4); const x = grNear(m.x, cam.x), y = grNear(m.y, cam.y); let t = 0, z = 0, vz = 0; A.hole = .01;
  animFn = dt => { t += dt; A.hole = Math.min(1.25, A.hole + dt * .75); if (t > .9) { cam.x += (x - cam.x) * dt * 1.6; cam.y += (y - cam.y) * dt * 1.6; cam.pitch += (-PH * .4 - cam.pitch) * dt * 2; } if (t > 2) { vz += dt * 1.4; z += vz * dt; cam.h = Math.max(.03, .5 - z); } };
  setTimeout(() => { if (!grOn(L, 'zero')) return; L.busy = false; grGo('one', '', '#000', .5); }, 2700);
}
