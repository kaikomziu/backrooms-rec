// ---------- Level 256η（無限空島） ----------
// ・青い空に、大小の空島が上下左右どこまでも浮いている。下に終わりは無いので、飛び降りても、いつかどこかの島に着く
// ・映像の左上に「256」の数字が現れる。字の形・大きさ・色は、そのたびにちがう
// ・ときどき「夜に堕ちる」（設定では約 5 週間に 1 度。ここでは数分に 1 度）。拠点の灯りのそばにいれば安全
// ・入口：Level 254η の上層にある、昼の空が見える自動扉（ほかの入口 Level -140.5η・6698η・UP η は、どれも未作成）
// ・出口：落ち続ける → Level -382η ／ 地下シェルター → The Backrooms Expansion City η（拡張都市 η） ／（以下は、行き先を作ると現れる）透けた地面 → Level 9η（夜は The ηrooms） ／ 夜に死ぬと約 1/3 で The Express η
let level256 = null, l256 = null;
const L256 = { DAY: [270, 390], WARN: 40, DARK: [70, 135], DAWN: 12, DROP: 50, G: 3.8, VT: 21 };

function enterLevel256(how) {
  const seed = levelSeed(); level256 = buildLevel256(seed); const w = level256; world = w; scene = 'level256';
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l256 = { msg: {}, t: 0, walk: 0, busy: false, vz: 0, feet: 0, air: false, airT: 0, turn: 0, ph: 'day', pt: 0, near: 0, bell: 0, took: {}, num: 7, numK: 0, drops: 0, breath: 0, dip: 0 };
  L.len = l256Len(0); setLevelName('LEVEL 256η'); saveProgress('level256');
  placePlayer(w.spawn); l256Land(w.home, true); u256Refresh(w); for (const o of w.near.filter(o => !o.m).slice(0, 14)) u256Bake(w, o);
  l256Audio(); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.4, '#cfe0f2');
  setTimeout(() => { if (scene === 'level256' && l256 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (scene === 'level256' && l256 === L) toast(how === 'rewind' ? '……テープはここから続いている。風の音と、草の匂い。' : how === 'corridor' ? '草の上に立っている。……灰色の廊下は、もうどこにも無い。\n空が、足もとの下にも続いている。' : '草の上に立っている。……空が、足もとの下にも続いている。', 6); }, 1900);
}
const l256Len = n => L256.DAY[0] + l9Hash(level256.seed, n, 91) * (L256.DAY[1] - L256.DAY[0]);
const l256Say = (id, s, sec = 5) => { if (l256.msg[id]) return false; l256.msg[id] = true; toast(s, sec); return true; };
const l256Go = L => scene === 'level256' && l256 === L;

// ---------- 音 ----------
let l256Snd = null;
function l256Audio() {
  if (!actx || l256Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(); return { g, f }; };
  l256Snd = { low: loop('lowpass', 210, .6), rush: loop('bandpass', 620, .5), dark: loop('lowpass', 70, 2) };
}
function l256Quiet() { if (l256Snd) for (const k in l256Snd) l256Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); const n = document.getElementById('l256num'); if (n) n.style.display = 'none'; }
function l256Bell(vol) { if (!actx || vol < .004) return; const t = actx.currentTime; for (const [f, v, d] of [[392, 1, 3], [784 * 1.19, .5, 2], [1176 * 1.51, .22, 1.1]]) { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .05); } }
function l256Step() {
  const w = level256, o = w.cur; if (!o) return; const b = o.base, hut = b && Math.hypot(cam.x - b.X, cam.y - b.Y) < 9;
  if (hut) { noiseHit(.08, 'lowpass', 380, 1, .24); noiseHit(.05, 'bandpass', 1500, 1.5, .06, .003); } else { noiseHit(.16, 'bandpass', 2300 + Math.random() * 900, .7, .09, .02); noiseHit(.1, 'lowpass', 240, 1, .2); }
}

// ---------- 島 ----------
function u256Refresh(w) {
  const lo = LDM ? 300 : U256.FAR, f = w.cur ? w.cur.z : w.feet || 0; w.near = u256Near(w, cam.x, cam.y, f, lo, LDM ? 150 : 210).sort((a, b) => l256D(a, f) - l256D(b, f));
  // 遠くへ離れた島は忘れる（種から、いつでも同じ島を作り直せる）
  if (w.isl.size > 5000) { const keep = new Set(w.near); keep.add(w.home); if (w.cur) keep.add(w.cur); for (const [k, o] of w.isl) if (!o || !keep.has(o)) w.isl.delete(k); }
}
const l256D = (o, z) => Math.max(0, Math.hypot(o.x - cam.x, o.y - cam.y) - o.E) + Math.abs(o.z - z) * .8;
function l256Land(o, quiet) {
  const w = level256, L = l256; if (!o.m) u256Bake(w, o); w.cur = o; w.fall = 0; L.air = false; L.vz = 0; L.feet = w.feet = u256Top(o, cam.x, cam.y); cam.h = L.feet + w.eye;
  w.sprites = w.sprites.filter(s => !s.isl); for (const s of o.uses) w.sprites.push(s);
  if (quiet) return;
  const hard = Math.min(1, L.airT / 3); L.dip = .1 + hard * .3; thump(0); noiseHit(.5, 'bandpass', 1900, .7, .1 + hard * .2, .01); noiseHit(.3, 'lowpass', 150, 1, .3 + hard * .4); rustle();
  if (L.airT > 1.2) { L.drops++; doGlitch(.15 + hard * .25); if (!l256Say('land', '……着いた。草がやわらかく受けとめて、どこも痛くない。', 5)) if (L.drops === 3) toast('何度落ちても、いつかは、どこかの島に着く。', 4.5); }
  if (o.R > 80) l256Say('big', '大きな島だ。端が見えない。……どこかに、人の暮らした跡があるかもしれない。', 5.5);
}
function l256Off() { const w = level256, L = l256; w.cur = null; L.air = true; L.airT = 0; L.vz = 0; w.sprites = w.sprites.filter(s => !s.isl); setPrompt(''); }
// 島の上の、立てる所へ置く（行き先の無い出口から戻るとき）
function l256Put(o) {
  const w = level256; if (!o.m) u256Bake(w, o); w.cur = o; let ok = false;
  for (let k = 0; k < 200 && !ok; k++) { const a = Math.random() * 6.2832, r = o.R * .75 * Math.sqrt(Math.random()), x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (u256q(o, x, y) < .8 && !u256Blocked(w, x, y)) { cam.x = x; cam.y = y; ok = true; } }
  if (!ok) { cam.x = o.x; cam.y = o.y; } l256Land(o, true); u256Refresh(w);
}

// ---------- 毎フレーム ----------
function updateLevel256(dt) {
  if (!l256 || !level256) return; const w = level256, L = l256; w.t += dt; L.t += dt;
  if ((L.near -= dt) < 0) { L.near = w.cur ? 1.2 : .3; u256Refresh(w); }
  { const t0 = performance.now(); for (const o of w.near) if (!o.m) { u256Bake(w, o); if (performance.now() - t0 > 3) break; } }
  l256Number(dt); l256Night(dt);
  const falling = !w.cur;
  if (l256Snd) { const n = actx.currentTime, s = falling ? Math.min(1, -L.vz / L256.VT) : 0, g = Math.sin(w.t * .5) * Math.sin(w.t * .23), k = L.busy ? .4 : 1; l256Snd.low.g.gain.setTargetAtTime((.05 + .02 * g + .42 * s) * k, n, .2); l256Snd.rush.g.gain.setTargetAtTime((.012 + .008 * g + .14 * s) * k, n, .15); l256Snd.rush.f.frequency.setTargetAtTime(520 + 160 * g + 700 * s, n, .2); l256Snd.dark.g.gain.setTargetAtTime(w.nt * .3, n, .6); }
  if (L.busy || state !== 'game' && state !== 'chat') return;
  if (w.cur) {
    const o = w.cur, q = u256q(o, cam.x, cam.y); if (q >= 1) { l256Off(); return; }
    w.feet = u256Top(o, cam.x, cam.y); L.feet += (w.feet - L.feet) * (1 - Math.exp(-dt * 13)); L.dip *= Math.exp(-dt * 5); cam.h = L.feet + w.eye - L.dip; moveMul = 1.2;
    if (q > .86) l256Say('edge', '地面が、途切れている。……のぞきこんでも、底は無い。空と、ほかの島があるだけだ。', 6);
    if (L.t > 16) l256Say('cool', '涼しい。カメラの温度計は 12.6°C。……さっきから、少しも動かない。', 5.5);
    if (o.base && Math.hypot(cam.x - o.base.X, cam.y - o.base.Y) < 11) l256Say('base', '小屋が灯台を囲んでいる。だれもいないが、寝床も食べ物も、そのまま残っている。', 5.5);
    if (o.soft && l20Has(l256SoftTo()) && Math.hypot(cam.x - o.soft.x, cam.y - o.soft.y) < 2.2) l256Say('soft', '地面が、ちらついている。……草が透けて、その下に何も無い。', 5);
    if (state === 'game') setPrompt(useLabel());
  } else {
    L.airT += dt; const z0 = w.feet; L.vz = Math.max(-L256.VT, L.vz - L256.G * dt * (1 + L.airT * .25)); w.feet += L.vz * dt; w.fall = Math.min(1, L.airT / 1.4); moveMul = Math.min(3.4, 1.2 + L.airT); cam.h = w.feet + w.eye;
    const sh = w.fall * Math.min(1, -L.vz / L256.VT); cam.h += Math.sin(w.t * 31) * .012 * sh * swayK(); cam.pitch += swayK() * (Math.sin(w.t * 23) * 9 * dt * sh * 3); if ((L.turn -= dt) < 0) { L.turn = .09 + Math.random() * .16; if (sh > .3) noiseHit(.07, 'bandpass', 700 + Math.random() * 900, 1, .05 * sh, .01); }
    for (const o of w.near) { if (Math.abs(o.x - cam.x) > o.E || Math.abs(o.y - cam.y) > o.E || o.z + 9 < w.feet || o.z - 9 > z0) continue; if (!o.m) u256Bake(w, o); if (u256q(o, cam.x, cam.y) >= .995) continue; const t = u256Top(o, cam.x, cam.y); if (z0 >= t - .25 && w.feet <= t) { l256Land(o); return; } }
    if (L.airT > 2.2) l256Say('fall', '落ちている。……でも、下にもまだ、島がある。前へ進めば、落ちる先を選べる。', 5.5);
    if (L.airT > 28) l256Say('fall2', 'どの島にも当たらない。……空の色が、少しずつ変わってきた。', 5);
    if (L.airT > L256.DROP) return l256Deep();
  }
}

// 落ち続けた先：やわらかいホテルに受けとめられる
function l256Deep() {
  const L = l256; L.busy = true; state = 'transition'; setPrompt(''); toast('風の音が、消えた。いつからか、上へ向かって落ちている。……甘い匂いがする。', 4); fadeTo(1, 2.4, '#f6e4b4');
  setTimeout(() => { if (!l256Go(L)) return; moveMul = 1; cam.pitch = 0; enterLevel382('fall'); }, 2700);
}

// ---------- 夜に堕ちる ----------
const l256Safe = () => { const o = level256.cur, b = o && o.base; return !!b && Math.hypot(cam.x - b.X, cam.y - b.Y) < U256.SAFE; };
function l256Night(dt) {
  const w = level256, L = l256, to = (v, r) => { w.nt += Math.max(-dt * r, Math.min(dt * r, v - w.nt)); }; if (!L.busy && state !== 'msg') L.pt += dt;
  if (L.ph === 'day') { to(0, 1 / L256.DAWN); if (w.nt < .01) w.nt = 0; if (L.pt > L.len) { L.ph = 'warn'; L.pt = 0; L.bell = 0; toast('遠くで、鐘が鳴りはじめた。……空の端から、暗くなっていく。', 6); } }
  else if (L.ph === 'warn') {
    to(.42, .42 / L256.WARN); if ((L.bell -= dt) < 0) { L.bell = 2.6; const b = l256Beacon(); l256Bell(.05 + (b ? .16 * Math.max(0, 1 - b.d / 160) : 0)); }
    if (L.pt > 11 && !l256Safe()) { const b = l256Beacon(); l256Say('warn' + w.nn, b ? '「夜に堕ちる」。……灯りの点いた拠点へ急ごう。灯台が、あそこに見える。' : '「夜に堕ちる」。……近くに拠点は見えない。灯りの点く島を探すしかない。', 6); }
    if (L.pt > L256.WARN) { L.ph = 'night'; L.pt = 0; L.len = L256.DARK[0] + l9Hash(w.seed, w.nn | 0, 93) * (L256.DARK[1] - L256.DARK[0]); L.foeT = 9; doGlitch(.4); toast(l256Safe() ? '夜に、堕ちた。……この灯りの中にいれば、大丈夫だ。' : '夜に、堕ちた。……何かが、いる。', 5); }
  } else if (L.ph === 'night') { to(1, .12); l256Foe(dt); if (L.pt > L.len) l256Dawn(); }
}
function l256Dawn() { const w = level256, L = l256; L.ph = 'day'; L.pt = 0; w.nn = (w.nn | 0) + 1; L.len = l256Len(w.nn); l256FoeOff(); toast('空が、明るくなってきた。……夜が、終わった。', 5); }
function l256Beacon() { let r = null; for (const o of level256.near || []) if (o.base && o.m) { const d = Math.hypot(o.base.X - cam.x, o.base.Y - cam.y, o.z - level256.feet); if (!r || d < r.d) r = { o, d }; } return r; }
function l256FoeOff() { const w = level256; if (w.foe) { const i = w.sprites.indexOf(w.foe); if (i >= 0) w.sprites.splice(i, 1); w.foe = null; } }
// 詳細不明の存在：1 体だけ。人のような暗がり。灯りの中には入ってこない。島から離れれば、しばらく見失う
function l256Foe(dt) {
  const w = level256, L = l256, o = w.cur; if (!o || L.busy) { l256FoeOff(); if (!o) L.foeT = 7; return; }
  if (w.foe && w.foe.on !== o) l256FoeOff();
  if (!w.foe) { if ((L.foeT -= dt) > 0 || state !== 'game') return; L.foeT = .5; for (let k = 0; k < 12; k++) { const a = cam.a + Math.PI + (Math.random() - .5) * 2.4, r = Math.min(17, o.R * .9) * (.8 + Math.random() * .3), x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; if (u256q(o, x, y) > .97 || o.base && Math.hypot(x - o.base.X, y - o.base.Y) < U256.SAFE + 2) continue; w.foe = { x, y, z: u256Top(o, x, y) - .05, w: .62, h: 1.25, tex: shadowSprite, shadow: true, alpha: 0, noShadow: true, r: 0, on: o, t: 0 }; w.sprites.push(w.foe); break; } return; }
  const f = w.foe; f.t += dt; f.alpha = Math.min(.95, f.t * .4); if (state !== 'game') return; const dx = cam.x - f.x, dy = cam.y - f.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(1.9, 1.05 + f.t * .022) * dt; let x = f.x + dx / d * sp, y = f.y + dy / d * sp; const b = o.base;
  if (b) { const e = Math.hypot(x - b.X, y - b.Y), s = U256.SAFE + .9; if (e < s) { x = b.X + (x - b.X) / e * s; y = b.Y + (y - b.Y) / e * s; l256Say('stay', '灯りの外に、立っている。……こちらを見ているのに、入ってこない。', 5); } }
  if (u256q(o, x, y) < .985) { f.x = x; f.y = y; } f.z = u256Top(o, f.x, f.y) - .05;
  if ((L.breath -= dt) < 0 && d < 12) { L.breath = .5 + d * .12; noiseHit(.34, 'bandpass', 190 + Math.random() * 60, 1.4, .26 * (1 - d / 13), .12); if (d < 4) glitch = Math.max(glitch, .12); }
  if (d < .75 && !l256Safe() && !cheat.god) l256Die();
}
function l256Die() {
  const w = level256, L = l256; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1.2); staticBurst(1.2, .3); fadeTo(1, .5); l256Quiet();
  const day = () => { l256FoeOff(); L.ph = 'day'; L.pt = 0; w.nt = 0; w.nn = (w.nn | 0) + 1; L.len = l256Len(w.nn); L.busy = false; l256Put(w.home); state = 'game'; fadeTo(0, 2); if (l256Num) l256Num.style.display = ''; };
  setTimeout(() => {
    if (!l256Go(L)) return;
    if (l20Has('The Express η') && Math.random() < 1 / 3) return l20Gate('The Express η', '……線路の、規則正しい音で目が覚めた。列車の座席に、座っている。', () => { if (!l256Go(L)) return; day(); toast('気がつくと、朝の島に立っていた。', 5); }, 'l256');
    unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">「夜に堕ちる」あいだに、灯りの外にいた。<br>撮影者を見つけた者は、いない。</div><div class="k">PRESS ENTER</div>', () => { if (!MP.active) return backToTitle(); if (l256Go(L)) { day(); toast('気がつくと、朝の島に立っていた。', 5); } });
  }, 1300);
}

// ---------- まだ無い階層への出口 ----------
function l256NotYet(name, text, back, put) {
  const L = l256; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4);
  setTimeout(() => { if (!l256Go(L)) return; l20Gate(name, text, () => { if (!l256Go(L)) return; if (put) put(); cam.pitch = 0; L.busy = false; state = 'game'; fadeTo(0, 1.6); toast(back, 5); }, 'l256'); }, 1600);
}
const l256SoftTo = () => level256.nt > .5 ? 'The ηrooms' : 'Level 9η';
SPRITE_LABEL.u256soft = () => l256 && !l256.busy && l20Has(l256SoftTo()) ? '[E] 透けている地面に、足を沈める' : '';
SPRITE_USE.u256soft = () => {
  const L = l256; if (L.busy || !l20Has(l256SoftTo())) return; if (voidSlip()) { L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.2); return setTimeout(() => { if (l256Go(L)) { moveMul = 1; enterVoid('noclip'); } }, 1300); }
  if (level256.nt > .5) l256NotYet('The ηrooms', '暗い地面が、水のように足をのみこんだ。……黄色い光が、下から差してくる。', '力いっぱい足を引き抜くと、元の草の上だった。'); else l256NotYet('Level 9η', '足が、草をすり抜けた。土も岩も通りぬけて、外れ落ちていく。', '力いっぱい足を引き抜くと、元の草の上だった。');
};
SPRITE_LABEL.u256hatch = () => l256 && !l256.busy ? '[E] 地下シェルターのハッチを開ける' : '';
SPRITE_USE.u256hatch = () => { noiseHit(.8, 'bandpass', 420, 6, .3, .1); const L = l256; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4); toast('長いはしごの下から、街のざわめきが聞こえてくる。', 3); setTimeout(() => { if (l256Go(L)) { animFn = null; moveMul = 1; enterExpcity('l256'); } }, 1900); };

// ---------- 拠点で ----------
SPRITE_LABEL.u256box = s => l256.took[s.isl.key + s.id] ? '' : '[E] 木箱を開ける';
SPRITE_USE.u256box = s => { const k = s.isl.key + s.id; if (l256.took[k]) return; l256.took[k] = true; rustle(); noiseHit(.2, 'lowpass', 420, 1, .3); if (s.id % 2) l110s.bagF++; else l110s.bagW++; l110Save(); toast(`${s.id % 2 ? '缶詰がぎっしり入っている。1 つ、鞄に入れた。' : 'アーモンドウォーターが並んでいる。1 本、鞄に入れた。'}（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); };
SPRITE_LABEL.u256bed = () => l256.busy ? '' : level256.nt > .3 ? '[E] 朝まで眠る' : '[E] 寝床に腰を下ろす';
SPRITE_USE.u256bed = () => {
  const L = l256; rustle(); if (level256.nt <= .3 || L.ph === 'day') return toast('干した草の匂いがする。……風の音だけを聞いて、少し休んだ。', 4.5); if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); l256FoeOff(); fadeTo(1, 1.4);
  setTimeout(() => { if (!l256Go(L)) return; level256.nt = 0; l256Dawn(); L.busy = false; state = 'game'; fadeTo(0, 2.4); toast('灯りの下で眠った。……目を覚ますと、いつもの青い空だった。', 5); }, 2600);
};
SPRITE_LABEL.u256note = () => '[E] 机の上の日誌を読む';
SPRITE_USE.u256note = () => { rustle(); unlockMouse(); showMsg('<div style="font-size:.8em">拠点の日誌</div><div class="jp">・写真を撮ると、左上に「256」と写る。字の形も色も、毎回ちがう。だから、ここは 256。<br>・落ちても死なない。下にも、島はある。ただし、長く落ちすぎた者は帰ってこない。<br>・鐘が鳴ったら、灯台の灯りの中へ。「夜に堕ちる」あいだは、柵の外へ出ないこと。<br>・前の夜は、5 分で明けた。その前は、1 日と少しかかった。</div><div class="k">PRESS ENTER</div>', () => { if (scene === 'level256') state = 'game'; }); };

// ---------- 映像の左上に写り込む「256」 ----------
const L256_FONT = [['Georgia,"Times New Roman",serif', 'italic 700'], ['"Arial Black",Impact,sans-serif', '900'], ['"Courier New",monospace', '700'], ['"Comic Sans MS",cursive', '400'], ['"Times New Roman",serif', '400'], ['Impact,sans-serif', '400'], ['"Brush Script MT","Segoe Script",cursive', 'italic 400'], ['Verdana,sans-serif', 'italic 700'], ['"Palatino Linotype",Palatino,serif', '700'], ['"BIZ UDGothic","MS Gothic",monospace', '400']];
let l256Num = null;
function l256Number(dt) {
  const L = l256; if (!l256Num) { l256Num = document.createElement('div'); l256Num.id = 'l256num'; l256Num.textContent = '256'; document.getElementById('osd').appendChild(l256Num); }
  if (L.numK === 0) l256Num.style.display = 'none'; if ((L.num -= dt) > 0) return; const k = L.numK++, R = Math.random, f = L256_FONT[k ? (R() * L256_FONT.length) | 0 : 0], [st, wt] = f[1].includes(' ') ? f[1].split(' ') : ['normal', f[1]];
  L.num = 16 + R() * 22; Object.assign(l256Num.style, { display: '', fontFamily: f[0], fontStyle: st, fontWeight: wt, fontSize: (k ? 6 + R() * 13 : 15) + 'vh', color: k ? `hsl(${R() * 360 | 0} ${45 + R() * 50 | 0}% ${45 + R() * 35 | 0}%)` : '#4fcfa5' }); if (k) glitch = Math.max(glitch, .08);
}
