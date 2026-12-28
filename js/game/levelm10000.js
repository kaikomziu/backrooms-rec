// ---------- Level -10000η（SINGULARITY：特異点） ----------
// ・白と黒の物質だけでできた、ねじれた管。光源は無いのに、どこも明るい。とても寒い。床には、まさつがほとんど無い
// ・動き：歩こうとしても、わずかにしか力が入らない。坂と勢いで、すべり続ける。横へ体を傾けて、よける（snSlide）
// ・入る前に、必ず「見え方」を選ぶ（錯視あり / ひかえめ / シンプル）。あとからも、設定の「画面」「酔い対策」で変えられる（settings.optic）
// ・人影：西部劇のような姿。すべらずに歩き、いつもこちらへ来る。拳銃を撃つが、狙いは甘く、たいていはかすり傷。1 人だけ。缶を結んだ縄を張っている
// ・巨大な目：浮いていて、襲ってこない。見つめていると、頭がおかしくなりそうになる。触れると The Void
// ・深部：すべり続けると、必ず着く。光も音も無いが、まさつはあるので歩ける。70 秒ほどいると、Level 0 へ
// ・出口：目に触れる → The Void ／ 深部に長くいる → Level 0（＝ Level 0η）／ 壁を外れ落ちる → Level 10000η（作って登録すると、勢いよく壁に当たったときに起きる）
// ・入口：Level -999η の手すり・Level 10000η（どちらも未作成）。-999η ができるまでの代わりに、Level -1η の階段の手すりから来られる（この作品だけの入口）
let levelm10000 = null, snL = null;
const SNTO = { clip: 'Level 10000 η', eye: 'The Void', deep: 'Level 0 η', rail: 'Level -999 η' };
const snOn = L => scene === 'levelm10000' && snL === L, snOk = () => scene === 'levelm10000' && snL && !snL.busy && state === 'game', snLater = (L, ms, f) => setTimeout(() => { if (snOn(L)) f(); }, ms);
const snSay = (id, s, sec = 5) => { const L = snL; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + .8; toast(s, sec); return true; };

function enterLevelm10000(how) {
  const w = buildLevelm10000(levelSeed()); w.seed = lastSeed; levelm10000 = w; world = w; scene = 'levelm10000'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = snL = { how, t: 0, msg: {}, quiet: 0, busy: true, vx: 0, vy: 0, px: 0, py: 0, hp: 1, hurt: 9, mad: 0, deep: 0, tum: 0, ap: 0, hiss: 0, wall: 0, seen: false, hall: 0, step: 0 };
  w.blockFn = () => false; w.man = { on: false, x: 0, y: 0, z: 0, a: Math.PI, ph: 0, run: 0, aim: 0, fire: 0, cd: 2, st: 'walk', st0: 0, hall: -1 };
  setLevelName('LEVEL -10000η'); saveProgress('levelm10000'); snPlace(L, w, w.spawn.x, 0); cam.a = cam.ta = 0; cam.pitch = 0; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .3);
  setPrompt(''); fadeTo(0, .4); snChoose(L, w, how);
}
// 管の中の、横の位置 e（-1〜1）に立たせる
function snPlace(L, w, x, e) { const y = snAt(w.cy, x) + e * snSide(w, x); placePlayer({ x, y, a: cam.a }); w.feet = snFloor(w, x, y); cam.h = w.feet + w.eye; L.px = cam.x; L.py = cam.y; }

// ================= 見え方を選ぶ =================
// 選び終わるまで、画面には何も映さない（w.veil）。前に選んだものが、いちばん上に来る
const SN_PICK = { full: '錯視あり（白黒の強い市松模様。空間がゆがむ）', soft: 'ひかえめ（薄い灰色の大きな模様。動かない）', plain: 'シンプル（模様なし。壁は白、床は黒だけ）' };
async function snChoose(L, w, how) {
  const first = OPTICS.includes(settings.optic) ? settings.optic : settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'plain' : 'full', order = [first, ...OPTICS.filter(k => k !== first)], back = !MP.active;
  talkOpen(); if (!OPTICS.includes(settings.optic)) { const id = setInterval(() => { if (!snOn(L) || !TALK.on) clearInterval(id); else if (TALK.items) { clearInterval(id); TALK.sel = order.indexOf('plain'); talkMark(); } }, 30); }      // 初めてのときは、連打で強い模様を選んでしまわないように、シンプルを選んだ状態で出す
  const i = await ask([...order.map(k => SN_PICK[k] + (k === settings.optic ? '　← 前回' : '')), ...(back ? [how === 'rewind' ? 'やめる（タイトルへ戻る）' : '引き返す（入らない）'] : [])], 'この先の見え方', 'この先は、目の錯覚を起こす、白と黒の強い模様の階層です。\n片頭痛のある人、模様や光で気分が悪くなる人は「シンプル」を選んでください。形は、どれも同じです。\nあとからも、ポーズ → 設定 →「画面」で変えられます。');
  if (!snOn(L)) return; talkHide();
  if (i >= order.length) { state = 'transition'; if (how === 'rewind') return backToTitle(); fadeTo(1, .01); L.busy = true; const to = how === 'm1' ? 'Level -1 η' : 'Level 0'; return void snLater(L, 200, () => { l20Go(to, 'm1'); setTimeout(() => toast('……やめておいた。気がつくと、元の場所に立っていた。', 4.5), 1500); }); }
  settings.optic = order[i]; saveSettings(); state = 'transition'; fadeTo(1, .01); lockMouse();
  snLater(L, 120, () => {
    w.veil = false; L.busy = false; if (settings.optic === 'full' && !settings.calm) doGlitch(.25); fadeTo(0, 2.6); L.vx = how === 'm1' ? 1.6 : .5; snLater(L, 900, () => { if (state === 'transition' && !L.busy) state = 'game'; });
    const m = { m1: '手すりが、終わらない。……気がつくと、白と黒の床の上を、すべっていた。', rewind: '……テープは、ここから続いている。体が、もうすべり始めている。' }; snLater(L, 1900, () => { L.quiet = L.t + 6; toast(m[how] || '足が、床をとらえない。……白と黒だけの空間を、体がひとりでに、すべっていく。', 5.5); });
  });
}

// ================= すべる動き =================
function snSlide(dt, L, w) {
  // 歩こうとした向きを取り出して、力に変える。まさつのある深部では、そのまま歩ける
  const f = 1 / Math.max(.001, dt), wx = Math.max(-2.6, Math.min(2.6, (cam.x - L.px) * f)), wy = Math.max(-2.6, Math.min(2.6, (cam.y - L.py) * f)), n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, drag = settings.steady ? .1 : SN.DRAG; let x = L.px, y = L.py;
  for (let i = 0; i < n; i++) {
    const g = snEase((x - w.deep + 3) / 5), e = .06, gx = (snAt(w.cz, x + .13) - snAt(w.cz, x - .13)) / .26, gy = Math.max(-3, Math.min(3, (snFloor(w, x, y + e) - snFloor(w, x, y - e)) / (2 * e))), q = SN.G / (1 + gx * gx + gy * gy), sp = Math.hypot(L.vx, L.vy), ct = L.tum > 0 ? .08 : .32, dr = drag * (2.4 - 1.4 * snEase((snAt(w.fl, x) - .5) / .3));      // 広間は、少しだけ勢いが落ちる
    let ax = -gx * q + wx * ct - L.vx * (.06 + dr * sp), ay = -gy * q + wy * ct * 2 - L.vy * (.12 + dr * sp); L.vx += ax * h; L.vy += ay * h; if (g > 0) { const k = g * (1 - Math.exp(-h * 7)); L.vx += (wx - L.vx) * k; L.vy += (wy - L.vy) * k; }
    x += L.vx * h; y += L.vy * h; if (x < 2.2) { x = 2.2; L.vx = Math.max(0, -L.vx * .3); } if (x > w.xEnd - .4) { x = w.xEnd - .4; L.vx = 0; L.wall = 1; }
    const c = snAt(w.cy, x), s = snSide(w, x), o = y - c; if (Math.abs(o) > s) { y = c + Math.sign(o) * s; const cv = (snAt(w.cy, x + .1) - snAt(w.cy, x - .1)) * 5 * L.vx, rel = L.vy - cv; if (rel * o > 0) { if (Math.abs(rel) > 1.1) { noiseHit(.14, 'lowpass', 190, 1, Math.min(.5, .12 * Math.abs(rel)), .003); L.bump = Math.abs(rel); } L.vy = cv - rel * .35; } L.wall = 1; }
  }
  cam.x = L.px = x; cam.y = L.py = y; w.feet = snFloor(w, x, y); cam.h = w.feet + w.eye - (L.tum > 0 ? .22 * Math.min(1, L.tum) : 0);
  // 落ち込みでは、視線も坂に沿って少し下がる（「勝手に動く視点を止める」が ON なら、しない）
  const sl = (snFloor(w, x + .5, snAt(w.cy, x + .5)) - snFloor(w, x - .5, snAt(w.cy, x - .5))), fx = L.vx > .3 ? Math.cos(cam.a) : 0, want = sl * 120 * fx * swayK(), d = (want - L.ap) * (1 - Math.exp(-dt * 2.4)); L.ap += d; cam.pitch = Math.max(-PH * .45, Math.min(PH * .45, cam.pitch + d));
  if (L.tum > 0) { L.tum -= dt; cam.a += dt * 3.4 * L.spin * Math.min(1, L.tum) * swayK(); }
}
function snStep() { if (snL && levelm10000 && cam.x > levelm10000.deep - 1) noiseHit(.03, 'lowpass', 120, 1, .02, .004); else noiseHit(.1, 'highpass', 3200 + Math.random() * 900, 1.2, .03, .01); }

// ================= 毎フレーム =================
function updateLevelm10000(dt) {
  const L = snL, w = levelm10000; if (!L || !w || w.veil) return; L.t += dt; w.t = L.t; snEyes(dt, L, w); if (state !== 'game' || L.busy) { if (!L.busy && state === 'transition' && L.hold !== true) { L.px = cam.x; L.py = cam.y; } return; }
  L.wall = 0; snSlide(dt, L, w); const sp = Math.hypot(L.vx, L.vy), deep = cam.x > w.deep;
  for (let i = 0; i < w.halls.length; i++) if (cam.x > w.halls[i].x0) L.hall = i;
  // すべる音・風
  if (!deep && (L.hiss -= dt) < 0) { L.hiss = .22; if (sp > .5) noiseHit(.5, 'bandpass', 900 + sp * 260, .7, Math.min(.09, sp * .014), .12); if (sp > 2.4) noiseHit(.6, 'lowpass', 380, .6, Math.min(.16, sp * .022), .16); }
  if (!deep && (L.br = (L.br || 5) - dt) < 0) { L.br = 5 + Math.random() * 3; noiseHit(.8, 'bandpass', 1000, 1.2, .045, .3); }       // 白い息
  snHoles(L, w); if (L.busy) return; snRopes(L, w); snGun(dt, L, w); if (L.busy) return; snDeep(dt, L, w); if (L.busy) return; snEdge(dt, L, w, sp, deep); if (L.busy) return;
  L.hurt += dt; if (L.hurt > 4) L.hp = Math.min(1, L.hp + dt * .035); snFx(L); snTalk(L, w, sp, deep);
  if (L.wall && sp > 3 && l20Has(SNTO.clip) && !L.clip && (L.clip = 1) && Math.random() < .04) return snLeave(SNTO.clip, '壁に、当たらなかった。……体が、白と黒のあいだを、すり抜けていく。', 'm10000'); if (!L.wall) L.clip = 0;
  setPrompt(useLabel());
}
function snFx(L) { const calm = settings.calm || settings.optic !== 'full', b = .45 + .55 * Math.max(0, L.hp), m = L.mad; fxFilter = L.hp > .97 && m < .03 ? '' : `brightness(${(b * (1 - m * .25)).toFixed(2)})` + (m > .03 && !calm ? ` contrast(${(1 + m * .5).toFixed(2)}) blur(${(m * 1.6).toFixed(1)}px)` : ''); }
function snTalk(L, w, sp, deep) {
  if (deep) return; const h = L.hall, x = cam.x; if (L.t > 9) snSay('walk', '足を動かしても、前へ進まない。……横へ体重をかけると、少しだけ、向きが変わる。', 5.5); if (L.t > 17) snSay('cold', '吐く息が、白い。灯りは一つも無いのに、どこも明るい。', 5);
  if (x > w.chutes[0].x0 - 1) snSay('chute', '床が、ふいに落ちこんでいる。……止まれない。', 4); if (h > 0 && x < w.halls[h].x1) { const o = w.holes[h - 1]; if (o && o.x > x && o.x - x < 9) snSay('hole', '曲がり角の手前に、穴がある。……縁だけが、白い。', 4.5); }
  if (h === 3 && x > w.chutes[3].x0) snSay('last', '下のほうが、暗い。……この空間で、初めて見る暗さだ。', 5);
}
// ================= 端のくり返し（→ 本当の最終階層） =================
// 管の端（壁ぎわ）を滑りつづけると、同じ所をくり返し、階層の数字がおかしくなって、あふれる
const SN_OVER = 'Level 9223372036854775807', SN_NUM = ['-10000', '-10000', '-10001', '-20002', '-99999999', '-2147483648', '-4294967296', '-9223372036854775807', '-9223372036854775808', '9223372036854775807'];
function snEdge(dt, L, w, sp, deep) {
  if (!l20Has(SN_OVER)) return; const half = snSide(w, cam.x), e = (cam.y - snAt(w.cy, cam.x)) / half;
  if (deep || Math.abs(e) < .55 || sp < .4 || cam.x < w.halls[0].x0 + 12) { if ((L.edge = Math.max(0, (L.edge || 0) - dt * 2)) === 0 && L.loop) { L.loop = 0; setLevelName('LEVEL -10000η'); } return; }
  if (!L.edge) L.ax = cam.x;
  L.edge = (L.edge || 0) + dt; if (L.edge < (L.loop ? 4 : 5.5)) return; L.edge = 2.4;
  const n = L.loop = (L.loop || 0) + 1, vx = L.vx, vy = L.vy; snPlace(L, w, L.ax, e * .97); L.vx = vx; L.vy = vy; w.man.on = false;
  setLevelName(`LEVEL ${SN_NUM[n]}${n < SN_NUM.length - 1 ? 'η' : ''}`); staticBurst(.12 + n * .02, .1); if (!settings.calm && settings.optic === 'full') doGlitch(.1 + n * .06);
  if (n === 1) toast('……今の模様は、さっきも通った。', 3.5); else if (n === 3) toast('同じ所を、回っている。……画面の隅の数字が、おかしい。', 4); else if (n === 6) toast('テープの不具合だろうか。……数字だけが、増えつづける。', 4);
  if (n === SN_NUM.length - 1) snLeave(SN_OVER, '数字が、下の端を突き抜けた。……いちばん小さい数の次は、いちばん大きい数だった。', 'm10000');
}

// 暗転して、次の階層へ
function snLeave(to, text, how) { const L = snL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4.5); fadeTo(1, 2); snLater(L, 2900, () => { animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; cam.pitch = 0; levelm10000.man.on = false; l20Go(to, how); }); }

// ================= 穴・縄 =================
function snHoles(L, w) {
  for (const h of w.holes) if (Math.hypot(cam.x - h.x, cam.y - h.y) < h.r * .82) {
    L.busy = true; state = 'transition'; setPrompt(''); const z = cam.h; let t = 0; noiseHit(1.2, 'lowpass', 500, .6, .2, .3); animFn = dt => { if (!snOn(L)) { animFn = null; return; } t += dt; cam.h = z - 3.2 * t * t; }; fadeTo(1, .6); toast('足もとが、抜けた。', 2.5);
    snLater(L, 1900, () => { animFn = null; w.man.on = false; const last = h.to > 3, x = last ? w.deep + 3 : w.halls[h.to].x0 + 2; snPlace(L, w, x, 0); cam.a = 0; cam.pitch = 0; L.ap = 0; L.vx = last ? 0 : .6; L.vy = 0; L.tum = 0; L.hp = Math.max(.3, L.hp - .25); L.hurt = 0; noiseHit(.4, 'lowpass', 130, 1, .7, .003); state = 'game'; L.busy = false; fadeTo(0, 1.8); L.quiet = L.t + 5.5; toast(last ? '長いあいだ、落ちていた。……背中を打った。目を開けても、何も見えない。' : '背中から、床に叩きつけられた。……ずいぶん下まで、落ちてきたらしい。', 5); }); return;
  }
}
function snRopes(L, w) {
  for (const r of w.ropes) { if (r.hit) continue; const dx = r.b.x - r.a.x, dy = r.b.y - r.a.y, k = ((cam.x - r.a.x) * dx + (cam.y - r.a.y) * dy) / (dx * dx + dy * dy); if (k < -.04 || k > 1.04) continue; const d = Math.abs((cam.x - r.a.x) * dy - (cam.y - r.a.y) * dx) / Math.hypot(dx, dy); if (d > .16) continue;
    r.hit = true; L.tum = 1.9; L.spin = Math.random() < .5 ? -1 : 1; L.vy += L.spin * .9; L.vx *= .7; L.hp = Math.max(.15, L.hp - .12); L.hurt = 0; for (let i = 0; i < 9; i++) snLater(L, i * 90 + Math.random() * 60, () => noiseHit(.09, 'bandpass', 1900 + Math.random() * 2200, 5, .32, .002)); cap('缶の鳴る音'); L.quiet = 0; L.msg.rope = 0; snSay('rope', '足に、縄がかかった。結んである空き缶が、けたたましく鳴る。……だれかが、張ったのだ。', 5); if (w.man.on) w.man.cd = Math.min(w.man.cd, .5); }
}

// ================= 人影 =================
function snGun(dt, L, w) {
  const g = w.man, h = w.halls[L.hall], i = L.hall, inH = cam.x > h.x0 + 3 && cam.x < h.x1 - 4;
  if (g.on && (g.x < cam.x - 13 || cam.x > w.deep - 8)) g.on = false;
  if (!g.on) { if (i > 0 && g.hall !== i && inH) { g.hall = i; g.on = true; g.x = h.x1 - 1.5; g.y = snAt(w.cy, g.x); g.a = Math.PI; g.cd = 3.2; g.aim = g.fire = 0; g.st = 'walk'; L.quiet = Math.min(L.quiet, L.t); snSay('man' + i, ['', '帽子をかぶった、だれかがいる。長いコートのすそを、ひるがえして。\n……すべらずに、走ってくる。', 'また、あの人影だ。……どうして、先にいる。', '人影が、ゆっくりと帽子を直した。……待っていたのだ。'][i], 5); } return; }
  const dx = cam.x - g.x, dy = cam.y - g.y, d = Math.hypot(dx, dy), ta = Math.atan2(dy, dx); g.a += Math.atan2(Math.sin(ta - g.a), Math.cos(ta - g.a)) * (1 - Math.exp(-dt * 6)); g.fire = Math.max(0, g.fire - dt * 4); g.cd -= dt;
  const aim = g.st === 'aim'; g.aim += ((aim ? 1 : 0) - g.aim) * (1 - Math.exp(-dt * 7)); const sp = aim ? .1 : d > .8 ? (d > 6 ? 1.25 : .75) : 0; g.run += ((sp > 1 ? 1 : sp > .2 ? .35 : 0) - g.run) * (1 - Math.exp(-dt * 5)); if (d > .7) { g.x += Math.cos(ta) * sp * dt; g.y += Math.sin(ta) * sp * dt; }
  const c = snAt(w.cy, g.x), s = snSide(w, g.x) - .1; g.y = Math.max(c - s, Math.min(c + s, g.y)); g.z = snFloor(w, g.x, g.y); const p0 = Math.floor(g.ph / Math.PI); g.ph += sp * dt * 6.4; if (Math.floor(g.ph / Math.PI) !== p0 && d < 14) { noiseHit(.07, 'bandpass', 420, 2, .3 * (1 - d / 15), .002); blip(3100, .03, 'sine', .012 * (1 - d / 15)); }
  if (!aim && g.cd < 0 && d < 17) { g.st = 'aim'; g.st0 = 0; noiseHit(.04, 'bandpass', 2600, 6, .22, .002); cap('撃鉄を起こす音'); }
  else if (aim) { g.st0 += dt; if (g.st0 > .95) { g.st = 'walk'; g.cd = 2.6 + Math.random() * 1.8; g.fire = 1; snShot(L, w, d); } }
}
// 狙いは甘い。近いほど、ゆっくりすべっているほど、当たりやすい
function snShot(L, w, d) {
  noiseHit(.5, 'lowpass', 900, .7, .85, .002); noiseHit(.09, 'highpass', 1800, .8, .4, .001); noiseHit(1.8, 'lowpass', 260, .5, .3, .05); cap('銃声'); padRumble(.5, .3, .15);
  const near = Math.max(0, 1 - d / 12), mv = Math.min(1, Math.hypot(L.vx, L.vy) / 4), r = Math.random(), hit = (.03 + near * .13) * (1 - mv * .6), graze = hit + (.12 + near * .4) * (1 - mv * .45);
  if (r < hit) { snHurt(L, .36, 'hit', '熱い。……撃たれた。息を吸うと、わき腹が、ずきずきする。'); } else if (r < graze) snHurt(L, .13, 'graze', '弾が、腕をかすめた。……血は、少しだけだ。'); else { snLater(L, 60, () => { noiseHit(.12, 'bandpass', 3400 + Math.random() * 1200, 9, .25, .002); blip(1900 + Math.random() * 700, .25, 'sine', .03); }); snSay('miss', '弾は、ずっと上の壁に当たった。……狙いは、あまり上手くないらしい。', 4.5); }
}
function snHurt(L, v, id, text) { L.hp -= v; L.hurt = 0; if (!settings.calm && settings.optic === 'full') doGlitch(v > .3 ? .4 : .15); padRumble(.8, .8, .25); bloodLens.start(() => snOn(L) && L.hurt < 6); bloodLens.hit(v > .3 ? 6 : 2); if (L.hp <= 0) return snDead(L); L.quiet = 0; snSay(id, text, 4.5); }
function snDead(L) {
  if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); staticBurst(.6, .25); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.max(h0 - .38, h0 - t * .5); }; fadeTo(1, 1.4);
  snLater(L, 2100, () => { bloodLens.stop(); animFn = null; fxFilter = ''; unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">拍車の音が、すぐそばで止まった。<br>体は、もう動かないまま、ゆっくりと、すべり始めている。</div><div class="k">PRESS ENTER</div>', () => MP.active ? (forcedSeed = levelm10000.seed, enterLevelm10000('rewind')) : backToTitle()); });
}

// ================= 巨大な目 =================
function snEyes(dt, L, w) {
  let near = 99, look = 0; for (const e of w.eyes) {
    const dx = cam.x - e.x, dy = cam.y - e.y, d = Math.hypot(dx, dy), ta = Math.atan2(dy, dx), da = Math.atan2(Math.sin(ta - e.a), Math.cos(ta - e.a)); e.a += da * (1 - Math.exp(-dt * .5)); e.ph += dt; if (e.z0 === undefined) e.z0 = e.z; e.z = e.z0 + Math.sin(e.ph * .6) * .1;
    const m = e.flip ? -1 : 1; e.gx += (Math.max(-1, Math.min(1, -Math.sin(da) * 0 + Math.sin(da) * 1.5)) * m - e.gx) * (1 - Math.exp(-dt * 3)); e.gy += (Math.max(-1, Math.min(1, (cam.h - e.z) / Math.max(1, d) * 1.6)) - e.gy) * (1 - Math.exp(-dt * 3));
    if ((e.bt -= dt) < -.34) e.bt = 3 + Math.random() * 5; e.blink = e.bt < 0 ? Math.sin(Math.min(1, -e.bt / .34) * Math.PI) : 0;
    if (d < near) near = d; const rel = Math.abs(Math.atan2(Math.sin(ta + Math.PI - cam.a), Math.cos(ta + Math.PI - cam.a))); if (d < 11 && rel < .42) look = Math.max(look, 1 - d / 14);
  }
  if (state !== 'game' || L.busy) return; L.mad = Math.max(0, Math.min(1, L.mad + (look > 0 ? dt * look * .16 : -dt * .12)));
  if (near < 12 && look) snSay('eye', '目だ。……人の背よりも、ずっと大きな目が、宙に浮いている。', 4.5); if (L.mad > .3) snSay('eye2', '見ていると、まわりの線が、輪になって回りだす。……目をそらしたほうがいい。', 5); if (L.mad > .72) snSay('eye3', 'だれかの考えていることが、頭の中に、直接、流れこんでくる。\n……ぼくの考えと、区別がつかない。', 5);
  if (L.mad > .2 && (L.hum2 = (L.hum2 || 0) - dt) < 0) { L.hum2 = .9; blip(58 + L.mad * 20, 1.1, 'sine', .05 * L.mad); blip(61 + L.mad * 26, 1.1, 'sine', .05 * L.mad); }
}
const snEyeNear = () => { if (!snOk()) return null; return levelm10000.eyes.find(e => { const dx = e.x - cam.x, dy = e.y - cam.y, d = Math.hypot(dx, dy); return d < 1.7 && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - cam.a), Math.cos(Math.atan2(dy, dx) - cam.a))) < 1; }) || null; };
FLOOR_USE.push({ label: () => snEyeNear() ? '[E] 目に触れる' : '', use: () => { snLeave(SNTO.eye, '指が、濡れた面に触れた。……ひとみが、開いていく。黒い丸が、視界のぜんぶになる。', 'eye'); } });

// ================= 深部 =================
const SN_DEEP = [[1.5, '足が、床をとらえた。……すべらない。歩ける。\nけれど、何も見えない。', 5.5], [11, '自分の足音が、聞こえない。……壁が、音を、ぜんぶ吸っている。', 5], [22, '手をのばすと、壁にさわれる。それだけが、ここに場所がある証拠だ。', 5], [35, '血の流れる音が、聞こえる。心臓の音も。\n……うるさい。', 5], [47, '声を出してみた。口の中で、消えた。\n……いま、本当に、声を出しただろうか。', 5], [59, '自分の手が、どこにあるのか、分からなくなってきた。', 4.5]];
function snDeep(dt, L, w) {
  const c = w.touch; c.k *= Math.exp(-dt * 1.6); if (cam.x < w.deep) return; L.deep += dt; for (let i = 0; i < SN_DEEP.length; i++) if (L.deep > SN_DEEP[i][0] && !L.msg['dp' + i]) { L.msg['dp' + i] = 1; toast(SN_DEEP[i][1], SN_DEEP[i][2]); break; }
  if (L.wall && (L.tch = (L.tch || 0) - dt) < 0) { L.tch = .7; const o = Math.sign(cam.y - snAt(w.cy, cam.x)) || 1, a = Math.cos(cam.a) * .25; c.x = cam.x + a; c.y = cam.y + o * .3; c.z = w.feet + .42; c.k = 1; noiseHit(.05, 'lowpass', 240, 1, .035, .01); padRumble(.15, .1, .08); }
  if ((L.beat = (L.beat || 0) - dt) < 0) { L.beat = Math.max(.62, 1.15 - L.deep * .008); const v = Math.min(.3, .05 + L.deep * .004); blip(52, .12, 'sine', v); snLater(L, 190, () => blip(46, .12, 'sine', v * .7)); }
  if (L.deep > 26 && (L.ring = (L.ring || 0) - dt) < 0) { L.ring = 5; blip(7300, 5.2, 'sine', .0035); }
  if (L.deep > 72) { L.busy = true; state = 'transition'; setPrompt(''); toast('床が、やわらかくなった気がした。……古いじゅうたんの、湿ったにおい。', 5); fadeTo(1, 2.4); snLater(L, 3600, () => { animFn = null; fxFilter = ''; moveMul = 1; cam.pitch = 0; w.man.on = false; l20Go(SNTO.deep, 'm10000'); setTimeout(() => { if (scene === 'level0') toast('蛍光灯の音が、耳に刺さる。……まだ、頭のどこかが、あの暗さの中にいる。', 6); }, 2600); }); }
}

// ================= 手帳 =================
SPRITE_LABEL.snnote = () => snOk() ? '[E] 床に留められた手帳を読む' : '';
SPRITE_USE.snnote = () => { if (!snOk()) return; rustle(); snL.vx *= .2; snL.vy *= .2; openReader(['<h3>すべる場所の、覚え書き</h3><p>釘で留めた。こうでもしないと、紙まで流れていく。</p><p>・ここには、まさつが無い。<b>歩くのではなく、かたむく</b>。早めに横へ体重をかければ、よけられる<br>・曲がり角の手前に、穴があいている。落ちても死なないが、背中を打つ</p>', '<p>・帽子の男がいる。あいつだけは、すべらない。<b>銃を抜いてから、撃つまでに、ひと呼吸ある</b>。速くすべっていれば、まず当たらない<br>・床の近くに、缶をつるした縄がある。<b>片側は、あいている</b></p>', '<p>・大きな目は、何もしてこない。だが、<b>見つめるな。さわるな</b>。さわった仲間は、黒い所へ落ちていったきりだ</p><p>・いちばん下は、光も音も無い。すべらないから、壁に手をついて歩ける。<br>待っていれば、どこか黄色い所へ出る、と聞いた。</p><p>　……どのくらい待つのかは、だれも教えてくれない。</p>'], 0); };
