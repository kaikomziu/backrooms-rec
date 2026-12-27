// ---------- Level 9（The Darkened Suburbs：暗闇の郊外） ----------
// ・月も星も無い真夜中の、果てしない郊外。直前まで雨が降っていて、道は濡れている
// ・歩いているうちに町が組み変わるので、同じ場所には戻れない（マルチプレイのときだけは、一緒に歩けるように固定する）
// ・天気が急に変わる。横殴りの冷たい雨に打たれると体が冷え、冷えきると気を失う（知らない家の寝台で目を覚ます）。家の中・寝台で温まる
// ・※原作の道路には危険な生き物がいるが、作者の希望で、このゲームには敵を一切出さない（姿も声も）
// ・入口：Level 6 で壁の中へ外れ落ちる / Level 8 のコンクリートの通路
// ・出口：野原 → Level 10 / 矢印に従い続ける → Level 11 / 行き先を作ると現れる： 矢印に逆らい続ける → Level 69η / 細い道 → Level 364η
let level9 = null, l9 = null;
const L9_SIGN_N = 4;         // 矢印に続けて従う（逆らう）回数

const L9_SKY = {             // 天気：雨・風・霧の濃さ・かすみ
  calm: { rain: 0, wind: .3, fogK: .052, mist: .25, wet: .85 },
  drizzle: { rain: .22, wind: .45, fogK: .062, mist: .4, wet: 1 },
  storm: { rain: 1, wind: 1.25, fogK: .078, mist: .5, wet: 1.15 },
  mist: { rain: 0, wind: .12, fogK: .105, mist: 1.1, wet: .9 },
};
const L9_SKY_MSG = { storm: '急に、横殴りの雨になった。……氷のように冷たい。どこかの家に入ろう。', mist: '雨が止むと、入れ替わりに霧が降りてきた。', calm: '風が止んだ。……物音ひとつ、しない。' };

function enterLevel9(how) {
  level9 = buildLevel9(levelSeed()); level9.seed = lastSeed;
  world = level9; scene = 'level9';
  fxFilter = ''; moveMul = 1; lightLevel = 1;
  setLevelName('LEVEL 9');
  saveProgress('level9');
  l9 = { cold: 0, warned: 0, sky: 'calm', skyT: 28 + Math.random() * 25, msg: {}, walk: 0, field: 0, follow: 0, cx: L9.C0, cy: L9.C0, px: 0, py: 0, gustT: 5, dripT: 2, swap: 0, step: 0, busy: false };
  const w = level9;
  w.weather = { ...L9_SKY.calm, dir: Math.random() * 6.28 }; w.windT = 0; w.fogK = w.weather.fogK;
  placePlayer(w.spawn); l9.px = cam.x; l9.py = cam.y;
  l9Audio();
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition';
  doGlitch(.4);
  fadeTo(0, 2.6);
  if (how === 'noclip') { thump(0); noiseHit(.5, 'lowpass', 160, 1, .8, .005); }
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。濡れたアスファルトの匂い。'
    : how === 'noclip' ? '壁の中を落ちて、濡れた道路の上に放り出された。……夜の住宅街だ。'
    : how === 'train' ? '古い電車を降りると、そこは夜の住宅街だった。……ホームも線路も、もう見えない。'
    : how === 'con' ? 'コンクリートの通路を抜けると、夜の住宅街に出た。……振り返っても、通路はもう無い。'
    : '夜の住宅街だ。道が濡れている。ついさっきまで、雨が降っていたらしい。';
  setTimeout(() => { if (scene === 'level9') toast(msg, 6); }, 2100);
  setTimeout(() => { if (scene === 'level9') toast('見上げても、月も星も無い。どの家にも、明かりは点いていない。', 5.5); }, 9500);
}
function l9Say(id, text, sec = 5) { if (l9.msg[id]) return false; l9.msg[id] = true; toast(text, sec); return true; }

// ---------- 音：雨と風は鳴らしっぱなしにして、大きさだけ変える ----------
let l9Snd = null;
function l9Audio() {
  if (!actx || l9Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  const o = actx.createOscillator(), og = actx.createGain(), of = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 100; of.type = 'bandpass'; of.frequency.value = 400; of.Q.value = 1.2; og.gain.value = 0; o.connect(of); of.connect(og); og.connect(bus); o.start();
  l9Snd = { rain: loop('bandpass', 2600, .4), roof: loop('lowpass', 520, .7), wind: loop('bandpass', 260, 1.1), buzz: og };
}
function l9Quiet() { if (l9Snd) for (const g of [l9Snd.rain.g, l9Snd.roof.g, l9Snd.wind.g, l9Snd.buzz]) g.gain.setTargetAtTime(0, actx.currentTime, .3); }
function l9Step() {
  const w = level9, rd = l9Field(w, 'rd', cam.x, cam.y), pv = l9Field(w, 'pv', cam.x, cam.y);
  if (w.inHouse) { noiseHit(.1, 'bandpass', 620 + Math.random() * 200, 1.5, .2); noiseHit(.16, 'lowpass', 190, 1, .34); if (Math.random() < .12) noiseHit(.3, 'bandpass', 900 + Math.random() * 500, 14, .12, .08); return; }   // 板の床（たまに軋む）
  if (rd < L9.RW + .72 || pv < 0) { noiseHit(.08, 'bandpass', 1300 + Math.random() * 500, 1.2, .16); noiseHit(.1, 'lowpass', 200, 1, .22); noiseHit(.16, 'highpass', 3200, .8, .05, .03); return; }                                // 濡れた路面
  noiseHit(.2, 'bandpass', 900 + Math.random() * 500, .7, .13, .03); if (rd > 8.6) noiseHit(.4, 'highpass', 2600, .6, .07, .12);                                                                                                  // 草
}

// ---------- 町を作る・組み変える ----------
function l9Town(dt) {
  const w = level9, { S } = L9, cx = Math.floor(cam.x / S), cy = Math.floor(cam.y / S);
  if (cx !== w.view.cx || cy !== w.view.cy) {
    // 離れた区画は捨て、新しい区画の道すじを決める
    for (const [k, c] of w.chunks) if (Math.max(Math.abs(c.cx - cx), Math.abs(c.cy - cy)) > 2) { l9DropNear(w, c); w.chunks.delete(k); }
    if (!w.fixed) for (const [k, e] of w.edges) if (Math.abs(e.ex - cx) > 5 || Math.abs(e.ey - cy) > 5) w.edges.delete(k);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = l9Key(cx + i, cy + j); if (!w.chunks.has(k)) w.chunks.set(k, l9Layout(w, cx + i, cy + j)); }
    w.jobs = w.jobs.filter(j => w.chunks.get(l9Key(j.c.cx, j.c.cy)) === j.c && Math.max(Math.abs(j.c.cx - cx), Math.abs(j.c.cy - cy)) < 2);
    w.dirty = true; w.view.cx = cx; w.view.cy = cy;
  }
  for (const c of l9Near(w, cam.x, cam.y)) if (!c.ready && !w.jobs.some(j => j.c === c)) w.jobs.push(l9Start(w, c, c.seed));
  // 見ていない間に、離れた区画の家を建て替える
  if (!w.fixed && !w.jobs.length) { l9.swap -= dt; if (l9.swap < 0) { l9.swap = 1.5; const c = l9Near(w, cam.x, cam.y).find(q => q.ready && q.roll < 0 && l9Hidden(q)); if (c) { const j = l9Start(w, c, (Math.random() * 1e9) | 0); j.swap = true; w.jobs.push(j); } } }
  for (const c of l9Near(w, cam.x, cam.y)) if (c.cx === cx && c.cy === cy) c.roll = -1;      // 一度入った区画だけが対象
  // 少しずつ作る（1 コマで使う時間を決めておく。足もとの区画だけは待たない）
  const t0 = performance.now();
  while (w.jobs.length) {
    const job = w.jobs[0], here = job.c.cx === cx && job.c.cy === cy, r = job.it.next();
    if (r.done) {
      w.jobs.shift();
      if (job.swap && !l9Hidden(job.c)) continue;             // 作っているあいだに振り向かれた：なかったことにする
      l9Finish(w, job.c, r.value); job.c.roll = 0;
      if (job.swap) l9.swapped = true;
    }
    if (!here && performance.now() - t0 > 3.5) break;
  }
  if (w.dirty) l9Compose(w, cx, cy);
  // 近くの家だけ、中まで作る
  let made = false;
  for (const c of l9Near(w, cam.x, cam.y)) for (const h of c.houses || []) {
    const d = Math.hypot(h.x - cam.x, h.y - cam.y);
    if (!h.near && d < 9 && !made) { made = true; l9HouseNear(w, h); w.nearHouses.add(h); w.sprites.push(...h.near.uses); }
    else if (h.near && d > 13) { l9FreeNear(w, h); h.doorOpen = false; h.doorT = 0; if (!w.fixed) h.seed = (Math.random() * 1e9) | 0; }   // 離れると、家の中も変わる
  }
}
// 区画がすべて視野の外で、15 マス以上離れているか
function l9Hidden(c) {
  const { S } = L9, qx = Math.max(c.ox, Math.min(c.ox + S, cam.x)), qy = Math.max(c.oy, Math.min(c.oy + S, cam.y));
  if (Math.hypot(qx - cam.x, qy - cam.y) < 15) return false;
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) { const dx = c.ox + i * S - cam.x, dy = c.oy + j * S - cam.y; if ((dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / Math.hypot(dx, dy) > .5) return false; }
  return true;
}

// ---------- 毎フレーム ----------
function updateLevel9(dt) {
  if (!l9) return;
  const w = level9, wx = w.weather, T = L9_SKY[l9.sky];
  l9Town(dt);
  w.inHouse = l9HouseAt(w, cam.x, cam.y);
  const home = w.inHouse, rd = l9Field(w, 'rd', cam.x, cam.y);
  // ---- 天気 ----
  l9.skyT -= dt;
  if (l9.skyT < 0 && state === 'game') {
    const next = { calm: ['storm', 'drizzle', 'mist', 'storm'], drizzle: ['storm', 'calm'], storm: ['mist', 'calm', 'drizzle'], mist: ['calm', 'storm'] }[l9.sky];
    l9Weather(next[(Math.random() * next.length) | 0]);
  }
  const k = 1 - Math.exp(-dt * .9);
  for (const q of ['rain', 'wind', 'fogK', 'mist', 'wet']) wx[q] += (T[q] - wx[q]) * k;
  w.windT += dt * (.5 + wx.wind);
  // 野原の奥ほど暗く、霧が濃い。明るくするチートでは霧を薄くする
  w.fogK = cheat.bright ? .02 : wx.fogK * (home ? .8 : 1) + l9.field * .2;
  const lum = (cheat.bright ? 2 : 1) * (1 - l9.field * .7) * (1 + wx.mist * .5);
  w.fog[0] = 6 * lum; w.fog[1] = 9 * lum; w.fog[2] = 10 * lum;
  if (l9Snd) {
    const t = actx.currentTime, g = (n, v) => n.gain.setTargetAtTime(v, t, .4), gust = .7 + .3 * Math.sin(w.windT * .7) * Math.sin(w.windT * .31);
    g(l9Snd.rain.g, wx.rain * (home ? .035 : .2)); g(l9Snd.roof.g, wx.rain * (home ? .5 : .08)); g(l9Snd.wind.g, wx.wind * gust * (home ? .1 : .3)); l9Snd.wind.f.frequency.setTargetAtTime(190 + wx.wind * 140 * gust, t, .5);
    let dl = 99; for (const l of l9Lamps(w, cam.x, cam.y, 5)) dl = Math.min(dl, Math.hypot(l.x - cam.x, l.y - cam.y));
    g(l9Snd.buzz, home ? 0 : .05 * Math.max(0, 1 - dl / 3.5));
  }
  // ---- 扉の開け閉め ----
  for (const h of w.nearHouses) { const to = h.doorOpen ? 1 : 0; if (h.doorT !== to) { h.doorT = to > h.doorT ? Math.min(1, h.doorT + dt * 2.2) : Math.max(0, h.doorT - dt * 2.6); l9DoorQuads(w, h); } }
  if (state !== 'game') return;

  const moved = Math.hypot(cam.x - l9.px, cam.y - l9.py); l9.px = cam.x; l9.py = cam.y; l9.walk += moved;
  // ---- 寒さ ----
  if (home) { l9.cold = Math.max(0, l9.cold - dt / 28); if (l9Say('home', '家の中は、しんと静まりかえっている。……外の気配が、ここまでは届かない。', 5.5)) l9.msg.home = true; }
  else l9.cold += dt * (wx.rain > .5 ? 1 / 95 : wx.rain > .1 ? 1 / 320 : l9.cold > .3 ? -1 / 240 : 1 / 900);
  l9.cold = Math.max(0, Math.min(1, l9.cold));
  const c = l9.cold;
  if (c > .4 && l9.warned < 1) { l9.warned = 1; toast('冷たい雨が、服の中まで染みてきた。指が、うまく動かない。', 4.5); }
  if (c > .72 && l9.warned < 2) { l9.warned = 2; toast('震えが止まらない。……早く、どこかの家へ。鍵は、かかっていないはずだ。', 5); heartbeat(.3); }
  if (c < .25) l9.warned = 0;
  if (c > .5) cam.a += swayK() * (Math.sin(performance.now() * .04) * (c - .5) * .003);
  moveMul = 1 - Math.max(0, c - .5) * .5;
  fxFilter = c > .05 ? `hue-rotate(${(c * 14).toFixed(0)}deg) saturate(${(1 - c * .35).toFixed(2)}) brightness(${(1 + c * .12).toFixed(2)})` : '';
  if (c >= 1) return l9Faint();
  // ---- 気づき ----
  if (l9.swapped && l9.walk > 40) { l9.swapped = false; l9Say('swap', '……振り返ると、さっきまであった家が、別の家になっている気がする。', 5.5); }
  l9.gustT -= dt; if (l9.gustT < 0) { l9.gustT = 7 + Math.random() * 12; if (!home) noiseHit(2.6, 'bandpass', 420, .8, .06 + wx.wind * .07, 1.1); else if (wx.wind > .6) noiseHit(.5, 'bandpass', 240, 8, .12, .1); }
  if (!home) { l9.dripT -= dt; if (l9.dripT < 0) { l9.dripT = 1.5 + Math.random() * 4; drip(); } }

  if (l9Ways(dt, rd, moved)) return;
  setPrompt(useLabel());
}
function l9Weather(s) { l9.sky = s; l9.skyT = s === 'storm' ? 32 + Math.random() * 25 : 30 + Math.random() * 40; if (L9_SKY_MSG[s]) l9Say('sky-' + s, L9_SKY_MSG[s], 5); }

// ---------- 出口 ----------
function l9Ways(dt, rd, moved) {
  const w = level9, { S } = L9;
  // 矢印：区画を出たときに、標識の指す側だったかどうかで数える
  const cx = Math.floor(cam.x / S), cy = Math.floor(cam.y / S);
  if (cx !== l9.cx || cy !== l9.cy) {
    const old = w.chunks.get(l9Key(l9.cx, l9.cy)), d = L9_DIR.findIndex(q => q[0] === cx - l9.cx && q[1] === cy - l9.cy), came = l9.came;
    l9.cx = cx; l9.cy = cy; l9.came = d < 0 ? undefined : (d + 2) % 4;
    // 入ってきた所へ引き返しただけなら数えない
    if (old && old.sign && d >= 0 && rd < L9.RW + 1.5 && l9.seen === old && (d !== came || d === old.sign.d)) {
      const ok = d === old.sign.d;
      l9.follow = ok ? Math.max(0, l9.follow) + 1 : l20Has('Level 69η') ? Math.min(0, l9.follow) - 1 : 0;
      const n = Math.abs(l9.follow);
      if (n >= L9_SIGN_N) { l9.follow = 0; ok ? l9ToCity() : l9NotYet('Level 69η', '矢印に逆らって歩き続けた。いつのまにか道が消え、足もとは柔らかい土になっている。小さなテントがひとつ、ぼんやり灯っている。', '……気がつくと、もとの夜道だった。'); return true; }
      if (n === 1) toast(ok ? '矢印の指すほうへ進んだ。' : '矢印の指すのとは、ちがうほうへ進んだ。', 3.5);
      else if (n === 3) toast(ok ? '矢印に従って、ずいぶん歩いた。……道の先が、わずかに明るい気がする。' : '矢印に逆らって、ずいぶん歩いた。……家の並びが、まばらになってきた気がする。', 5);
    }
  }
  const here = l9Chunk(w, cam.x, cam.y);
  if (here && here.sign && Math.hypot(here.sign.x - cam.x, here.sign.y - cam.y) < 5) { l9.seen = here; l9Say('sign', '矢印の標識だ。路面にも、同じ向きの矢印が描かれている。……どこへ行かせたいのだろう。', 5.5); }
  // 細い道
  for (const c of l9Near(w, cam.x, cam.y)) if (c.alley) {
    const a = c.alley, dx = cam.x - a.x, dy = cam.y - a.y, u = dx * a.nx + dy * a.ny, v = -dx * a.ny + dy * a.nx;
    if (Math.abs(v) > .55 || u < -.5 || u > a.len + 1) continue;
    if (u > .5) l9Say('alley', '板塀にはさまれた、細い道。奥は真っ暗で、街灯の光も届かない。', 4.5);
    if (u > a.len - .6) { l9NotYet('Level 364η', '塀のあいだを進むほど、道は細くなっていった。……背中のほうの街灯が、ふっと見えなくなった。', '……後ずさりすると、道の入口まで戻っていた。', { x: a.x - a.nx * .6, y: a.y - a.ny * .6, a: Math.atan2(-a.ny, -a.nx) }); return true; }
  }
  // 踏切：線路をたどると、二月駅（Level 20η）へ
  for (const c of l9Near(w, cam.x, cam.y)) if (c.rails) {
    const a = c.rails, dx = cam.x - a.x, dy = cam.y - a.y, u = Math.abs(dx * a.nx + dy * a.ny), v = -dx * a.ny + dy * a.nx;
    if (u < 7 && Math.abs(v) < 4) l9Say('rails', '踏切だ。遮断機は上がったまま、警報機は黙っている。……錆びていない線路が、家並みの裏へ続いている。', 5.5);
    if (Math.abs(v) > .8 || u > a.len + 1) continue;
    if (u > L9.RW + 3) l9Say('rails2', '枕木を踏んで歩く。線路の先のほうに、小さな灯りが見える。', 4.5);
    if (u > a.len - .5) { state = 'transition'; setPrompt(''); fadeTo(1, 1.8); setTimeout(() => { if (scene === 'level9') { animFn = null; moveMul = 1; fxFilter = ''; enterLevel20n('l9'); } }, 2200); return true; }
  }
  // 野原：道から離れて歩き続ける
  if (rd > 8.8 && !w.inHouse) {
    l9.field = Math.min(1, l9.field + moved / 11);
    if (l9.field > .1) l9Say('field', '家の裏手は、背の高い草の野原だった。街灯の光が、背中で小さくなっていく。', 5);
    if (l9.field >= 1) { l9ToWheat(); return true; }
  } else l9.field = Math.max(0, l9.field - dt * .5);
  return false;
}
// 野原の先：夜が白く明けて、Level 10 の麦畑へ
function l9ToWheat() {
  state = 'transition'; setPrompt('');
  toast('草をかき分けるうちに、霧が白んできた。……夜が、明けていく。', 3.5);
  fadeTo(1, 2.4, '#dfe4e6');
  setTimeout(() => { if (scene === 'level9') { animFn = null; moveMul = 1; fxFilter = ''; enterLevel10('field'); } }, 2900);
}
// 矢印の先：Level 11 へ
function l9ToCity() {
  state = 'transition'; setPrompt(''); toast('矢印のとおりに歩き続けた。……角の向こうが、昼のように明るい。', 3.5); fadeTo(1, 2, '#fff');
  setTimeout(() => { if (scene === 'level9') { animFn = null; moveMul = 1; fxFilter = ''; enterLevel11('arrow'); } }, 2500);
}
// いちばん近い道の上
function l9RoadNear() {
  let best = null, bd = 1e9;
  for (const c of l9Near(level9, cam.x, cam.y)) for (const p of c.paths) for (let s = 0; s <= p.len; s += 1) { const q = l9PathAt(p, s), d = Math.hypot(q.x - cam.x, q.y - cam.y); if (d < bd) { bd = d; best = { x: q.x, y: q.y, a: Math.atan2(q.ty, q.tx) }; } }
  return best || level9.spawn;
}
function l9NotYet(name, text, back, to, color = '#000') {
  state = 'transition'; setPrompt('');
  fadeTo(1, 1.4, color);
  setTimeout(() => {
    if (scene !== 'level9') return;
    l20Gate(name, text, () => {
      if (scene !== 'level9') return;
      const p = to || { x: cam.x, y: cam.y, a: cam.a };
      placePlayer(p); l9.px = p.x; l9.py = p.y; l9.field = 0; l9.cx = Math.floor(p.x / L9.S); l9.cy = Math.floor(p.y / L9.S); l9.came = undefined;
      state = 'game'; fadeTo(0, 1.4); toast(back, 4.5);
    }, 'l9');
  }, 1500);
}

// ---------- 冷えきって気を失う：知らない家の寝台で目を覚ます ----------
function l9Faint() {
  const w = level9;
  state = 'transition'; setPrompt('');
  toast('……もう、足が前に出ない。', 3);
  let t = 0; const h0 = cam.h;
  animFn = dt => { t += dt; cam.h = Math.max(.12, h0 - t * .35); cam.pitch = Math.min(50, t * 40); };
  noiseHit(.6, 'lowpass', 160, 1, .5, .02);
  fadeTo(1, 2);
  setTimeout(() => {
    if (scene !== 'level9') return;
    animFn = null;
    let h = null, bd = 1e9;
    for (const c of l9Near(w, cam.x, cam.y)) for (const q of c.houses || []) { const d = Math.hypot(q.x - cam.x, q.y - cam.y); if (d < bd) { bd = d; h = q; } }
    if (h) {
      if (!h.near) { l9HouseNear(w, h); w.nearHouses.add(h); w.sprites.push(...h.near.uses); }
      const [x, y] = h.near.bed; placePlayer({ x, y, a: Math.atan2(h.near.bedDir[1] - y, h.near.bedDir[0] - x) }); l9.px = x; l9.py = y;
    } else placePlayer(l9RoadNear());
    l9.cx = Math.floor(cam.x / L9.S); l9.cy = Math.floor(cam.y / L9.S); l9.came = undefined;
    l9.cold = .15; l9.warned = 0; fxFilter = ''; moveMul = 1;
    fadeTo(0, 3); state = 'game';
    toast(h ? '……目が覚めると、知らない家の寝台のそばにいた。服は、もう乾いている。誰が運んだのだろう。' : '……目が覚めた。雨は、もう気にならない。', 6.5);
  }, 3400);
}

// ---------- 調べられる物 ----------
SPRITE_LABEL.l9door = s => l9.busy ? '' : s.house.diner ? '[E] 「大衆食堂」の戸を開ける' : s.house.fantasy ? '[E] 「Fantasy」と書かれた扉を開ける' : s.house.doorOpen ? '[E] 玄関の扉を閉める' : '[E] 玄関の扉を開ける';
SPRITE_USE.l9door = s => {
  if (s.house.diner) { const L = l9; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.7, 'bandpass', 700, 5, .14, .06); fadeTo(1, 1.6, '#fff4dc'); toast('のれんの向こうに、明かりと、大勢の声がある。……外から見た家より、ずっと広い。', 4.5); setTimeout(() => { if (scene !== 'level9' || l9 !== L) return; animFn = null; fxFilter = ''; moveMul = 1; cam.pitch = 0; enterLevel61n('l9'); }, 2200); return; }
  if (s.house.fantasy) { const L = l9; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.12, 'bandpass', 1500, 3, .16, .005); setTimeout(() => noiseHit(1, 'bandpass', 520, 9, .12, .1), 160); fadeTo(1, 1.6, '#f4f8f4'); toast('扉のすきまから、昼の光があふれてきた。……草の匂いがする。', 4.5); setTimeout(() => { if (scene !== 'level9' || l9 !== L) return; animFn = null; fxFilter = ''; moveMul = 1; cam.pitch = 0; enterFantasy('l9'); }, 2200); return; }
  const h = s.house, q = l9Loc(h, cam.x, cam.y);
  if (h.doorOpen && Math.abs(q[0] - h.doorX) < .4 && Math.abs(q[1] + h.hd - .05) < .25) { toast('戸口に立っていると、閉められない。', 2.5); return; }
  h.doorOpen = !h.doorOpen;
  noiseHit(.12, 'bandpass', 1500, 3, .16, .005);
  setTimeout(() => h.doorOpen ? noiseHit(.8, 'bandpass', 520, 9, .12, .1) : noiseHit(.25, 'lowpass', 220, 1, .6, .005), h.doorOpen ? 120 : 380);
  if (h.doorOpen) l9Say('door', '鍵は、かかっていなかった。', 3);
};
SPRITE_LABEL.l9switch = '[E] 照明のスイッチを押す';
SPRITE_USE.l9switch = () => { blip(1500, .02, 'square', .05); toast(l9.msg.sw ? 'カチッ。……やはり、点かない。' : 'カチッ。……点かない。この家には、電気が来ていないようだ。', 3.5); l9.msg.sw = true; };
SPRITE_LABEL.l9trash = s => s.opened ? '[E] ほかの缶も調べる' : '[E] ごみ箱の中を見る';
SPRITE_USE.l9trash = s => {
  noiseHit(.2, 'bandpass', 2600, 6, .16, .005); setTimeout(() => noiseHit(.15, 'bandpass', 3300, 8, .1, .005), 170);
  if (!s.opened) { s.opened = true; toast('ごみ箱は、封の切られていない缶詰でいっぱいだ。ラベルには何も書かれていない。……持つと、やけに重い。', 5.5); return; }
  setTimeout(() => noiseHit(.4, 'bandpass', 1900, 4, .12, .1), 350);
  s.n = (s.n || 0) + 1;
  toast(s.n === 1 ? '缶を開けた。……中には、拳銃が 1 丁。弾倉は空だ。食べ物は、どこにも入っていない。' : pick(['次の缶にも、拳銃。弾は入っていない。', 'また拳銃だ。薬室を覗いても、空っぽ。', 'どの缶を開けても、弾の無い拳銃ばかり。……誰が、何のために。']), 5);
};
SPRITE_LABEL.l9knit = '[E] 編みかけの編み物を見る';
SPRITE_USE.l9knit = () => { rustle(); toast('編みかけの……何だろう。袖のようなものだけで、自分の背丈ほどもある。人が着るには、大きすぎる。', 5.5); };
SPRITE_LABEL.l9stairs = '[E] 階段を見上げる';
SPRITE_USE.l9stairs = () => toast('階段は、途中で天井にぶつかって終わっている。外から見た 2 階へ上がる方法は、無いらしい。', 5);
SPRITE_LABEL.l9drawer = s => s.opened ? '' : '[E] 引き出しを開ける';
SPRITE_USE.l9drawer = s => {
  if (s.opened) return;
  s.opened = true; noiseHit(.35, 'bandpass', 500, 2, .2, .04);
  const r = l9Hash(s.house.seed, 5);
  if (r < .5) { addBattery(.6); toast('引き出しの奥に、電池があった。ライトに入れた。', 4); }
  else toast(r < .7 ? '毛糸の玉と、腕ほどの長さの編み針。' : r < .85 ? '古い写真が 1 枚。この家が写っている。……屋根の形だけが、ちがう。' : '引き出しは空だ。底に、うっすらと埃が積もっている。', 4.5);
};
SPRITE_LABEL.l9bed = '[E] 寝台で休む';
SPRITE_USE.l9bed = () => {
  state = 'transition'; setPrompt(''); rustle();
  fadeTo(1, 1.6);
  toast('冷えた体を、毛布の下に押し込んだ。……雨の音が、遠くなっていく。', 4);
  setTimeout(() => {
    if (scene !== 'level9') return;
    l9.cold = 0; l9.warned = 0; fxFilter = '';
    l9Weather(l9.sky === 'storm' ? 'calm' : pick(['mist', 'drizzle', 'calm']));
    Object.assign(level9.weather, L9_SKY[l9.sky]);
    fadeTo(0, 2.4); state = 'game';
    toast('少し眠っていたらしい。体は温まった。……外は、まだ夜だ。', 5);
  }, 3800);
};
