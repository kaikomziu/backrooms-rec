// ---------- Level 9223372036854775807（本当の最終階層） ----------
// ・白黒のコンクリートの世界。どこまでも続くような階段（290 段）が「終わり」へ続く。まわりには、出口を探して来たものたちが立ち尽くしている。敵はいない
// ・入口：Level -10000η の管の端で、同じ所をくり返し、階層の数字があふれる（js/game/levelm10000.js の snEdge）
// ・出口は無い。最後の段で手を伸ばすと、テープが終わる
// ・どこまで歩いても、階段は遠ざかりきらない（離れすぎると、少し引き戻す）
let levelfinal = null, v807 = null;
const F807_NAME = 'LEVEL 9223372036854775807';
function enterLevelfinal(how) {
  const w = levelfinal = buildLevelfinal(levelSeed()); w.seed = lastSeed; world = w; scene = 'levelfinal'; animFn = null; moveMul = 1; lightLevel = 1; vlight.on = false; fxFilter = 'grayscale(1) contrast(1.1)';
  const L = v807 = { t: 0, on: false, th: 0, a: 0, stare: 0, busy: false, msg: {}, quiet: 0 }; w.blockFn = f807Block;
  setLevelName(F807_NAME); saveProgress('levelfinal'); placePlayer(w.spawn); cam.h = w.eye;
  state = 'transition'; if (!settings.calm) doGlitch(.8); fadeTo(0, 3, '#fff'); setTimeout(() => { if (v807 === L && state === 'transition' && !L.busy) state = 'game'; }, 1200);
  setTimeout(() => { if (v807 === L && scene === 'levelfinal') { L.quiet = L.t + 6; toast(how === 'rewind' ? '……テープは、ここから続いている。階段の下だ。' : how === 'm10000' ? '数字が、ひと回りした。……色の無い場所に、立っている。' : '色の無い場所に、立っている。……灰色の平らな床が、どこまでも続いている。', 5.5); } }, 2200);
}
const f807Say = (id, s, sec = 5) => { const L = v807; if (L.msg[id] || L.quiet > L.t) return; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); };
const f807Wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const f807Z = th => th <= 0 ? 0 : Math.min(F807.STEPS, Math.floor(th / F807.D) + 1) * F807.H;
function f807Block(x, y, r) {
  const L = v807, { C, D, R0, R1, A0, STEPS } = F807, dx = x - C, dy = y - C, d = Math.hypot(dx, dy); if (d < R0 + r * .6) return true;
  if (d > 3.2 && d < 3.42 && dy < 0) { const k = Math.floor((Math.atan2(dy, dx) + Math.PI * .98) / (Math.PI * .96 / 34)); if (k >= 0 && k < 34) return true; }
  const a = Math.atan2(dy, dx);
  if (L.on && L.th > D) { const nt = L.th + f807Wrap(a - L.a); return d > R1 || nt > STEPS * D - .04; }
  if (L.on || d > R1 + r) return false; const k = Math.floor(((a - A0) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2) / D); return k >= 1 && k <= 6;
}
function updateLevelfinal(dt) {
  const L = v807, w = levelfinal; if (!L || !w) return; L.t += dt; const { C, D, R0, R1, A0, STEPS } = F807, dx = cam.x - C, dy = cam.y - C, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  if (state === 'game' && !L.busy) {
    if (L.on) { L.th += f807Wrap(a - L.a); if (L.th < -D * .6 || (L.th <= D && d > R1 + .1)) L.on = false; }
    else { const rel = f807Wrap(a - A0); if (d > R0 && d < R1 && rel > -D && rel < D) { L.on = true; L.th = rel; } }
    L.a = a;
    if (d > 20) { const sx = Math.round(-dx / d * 3) * 2, sy = Math.round(-dy / d * 3) * 2; cam.x += sx; cam.y += sy; w.off.x -= sx / 2; w.off.y -= sy / 2; f807Say('far', 'どこまで歩いても、階段は、あれ以上小さくならない。', 5); }
  }
  const z = L.on ? f807Z(L.th) : 0; cam.h += (w.eye + z - cam.h) * (1 - Math.exp(-dt * 11)); if (state !== 'game' || L.busy) return;
  if (L.t > 9) f807Say('crowd', '人のかたちをしたものが、数えきれないほど立っている。……みんな、出口を探して、ここまで来た。', 6);
  if (d > 8) f807Say('near', 'すぐそばを通っても、こちらを見ない。', 4.5);
  if (L.on && L.th > D * 60) f807Say('mid', '段は、冷たい。……上へ行くほど、音が無くなる。', 4.5);
  if (L.on && L.th > D * 29) f807Say('s29', '29 段。……階段は、まだ続いている。', 4.5);
  if (L.on && L.th > D * 100) f807Say('s100', '下は、もう灰色に溶けて見えない。……上も、同じだ。', 5);
  if (L.on && L.th > D * 200) f807Say('s200', '同じ段を、踏みつづけている気がする。……それでも、少しずつ高くなっている。', 5.5);
  const top = L.on && L.th > D * (STEPS - 1.6); if (top) { L.stare += dt; if (L.stare > 4) f807Say('tear', '黒なのか、白なのか、わからない。……見ていると、涙が出てくる。', 6); } else L.stare = 0;
  fxFilter = `grayscale(1) contrast(1.1)${L.stare > 4 && !settings.calm ? ` blur(${Math.min(1.4, (L.stare - 4) * .12).toFixed(1)}px)` : ''}`;
  if ((L.hum = (L.hum || 0) - dt) < 0) { L.hum = 2.2; noiseHit(2.6, 'lowpass', top ? 900 : 120, .4, top ? .09 : .05, .9); }
  setPrompt(useLabel());
}
function f807Step() { noiseHit(.09, 'bandpass', 620 + Math.random() * 160, 1.6, .2); noiseHit(.14, 'lowpass', 210, 1, .14); }
async function f807End() {
  const L = v807; if (!L || L.busy) return; L.busy = true; talkOpen(); const k = await ask(['手を伸ばす', '引き返す'], '', 'この先に何があるのか、だれも知らない。……あと一歩で、届く。'); if (v807 !== L) return; if (TALK.on) talkClose(); if (k !== 0) { L.busy = false; return; }
  state = 'transition'; setPrompt(''); if (!settings.calm) doGlitch(1); staticBurst(2, .14); fadeTo(1, 3.5, '#fff');
  setTimeout(() => { if (v807 !== L || scene !== 'levelfinal') return; fxFilter = ''; unlockMouse(); showMsg('<div>THE END?</div><div class="jp">テープは、ここで終わっている。<br>その先の色を、映像を見た人は、だれも言葉にできなかった。</div><div class="k">PRESS ENTER</div>', () => MP.active ? enterLevelfinal('rewind') : backToTitle()); }, 4200);
}
FLOOR_USE.push({ label: () => scene === 'levelfinal' && v807 && !v807.busy && v807.on && v807.th > F807.D * (F807.STEPS - 1.6) ? '[E] 「終わり」に手を伸ばす' : '', use: f807End });
