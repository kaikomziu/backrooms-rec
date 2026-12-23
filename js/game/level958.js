// ============================================================
//  Level 958（天体観測）
//  入るたびに、牧草地・小麦畑・草原・山地・川岸のどれか 1 つになる（同じ確率）。いつも真夜中で、雲は無い
//  ・着いた場所の近くに、必ず望遠鏡がある。のぞくと、天体を 8 つ（＋ 1 つ）見つけられる（記録はブラウザに残る）
//  ・見上げた姿勢で E：寝転ぶ。山地のベンチと川岸の倒木には座れる
//  ・空を見つめ続けると、少しぼんやりする。離れると、すぐに治る
//  ・出口は 1 つだけ：着いた場所から遠く（70）まで離れると、来る前にいた階層へ戻る
//  敵も、ほかの人も、動物もいない。原文にある虫の声と羽音は、入れていない（草のこすれる音だけ）
// ============================================================
let level958 = null, l958 = null, s9From = null, s9Snd = null;
const S9_FROM = 'brrec-958from', S9_SEEN = 'brrec-958', s9Store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* 使えない環境では、覚えておかない */ } return null; };
const s9Seen = () => (s9Store(S9_SEEN) || '').split(',').filter(k => S9_OBJ.some(o => o.k === k));

function enterLevel958(how) {
  // 来る前の階層を覚えておく（出口は、そこへ戻るだけ）
  if (how !== 'rewind' && scene !== 'level958' && MP_WORLDS[scene]) { s9From = scene; if (!MP.active) s9Store(S9_FROM, scene); } if (!s9From) s9From = MP_WORLDS[s9Store(S9_FROM)] ? s9Store(S9_FROM) : 'level10';
  const w = buildLevel958(levelSeed()); w.seed = lastSeed; level958 = w; world = w; scene = 'level958'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l958 = { how, t: 0, msg: {}, quiet: 0, walk: 0, gaze: 0, still: 0, px: 0, py: 0, busy: false, sit: null, lie: false, gup: 0, met: 14 + Math.random() * 20, call: 12 + Math.random() * 14, find: 0, idle: 0, tc: null, gust: 0 };
  w.blockFn = s9Block; setLevelName('LEVEL 958'); saveProgress('level958'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; cam.pitch = PH * .16; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5); s9Audio();
  state = 'transition'; doGlitch(.2); fadeTo(0, 3.2); setTimeout(() => { if (scene === 'level958' && l958 === L && state === 'transition' && !L.busy) state = 'game'; }, 1100);
  const m = { pasture: '広い牧草地の真ん中に、立っていた。……空が、星で埋まっている。', wheat: '黄金色の麦畑を通る、道の端に立っていた。……空が、星で埋まっている。', grass: '背の高い草に囲まれた、丸い空き地に立っていた。……空が、星で埋まっている。', mount: '山の上の、小さな見晴らし台だ。風が強い。……空が、星で埋まっている。', river: '広い川岸に立っていた。静かな水に、星空がそのまま映っている。' };
  setTimeout(() => { if (scene === 'level958' && l958 === L) { L.quiet = L.t + 7; toast((how === 'rewind' ? '……テープはここから続いている。\n' : '') + m[w.kind], 6); } }, 1900);
}
const s9Say = (id, s, sec = 5) => { const L = l958; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = true; L.quiet = L.t + sec + 2; toast(s, sec); return true; };
function s9Block(x, y, r) {
  const w = level958, bx = x >> 1, by = y >> 1; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const l = w.bk.get((by + j) * 1024 + bx + i); if (l) for (const [a, b, c] of l) { const d = Math.hypot(x - a, y - b); if (d < c + .13 && d < Math.hypot(cam.x - a, cam.y - b)) return true; } }
  if (w.form === 3 && y < s9Edge(x) + .5 && y < cam.y + 1e-6) return true;                   // 崖の縁
  if (w.form === 4 && y < s9Near(x) + .12 && y - s9Near(x) < cam.y - s9Near(cam.x)) return true;   // 川
  return false;
}
function s9Step() {
  const k = level958.kind, x = cam.x, y = cam.y, n = noiseHit, m = Math.random;
  if (k === 'river' && y < s9Near(x) + 8) { n(.1, 'bandpass', 1500 + m() * 900, 1.1, .17); n(.07, 'bandpass', 3100 + m() * 900, 1.4, .07, .02); n(.1, 'lowpass', 240, 1, .16); return; }   // 石
  if (k === 'wheat' && Math.abs(x - s9Road(y)) < 1.1 || k === 'mount' && y < S9.O + 6) { n(.1, 'bandpass', 1100 + m() * 500, .9, .08); n(.12, 'lowpass', 230, 1, .22); return; }
  if (k === 'wheat' || k === 'grass' && Math.hypot(x - S9.O, y - S9.O) > level958.clr) { n(.34, 'bandpass', 2400 + m() * 900, .7, .13, .07); n(.13, 'lowpass', 210, 1, .13); return; }   // かき分ける
  n(.16, 'highpass', 1700 + m() * 900, .8, .05, .02); n(.12, 'lowpass', 200, 1, .17);
}

// ---------- 音：風・草・水・山の唸り ----------
function s9Audio() {
  if (!actx || s9Snd) return; const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  s9Snd = { wind: loop('bandpass', 230, .8), leaf: loop('bandpass', 2700, .5), howl: loop('bandpass', 470, 7), water: loop('bandpass', 760, .7) };
  setInterval(() => { if (scene !== 'level958') for (const k in s9Snd) s9Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }, 400);   // 階層を出たら止める
}
function s9Sound(dt) {
  const L = l958, w = level958, k = w.kind, t = L.t; L.call -= dt;
  if (s9Snd) { const n = actx.currentTime, g = (o, v) => s9Snd[o].g.gain.setTargetAtTime(v, n, .5), s = .6 + .4 * Math.sin(t * .37) * Math.sin(t * .21 + 1), q = w.tel ? .55 : 1, M = k === 'mount'; g('wind', (M ? .34 : .05) * s * q); g('leaf', ({ mount: .075, wheat: .05, grass: .05, river: .018, pasture: .02 })[k] * s * q); g('howl', M ? .09 * Math.max(0, Math.sin(t * .29) * Math.sin(t * .13 + 2)) * q : 0); g('water', k === 'river' ? .035 * Math.max(.2, 1 - Math.max(0, cam.y - s9Near(cam.x)) / 14) * q : 0); s9Snd.howl.f.frequency.setTargetAtTime(430 + 170 * Math.sin(t * .41), n, .6); s9Snd.wind.f.frequency.setTargetAtTime((M ? 260 : 210) + 70 * s, n, .6); }
  if (L.call > 0 || !actx) return; L.call = 22 + Math.random() * 34; const n = actx.currentTime;
  const tone = (type, a, b, at, len, vol, lp) => { const o = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain(); o.type = type; f.type = 'lowpass'; f.frequency.value = lp; o.frequency.setValueAtTime(a, n + at); o.frequency.linearRampToValueAtTime(b, n + at + len); g.gain.setValueAtTime(0, n + at); g.gain.linearRampToValueAtTime(vol, n + at + len * .25); g.gain.linearRampToValueAtTime(0, n + at + len); o.connect(f); f.connect(g); g.connect(bus); o.start(n + at); o.stop(n + at + len + .05); };
  if (k === 'wheat') { tone('sawtooth', 118, 88, 0, 1.9, .03, 340); s9Say('cow', '……遠くで、牛の鳴く声がした。見渡しても、姿は無い。', 5); }
  else if (k === 'river') { const f = 1500 + Math.random() * 500; for (let i = 0; i < 3; i++) tone('sine', f, f * (i & 1 ? .86 : 1.1), i * .24, .16, .016, 6000); }
}

// ---------- 毎フレーム ----------
const s9D = p => Math.hypot(p.x - cam.x, p.y - cam.y), s9Front = p => { const dx = p.x - cam.x, dy = p.y - cam.y, d = Math.hypot(dx, dy); return d < .3 || (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d > .35; };
function updateLevel958(dt) {
  const L = l958, w = level958; if (!L || !w) return; L.t += dt; w.t = L.t;
  // 流れ星
  if (w.met) { w.met.t += dt; if (w.met.t > w.met.d * 1.1) w.met = null; } else if ((L.met -= dt) < 0) { L.met = 24 + Math.random() * 46; const a = (w.tel ? w.tel.az : cam.a) + (Math.random() - .5) * 1.1, z = w.up ? .95 : .35 + Math.random() * .4, d = (Math.random() < .5 ? -1 : 1) * (.25 + Math.random() * .3), v = (p, e) => [Math.cos(p) * Math.cos(e), Math.sin(p) * Math.cos(e), Math.sin(e)]; w.met = { a: v(a, z), b: v(a + d, z - .1 - Math.random() * .16), t: 0, d: .6 + Math.random() * .5 }; if (!w.tel && state === 'game') setTimeout(() => { if (l958 === L && !L.busy) s9Say('met', '流れ星だ。', 2.5); }, 900); }
  if (w.fruit) s9Bar(w.fruit);
  if (state !== 'game') return; s9Sound(dt);
  if (w.tel) return s9Look(dt);
  const x = cam.x, y = cam.y, moved = Math.hypot(x - L.px, y - L.py), far = Math.hypot(x - w.spawn.x, y - w.spawn.y); L.walk += moved; L.px = x; L.py = y; L.still = moved > dt * .1 ? 0 : L.still + dt;
  if (L.sit || L.lie) { moveMul = 0; L.gup = keys.KeyW || keys.ArrowUp || keys.KeyS || keys.ArrowDown || Math.abs(touchMove.y) > .5 ? L.gup + dt : 0; if (L.gup > .5) { if (L.lie) s9Lie(false); else s9Rise(); } }
  else moveMul = w.kind === 'wheat' && Math.abs(x - s9Road(y)) > 1.1 || w.kind === 'grass' && Math.hypot(x - S9.O, y - S9.O) > w.clr ? .74 : 1;
  cam.h += ((L.sit ? .43 : w.eye) - cam.h) * (1 - Math.exp(-dt * 5));
  s9Daze(dt, L.lie || cam.pitch > PH * .14 && L.still > 1);
  // ---- 気づくこと ----
  if (L.t > 11 && s9D(w.scope) < 3) s9Say('scope', '目の前に、望遠鏡が据えてある。……まるで、来るのを待っていたみたいに。', 5);
  if (L.t > 55) s9Say('warm', '夜なのに、寒くない。やわらかい風が吹いている。', 4.5); if (L.t > 150) s9Say('night', 'もう、ずいぶん経つ。……星は、少しも動いていない。', 5); if (L.t > 320) s9Say('cloud', '雲が、ひとつも流れてこない。', 4);
  if (w.kind === 'mount' && L.t > 24) s9Say('wind', '風が唸り、木々がいっせいに鳴る。……見下ろす森は、どこまで行っても平らだ。', 5.5); if (w.hat && s9D(w.hat) < 2.4) s9Say('hat', '空き地の端に、麦わら帽子が落ちている。', 4); if (w.peak && L.t > 32) s9Say('peak', '地平線の向こうに、とてつもなく大きな岩山が見える。', 4.5);
  if (w.fruit && L.t > 20 && w.fruit.d < 32) s9Say('fruit', '川の砂州に、木が 1 本立っている。丸い実が、いくつもなっている。', 5); if (w.fruit && w.fruit.push > 9) s9Say('fruit2', '……歩いても歩いても、あの木に近づけない。', 5);
  if (far > 26) s9Say('far', '振り返ると、望遠鏡がずいぶん小さく見える。', 4.5); if (far > 50) s9Say('far2', '空はそのままなのに、足もとの景色が、少しずつぼやけていく。……このまま行けば、元の場所へ戻る気がする。', 6);
  if (far > S9.R && !L.busy) return s9Leave(); if (scene === 'level958' && !L.busy) setPrompt(useLabel());
}
// 砂州の木は、近づいた分だけ遠ざかる
function s9Bar(o) { if (!o.x) { o.tex = S9T.fruit; o.h = 1.7; o.w = 1.5; o.k = [.42, .46, .54]; o.x = S9.O + 14; o.push = 0; } const d = o.x - cam.x; if (Math.abs(d) < 14) { const n = cam.x + (d < 0 ? -14 : 14); o.push += Math.abs(n - o.x); o.x = n; } o.y = s9Near(o.x) - 4.6; o.d = Math.hypot(o.x - cam.x, o.y - cam.y); }
// 空を見つめ続けると、ぼんやりする。目を離して歩けば、すぐに治る
function s9Daze(dt, on) {
  const L = l958; L.gaze = on ? L.gaze + dt : Math.max(0, L.gaze - dt * 9); const k = Math.max(0, Math.min(1, (L.gaze - 35) / 90)), b = k * (.75 + .25 * Math.sin(L.t * .7)); fxFilter = b > .02 ? `blur(${(b * 1.1).toFixed(2)}px) brightness(${(1 + b * .16).toFixed(3)}) ` : '';
  if (!on) return; if (L.gaze > 42) s9Say('g1', '……頭が、ぼんやりしてきた。いやな感じは、しない。', 5); if (L.gaze > 85) s9Say('g2', '何をしに来たのか、うまく思い出せない。……思い出さなくても、いい気がする。', 6); if (L.gaze > 140) s9Say('g3', '永遠に、星空を見上げていたい。', 5);
}
function s9Rise() { const L = l958; if (!L.sit) return; L.sit = null; L.gup = 0; rustle(); }
function s9Lie(on) {
  const L = l958, w = level958; if (L.busy) return; L.busy = true; L.gup = 0; setPrompt(''); rustle(); fadeTo(1, .5); if (on) moveMul = 0;
  setTimeout(() => { if (l958 !== L || scene !== 'level958') return; L.lie = on; w.up = on ? 1 : 0; cam.pitch = on ? 0 : PH * .1; L.busy = false; fadeTo(0, 1.1); if (on) s9Say('lie', { pasture: '草の上に寝転んだ。背中が、ほんのり温かい。', wheat: '寝転ぶと、麦の穂が、星の間で揺れている。', grass: '刈った草の匂いがする。空のほかには、何も見えない。', mount: '寝転ぶと、風が頭の上を通りすぎていく。', river: '石の上に寝転んだ。水の音だけが聞こえる。' }[w.kind], 4.5); }, 560);
}

// ================= 望遠鏡 =================
function s9Scoping(on) {
  const L = l958, w = level958; if (L.busy) return; L.busy = true; setPrompt(''); noiseHit(.06, 'bandpass', 2600, 3, .05); fadeTo(1, .3); moveMul = 0;
  setTimeout(() => {
    if (l958 !== L || scene !== 'level958') return; L.busy = false; fadeTo(0, .7);
    if (on) { L.tc = { a: cam.a, p: cam.pitch }; w.tel = L.last || { az: cam.a, alt: .5, h: .085 }; w.tel.see = null; cam.pitch = 0; L.find = 0; L.idle = 17; if (!L.msg.how) { L.msg.how = true; toast(IS_TOUCH ? '右側をなぞると向き、スティックの上下で倍率が変わる。' : 'マウスか ← → ↑ ↓ で向き、W / S で倍率が変わる。', 5); L.idle = 11; } else L.idle = 21; }
    else { L.last = w.tel; w.tel = null; cam.a = cam.ta = L.tc.a; cam.pitch = L.tc.p; moveMul = 1; L.px = cam.x; L.py = cam.y; }
  }, 340);
}
const S9_WIND = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
function s9Look(dt) {
  const L = l958, w = level958, T = w.tel; if (L.busy) return; const q = Math.min(.55, T.h * 4.4), kx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touchMove.x, ky = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0), kz = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + touchMove.y;
  T.az += (cam.a - L.tc.a + kx * dt * 1.6) * q; T.alt = Math.max(.13, Math.min(1.46, T.alt + (cam.pitch / 170 + ky * dt * 1.5) * q)); cam.a = cam.ta = L.tc.a; cam.pitch = 0; T.h = Math.max(.0105, Math.min(.12, T.h * Math.exp(-kz * dt * 1.15))); moveMul = 0;
  s9Daze(dt * .6, true); const seen = s9Seen(), s = T.see; L.idle += dt;
  // 天体を、視野の真ん中に、形が分かる大きさで見ると、見つけたことになる
  if (s && s.q > H * .075) { L.find += dt; if (L.find > 1.1 && !seen.includes(s.o.k)) { seen.push(s.o.k); s9Store(S9_SEEN, seen.join(',')); L.find = 0; L.idle = 0; L.quiet = L.t + 8; blip(660, .12, 'sine', .04); setTimeout(() => blip(990, .22, 'sine', .035), 130); const n = seen.filter(k => k !== 'win').length; toast(`${s.o.secret ? '？？？' : s.o.n}\n${s.o.t}`, 7); if (n === 8 && !s.o.secret) setTimeout(() => { if (l958 === L) toast('八つの光を、ぜんぶ見つけた。……星図には無い光が、もう一つある。南の、とても低い所だ。', 8); }, 8200); } else if (seen.includes(s.o.k) && L.find > 2.5 && L.idle > 8 && !L.msg['re' + s.o.k]) { L.msg['re' + s.o.k] = true; toast(`${s.o.secret ? '四角い光' : s.o.n}\n${s.o.t}`, 5); L.idle = 0; } } else L.find = 0;
  if (L.idle > 24 && T.h > .03) { L.idle = 0; const o = S9_OBJ.find(o => !seen.includes(o.k) && !o.secret) || (seen.includes('win') ? null : S9_OBJ.find(o => o.secret)); if (o) toast(`まだ見ていない光がある。\n${o.hint || '南の、とても低い所。星ではないように見える。'}`, 7); }
  const d = ((T.az * 57.2958 + 90) % 360 + 360) % 360; setPrompt(`[E] 離れる　${S9_WIND[Math.round(d / 45) & 7]} ${Math.round(d)}°・高さ ${Math.round(T.alt * 57.2958)}°・${Math.round(2.2 / T.h)} 倍　見つけた天体 ${seen.filter(k => k !== 'win').length}/8`);
}

// ================= 出口：来る前の階層へ =================
function s9Leave() {
  const L = l958; L.busy = true; state = 'transition'; setPrompt(''); fxFilter = ''; toast('星空が、ふっと遠くなった。', 3); fadeTo(1, 2.2);
  setTimeout(() => { if (scene !== 'level958' || l958 !== L) return; moveMul = 1; animFn = null; const k = MP_WORLDS[s9From] ? s9From : 'level10', f = window[l20EnterName(k)]; if (k === 'level0') arriveLevel0(); else if (typeof f === 'function') f('l958'); else enterLevel10('l958'); }, 2500);
}

// ================= 調べる =================
FLOOR_USE.push({
  label() {
    const L = l958, w = level958; if (scene !== 'level958' || !L || L.busy || state !== 'game') return ''; if (w.tel) return '[E] 離れる'; if (L.lie || L.sit) return '[E] 起き上がる'; const p = s9Pick(); if (p) return p[0];
    return cam.pitch > PH * .15 && L.still > .4 ? '[E] 寝転んで、空を見上げる' : '';
  },
  use() { const L = l958, w = level958; if (L.busy) return; if (w.tel) return s9Scoping(false); if (L.lie) return s9Lie(false); if (L.sit) return s9Rise(); const p = s9Pick(); if (p) p[1](); else s9Lie(true); }
});
function s9Pick() {
  const L = l958, w = level958, k = w.kind, fx = cam.x + Math.cos(cam.a) * .7, fy = cam.y + Math.sin(cam.a) * .7;
  if (s9D(w.scope) < .72 && s9Front(w.scope)) return ['[E] 望遠鏡をのぞく', () => s9Scoping(true)];
  for (const p of w.points) if (s9D(p) < p.r && s9Front(p)) return [p.k === 'bench' ? '[E] ベンチに座る' : '[E] 倒木に腰かける', () => { L.sit = p; L.gup = 0; rustle(); if (p.a !== undefined) cam.a = cam.ta = p.a; else cam.a = cam.ta = -Math.PI / 2; cam.pitch = PH * .16; s9Say('sit' + p.k, p.k === 'bench' ? '木を切って組んだだけの、簡単なベンチだ。……座ると、空が広い。' : '苔のついた倒木に腰かけた。水の中にも、星がある。', 5); }];
  if (w.hat && s9D(w.hat) < 1 && s9Front(w.hat)) return ['[E] 麦わら帽子を手に取る', () => { rustle(); toast('手で編んだ、麦わら帽子だ。新しくも、古くも見える。……ここには、誰もいないのに。\nそっと、元の場所へ戻した。', 6); }];
  if (cam.pitch > PH * .15) return null;
  if (k === 'wheat' && Math.abs(fx - s9Road(fy)) > 1.15) return ['[E] 麦を一つかみ、食べる', () => { rustle(); setTimeout(() => noiseHit(.2, 'bandpass', 1500, 1.5, .08, .04), 350); toast(L.msg.eat ? '香ばしくて、甘い。……折った麦は、もう元どおりに立っている。' : '実を手のひらでもんで、口に入れた。香ばしくて、甘い。', 4.5); L.msg.eat = true; }];
  if (k === 'river' && fy < s9Near(fx) + .1) return ['[E] 川の水に、手をひたす', () => { noiseHit(.35, 'bandpass', 900, 1.2, .14, .03); toast('底の石が、ひとつずつ見えるほど澄んでいる。……手を引くと、映った星がゆっくり元に戻った。', 5.5); }];
  return null;
}
