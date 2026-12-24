// ============================================================
//  Level 245（Soviet Languor：眠り続ける町）
//  乾いた平原に広がる、ソビエト時代の町。団地・薬局・小屋・車だけが残っている。いつも昼で、太陽は見えない。約 0.8℃
//  ・ソムヌス現象：しばらくいると、だれでも眠りこむ（避ける方法は無い）。眠気 → 倒れる → 2〜16 日 → 吐き気・幻覚・もの忘れ
//    眠っているあいだに、ごくまれに別の階層へ移っている
//  ・ときどき雪雲が来る。雪の中に長くいると、低体温症で記録が終わる。建物か車の中で暖まれる
//  ・薬局の天井から垂れた電線にさわると感電する。続けて 2 度さわると、記録が終わる
//  ・敵はいない
//  ・入口：Level 17 の、ロシア語の書かれた扉（ほかの入口は、未作成の階層から）
//  ・出口：底の見えない穴 → Level 6 ／ 眠っているあいだに、別の階層
//    ゲーム独自：車の小物入れの『階層の鍵』で、団地の閉じた入口を開ける → どこかの階層
//    行き先を作ると現れる：L245_OUT
// ============================================================
let level245 = null, l245 = null, l245Snd = null;
const L245_OUT = {
  black: ['Level 412', '黒い扉の先は、廊下の続きではなかった。……足もとが、やけに柔らかい。'],
  rust: ['Level 521', '錆びた扉が、長い音を立てて開いた。中から、ぬるい風が吹いてくる。'],
  wall: ['Level 238', '壁の、はがれた所に手をつくと、そのまま、向こう側へ抜けた。'],
  shop: ['Level 570', '棚と壁のすき間に、体が、すっと吸いこまれた。'],
  snow: ['Level 65', '雪の中へ、沈んでいく。……冷たさが、いつまでたっても、底に着かない。'],
  lone: ['Level 340', '町外れの建物の入口が、音もなく開いた。中の廊下が、奥まで続いている。'],
};
const L245_ANY = ['Level 1', 'Level 4', 'Level 9', 'Level 10', 'Level 11', 'Level 13', 'Level 37', 'Level 3645 η', 'Level 420 η'];
const l245In2 = L => scene === 'level245' && l245 === L, l245Dist = o => Math.hypot(l420W(o.x - cam.x), l420W(o.y - cam.y));
const l245Say = (id, s, sec = 5) => { if (l245.msg[id]) return false; l245.msg[id] = true; toast(s, sec); return true; };
const l245Bag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`;

function enterLevel245(how) {
  const w = buildLevel245(levelSeed()); w.seed = lastSeed; level245 = w; world = w; scene = 'level245'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l245 = { how, t: 0, msg: {}, busy: false, px: 0, py: 0, walk: 0, h: w.eye, cold: 0, cw: 0, snow: 0, snowT: 170 + Math.random() * 130, somn: 170 + Math.random() * 100, drowsy: 0, sick: 0, sickT: 0, days: 0, slept: 0, key: false, got: {}, shock: -99, seat: null, flick: 1, on: true, scr: 0, scrT: 0, smell: 14, breath: 3, amb: 5, in: 0 };
  setLevelName('LEVEL 245'); saveProgress('level245'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l420Near(w);
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4); l245Audio();
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.6); setTimeout(() => { if (l245In2(L) && state === 'transition' && !L.busy) state = 'game'; }, 1100);
  setTimeout(() => { if (l245In2(L)) toast(how === 'rewind' ? '……テープはここから続いている。枯れ草の匂いと、冷たい空気。' : how === 'l17' ? '船の唸りが、消えた。……後ろには、扉も無い。\n枯れた草の中に、錆びた遊具が立っている。その向こうに、灰色の団地が、どこまでも並んでいる。' : '枯れた草の中に、錆びた遊具が立っている。その向こうに、灰色の団地が、どこまでも並んでいる。\n……人の声が、しない。', 7); }, 1900);
}

// ================= 音 =================
function l245Audio() {
  if (!actx) return;
  if (!l245Snd) { const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; }; l245Snd = { wind: loop('bandpass', 230, .8), grass: loop('bandpass', 2700, .5), snow: loop('lowpass', 520, .5), pit: loop('lowpass', 70, 2), lamp: loop('bandpass', 2100, 14) }; }
  clearInterval(l245Snd.watch); l245Snd.watch = setInterval(() => { if (scene === 'level245') return; clearInterval(l245Snd.watch); for (const k of ['wind', 'grass', 'snow', 'pit', 'lamp']) l245Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }, 150);
}
function l245Step() {
  const w = level245, m = Math.random; if (w.inside) { if (w.inside.type === 'shop') { noiseHit(.1, 'bandpass', 2600 + m() * 900, 1.2, .1, .004); noiseHit(.1, 'lowpass', 210, 1, .22); } else { noiseHit(.11, 'lowpass', 230, 1.4, .3); noiseHit(.09, 'bandpass', 420 + m() * 120, 5, m() < .3 ? .16 : .05, .01); } return; }
  const k = l420Kind(w, cam.x, cam.y); if (w.lay > .4) { noiseHit(.2, 'bandpass', 1500 + m() * 500, 1.6, .17, .03); noiseHit(.14, 'lowpass', 260, 1, .16); return; }
  if (k === 4) { noiseHit(.22, 'bandpass', 900 + m() * 500, 1, .18, .02); noiseHit(.26, 'bandpass', 2200, .8, .06, .05); return; } if (k === 2 || k === 3) { noiseHit(.06, 'bandpass', 1300 + m() * 400, 1.2, .1, .003); noiseHit(.1, 'lowpass', 200, 1, .25); return; }
  if (k === 0) { noiseHit(.22, 'bandpass', 2700 + m() * 900, .7, .11, .04); noiseHit(.12, 'lowpass', 220, 1, .18); return; } noiseHit(.11, 'lowpass', 300, 1, .25); noiseHit(.12, 'bandpass', 1800 + m() * 500, .8, .08, .01);
}

// ================= 毎フレーム =================
function updateLevel245(dt) {
  const L = l245, w = level245; if (!L || !w) return; w.t += dt; l245Wind(w, dt); l245Weather(w, L, dt); if (state !== 'game') return; L.t += dt; const { P, M } = L420;
  for (const k of ['x', 'y']) { const s = cam[k] < M ? P : cam[k] >= M + P ? -P : 0; if (s) { cam[k] += s; L['p' + k] += s; if (L.seat) L.seat[k] += s; } }
  if (Math.hypot(cam.x - w.nx, cam.y - w.ny) > 1.5) l420Near(w); l245Rooms(w, L, dt);
  L.walk += Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; const k = l420Kind(w, cam.x, cam.y), wet = k === 4 && !w.boxes.some(b => cam.x > b.x0 && cam.x < b.x1 && cam.y > b.y0 && cam.y < b.y1);
  if (L.seat && Math.hypot(cam.x - L.seat.x, cam.y - L.seat.y) > .12) L.seat = null;
  L.h += ((L.seat ? .4 : w.eye - (wet ? .07 : 0)) - L.h) * (1 - Math.exp(-dt * 5)); if (!animFn) cam.h = L.h;
  if (k === 7 && !noclip && l245PitAt(w, cam.x, cam.y)) return l245Fall();
  l245Cold(w, L, dt); if (l245In2(L) && !L.busy) l245Somnus(w, L, dt); if (!l245In2(L) || L.busy) return; l245Notice(w, L, dt, k);
  moveMul = (wet ? .8 : 1) * (w.inside ? 1 : 1 - w.lay * .22) * (1 - L.drowsy * .45) * (L.sick > 0 ? .72 : 1) * (1 - Math.max(0, L.cold - .6) * .8);
  const bl = Math.max(L.drowsy * (1.1 + Math.sin(L.t * 1.3)), L.sick > 0 ? Math.min(1, L.sick / 16) * (1 + .7 * Math.sin(L.t * 1.9)) : 0), cb = Math.max(0, L.cold - .55); fxFilter = bl > .08 || cb > .02 ? `blur(${(bl * 1.5 + cb * 1.6).toFixed(2)}px) saturate(${(1 - cb * 1.3 + (L.sick > 0 ? .5 : 0)).toFixed(2)})${L.sick > 0 ? ` hue-rotate(${(Math.sin(L.t * .8) * 22 * Math.min(1, L.sick / 16)).toFixed(0)}deg)` : ''}` : '';
  setPrompt(useLabel());
}
// 回転遊具とぶらんこ：風で、ひとりでに動く
function l245Wind(w, dt) {
  w.wind = .5 + .35 * Math.sin(w.t * .31) * Math.sin(w.t * .13 + 1) + w.fall * .5; const s = w.spin; s.v += (.1 * w.wind - s.v) * (1 - Math.exp(-dt * .22)); s.rot += s.v * dt;
  if (l245 && state === 'game' && Math.abs(s.v) > .05 && (l245.crk = (l245.crk || 0) - dt * (.4 + s.v)) < 0) { l245.crk = 1.1 + Math.random() * .5; const d = l245Dist(s); if (d < 16) { const v = .05 * (1 - d / 16) ** 2; blip(620 + Math.random() * 90, .16, 'sawtooth', v * .35); noiseHit(.2, 'bandpass', 1450, 16, v * 4, .05); } }
  const { l, i } = w.swing; for (let k = 0; k < 2; k++) { const q = Math.sin(w.t * 1.9 + k * 1.7) * .16 * w.wind, c = k ? .45 : -.45, y = Math.sin(q) * .72, z = 1 - Math.cos(q) * .72; for (let e = 0; e < 2; e++) { const X = c + (e ? .16 : -.16), o = l[i + k * 3 + e]; o[0] = o[3] = X; o[1] = 0; o[2] = 1; o[4] = y; o[5] = z; } const o = l[i + k * 3 + 2]; o[0] = c - .18; o[3] = c + .18; o[1] = o[4] = y; o[2] = o[5] = z; o[6] = .022; o[7] = [132, 96, 66]; }
}
function l245Weather(w, L, dt) {
  if (state === 'game' && (L.snowT -= dt) < 0) { L.snow = L.snow ? 0 : 1; L.snowT = L.snow ? 85 + Math.random() * 40 : 190 + Math.random() * 120; L.msg.melt = false; if (L.snow) toast('風が、変わった。……雲が厚くなって、光が弱まっていく。雪だ。', 5.5); else toast('雪が、弱くなってきた。雲の切れ間から、また光が差している。', 5); }
  w.fall += (L.snow - w.fall) * (1 - Math.exp(-dt * .16)); if (!L.snow && w.fall < .004) w.fall = 0; w.lay = Math.max(0, Math.min(1, w.lay + (w.fall > .35 ? dt / 48 * w.fall : -dt / 75)));
  const f = w.fall; w.fog = [190 - 6 * f, 203 - 12 * f, 214 - 14 * f]; if (!l245Snd || !actx) return; const t = actx.currentTime, g = (n, v) => l245Snd[n].g.gain.setTargetAtTime(v, t, .35), o = w.inside ? .3 : 1, pd = w.pits.length ? Math.min(...w.pits.map(l245Dist)) : 99, on = w.night ? 0 : 1;
  g('wind', (.05 + .06 * w.wind) * o * on); g('grass', .018 * w.wind * o * (1 - w.lay) * on); g('snow', f * .09 * o * on); g('pit', on * .5 * Math.max(0, 1 - pd / 11) ** 2 + (w.night ? .35 : 0)); g('lamp', w.inside && w.inside.type === 'shop' && L.on ? .05 : 0);
}
// 建物の中：近づいたら作る。遠くなったら描かない
function l245Rooms(w, L, dt) {
  w.inside = null; let made = false; for (const b of w.blds) {
    if (!b.open) continue; const [X, Y] = l245Loc(b, cam.x, cam.y), cx = b.open.x0 + b.open.w / 2, d = Math.hypot(X - cx, Y), near = d < 26;
    if (near && !b.done && !made) { made = true; svInside(w, b); } if (!b.done) continue; const was = w.inn.has(b); if (near !== was) { if (near) w.inn.add(b); else w.inn.delete(b); for (const m of b.ms) if (!m.gone) m.hidden = !near; if (near && b.mOff) l245Lamp(b, L.on); }
    if (X > b.open.x0 && X < b.open.x0 + b.open.w && Math.abs(Y) < b.D / 2) w.inside = b;
  }
  // 薬局の、弱った天井灯。画面の映像は、数秒ごとに変わる
  const B = [...w.inn].find(b => b.type === 'shop'); if (!B) return; if ((L.flick -= dt) < 0) { const on = !L.on; L.flick = on ? (Math.random() < .5 ? .08 : 1.5 + Math.random() * 5) : .04 + Math.random() * (Math.random() < .2 ? 1.2 : .12); L.on = on; for (const b of w.inn) if (b.mOff) l245Lamp(b, on); if (w.inside === B) noiseHit(.03, 'bandpass', 3200, 3, .1, .002); }
  if ((L.scrT -= dt) < 0) { L.scrT = 2.6 + Math.random() * 2; L.scr = L.scr === 5 ? Math.random() * 5 | 0 : Math.random() < .3 ? 5 : (L.scr + 1) % 5; if (L.scr === 5) L.scrT = .5; const T = l245Tex().T.scr[L.scr]; for (const b of w.inn) if (b.scr) for (const q of b.scr.q) q.tex = T; }
}
const l245Lamp = (b, on) => { b.mOn.hidden = !on; b.mOff.hidden = on; };

// ---------- 寒さ ----------
function l245Cold(w, L, dt) {
  const shel = w.inside || L.car, s = w.fall; if (shel) L.cold = Math.max(.12, L.cold - dt * (L.car ? .016 : .022)); else { const cap = s > .3 ? 1.01 : .42; if (L.cold < cap) L.cold += dt * (.0016 + s * .0082); else L.cold -= dt * .008; }
  if (cheat.god) L.cold = Math.min(L.cold, .5);
  if (L.cold > .3) l245Say('c1', '息が白い。0℃ を、わずかに上回るくらいだろうか。', 4.5); const st = L.cold > .85 ? 3 : L.cold > .7 ? 2 : L.cold > .54 ? 1 : 0; if (st > L.cw) { if (st === 1) toast('指の感覚が、鈍くなってきた。……雪をしのげる所へ。団地の中か、車の中でもいい。', 6); if (st === 2) toast('震えが、止まらない。……早く、建物の中へ。', 5); if (st === 3) { toast('震えが、止まった。……なぜか、暖かい。いけない。眠っては、いけない。', 6); heartbeat(.4); } } if (st < L.cw && shel && st === 0) toast('少しずつ、指の感覚が戻ってきた。', 4); L.cw = st;
  if (L.cold > .6 && (L.breath -= dt) < 0) { L.breath = 1.6 + Math.random(); noiseHit(.5, 'bandpass', 1300, .9, .06, .12); if (L.cold > .8) heartbeat(.25); }
  if (L.cold >= 1) l245Die('雪の中に、倒れたままのカメラ。画面が、少しずつ白くなっていく。<br>……最後まで、風の音だけが入っている。');
}
// ---------- ソムヌス現象 ----------
function l245Somnus(w, L, dt) {
  if (L.sick > 0) { L.sick -= dt; cam.a += swayK() * (Math.sin(L.t * 1.1) * dt * .1); cam.pitch += swayK() * (Math.sin(L.t * .9) * dt * 14); if ((L.sickT -= dt) < 0) l245Hal(w, L); w.lid = Math.max(0, w.lid - dt * .5); if (L.sick <= 0) { L.sick = 0; setLevelName('LEVEL 245'); toast('……吐き気が、おさまった。そうだ、ここは……Level 245 だ。', 5); } return; }
  if (!L.drowsy) { if ((L.somn -= dt) > 0) return; L.drowsy = .001; toast(L.slept ? '……まただ。足もとが、ふわふわする。' : '足もとが、ふわふわする。酒に酔ったような……おかしい。急に、眠い。', 6); }
  const p = L.drowsy; L.drowsy = Math.min(1, L.drowsy + dt / (L.fast ? 14 : 48)); cam.a += swayK() * (Math.sin(L.t * .9) * dt * .16 * L.drowsy); cam.pitch += swayK() * ((Math.sin(L.t * .6) * 9 - 6) * dt * L.drowsy);
  // まぶたが、何度も落ちてくる
  const b = Math.max(0, Math.sin(L.t * (.9 + L.drowsy * .5))) ** 4; w.lid = Math.min(.92, L.drowsy * .34 + b * L.drowsy * .75);
  if (p < .4 && L.drowsy >= .4) toast('歩いているのに、夢を見ている。……まぶたが、勝手に落ちてくる。', 5); if (p < .75 && L.drowsy >= .75) toast('だめだ。立って、いられない……', 4); if (L.drowsy >= 1) l245Sleep();
}
function l245Sleep() {
  const L = l245, w = level245; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); L.fast = false; const h0 = cam.h, p0 = cam.pitch, a0 = cam.a; let t = 0; w.lid = Math.max(w.lid, .4); const l0 = w.lid; noiseHit(.5, 'lowpass', 160, 1, .5, .02); rustle();
  animFn = dt => { t += dt; const k = Math.min(1, t / 1.1), q = k * k; cam.h = h0 + ((L.seat ? .32 : .12) - h0) * q; cam.pitch = p0 + (PH * .1 - p0) * q; cam.a = a0 + .5 * q; w.lid = l0 + (1 - l0) * Math.min(1, t / 2.6); if (t > 2.8) animFn = null; };
  const days = 2 + Math.random() * 15 | 0, hrs = Math.random() * 24 | 0, at = (ms, f) => setTimeout(() => { if (l245In2(L)) f(); }, ms);
  at(3000, () => { fxFilter = ''; w.lid = 0; w.night = { t: 0, a: cam.a, hole: { c: [520, 540, 560], w: .5, h: .5, jag: true } }; cam.pitch = PH * .42; animFn = dt => { w.night.t += dt * 1.7; cam.a += dt * .1; }; toast(L.slept ? '……また、落ちている。ここを、知っている気がする。' : '……落ちている。下には、何も無い。上に、遠ざかっていく光がひとつ。', 5); });
  at(9000, () => toast(pick(['だれかの部屋。だれかの声。……目が覚めたら、忘れてしまう。', '白い廊下で、だれかが、ずっと名前を呼んでいる。', '古い夢だ。……自分の夢では、ない気がする。']), 4.2)); at(12800, () => fadeTo(1, 1));
  at(14200, () => {
    animFn = null; w.night = null; L.slept++; L.days += days; L.drowsy = 0; L.somn = 200 + Math.random() * 130; if (L.snow) { L.snow = 0; L.snowT = 170 + Math.random() * 100; } w.fall = 0; w.lay = Math.random() < .3 ? .35 : 0; L.cold = Math.min(L.cold, .4); L.cw = 0;
    // ごくまれに、別の階層で目を覚ます
    const to = !MP.active && !L.stay && Math.random() < .12 ? L245_ANY.filter(n => l20Has(n)) : []; if (to.length) { const n = pick(to); moveMul = 1; cam.pitch = 0; l20Go(n, 'l245'); setTimeout(() => toast(`……どれだけ眠っていたのだろう。灰色の町が、どこにも無い。`, 6), 2600); return; }
    l420Near(w); setLevelName('LEVEL ???'); cam.h = .14; cam.pitch = PH * .2; w.lid = 1; L.h = .14; L.sick = 34; L.sickT = 5; fadeTo(0, 1.2); let t = 0; animFn = dt => { t += dt; w.lid = Math.max(.15, 1 - t / 3 + Math.max(0, Math.sin(t * 2.4)) * .35); if (t > 2.6) { L.h += ((L.seat ? .4 : w.eye) - L.h) * (1 - Math.exp(-dt * 1.6)); cam.h = L.h; cam.pitch *= 1 - Math.min(1, dt * 1.5); } if (t > 5) { animFn = null; state = 'game'; L.busy = false; L.px = cam.x; L.py = cam.y; } };
    toast(`カメラの記録では、${days} 日と ${hrs} 時間が過ぎている。\n……眠っていた？`, 6);
  });
}
// 目が覚めたあと：吐き気と、本当ではないもの
function l245Hal(w, L) {
  const F = [
    () => { noiseHit(.35, 'bandpass', 420, 3, .3, .04); setTimeout(() => { noiseHit(.6, 'lowpass', 700, 1.4, .34, .03); gulp(); }, 380); cam.pitch -= PH * .12; toast('こらえきれず、吐いた。胃の中には、もう何も無い。', 4); },
    () => { for (let i = 0; i < 5; i++) setTimeout(() => { if (l245In2(L)) noiseHit(.34, 'bandpass', 380 + Math.random() * 260, 7, .12, .08); }, i * 260); toast('すぐ耳もとで、だれかが、知らない言葉で話している。……だれも、いない。', 4.5); },
    () => { noiseHit(1, 'lowpass', 300, 1, .1, .4); toast('頬に、だれかの手が触れた。……冷たい、風だった。', 4.5); },
    () => { doGlitch(.4); toast('自分の名前が……出てこない。ここは、どこだ。', 4.5); },
    () => { [392, 440, 349].forEach((f, i) => setTimeout(() => { if (l245In2(L)) blip(f, .5, 'sine', .03); }, i * 420)); toast('団地の窓が、ひとつだけ明るい。子どもの歌が聞こえる。……まばたきをすると、消えた。', 5); },
  ]; L.halI = L.halI === undefined ? 0 : L.halI + 1; F[L.halI % F.length](); L.sickT = 6.5 + Math.random() * 3;
}

// ---------- 気づき ----------
function l245Notice(w, L, dt, k) {
  const Z = w.zones, b = w.inside; if (L.walk > 14) l245Say('sky', '空は明るいのに、太陽が、どこにも見えない。影だけが、同じ向きに伸びている。', 6);
  if (b) {
    L.in += dt; if (b.type === 'flat') { l245Say('flat', '湿った木の匂い。それに……甘くて、腐ったような、強い匂い。出どころが、分からない。', 6); if (L.in > 34) l245Say('move', '匂いのするほうへ行くと、匂いは、別の部屋へ移っている。', 5); } else l245Say('shop', '薬局だ。棚は倒れ、薬の箱が散らばっている。……天井から、電線が垂れている。さわらないほうがいい。', 6.5);
  } else {
    if (w.zones.flat.some(f => { const [X, Y] = l245Loc(f, cam.x, cam.y); return Math.abs(X) < f.L / 2 + 4 && Math.abs(Y) < f.D / 2 + 4; }) && L.walk > 25) l245Say('near', '風に乗って、甘く腐ったような匂いがする。団地のほうからだ。', 5);
    if (L.t > 75 && !w.fall) l245Say('rain', '雨上がりの土のような匂いがする。……雨は、降っていないのに。なぜか、とても落ち着く。', 6);
    if (l245Dist(Z.village) < 14) l245Say('vill', '団地よりも、ずっと古そうな小屋が並んでいる。どの窓も、割れている。', 5); if (k === 4) l245Say('creek', '小川だ。水は浅く、氷のように冷たい。', 4);
    if (k === 5 || k === 1) if (L.walk > 60) l245Say('rock', '土が薄い。少し掘ると、すぐに、傷ひとつつかない岩に当たる。', 5); if (l245Dist(w.sleeper) < 5) l245Say('slp', '長椅子に、だれかが座っている。……動かない。', 4.5);
    for (const p of w.pits) if (l245Dist(p) < p.r + 3.4) l245Say('pit', '地面に、穴が開いている。……底が、見えない。小石を落としても、音が返ってこない。', 6.5); if (l245Dist(w.fis) < 3) l245Say('fis', '岩の裂け目だ。細いのに、光を当てても、中は真っ黒なままだ。', 5); if (l245Dist(Z.lone) < 12) l245Say('lone', '町から離れて、小さな団地が、ひとつだけ建っている。', 4.5);
  }
  if ((L.amb -= dt) < 0) { L.amb = 7 + Math.random() * 12; if (b && b.type === 'flat') pick([() => noiseHit(.5, 'bandpass', 300, 9, .12, .2), () => { noiseHit(.12, 'lowpass', 140, 1, .3); }, () => blip(1500 + Math.random() * 500, .05, 'sine', .02)])(); else if (!b) pick([() => { noiseHit(.8, 'bandpass', 500, 8, .06, .3); }, () => { noiseHit(.2, 'bandpass', 900, 10, .06, .02); }])(); }
}

// ================= 出口 =================
function l245Fall() {
  const L = l245, w = level245, p = l245PitAt(w, cam.x, cam.y); if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); moveMul = 0; const h = cam.h, dx = l420W(p.x - cam.x), dy = l420W(p.y - cam.y), x = cam.x, y = cam.y, p0 = cam.pitch; let t = 0; noiseHit(3.2, 'bandpass', 420, .7, .34, 1.2); toast('足の下に、何も無かった。', 3);
  animFn = dt => { t += dt; const k = Math.min(1, t / .5); cam.x = x + dx * k * .5; cam.y = y + dy * k * .5; cam.h = h - 2.6 * t * t; cam.pitch = p0 + (PH * .38 - p0) * Math.min(1, t); }; fadeTo(1, 1.4); setTimeout(() => { if (l245In2(L)) { animFn = null; fxFilter = ''; moveMul = 1; enterLevel6('hole'); } }, 3000);
}
function l245Go(id) {
  const L = l245, [name, text] = L245_OUT[id]; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fxFilter = ''; noiseHit(1.2, 'bandpass', 300, 5, .2, .3); fadeTo(1, 1.2); toast(text, 4); setTimeout(() => { if (l245In2(L)) l20Gate(name, text, () => l245Back(L), 'l245'); }, 2400);
}
function l245Back(L) { if (!l245In2(L)) return; placePlayer(level245.spawn); L.px = cam.x; L.py = cam.y; L.busy = false; l420Near(level245); state = 'game'; fadeTo(0, 1.4); }
function l245Die(text) {
  const L = l245; if (L.busy || cheat.god) return; L.busy = true; state = 'transition'; setPrompt(''); const h = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = h + (.1 - h) * Math.min(1, t / 1.2); level245.lid = Math.min(1, t / 2.6); }; fadeTo(1, 2.8);
  setTimeout(() => { if (!l245In2(L)) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel245('rewind') : backToTitle()); }, 3200);
}

// ================= 調べる =================
const l245Use = (id, label, use) => { SPRITE_LABEL[id] = s => !l245 || l245.busy ? '' : typeof label === 'function' ? label(s) : label; SPRITE_USE[id] = s => { if (l245 && !l245.busy) use(s, l245); }; };
l245Use('l245spin', '[E] 回転遊具を、押す', (s, L) => { level245.spin.v = Math.min(3.2, level245.spin.v + 1.5); noiseHit(.5, 'bandpass', 1300, 12, .3, .08); if (!l245Say('spin', '重い音を立てて、回りだした。……白い塗装の粉が、手についた。', 4.5)) return; });
l245Use('l245bench', () => l245.seat ? '' : '[E] 長椅子に座る', (s, L) => { cam.x += l420W(s.x - cam.x) * .6; cam.y += l420W(s.y - cam.y) * .6; if (blockedAt(cam.x, cam.y)) { cam.x = L.px; cam.y = L.py; } L.px = cam.x; L.py = cam.y; L.seat = { x: cam.x, y: cam.y }; rustle(); toast(L.drowsy ? '座ると、もう、立ち上がれる気がしない。' : '木の板が、きしんだ。風と、枯れ草の音。……静かだ。', 4.5); if (L.drowsy) L.fast = true; });
l245Use('l245sleep', '[E] 声を掛ける', (s, L) => { L.wk = (L.wk || 0) + 1; rustle(); toast(['声を掛けた。……眠っている。息は、している。', '肩をゆすっても、起きない。袖に、うすく土ぼこりが積もっている。何日も、こうしているようだ。', '……口が、かすかに動いた。「まだ、落ちている」。それきり、何も言わない。'][Math.min(2, L.wk - 1)], 5.5); });
l245Use('l245door', s => l245.key ? '[E] 階層の鍵を使う' : '[E] 入口を開けてみる', (s, L) => {
  const b = level245.blds[s.b]; if (b.type === 'flat' && level245.zones.lone.x === b.x && l20Has('Level 340')) return l245Go('lone'); if (!L.key) { noiseHit(.15, 'lowpass', 300, 2, .5); noiseHit(.12, 'bandpass', 1700, 6, .2, .002); return toast(pick(['錆びついていて、開かない。', '内側から、板が打ちつけてあるようだ。', '鍵が掛かっている。……中で、何かが倒れた音がした気がする。それきり、静かだ。']), 4); }
  const to = L245_ANY.filter(n => l20Has(n)), n = pick(to); L.busy = true; L.key = false; state = 'transition'; setPrompt(''); noiseHit(.1, 'bandpass', 2600, 8, .3, .002); setTimeout(() => noiseHit(.9, 'bandpass', 380, 8, .3, .2), 400); toast('鍵は、形が合わないはずなのに、するりと回った。……扉の向こうは、団地の廊下ではなかった。', 5); fadeTo(1, 2.2); setTimeout(() => { if (l245In2(L)) { fxFilter = ''; moveMul = 1; l20Go(n, 'l245'); } }, 3000);
});
l245Use('l245car', s => { const c = level245.cars[s.car]; return c.shut ? '[E] 車のドアを開ける' : c.loot === 'key' ? '[E] 小物入れを調べる' : '[E] 車に乗って、休む'; }, (s, L) => {
  const c = level245.cars[s.car]; if (c.shut) { c.shut = false; noiseHit(.12, 'lowpass', 420, 2, .5); setTimeout(() => noiseHit(.4, 'bandpass', 620, 9, .15, .1), 90); return toast('鍵が無くても、ドアは開いた。……古いビニールと、埃の匂い。', 4.5); }
  if (c.loot === 'key') { c.loot = ''; L.key = true; blip(1900, .08, 'triangle', .06); blip(2500, .1, 'triangle', .04); return toast('小物入れに、鍵がひとつ入っていた。『階層の鍵』だ。\n……団地の、閉じた入口に使えるかもしれない。', 6.5); }
  L.car = c; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, .5); noiseHit(.16, 'lowpass', 260, 1, .6); setTimeout(() => { if (!l245In2(L)) return; L.cold = Math.min(L.cold, .3); for (let i = 0; i < 6; i++) setTimeout(() => { if (l245In2(L)) noiseHit(.12, 'bandpass', 260 + i * 8, 4, .3, .02); }, i * 170); toast('運転席に座って、鍵穴の下の線をつないでみた。……エンジンは、かからない。\nそれでも、風が当たらないだけで、ずいぶん暖かい。', 6); }, 700);
  setTimeout(() => { if (!l245In2(L)) return; L.car = null; L.cw = 0; L.busy = false; if (!animFn) state = 'game'; fadeTo(0, .9); }, 5200);
});
l245Use('l245trunk', s => level245.cars[s.car].open ? '' : '[E] 荷台を開ける', (s, L) => { const c = level245.cars[s.car]; c.open = true; noiseHit(.4, 'bandpass', 500, 8, .22, .06); noiseHit(.12, 'lowpass', 260, 1, .4); if (c.loot === 'crate') { c.loot = ''; l110s.bagW += 2; l110s.bagF += 2; l110Save(); toast(`木箱が積んである。アーモンドウォーターと、缶詰が入っていた。${l245Bag()}`, 5); } else if (c.loot === 'water') { c.loot = ''; l110s.bagW++; l110Save(); toast(`毛布の下に、アーモンドウォーターが 1 本だけあった。${l245Bag()}`, 4.5); } else toast(pick(['空の瓶と、錆びた工具だけだ。', '畳んだ毛布が入っている。……湿っていて、使えない。', 'なにも、入っていない。']), 4); });
l245Use('l245item', s => s.k === 'F' ? '[E] 軍用の携帯食を取る' : '[E] アーモンドウォーターを取る', (s, L) => { if (s.k === 'F') l110s.bagF++; else l110s.bagW++; l110Save(); rustle(); s.m.hidden = s.m.gone = true; s.use = ''; toast(s.k === 'F' ? `銀色の袋の、携帯食だ。まだ食べられる。${l245Bag()}` : `棚の上の瓶は、割れていなかった。${l245Bag()}`, 4); });
l245Use('l245bed', () => l245.drowsy ? '[E] ベッドで、眠ってしまう' : '[E] ベッドを調べる', (s, L) => { if (L.drowsy) { rustle(); toast('どうせ倒れるなら、ここのほうがいい。……', 3); L.drowsy = 1; return; } toast('ほかの部屋ほど、荒れていない。だれかが、毛布をきちんと畳み直した跡がある。……眠くなったら、ここがよさそうだ。', 6); });
l245Use('l245fridge', '[E] 冷蔵庫を開ける', (s, L) => { noiseHit(.2, 'lowpass', 300, 2, .3); toast('……すぐに閉めた。中の物は、もう、何だったのかも分からない。', 4.5); });
l245Use('l245shroom', '[E] きのこを調べる', (s, L) => { L.mush = (L.mush || 0) + 1; if (L.mush < 2) return toast('黴だらけの壁ぎわに、白いきのこが群れて生えている。……胞子が舞っている。近づかないほうがいい。', 5.5); L.mush = 0; noiseHit(.8, 'bandpass', 1800, 1, .12, .1); toast('胞子を、吸いこんだ。……壁が、ゆっくり息をしている。', 5); L.sick = Math.max(L.sick, 20); L.sickT = 6; });
l245Use('l245graf', '[E] 壁の文字を見る', () => toast(pick(['キリル文字だ。……読める単語はあるのに、文になっていない。「昨日の 階段は 魚より 静か」。', '同じ単語が、何度も重ねて書いてある。「眠るな」。最後の 1 つだけ、途中で線が流れている。', '数字と、矢印。矢印は、壁の何も無い所を指している。']), 5.5));
l245Use('l245note', '[E] 書き置きを読む', () => openReader([`<h3>見つかった記録</h3><p class="k">2024 年 3 月 2 日</p><p>着いて、何時間かたつ。天気はいい。なのに、ずっと、何かに寝かしつけられているような感じがする。</p><p>気のせいではないと思う。歩いていても、まぶたが重い。甘い、腐った匂いのする階は避けた。</p><p>とにかく、安全そうな団地をひとつ見つけた。扉は閉まるし、寝室は荒れていない。食べ物もある。今夜は……いや、ここに夜は無いのか。</p><p>少しだけ、横になる。起きたら、北の道を調べて、それか</p><p class="k">（ここで途切れている）</p>`], 0));
l245Use('l245shelf', s => l245.got[s.b.id + '_' + s.k] ? '' : '[E] 棚を探す', (s, L) => { L.got[s.b.id + '_' + s.k] = true; rustle(); if (s.k ? Math.random() < .6 : Math.random() < .45) { l110s.bagW++; l110Save(); toast(`空き箱の奥に、アーモンドウォーターが残っていた。${l245Bag()}`, 4.5); } else toast(pick(['箱は、どれも空だ。だれかが、とっくに持っていったのだろう。', '包帯の箱に、キリル文字の説明書だけが入っている。']), 4.5); });
l245Use('l245goo', '[E] 床の液を調べる', () => toast('棚の下から、暗い色の液がにじみ出ている。……なんの匂いもしない。さわるのは、やめておこう。', 5));
l245Use('l245wire', '[E] 垂れた電線をどける', (s, L) => {
  const again = L.t - L.shock < 60; L.shock = L.t; doGlitch(.7); staticBurst(.5, .4); noiseHit(.25, 'highpass', 2600, 1, .5, .002); blip(110, .35, 'sawtooth', .16); fadeTo(.85, .02, '#fff'); setTimeout(() => { if (l245In2(L) && !L.busy) fadeTo(0, .7); }, 90); if (again && !cheat.god) return l245Die('青白い火花が、画面いっぱいに散った。<br>……そのあとの映像は、床と、またたく天井の灯りだけだ。');
  const a = Math.atan2(l420W(cam.y - s.y), l420W(cam.x - s.x)); for (let k = .7; k > .05; k -= .1) if (!blockedAt(cam.x + Math.cos(a) * k, cam.y + Math.sin(a) * k)) { cam.x += Math.cos(a) * k; cam.y += Math.sin(a) * k; break; } L.px = cam.x; L.py = cam.y; heartbeat(.4); toast('腕が、はじかれた。……心臓が、変な打ち方をしている。次は、だめかもしれない。', 5.5);
});
l245Use('l245pc', '[E] 計算機の画面を見る', () => { blip(900, .05, 'square', .03); const on = ['黄色い壁紙の、だれもいない部屋。', '配管が並ぶ、暗い通路。', 'タイル張りの、静かなプール。', 'だれも歩いていない、昼の街。', '霧の中の、麦畑。', '……砂嵐だ。'][l245.scr]; openReader([`<h3>勘定台の計算機</h3><p class="k">1970 年代のものらしい。電源は、どこにもつながっていない。</p><p>画面には、数秒ごとに、違う場所が映っている。いま映っているのは——</p><p>${on}</p><p>どれも、ここではない。見おろすような角度で、少しも動かない。</p><p>キーを押しても、映像は変わらない。ただ、一度だけ、画面の隅に文字が出た。</p><p class="k">「НАБЛЮДЕНИЕ ПРОДОЛЖАЕТСЯ」（観察は続いている）</p>`], 0); });
l245Use('l245out', s => ({ black: '[E] 黒い扉を開ける', rust: '[E] 錆びた扉を開ける', wall: '[E] はがれた壁に、手をつく', shop: '[E] 棚のすき間に、体を入れる' })[s.ex], s => l245Go(s.ex));
FLOOR_USE.push({
  label: () => { if (scene !== 'level245' || !l245 || l245.busy) return ''; if (level245.lay > .75 && !level245.inside && l20Has('Level 65')) return '[E] 積もった雪に、体をうずめる'; return l245.sick > 0 && l110s.bagW > 0 ? `[E] アーモンドウォーターを飲む（残り ${l110s.bagW}）` : ''; },
  use: () => { const L = l245; if (scene !== 'level245' || !L || L.busy) return; if (level245.lay > .75 && !level245.inside && l20Has('Level 65')) return l245Go('snow'); if (L.sick > 0 && l110s.bagW > 0) { l110s.bagW--; l110Save(); gulp(); L.sick = Math.min(L.sick, 2); toast(`アーモンドウォーターを飲んだ。胃の中が、静かになっていく。（残り ${l110s.bagW}）`, 4.5); } },
});
