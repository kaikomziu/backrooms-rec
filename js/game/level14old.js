// ---------- 以前の Level 14（The Military Hospital：軍事病院） ----------
// ・危険度 3/5。廃墟になった軍事病院。青いタイルは血と錆で汚れ、生臭い。壁には意味の分からない落書きがある
// ・敵はいない。危ないのは、腐った天井の板（きしんだら、その場を離れる）と、救急箱に残った当時の薬（使うと精神に異常をきたす）
// ・衛生兵や患者の幽霊は、生きていた時のように一人で行動しているだけで、こちらには何もしない
// ・窓の外は濃い霧。ときどき、別の階層や、表の世界（The Frontrooms）が見える
// ・入口：Level 14 の乱れた木を 3 回叩く（ほかは、Level -2・39・442・331・0.111＝どれも未作成）
// ・出口：床の矢印をたどって正面玄関 → Level 2 ／ 廊下を歩き続ける → Level 16 ／ 409 番の扉に体を押しつける → Level 409 ／
//   「336」と書かれた包帯にアーモンドウォーターをかける → Level ZH 336 ／ 崩れた天井の穴へ登る → Level 359 ／ スタッフルームの 312 番の扉 → Level 312（Level 2 のほかは未作成。元の場所へ戻る）
let level14old = null, l14o = null;

function enterLevel14old(how) {
  l14o = null; level14old = buildHospital(levelSeed()); level14old.seed = lastSeed;
  const w = level14old; world = w; scene = 'level14old';
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  setLevelName('LEVEL 14 (OLD)'); saveProgress('level14old');
  l14o = { msg: {}, t: 0, hp: 1, slow: 0, mad: 0, whisper: 0, px: 0, py: 0, hallWalk: 0, push: 0, plankT: 16 + Math.random() * 8, evT: 14, view: null, winN: 0, busy: false, dead: false };
  placePlayer(w.spawn); l14o.px = cam.x; l14o.py = cam.y;
  hsAudio();
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition'; doGlitch(how === 'glitch' ? .9 : .4); fadeTo(0, 2.4);
  setTimeout(() => { if (scene === 'level14old' && state === 'transition' && !l14o.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。水の滴る音がする。青いタイルの、古い手術室だ。'
    : '森が消えた。……青いタイルの、古い手術室に立っている。鉄と、生臭い匂いがする。';
  setTimeout(() => { if (scene === 'level14old') toast(msg, 6.5); }, 2000);
  setTimeout(() => { if (scene === 'level14old') l14oSay('arrow', '戸口の外の床に、黄色い矢印が描かれている。', 4.5); }, 11000);
}
function l14oSay(id, s, sec = 5) { if (!l14o || l14o.msg[id]) return false; l14o.msg[id] = true; toast(s, sec); return true; }

// ---------- 音 ----------
let hsSnd = null;
function hsAudio() {
  if (!actx || hsSnd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  hsSnd = { air: loop('lowpass', 170, .8), wind: loop('bandpass', 420, .9) };   // 建物の低い響き / 天井の穴から入る風
}
function hsQuiet() { if (hsSnd) for (const k in hsSnd) hsSnd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
const hsWetAt = () => sampleL(level14old, level14old.wet, cam.x, cam.y) > .55;
function l14oStep() {
  if (hsWetAt()) { noiseHit(.16, 'bandpass', 900 + Math.random() * 500, 1.2, .2, .01); noiseHit(.08, 'lowpass', 240, 1, .2); }   // 水たまり
  else { noiseHit(.07, 'lowpass', 520, 1, .3); noiseHit(.09, 'bandpass', 2400 + Math.random() * 900, 1.4, .07, .003); }              // 砂利の散ったタイル
}
function hsDrip() { const f = 900 + Math.random() * 700; blip(f, .07, 'sine', .035); setTimeout(() => blip(f * 1.4, .05, 'sine', .018), 60); }
function hsCreak() { for (let k = 0; k < 4; k++) setTimeout(() => noiseHit(.16, 'bandpass', 330 + k * 60 + Math.random() * 90, 14, .5, .03), k * 190); }

// ---------- 毎フレーム ----------
function updateLevel14old(dt) {
  if (!l14o) return;
  const w = level14old, L = l14o; L.t += dt;
  hsGhosts(w, dt); hsPlanks(w, dt);
  let open = 99; for (const h of w.holes) open = Math.min(open, Math.hypot((h[0] + h[2]) / 2 - cam.x, (h[1] + h[3]) / 2 - cam.y));
  if (hsSnd) { const t = actx.currentTime; hsSnd.air.g.gain.setTargetAtTime(.1, t, .5); hsSnd.wind.g.gain.setTargetAtTime(.09 * Math.max(0, 1 - open / 7) * (1 + .4 * Math.sin(L.t * .7)), t, .4); }
  w.fogK = cheat.bright ? .02 : .075;
  // 薬の作用：色がずれ、床がゆれる
  L.mad = Math.max(0, L.mad - dt / 75); const m = L.mad, hurt = Math.max(0, .75 - L.hp);
  fxFilter = m > .02 || hurt > .02 ? `hue-rotate(${(Math.sin(L.t * .8) * 90 * m).toFixed(0)}deg) saturate(${(1 + m * 1.6 - hurt * .6).toFixed(2)}) contrast(${(1 + m * .3).toFixed(2)}) blur(${(m * (1.1 + Math.sin(L.t * 1.7)) + hurt * .8).toFixed(2)}px)` : '';
  if (state !== 'game') return;

  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y;
  if (m > 0) { cam.a += Math.sin(L.t * 1.1) * m * dt * .5; cam.h = w.eye + Math.sin(L.t * 1.6) * .05 * m; if ((L.whisper -= dt) < 0) { L.whisper = 3 + Math.random() * 4; l5Voice(Math.random() * 2 - 1, .07, 1.2); if (Math.random() < .4) toast(['「次の患者を」', '「まだ息がある」', '「包帯が足りない」', '「帰してくれ」'][(Math.random() * 4) | 0], 2.5); } }
  L.slow = Math.max(0, L.slow - dt); L.hp = Math.min(1, L.hp + dt / 90); moveMul = L.slow > 0 ? .55 : 1;
  // ---- 廊下を歩き続ける → Level 16 ----
  const c = Math.floor(cam.y) * w.MW + Math.floor(cam.x);
  if (w.hall[c]) { if (moved < 1) L.hallWalk += moved; } else L.hallWalk = 0;
  if (L.hallWalk > HS.WALK * .45) l14oSay('long', '廊下が、さっきより長い気がする。……歩いても歩いても、同じ青い壁だ。', 5);
  if (L.hallWalk > HS.WALK) { L.hallWalk = 0; return l14oNotYet('LEVEL 16', 'どれだけ歩いただろう。気がつくと、壁のタイルも、床の矢印も、消えていた。<br>この先（Level 16）は……まだ作られていません。', '……振り返ると、もとの病院の廊下だった。'); }
  // ---- 409 番：押し続けると、体が沈む ----
  const f = facingCell(.6), fwd = keys.KeyW || keys.ArrowUp || touchMove.y > .3;
  if (f && f.t === T_HS409 && fwd) {
    L.push += dt; if (L.push > .7 && !L.msg.push) l14oSay('push', '……開かない。それなのに、押している肩が、少しずつ扉に沈んでいく。', 3.5);
    if (L.push > 2.8) { L.push = 0; doGlitch(.9); return l14oNotYet('LEVEL 409', '扉は開かないまま、体だけが、向こう側へ抜け落ちた。<br>この先（Level 409）は……まだ作られていません。', '……409 番の扉の前に、立っていた。'); }
  } else L.push = 0;
  // ---- 気づき ----
  for (const g of w.ghosts) if (g.al > .4) { const d = Math.hypot(g.x - cam.x, g.y - cam.y); if (d < 7 && inView(g.x, g.y, 7) && hsClear(w, g.x, g.y)) l14oSay('ghost', '……誰かがいる。向こうが、透けて見える。こちらには、まるで気づいていない。', 5.5); if (d < .7) l14oSay('cold', '体の中を、冷たい空気が通り抜けた。……その人は、何も無かったように歩いていく。', 4.5); }
  if (open < 2.6) l14oSay('hole', '天井が腐って、大きく抜けている。空……ではない。白い霧だけが見える。', 5);
  const [gx, gy] = w.gate; if (Math.hypot(gx + .5 - cam.x, gy + .5 - cam.y) < 5 && w.hall[c]) l14oSay('gate', '突き当たりに、大きな両開きの扉がある。隙間から、光が漏れている。', 4.5);
  if ((L.evT -= dt) < 0) { L.evT = 1.5 + Math.random() * 5; hsDrip(); if (Math.random() < .1) noiseHit(1.2, 'bandpass', 260, 9, .1, .4); }
  setPrompt(useLabel());
}
function hsClear(w, x, y) { const dx = x - cam.x, dy = y - cam.y, n = Math.ceil(Math.hypot(dx, dy) * 5); for (let k = 1; k < n; k++) if (w.map[((cam.y + dy * k / n) | 0) * w.MW + ((cam.x + dx * k / n) | 0)]) return false; return true; }

// ---------- 幽霊：ときどき現れて、しばらくすると薄れて消える ----------
function hsGhosts(w, dt) {
  const L = l14o;
  for (const g of w.ghosts) {
    g.ph += dt; const on = L.mad > .05 || g.show || g.ph % 60 < 27, near = Math.hypot(g.x - cam.x, g.y - cam.y);
    g.al = Math.max(0, Math.min(1, (g.al || 0) + (on ? dt : -dt) * .5)); if (near < .9) g.al = Math.min(g.al, Math.max(.12, (near - .2) / .8));
    if (g.mode === 'walk') {
      g.t += dt * g.sp; const u = g.t % (g.len * 2), back = u > g.len, k = (back ? g.len * 2 - u : u) / g.len;
      g.x = g.a0[0] + (g.b0[0] - g.a0[0]) * k; g.y = g.a0[1] + (g.b0[1] - g.a0[1]) * k; g.a = Math.atan2(g.b0[1] - g.a0[1], g.b0[0] - g.a0[0]) + (back ? Math.PI : 0); g.step = g.t * 5;
    }
  }
}

// ---------- 腐った天井の板：きしんで、少しして、その真下に落ちてくる ----------
function hsPlanks(w, dt) {
  const L = l14o;
  for (const p of w.planks) {
    if (p.rest) continue;
    if (p.wait > 0) { p.wait -= dt; p.tilt = .1 + .05 * Math.sin(L.t * 30) * (p.wait < .6 ? 1 : .3); if (p.wait <= 0) noiseHit(.12, 'bandpass', 900, 3, .5, .003); continue; }
    p.v += dt * 5.5; p.z -= p.v * dt; p.tilt += dt * 1.1;
    if (!p.hit && p.z < w.eye + .06) { p.hit = true; if (Math.hypot(p.x - cam.x, p.y - cam.y) < .36 && state === 'game') hsHurt(); }
    if (p.z <= .02) { p.z = .02; p.tilt = .04; p.rest = true; thump(0); noiseHit(.3, 'lowpass', 700, 1, .55); noiseHit(.5, 'bandpass', 2200, .8, .1, .02); }
  }
  if (state !== 'game' || L.mad > .9) return;
  if ((L.plankT -= dt) > 0) return;
  const cx = Math.floor(cam.x), cy = Math.floor(cam.y), i = cy * w.MW + cx;
  if (!w.ceilMask[i] || !w.ceilVar[i]) { L.plankT = .4; return; }      // 腐った板の下に来るまで待つ
  L.plankT = 20 + Math.random() * 22; hsDrop(w);
}
function hsDrop(w) {
  if (w.planks.length > 11) w.planks.shift();
  w.planks.push({ x: cam.x, y: cam.y, z: .97, v: 0, a: Math.random() * 3.14, tilt: .1, L: .27 + Math.random() * .1, wait: 1.5 });
  hsCreak(); toast(l14o.msg.plank ? '頭の上で、板がきしんでいる。' : '頭の上で、木のきしむ音がする。……天井の板が、落ちかかっている！', 2.6); l14o.msg.plank = true;
}
function hsHurt() {
  if (cheat.god) return; const L = l14o; L.hp -= .42; L.slow = 5; doGlitch(.7); thump(0); heartbeat(.5); cam.pitch = -PH * .3;
  if (L.hp <= 0) return l14oDead('腐った板が、音もなく落ちてきた。<br>テープには、天井の穴と、白い霧だけが映り続けている。');
  toast('落ちてきた板が、頭に当たった。……目がかすむ。足もとが、ふらつく。', 4.5);
}

// ---------- 触れるもの ----------
const L14O_VIEWS = ['霧が切れた。……黄色い壁紙の部屋が見える。蛍光灯が、どこまでも並んでいる。', '霧が切れた。……青い麦畑が、風に揺れている。', '霧が切れた。……晴れた空と、誰もいない街が見える。', '霧が切れた。……さっきまでいた、赤い森だ。', '霧が切れた。……夕方の町だ。家の窓に、明かりがついている。知っている、本物の町だ。'];
CELL_USE[T_HSWIN] = {
  label: () => '[E] 窓の外を見る',
  use: c => {
    const w = level14old, L = l14o; L.winN++;
    if (L.view || (L.winN > 1 && Math.random() < .5) || L.winN === 1) return toast(L.winN === 1 ? '濃い霧で、何も見えない。……一瞬、奥で何かが動いた気がする。' : '濃い霧で、何も見えない。', 3.5);
    let k = (Math.random() * 5) | 0; if (k === L.lastView) k = (k + 1) % 5; L.lastView = k; L.view = c.i; w.cellTex.set(c.i, HST.views[k]); staticBurst(.15, .08); toast(L14O_VIEWS[k], 6);
    setTimeout(() => { w.cellTex.delete(c.i); if (l14o !== L) return; L.view = null; if (k === 4) toast('……瞬きをすると、もう霧しか見えなかった。', 3.5); }, 7000);
  },
};
CELL_USE[T_HSSTUCK] = { label: () => '[E] 扉を調べる', use: () => { noiseHit(.12, 'lowpass', 300, 1, .5); toast('板が打ちつけられていて、開かない。', 3); } };
CELL_USE[T_HS409] = { label: () => '[E] 409 番の扉を調べる', use: () => { noiseHit(.12, 'lowpass', 300, 1, .5); toast('鍵がかかっている。……触れた指先が、扉の表面に、ほんの少し沈んだ。体ごと押しつければ、あるいは。', 5); } };
CELL_USE[T_HS312] = { label: () => '[E] 312 番の扉を開ける', use: () => { noiseHit(.6, 'bandpass', 380, 9, .35, .1); l14oNotYet('LEVEL 312', 'スタッフルームの奥の扉は、軽い音を立てて開いた。その先は、もう病院ではなかった。<br>この先（Level 312）は……まだ作られていません。', '……扉は、ひとりでに閉まっていた。'); } };
CELL_USE[T_HSGATE] = {
  label: () => '[E] 正面玄関から出る',
  use: () => { const L = l14o; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(1.4, 'bandpass', 240, 7, .5, .2); thump(0); toast('錆びた両開きの扉を、体で押し開けた。', 2); fadeTo(1, 1.2, '#fff6dc'); setTimeout(() => { if (scene === 'level14old' && l14o === L) { fxFilter = ''; moveMul = 1; enterLevel2('gate'); } }, 1700); },
};
SPRITE_LABEL.hskit = s => s.empty ? '' : s.open ? '[E] 中の薬を使う' : '[E] 救急箱を開ける';
SPRITE_USE.hskit = s => {
  const L = l14o; if (s.empty) return;
  if (!s.open) { s.open = true; noiseHit(.1, 'bandpass', 1500, 5, .3); toast('当時の救急箱だ。茶色い薬瓶が並んでいる。ふたの裏に、震えた字がある。「絶対に使うな」', 6); return; }
  s.empty = true; gulp(); if (cheat.god) return toast('薬を使った。……何も起きない。', 3);
  if (L.mad > .25) { L.mad = 1; return l14oDead('二本目の薬を飲んだところで、名前が思い出せなくなった。<br>テープには、笑い声と、滴る水の音だけが残っている。'); }
  L.mad = 1; L.whisper = 1.5; doGlitch(.9); heartbeat(.5); toast('甘い味がした。……壁のタイルが、ゆっくり息をしている。', 5);
};
SPRITE_LABEL.hsband = () => l110s.bagW > 0 ? `[E] 「336」と書かれた包帯に、アーモンドウォーターをかける（残り ${l110s.bagW}）` : '[E] 床の包帯を調べる';
SPRITE_USE.hsband = () => {
  const L = l14o; if (L.busy) return; if (l110s.bagW < 1) { rustle(); return toast('ほどけた包帯に、赤黒い字で「336」と書いてある。……乾ききっている。水をかけたら、どうなるだろう。', 5.5); }
  L.busy = true; l110s.bagW--; l110Save(); gulp(); state = 'transition'; setPrompt(''); toast('甘い匂いの水が、包帯に染みていく。……「336」の字がにじんで、床ごと、足もとが抜けた。', 4); setTimeout(() => { staticBurst(.6, .2); doGlitch(1); fallSound(); fadeTo(1, .8); }, 1500);
  setTimeout(() => { if (scene === 'level14old' && l14o === L) { animFn = null; fxFilter = ''; moveMul = 1; enterLevel336('l14o'); } }, 2700);
};
SPRITE_LABEL.hsheap = '[E] 瓦礫を登って、天井の穴へ手を伸ばす';
SPRITE_USE.hsheap = s => {
  const L = l14o; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); const x0 = cam.x, y0 = cam.y, h0 = cam.h; let t = 0, n = 0;
  animFn = dt => { t += dt; const k = Math.min(1, t / 2.8); cam.x = x0 + (s.x - x0) * k; cam.y = y0 + (s.y - y0) * k; cam.h = h0 + (.96 - h0) * k * k + Math.sin(k * 22) * .015; cam.pitch += (PH * .4 - cam.pitch) * dt * 2; if (t > n * .5) { n++; noiseHit(.14, 'lowpass', 500, 1, .4); }
    if (k >= 1) { animFn = null; doGlitch(.9); l14oNotYet('LEVEL 359', '梁に手をかけた瞬間、霧が、体を上へ吸い込んだ。落ちているのか、昇っているのか、分からない。<br>この先（Level 359）は……まだ作られていません。', '……瓦礫の横に、倒れていた。', '#dfe4e2', .6, () => { cam.x = x0; cam.y = y0; }); } };
};
SPRITE_LABEL.hsnote = '[E] 机の上の書類を読む';
SPRITE_USE.hsnote = () => { rustle(); openReader(['<h3>当直への申し送り</h3><p>一、出口は正面玄関のみ。床の矢印に従うこと。矢印のない廊下を、いつまでも歩き続けてはならない。</p><p>一、天井が傷んでいる。きしむ音がしたら、すぐにその場を離れること。</p><p>一、救急箱の薬は、<b>もう使ってはならない</b>。飲んだ者は、みな自分が誰か分からなくなった。</p><p>一、409 番の扉には、寄りかからないこと。</p><p>一、奥の 312 番は、病院の部屋ではない。いつから有るのか、誰も知らない。</p><p>一、夜中に廊下を歩いている者がいても、声をかけなくてよい。本人は、まだ勤務中のつもりだ。</p>'], 0); };

function l14oNotYet(name, text, back, col = '#000', sec = 1.2, after) {
  const L = l14o; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col);
  setTimeout(() => {
    if (scene !== 'level14old' || l14o !== L) return; unlockMouse(); if (after) after();
    showMsg(`<div>${name}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level14old' || l14o !== L) return; L.busy = false; cam.h = level14old.eye; cam.pitch = 0; L.px = cam.x; L.py = cam.y; state = 'game'; fadeTo(0, 1.5, col); toast(back, 4.5); });
  }, sec * 1000 + 150);
}
function l14oDead(text) {
  const L = l14o; if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); heartbeat(.6);
  let t = 0; const h0 = cam.h; animFn = dt => { t += dt; const k = Math.min(1, t / 1.2); cam.h = h0 + (.12 - h0) * k * k; cam.pitch += (PH * .35 - cam.pitch) * dt * 2; };
  setTimeout(() => { if (scene === 'level14old') fadeTo(1, 1.6); }, 1500);
  setTimeout(() => {
    if (scene !== 'level14old' || l14o !== L) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse();
    showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel14old('rewind') : backToTitle());
  }, 3300);
}
