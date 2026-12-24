// ---------- Level 393η（桜並木） ----------
// ・両脇に桜の続く、片側一車線の堤防がどこまでも続く。いつも昼で、暖かい。危険度 2/5、敵はいない
// ・桜のほかの物にカメラを向け続けたり、写真機で撮ろうとしたりすると、桜吹雪がレンズを遮る（w.storm。描画は js/render/sakura.js）
// ・自動販売機は、昭和・平成の硬貨だけを受け取る。中身はときどき入れ替わり、ごくまれに全部アーモンドウォーターになる。こじ開けても何も起きない
// ・堤防と川の外には地面が無い。田に入ると抜け落ちて、別の階層（L93_FALL）か、まれに The Void
// ・入口：Level 3645η の、花びらの浮く小川　・出口：川べりの、花びらが渦を巻く所 → Level 3645η
let level393 = null, l393 = null;
const L93_FALL = ['Level 394 η', 'Level 394 η', 'Level 10'], L93_VOID = .15;
const L93_DRINK = ['緑茶', '麦茶', 'ミネラルウォーター', '缶コーヒー', 'ミルクティー', 'オレンジジュース', 'りんごジュース', 'サイダー', 'スポーツドリンク', 'お汁粉'];
const l93On = L => scene === 'level393' && l393 === L, l93Say = (id, s, sec = 5) => { const L = l393; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
const l93D = p => Math.hypot(sk93W(p.x - cam.x), p.y - cam.y);

function enterLevel393(how) {
  const w = buildLevel393(levelSeed()); w.seed = lastSeed; level393 = w; world = w; scene = 'level393'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l393 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, sit: null, gup: 0, storm: 0, stormT: 0, look: 0, cool: 20, amb: 0, bird: 5, rip: 0, gustT: 12, gust: 0, wet: 0, purse: [], stock: [], stockT: 0 };
  w.blockFn = l93Block; for (let k = 0; k < 4; k++) l93Stock(k); setLevelName('LEVEL 393η'); saveProgress('level393'); placePlayer(how === 'l3645' ? w.spawnR : w.spawn); w.feet = l93Z(cam.y - L93.M); cam.h = w.feet + w.eye; L.px = cam.x; L.py = cam.y; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.2); fadeTo(0, 2.6, '#fff'); setTimeout(() => { if (l93On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l3645: '水の底が抜けて、明るいほうへ落ちた。……大きな川の岸に、立っている。花びらが、流れてくる。', rewind: '……テープはここから続いている。どこまでも続く、桜並木だ。' };
  setTimeout(() => { if (l93On(L)) { L.quiet = L.t + 7; toast(m[how] || '暖かい風だ。……道の両側に、満開の桜が、どこまでも続いている。', 5.5); } }, 1700);
}
function l93Stock(k) { const L = l393; L.stock[k] = Math.random() < .07 ? Array(5).fill('アーモンドウォーター') : [...L93_DRINK].sort(() => Math.random() - .5).slice(0, 5); }
function l93Block(x, y) {
  const w = level393, X = x - L93.M, Y = y - L93.M; if (Y > L93.WADE || Y < L93.FALL - 1.2) return true;
  const ex = cam.x - L93.M, ey = cam.y - L93.M, near = (a, b, r) => { const e = Math.hypot(sk93W(X - a), Y - b); return e < r && e < Math.hypot(sk93W(ex - a), ey - b); };
  for (const t of w.trees) if (Math.abs(t.y - Y) < .5 && near(t.x, t.y, .31)) return true;
  for (const [a, b, p, q] of w.solids) { const u = Math.abs(sk93W(X - a)) - p, v = Math.abs(Y - b) - q; if (u < .15 && v < .15 && (Math.abs(sk93W(X - a)) < Math.abs(sk93W(ex - a)) || Math.abs(Y - b) < Math.abs(ey - b))) return true; } return false;
}
function l93Step() {
  const Y = cam.y - L93.M, a = Math.abs(Y), st = level393.stairs.some(s => Y > 2.3 && Y < 5 && Math.abs(sk93W(s.x + L93.M - cam.x)) < .45);
  if (Y > L93.W0) { noiseHit(.24, 'bandpass', 620 + Math.random() * 400, 1.1, .2, .012); noiseHit(.14, 'lowpass', 250, 1, .16); } else if (a < 1 || st) { noiseHit(.07, 'bandpass', 1300 + Math.random() * 500, 1, .1); noiseHit(.1, 'lowpass', 190, 1, .2); if (Math.random() < .4) noiseHit(.12, 'highpass', 3200, .8, .02, .01); }
  else if (Y > 7.3) { noiseHit(.09, 'bandpass', 1700 + Math.random() * 600, 1.4, .12); noiseHit(.1, 'lowpass', 220, 1, .16); } else { noiseHit(.15, 'highpass', 1900 + Math.random() * 800, .8, .055, .012); noiseHit(.12, 'lowpass', 190, 1, .18); }
}

function updateLevel393(dt) {
  const L = l393, w = level393; if (!L || !w) return; L.t += dt; w.t = MP.active ? Date.now() / 1000 % 4000 : L.t; w.gust = (w.gust || 0) + L.gust * dt * 1.6; L.gust *= Math.exp(-dt * .5); if ((L.gustT -= dt) < 0) { L.gustT = 14 + Math.random() * 22; L.gust = 1; noiseHit(3.6, 'bandpass', 700, .5, .05, 1.2); }
  L.stormT = Math.max(0, L.stormT - dt); L.storm += ((L.stormT > 0 ? L.stormK || 1 : 0) - L.storm) * (1 - Math.exp(-dt * (L.stormT > 0 ? 3.6 : 1.5))); w.storm = L.storm; if (state !== 'game') return;
  const { M, P } = L93; if (cam.x < M) { cam.x += P; L.px += P; } else if (cam.x >= M + P) { cam.x -= P; L.px -= P; }
  const Y = cam.y - M, moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved; w.feet += (l93Z(Y) - w.feet) * (1 - Math.exp(-dt * 12));
  if (L.sit) { moveMul = 0; cam.h += (w.feet + .4 - cam.h) * (1 - Math.exp(-dt * 3)); if (keys.KeyW || keys.ArrowUp || keys.KeyS || keys.ArrowDown || Math.hypot(touchMove.x, touchMove.y) > .3) L.gup += dt; else L.gup = 0; if (L.gup > .5) l93Rise(); } else { moveMul = Y > L93.W0 ? .7 : Math.abs(Y) > 2.4 && Math.abs(Y) < 5 ? .86 : 1; cam.h += (w.feet + w.eye - cam.h) * (1 - Math.exp(-dt * 14)); }
  // ---- 中身の入れ替わり：見ていない間に ----
  if ((L.stockT += dt) > 150) { L.stockT = 0; w.vends.forEach((v, k) => { if (l93D(v) > 12) l93Stock(k); }); }
  // ---- 気づくこと ----
  if (L.walk > 24) l93Say('road', '車が、一台も通らない。……道の先も、後ろも、桜しか見えない。', 5); if (L.walk > 90) l93Say('noon', '日が、少しも傾かない。ずっと、昼のままだ。', 4.5); if (L.walk > 170) l93Say('food', '食べられる物は、何も見つからない。……長くは、いられない。', 4.5);
  if (w.vends.some(v => l93D(v) < 4.5)) l93Say('vend', '道の脇に、自動販売機が 1 台だけ立っている。……電線は、どこにもつながっていない。', 5); if (Y > 6 && w.whirl.some(q => Math.hypot(sk93W(q.x + M - cam.x), q.y - Y) < 5)) l93Say('whirl', '花びらが、流れずに渦を巻いている。……そこだけ、川の底が見えない。', 5.5);
  if (Y > 3.4) l93Say('river', '大きな川だ。向こう岸にも、同じ田んぼが広がっている。', 4.5); if (Y < -3.6) l93Say('field', '田んぼの水に、土手が映っていない。……地面が、あるように見えるだけだ。', 5.5);
  if (Y < L93.FALL && !cheat.god && !noclip) return l93Fall();
  // ---- 桜のほかの物を、じっと映していると ----
  L.cool -= dt; const o = w.sprites.find(s => s.use === 'l93obj' && !'coin whirl'.includes(s.o) && l93D(s) < 3.4 && (sk93W(s.x - cam.x) * Math.cos(cam.a) + (s.y - cam.y) * Math.sin(cam.a)) / (l93D(s) || 1) > .965), riv = Y > 1 && Y < 7 && Math.sin(cam.a) > .85 && cam.pitch < 30; L.look = moved < dt * .15 && !L.sit && (o || riv) ? L.look + dt : 0;
  if (L.look > 5 && L.cool < 0) { L.look = 0; L.cool = 55; l93Storm(2.2, .8); toast(L.n1 ? '……まただ。桜のほかは、撮らせてくれない。' : '急に、花びらが吹きつけてきた。……桜のほかの物を、撮らせたくないみたいに。', 4.5); L.n1 = 1; }
  l93Sound(dt, Y); if (l93On(L) && !L.busy) setPrompt(L.sit ? '[E] 立ち上がる' : useLabel());
}
function l93Storm(sec, k = 1) { const L = l393; L.stormT = sec; L.stormK = k; L.gust = Math.max(L.gust, 1.6); noiseHit(sec + 1.2, 'bandpass', 1500, .5, .13, .35); noiseHit(sec + .8, 'highpass', 3600, .5, .05, .3); }
function l93Sound(dt, Y) {
  const L = l393, on = f => () => { if (l93On(L)) f(); }; if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 3; noiseHit(4.8, 'lowpass', 460, .6, .03, 1.9); noiseHit(3.6, 'highpass', 2600, .5, .009 + Math.random() * .01, 1.5); }
  const v = Math.max(0, 1 - Math.max(0, 8.6 - Y) / 9) ** 1.5; if (v > .02 && (L.rip -= dt) < 0) { L.rip = .5 + Math.random() * .5; noiseHit(1.4, 'bandpass', 480 + Math.random() * 420, .8, .07 * v, .4); }
  if ((L.bird -= dt) < 0) { L.bird = 9 + Math.random() * 15; if (Math.random() < .5) { blip(1180, .85, 'sine', .012); [[900, 1750], [1010, 2300], [1120, 1500]].forEach(([t, f]) => setTimeout(on(() => blip(f, .11, 'sine', .016)), t)); } else for (let k = 0, n = 3 + (Math.random() * 4 | 0), f = 2500 + Math.random() * 900; k < n; k++) setTimeout(on(() => blip(f + (k & 1 ? 300 : 0) - k * 26, .06, 'sine', .01)), k * 120); }
}
function l93Rise() { const L = l393; if (!L.sit) return; L.sit = null; L.gup = 0; cam.pitch = 0; rustle(); }

// ================= 出口 =================
function l93Out(name, text, sec, how, tail) {
  const L = l393; if (L.busy) return; L.busy = true; L.sit = null; state = 'transition'; setPrompt(''); doGlitch(.5); staticBurst(.3, .1); toast(text, 4.5); fadeTo(1, sec, name === 'The Void' ? '#000' : '#fff');
  const h0 = cam.h, p0 = cam.pitch; let t = 0; animFn = dt => { if (!l93On(L)) { animFn = null; return; } t += dt; cam.h = h0 - t * t * 1.5; cam.pitch = p0 + (PH * .3 - p0) * Math.min(1, t); };
  setTimeout(() => { if (!l93On(L)) return; animFn = null; moveMul = 1; cam.pitch = 0; fxFilter = ''; lightLevel = 1; l20Go(name, how); if (tail) setTimeout(() => { if (state === 'game') toast(tail, 5); }, 7000); }, sec * 1000 + 700);
}
function l93Fall() { const to = L93_FALL.filter(n => l20Has(n)), name = Math.random() < L93_VOID || !to.length ? 'The Void' : pick(to); l93Out(name, '踏み出した足に、何も触れなかった。……土も水も通り抜けて、落ちていく。', 1.3, 'l393'); }

// ================= 触れるもの =================
const l93Purse = () => { const n = l393.purse.length; return n ? `（硬貨 ${n} 枚）` : '（硬貨なし）'; }, L93_YR = c => `${c[0]} ${c[1] === 1 ? '元' : c[1]} 年`;
SPRITE_LABEL.l93obj = s => { const L = l393; if (!L || L.busy) return ''; if (L.sit) return '[E] 立ち上がる'; if (s.gone) return ''; return { vend: s.broken ? '[E] 壊れた自動販売機を見る' : '[E] 自動販売機を使う', bench: '[E] 長椅子に座る', sign: '[E] 案内板を読む', warn: '[E] 立て札を読む', km: '[E] 標識を見る', cam: '[E] 三脚の写真機をのぞく', coin: '[E] 光る硬貨を拾う', whirl: '[E] 渦の中へ、身を沈める' }[s.o]; };
SPRITE_USE.l93obj = s => { const L = l393; if (!L || L.busy) return; if (L.sit) return l93Rise(); L93_DO[s.o]?.(s, L); };
async function l93Vend(s, L) {
  if (s.broken) return toast('中は、空になっている。……警報も、怒る人も、何も来なかった。', 4); talkOpen(); L.busy = true; const st = L.stock[s.k], almond = st[0] === 'アーモンドウォーター', back = () => { if (l393 !== L || !TALK.on) return false; return true; }, end = () => { if (l393 !== L) return; L.busy = false; if (TALK.on) talkClose(); L.px = cam.x; L.py = cam.y; };
  const k = await ask(['硬貨を入れる', 'こじ開ける', 'やめる'], '', `${almond ? '……見本が全部、アーモンドウォーターだ。' : `見本は、${st.slice(0, 3).join('、')}……。ふつうの飲み物だ。`}\n「100円」と書いてある。${l93Purse()}`); if (!back()) return;
  if (k === 2) return end();
  if (k === 1) { const c = await ask(['やめておく', 'こじ開ける'], '', '壊すと、この機械はもう使えない。'); if (!back()) return; end(); if (c === 0) return; [0, 420, 800].forEach(t => setTimeout(() => { if (l93On(L)) { noiseHit(.3, 'lowpass', 300, 1, .5); noiseHit(.12, 'bandpass', 1900, 3, .2); } }, t)); s.broken = true; const f = s.p.q.find(q => q === s.face); f.tex = L93T.vendOff; f.L = f.L.map(() => .7); l110s.bagW += 3; l110Save(); return setTimeout(() => { if (l93On(L)) toast(`前の板が外れて、飲み物が 3 本転がり出た。${l36Bag()}\n……身構えたが、何も起こらない。`, 5.5); }, 1300); }
  if (!L.purse.length) { end(); return toast('硬貨を、持っていない。……道端や長椅子に、落ちていないだろうか。', 4.5); }
  const c = L.purse.shift(); noiseHit(.06, 'highpass', 4200, 4, .16); setTimeout(() => l93On(L) && blip(2100, .05, 'sine', .05), 130);
  if (c[0] === '令和') { L.purse.push(c); end(); setTimeout(() => noiseHit(.05, 'highpass', 3600, 4, .2), 600); const good = L.purse.some(q => q[0] !== '令和'); return toast(`${L93_YR(c)}の硬貨は、すぐに返却口へ戻ってきた。\n……昭和と平成のものしか、受け取らないらしい。${good ? 'ほかの硬貨なら、使えそうだ。' : ''}`, 5.5); }
  const d = await ask(st, '', `${L93_YR(c)}の硬貨が、入った。ボタンが、いっせいに光る。`); if (!back()) return; end(); blip(1500, .06, 'square', .04); setTimeout(() => l93On(L) && noiseHit(.26, 'lowpass', 320, 1, .5), 420); const got = st[d], n = almond ? 2 : 1; l110s.bagW += n; l110Save();
  setTimeout(() => { if (l93On(L)) { gulp(); toast(almond ? `アーモンドウォーターが、2 本続けて落ちてきた。${l36Bag()}` : got === 'お汁粉' ? `缶のお汁粉だ。甘くて、少しだけ、お腹にたまる。${l36Bag()}` : `${got}が出てきた。${got.includes('コーヒー') || got === 'ミルクティー' ? '懐かしい味がする。' : 'よく冷えている。'}残りは、鞄にしまった。${l36Bag()}`, 4.5); } }, 900);
}
const L93_DO = {
  vend: l93Vend,
  bench: (s, L) => { L.sit = s; L.gup = 0; cam.x = s.x; cam.y = s.y - .34; L.px = cam.x; L.py = cam.y; rustle(); const p0 = cam.pitch; let t = 0; animFn = dt => { t += dt; const q = Math.min(1, t / 1.8), e = q * q * (3 - 2 * q); cam.pitch = p0 + (PH * .4 - p0) * e; if (q >= 1) animFn = null; }; L.msg.bench = (L.msg.bench || 0) + 1; toast(['腰を下ろして、見上げた。枝の向こうに、青い空がのぞいている。', '風が吹くたびに、花びらが降ってくる。いくら散っても、花は減らない。', '……誰かと一緒に、見たかった気がする。'][Math.min(2, L.msg.bench - 1)], 5); },
  sign: () => toast('「桜づつみ」。その下に、川へ下りる階段の案内がある。\n「花びらが渦を巻く所は、底がありません。その先は、森です」', 6), warn: () => toast('「この先、地面なし。田に入らないこと」\n……落ちた先は、赤い花の畑だったり、霧の麦畑だったりするらしい。何も無い所へ、落ちた人もいる。', 6.5),
  km: () => { l393.kmN = (l393.kmN || 0) + 1; toast(l393.kmN === 1 ? '川の距離を示す標識だ。「393.0 km」とある。' : '「393.0 km」。……さっきの標識と、同じ数字だ。', 4); },
  coin: (s, L) => { s.gone = true; s.use = ''; s.p.off = true; L.purse.push(s.yr); noiseHit(.05, 'highpass', 4600, 5, .16); toast(`100 円玉を拾った。${L93_YR(s.yr)}、と刻んである。${l93Purse()}`, 3.8); },
  whirl: () => l93Out('Level 3645 η', '花びらの中へ、足を踏み入れた。……底が、無い。水の音が、小さなせせらぎに変わっていく。', 1.5, 'l393'),
  cam: async (s, L) => {
    talkOpen(); L.busy = true; const k = await ask(['桜を撮る', '川を撮る', '道を撮る', 'やめる'], '', '古い写真機が、三脚に載っている。フィルムは、まだ残っている。'); if (l393 !== L || !TALK.on) return; talkClose(); if (k === 3) { L.busy = false; return; }
    const a0 = cam.a, p0 = cam.pitch, ta = k === 1 ? Math.PI / 2 : k === 2 ? 0 : -Math.PI / 2 + .5, tp = k === 0 ? PH * .3 : k === 1 ? -14 : 0; let t = 0, da = Math.atan2(Math.sin(ta - a0), Math.cos(ta - a0)); state = 'transition'; setPrompt('');
    animFn = dt => { if (!l93On(L)) { animFn = null; return; } t += dt; const q = Math.min(1, t / 1.2), e = q * q * (3 - 2 * q); cam.a = cam.ta = a0 + da * e; cam.pitch = p0 + (tp - p0) * e; if (t > 1.3 && k && !L.shot) { L.shot = 1; l93Storm(2.4, 1); } if (t > (k ? 2.6 : 1.7)) { animFn = null; L.shot = 0; noiseHit(.03, 'highpass', 3000, 1, .3); setTimeout(() => noiseHit(.04, 'highpass', 2400, 1, .22), 90); L.busy = false; state = 'game'; L.px = cam.x; L.py = cam.y; L.pic = (L.pic || 0) + (k ? 0 : 1); toast(k ? ['', '川を撮ろうとした途端、桜吹雪がレンズを覆った。……写ったのは、花びらだけだ。', '道に向けても、同じだった。花びらが吹きつけて、何も見えない。'][k] : L.pic === 1 ? '枝いっぱいの桜が、きれいに写った。……風まで、止んでくれたようだ。' : 'もう 1 枚、撮れた。何枚撮っても、桜だけは、きれいに写る。', 5); } };
  },
};
FLOOR_USE.push({ label: () => { const L = l393; if (scene !== 'level393' || !L || L.busy) return ''; if (L.sit) return '[E] 立ち上がる'; const Y = cam.y - L93.M; return Y > 7.6 && Y + Math.sin(cam.a) * .9 > L93.W0 + .1 ? '[E] 川の水を飲む' : ''; }, use: () => { const L = l393; if (L.sit) return l93Rise(); gulp(); const add = l110s.bagW < 5; l110s.bagW = Math.max(5, l110s.bagW); l110Save(); toast(`冷たくて、澄んでいる。飲んでも、体に変わりは無い。${add ? '瓶にも、くんでおいた。' : ''}${l36Bag()}`, 4); } });
