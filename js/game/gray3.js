// ---------- TH3 SH4DY GR3Y（3）：3three・4Four・L0ST H0P3・2 F4R・TH3 3ND と結末 ----------
// ================= 3three =================
// 自分のボートで、時計の海を渡る。W・S で進む／戻る、A・D でかじを切る。見回すのは、いつもどおり
GR_BUILD.three = grThree;
GR_IN.three = (L, w) => { const S = w.shady; L.v = 0; L.age = 0; L.nat = 55 + Math.random() * 25; L.drop = L.how === 'two' ? 1 : 0; S.boat.x = 48; S.boat.y = 48; S.boat.a = -Math.PI / 2; gr3Seat(L, w, 0); if (L.drop) { L.z = 2.4; L.vz = 0; } else L.z = 0;
  setTimeout(() => { if (grOn(L, 'three') && !L.busy) grTell(L.how === 'two' ? '羽のある人は、手をはなした。……落ちた先は、白いボートの上だ。見わたすかぎり、暗い水と、時計。' : '……テープはここから続いている。白いボートの上だ。見わたすかぎり、暗い水と、時計。', 6); }, 1400); setTimeout(() => { if (grOn(L, 'three') && !L.busy) grSay('ctl', typeof isTouch !== 'undefined' && isTouch ? 'スティックの上下で進み、左右でかじを切る。' : `${keyName('KeyW')}・${keyName('KeyS')} で進む・戻る、${keyName('KeyA')}・${keyName('KeyD')} でかじを切る。……水には、触れないこと。`, 6); }, 8600); };
function gr3Seat(L, w, dt) { const b = w.shady.boat, c = Math.cos(b.a), s = Math.sin(b.a); cam.x = grNear(b.x - c * .28, cam.x); cam.y = grNear(b.y - s * .28, cam.y); cam.h = w.eye + (L.z || 0) + (settings.calm ? 0 : Math.sin(L.t * 1.3) * .012); }
GR_UP.three = {
  any(dt, L, w) { const S = w.shady; if (L.z > 0) { L.vz += dt * 5; L.z = Math.max(0, L.z - L.vz * dt); if (!L.z) { noiseHit(.9, 'bandpass', 600, .8, .5, .01); thump(); } } for (const C of S.wrist) { C.a += C.v * dt; C.cd -= dt; } const N = S.native; N.t += dt; if (!L.busy) gr3Seat(L, w, dt);
    // ボートから手の届く所なら、案内を目の前に出す
    for (const C of [...S.clocks, ...S.supply]) { const [dx, dy, d] = grD(C), k = d < 2.9 ? Math.min(1, 1 / d) : 0; C.use.X = k ? cam.x + dx * k : -50; C.use.Y = k ? cam.y + dy * k : -50; } },
  run(dt, L, w) {
    const S = w.shady, b = S.boat; moveMul = 0; const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + touchMove.y, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touchMove.x, fast = keys.ShiftLeft || keys.ShiftRight || touchMove.run; L.v += (Math.max(-1, Math.min(1, f)) * (f > 0 ? fast ? 5 : 3.6 : 1.5) - L.v) * Math.min(1, dt * (f ? .9 : .5)); const tr = Math.max(-1, Math.min(1, s)) * dt * 1.25 * Math.min(1, .25 + Math.abs(L.v) * .4) * (L.v < -.1 ? -1 : 1); b.a += tr; cam.a += tr; cam.ta = cam.a;
    const nx = b.x + Math.cos(b.a) * L.v * dt, ny = b.y + Math.sin(b.a) * L.v * dt, near = (l, r) => l.find(o => Math.hypot(grNear(o.x, nx) - nx, grNear(o.y, ny) - ny) < r); const bump = near(S.clocks, 1.55) || near(S.supply, 1.35); if (bump) { if (Math.abs(L.v) > .5) thump(); const [dx, dy] = grD(bump, b.x, b.y), a = Math.atan2(-dy, -dx); L.v *= -.25; b.x = grMod(b.x + Math.cos(a) * dt * .6); b.y = grMod(b.y + Math.sin(a) * dt * .6); } else { b.x = grMod(nx); b.y = grMod(ny); }
    if ((L.eng = (L.eng || 0) - dt) < 0 && actx) { L.eng = .13; const v = Math.abs(L.v); blip(34 + v * 13, .15, 'sawtooth', .012 + v * .007); if (v > .8) noiseHit(.22, 'bandpass', 900 + v * 180, .7, .014 * v, .06); } if ((L.amb -= dt) < 0) { L.amb = 3; noiseHit(3.6, 'lowpass', 420, .8, .07, 1.2); }
    if ((L.tick = (L.tick || 0) - dt) < 0) { L.tick = .5; const c = [...S.clocks, ...S.grand].map(o => [grD(o)[2], o]).sort((p, q) => p[0] - q[0])[0]; if (c && c[0] < 9) { const g = S.grand.includes(c[1]); noiseHit(.03, 'bandpass', g ? 700 : 2400, 9, .28 * (1 - c[0] / 10), .001); } }
    // 腕時計：文字盤の正面にいるものを、はじき飛ばす
    for (const C of S.wrist) { const [dx, dy, d] = grD(C, b.x, b.y); if (d > 2.1 || C.cd > 0) continue; const face = (-dx * Math.cos(C.a) - dy * Math.sin(C.a)) / d; if (face > .72) { C.cd = 5; C.v = -C.v || .4; L.v = 0; const a = C.a; let k = 0; noiseHit(.3, 'highpass', 1500, 1, .5, .002); blip(1900, .3, 'square', .06); const iv = setInterval(() => { if (!grOn(L, 'three') || ++k > 22) return clearInterval(iv); b.x = grMod(b.x + Math.cos(a) * .22 * (1 - k / 24)); b.y = grMod(b.y + Math.sin(a) * .22 * (1 - k / 24)); b.a += .05; cam.a += .05; }, 16); if (grHurt(.3, '腕時計の文字盤が、こちらを向いた。……ボートごと、はじき飛ばされた。小さい時計の正面には、出てはいけない。', '小さな文字盤が、いくつも、同時にこちらを向いた。<br>……水の音だけが、しばらく録音されている。')) return true; } }
    if (S.wrist.some(C => grD(C)[2] < 6)) grSay('wr', '腕時計が、文字盤を立てて漂っている。……ゆっくり、向きを変えている。', 4.5);
    // 振り子の大時計：近くでは、年が動く
    const g = S.grand.find(C => grD(C)[2] < 3.6); if (g && !cheat.god) { L.age += dt * .13; if (L.age > .12) grSay('ag', g.k ? '袖が、長い。……手が、小さくなっている。あの大時計から、離れなければ。' : '手の甲に、しわが増えていく。……あの大時計から、離れなければ。', 4.5); if (L.age > 1) { grDead(g.k ? 'カメラが重くて、持っていられない。<br>……最後に入っていたのは、赤ん坊の泣き声だった。' : '息をするのも、立っているのも、難しくなった。<br>……映像の中の手は、枯れ枝のように細い。'); return true; } } else L.age = Math.max(0, L.age - dt * .1); w.shady.wob = L.age * 1.6; if (S.grand.some(C => grD(C)[2] < 10)) grSay('gf', '背の高い振り子の時計が、水の上に立っている。……近づくほど、体がおかしくなる。', 4.5);
    if (S.clocks.some(C => C.kind === 'big' && grD(C)[2] < 8)) grSay('bg', '人が乗れるほどの、大きな時計が浮いている。……針の回る向きは、時計ごとに違うのだろうか。', 5);
    // 背広の一団
    const N = S.native; if (N.st === 'off') { if ((L.nat -= dt) < 0) { const a = Math.random() * 6.283; N.x = grMod(b.x + Math.cos(a) * 26); N.y = grMod(b.y + Math.sin(a) * 26); N.st = 'chase'; N.t = 0; L.quiet = 0; grTell('船の音がする。……背広を着た人たちが、立ったまま、こちらを見ている。', 5); } }
    else { const [dx, dy, d] = grD(N, b.x, b.y), away = N.st === 'leave', a = Math.atan2(-dy, -dx) + (away ? 3.14 : 0); N.a = z01Turn(N.a, a, dt * 1.3); const v = away ? 4 : N.t > 70 ? 0 : 3.05; N.x = grMod(N.x + Math.cos(N.a) * v * dt); N.y = grMod(N.y + Math.sin(N.a) * v * dt); if (!away && N.t > 70) { N.st = 'leave'; N.t = 0; if (d < 20) grTell('背広の一団は、追うのをやめた。……立ったまま、遠ざかっていく。', 4); } if (away && (N.t > 12 || d > 34)) { N.st = 'off'; L.nat = 60 + Math.random() * 50; } if (!away && d < 12) { grSay('sv', '「ここを、離れるな」「腕の、それを外せ」……カメラのことを、言っているらしい。', 5); if ((L.beat -= dt) < 0) { L.beat = .5 + d * .06; heartbeat(.26); } } if (!away && d < 1.9) { N.st = 'leave'; N.t = 0; thump(); L.v *= -.5; if (grHurt(.42, '船がぶつかり、鉄の棒が肩に当たった。……振り切らなければ。', '背広の腕が、何本も、えりをつかんだ。<br>「離れるのは、いけないことだ」')) return true; } }
    return false;
  } };
SPRITE_LABEL.grclock = s => { const L = grL; return grOk('three') && L.v < 1.6 ? s.C.kind === 'digi' ? '[E] 数字の時計に触れる' : '[E] 時計の文字盤に、手を入れる' : ''; };
SPRITE_USE.grclock = s => { const L = grL; if (!SPRITE_LABEL.grclock(s)) return; for (let k = 0; k < 9; k++) setTimeout(() => grOn(L) && noiseHit(.03, 'bandpass', 1200 + k * 160, 9, .3, .001), k * 130); doGlitch(.6); if (s.C.kind === 'digi') return l20Gate('Level 195', '数字が、すべて 0 になった。', () => {}, 'gray', grClean); if (s.C.rev) return grGo('four', '針は、逆に回っている。……時間といっしょに、沈んでいく。'); grGo('two', '針は、ふつうに進んでいる。……足もとから、まぶしい光が上がってくる。', '#fff'); };
SPRITE_LABEL.grsupply = s => grOk('three') && !s.C.n ? '[E] 積み荷を調べる' : '';
SPRITE_USE.grsupply = s => { const L = grL; if (!SPRITE_LABEL.grsupply(s)) return; s.C.n = 1; rustle(); L.hp = 1; addBattery(1); L.sup = (L.sup || 0) + 1; grTell(L.sup === 1 ? 'アーモンドウォーターと、電池。それから、走り書き。「大きい時計だけを使え。針が逆に回るものが、下へ行く」' : 'アーモンドウォーターと、電池だ。体が、軽くなった。', 6); };

// ================= 4Four =================
GR_BUILD.four = grFour;
const GR4_WX = { rain: { say: '雨が、煙を上げている。……肌が、焼ける。どこか、屋根の下へ。', hurt: '雨の落ちた所が、じりじりと溶けていく。', end: '雨の中で、輪郭が、少しずつ薄くなっていった。', fog: 70 }, snow: { say: '風が、一瞬で凍った。まつげに、氷が付く。……屋根の下へ。', hurt: '息が、のどの奥で凍る。', end: '白い風の中で、足が動かなくなった。', fog: 170 }, heat: { say: '空気が、急に熱くなった。舗装が、柔らかい。……日陰へ。', hurt: '吸いこんだ空気で、のどが焼ける。', end: '舗装の上に、靴の形だけが残っている。', fog: 128 }, wind: { say: '遠くで、雲が柱になって下りてくる。……飛ばされる。何かの陰へ。', hurt: '体が浮いて、地面に叩きつけられた。', end: '風の柱が、川の上を通っていった。', fog: 60 } };
GR_IN.four = (L, w) => { L.wx = null; L.wxT = 34 + Math.random() * 12; L.k = 0; L.w0 = 104; L.drown = 0; if (L.how === 'three') L.hitT = 5; setTimeout(() => { if (grOn(L, 'four') && !L.busy) grTell(L.how === 'rewind' ? '……テープはここから続いている。川の流れる、灰色の街だ。' : '時計を抜けて、川の中に落ちた。……水が、肌を刺す。岸へ上がらなければ。', 5); }, 1300); };
GR_UP.four = {
  any(dt, L, w) {
    const S = w.shady, t = L.t; for (const G of S.giants) { G.x = grMod(G.x + G.v * dt); } S.warp.forEach((o, i) => { const k = t * 1.6 + i * 3.7, j = l2Hash(i, k | 0) > .86; o.x = grMod(o.x0 + (j ? (l2Hash(i, k | 0, 3) - .5) * 1.6 : 0) + Math.sin(t * .2 + i) * .3); o.hidden = j && l2Hash(i, t * 14 | 0) > .6; });
    L.k += ((L.wx ? 1 : 0) - L.k) * Math.min(1, dt * .8); const f = L.wxK ? GR4_WX[L.wxK].fog : 104, v = 104 + (f - 104) * L.k; w.fog = [v, v, v]; w.fogK = .028 + (L.wxK === 'heat' ? .004 : L.wxK ? .06 : 0) * L.k; S.wx = L.wxK && L.k > .03 ? { kind: L.wxK, k: L.k } : null; S.wob = L.wxK === 'heat' ? L.k * .5 : 0; S.amb = 1.45 * (L.wxK === 'wind' ? 1 - L.k * .35 : 1); },
  run(dt, L, w) {
    const S = w.shady, X = grMod(cam.x), Y = grMod(cam.y), riv = Math.abs(Y - GR4.Y); L.wet = riv < GR4.HALF; moveMul = L.wet ? .72 : 1; const under = S.awn.some(a => Math.abs(grNear(a.x, X) - X) < .85 && Y < GR4.N.wall + 1); L.under = under;
    cam.h += ((L.wet ? .34 : .5) - cam.h) * Math.min(1, dt * 5); if (L.wet && grHurt(.13, '川の水が、しみる。……長く入っていると、危ない。', '流れの中で、手足の感覚から、順に消えていった。')) return true;
    if (!L.wet && L.t > 4) grSay('bank', '岸だ。両側に、背の高い建物が並んでいる。……逆さまの建物が、空から生えている。', 5); if (Y < 42 && L.t > 9) grSay('city', '見たことのある街だ。……でも、建物の形も、窓の数も、見るたびに違う。', 5);
    // 天気：前ぶれのあとに来る。軒の下でやりすごす
    if (!L.wx) { if ((L.wxT -= dt) < 0) { const l = Object.keys(GR4_WX).filter(k => k !== L.wxK); L.wx = L.wxK = l[Math.random() * l.length | 0]; L.wxT = 17 + Math.random() * 6; L.quiet = 0; L.grace = 5; grTell(GR4_WX[L.wx].say, 5); blip(48, 2.6, 'sine', .16); } } else { L.grace -= dt; if ((L.wn = (L.wn || 0) - dt) < 0) { L.wn = 1.1; noiseHit(1.7, L.wx === 'rain' ? 'highpass' : 'bandpass', { rain: 2600, snow: 1200, heat: 180, wind: 320 }[L.wx], .6, (L.wx === 'heat' ? .08 : .16) * (under ? .5 : 1), .5); } if (!under && L.grace < 0 && grHurt(L.wx === 'wind' ? .2 : .15, GR4_WX[L.wx].hurt, GR4_WX[L.wx].end)) return true; if (under && L.grace < 0) grSay('aw', '石の軒の下は、天気が届かない。……やむのを、待とう。', 4); if ((L.wxT -= dt) < 0) { L.wx = null; L.wxT = 36 + Math.random() * 20; } }
    if ((L.amb -= dt) < 0) { L.amb = 3.4; noiseHit(4, 'bandpass', 520, .5, .05 * Math.max(.2, 1 - riv / 14), 1.2); }
    // 背の高いもの：近づいたら、終わり
    let gd = 99; for (const G of S.giants) { const d = grD(G)[2]; if (d < gd) gd = d; if (d < 3.6 && !cheat.god) { grDead('見上げた。……目が、合った。<br>それきり、映像は、灰色のままだ。'); return true; } } if (gd < 24) grSay('gi', '向こう岸の建物のあいだを、とても背の高いものが、いくつも歩いている。……近づいてはいけない。', 6); if (gd < 9 && (L.beat -= dt) < 0) { L.beat = .4; heartbeat(.32); grSay('gi2', '近すぎる。……戻れ。', 3); }
    // 顔のない人
    for (const M of S.men) { M.t += dt; const [dx, dy, d] = grD(M), back = Math.atan2(-dy, -dx); if (M.st === 'idle') { if (d < 7 && Y < 44.6 && !L.asked) { M.st = 'come'; grSay('mn', '黒い上着に、毛糸の帽子。……顔のない人が、こちらへ歩いてくる。', 4); } } else if (M.st === 'come') { M.a = z01Turn(M.a, back, dt * 5); if (d > .95) { const x = M.x + Math.cos(M.a) * 1.05 * dt, y = M.y + Math.sin(M.a) * 1.05 * dt; if (Y < 43.2 || y < 42.9) { if (!w.blockFn(x, y, .18)) { M.x = grMod(x); M.y = grMod(y); } else { const q = M.a + 1.4; if (!w.blockFn(M.x + Math.cos(q) * dt, M.y + Math.sin(q) * dt, .18)) { M.x = grMod(M.x + Math.cos(q) * dt); M.y = grMod(M.y + Math.sin(q) * dt); } } M.ph += dt * 7; } } else if (!L.asked) { L.asked = 1; gr4Ask(L, M); return false; } if (d > 11) M.st = 'idle'; } else if (M.st === 'go' || M.st === 'follow') { const near = M.st === 'follow'; if (!near || d > 1.8) { M.a = z01Turn(M.a, near ? back : back + 3.1416, dt * 4); const x = M.x + Math.cos(M.a) * dt, y = M.y + Math.sin(M.a) * dt; if (!w.blockFn(x, y, .18)) { M.x = grMod(x); M.y = grMod(y); } M.ph += dt * 6.5; } if (M.st === 'go' && M.t > 22 && d > 12) { M.st = 'idle'; } } M.use.X = M.x; M.use.Y = M.y; }
    // 乱れた地面
    for (const h of S.holes) { const d = grD(h)[2]; if (d < 8) grSay('ho', '道の一か所だけ、舗装が、砂嵐のように乱れている。……向こう側が、すけて見える。', 5); if (d < .62) { gr4Fall(L); return true; } } if (L.t > 70 && !L.msg.ho) grSay('hint', '道に沿って、歩いてみよう。……この街にも、どこかに、ほころびがあるはずだ。', 5); return false;
  } };
function gr4Fall(L) { L.busy = true; state = 'transition'; setPrompt(''); L.quiet = 0; toast('地面が、無い。', 2.4); noiseHit(1.6, 'lowpass', 260, 1, .6, .05); let t = 0; animFn = dt => { t += dt; cam.h = .5 - t * t * 1.6; cam.pitch += (PH * .3 - cam.pitch) * dt * 2; gray.shady.tear = 1; }; setTimeout(() => { if (grOn(L, 'four')) { L.busy = false; grGo('lost', '', '#000', .3); } }, 750); }
async function gr4Ask(L, M) {
  const on = () => grOn(L, 'four') && TALK.on, nm = '顔のない人'; M.st = 'ask'; talkOpen(); await say(nm, '……出せ。', nm); if (!on()) return; const i = await ask(['着ている上着を渡す', 'アーモンドウォーターを渡す', '断る'], nm, '持っているものを、出せ。何でもいい。'); if (!on()) return;
  if (i === 0) { await say(nm, '……いい服だ。'); if (!on()) return; talkClose(); M.st = 'go'; M.t = 0; grTell('上着を抱えて、行ってしまった。……価値があるかどうかは、どうでもいいらしい。', 5); }
  else if (i === 1) { await say(nm, '……これは。'); await say(nm, '……。……道に、ほころびがある。この通りの、乱れている所。踏めば、下へ落ちる。'); if (!on()) return; talkClose(); M.st = 'follow'; M.t = 0; grTell('顔のない人が、おとなしくなった。……少し離れて、後ろを付いてくる。', 5); }
  else { await say(nm, '……そうか。'); if (!on()) return; talkClose(); M.st = 'go'; M.t = 0; L.hitT = 0; thump(); grHurt(.45, '腹を殴られた。……ポケットの中のものを、持っていかれた。', '黒い上着の腕が、何度も下りてきた。<br>……カメラだけが、道に残っている。'); }
}
SPRITE_LABEL.grthug = s => grOk('four') && s.M.st === 'follow' ? '[E] 話しかける' : '';
SPRITE_USE.grthug = s => { if (SPRITE_LABEL.grthug(s)) grTell('「……道の、乱れている所だ。踏めば、下へ落ちる」', 4); };

// 天気の粒（画面に重ねる。grPost の前に呼ぶ）
function grWeather(S) { const X = S.wx; if (!X || grL && grL.under && X.kind === 'heat') return; const t = performance.now() / 1000, n = (LDM ? 260 : 700) * X.k * (grL && grL.under ? .35 : 1) | 0, k = X.kind; if (k === 'heat') return; for (let i = 0; i < n; i++) { const a = l2Hash(i, 1), b = l2Hash(i, 2), sp = k === 'rain' ? 2.6 : k === 'snow' ? .9 : 1.7, dx = k === 'rain' ? .16 : k === 'snow' ? 1.5 : 3.2, y = ((b + t * sp * (.7 + a * .5)) % 1) * H, x = (((a * 3 + t * dx * (.6 + b * .6)) % 1) + 1) % 1 * W, l = k === 'rain' ? 9 * RK : k === 'snow' ? 2 : 7 * RK, v = k === 'wind' ? 40 : k === 'rain' ? 170 : 240; for (let j = 0; j < l; j++) { const px = k === 'rain' ? x + j * .1 | 0 : x + j | 0, py = k === 'rain' ? y + j | 0 : y + j * .2 | 0; if (px >= 0 && px < W && py >= 0 && py < H) buf[py * W + px] = 0xff000000 | v << 16 | v << 8 | v; } } }

// ================= L0ST H0P3 =================
const GR_LOST = [[.08, '希望は去った。'], [.4, '誰も助けに来ない。\n私たちは消えゆく。'], [.74, '私たちは、みな死んだ。']];
GR_BUILD.lost = grLost;
GR_IN.lost = L => { L.n = 0; L.far = 0; };
GR_UP.lost = {
  any(dt, L, w) { const S = w.shady; S.wob = 1 + (L.far || 0) * 1.6; S.dis = Math.max(0, (L.far || 0) - .15) * .62; },
  run(dt, L, w) {
    let b = 9, n = 0; w.path.forEach(([x, y], i) => { const d = Math.hypot(cam.x - x, cam.y - y); if (d < b) { b = d; n = i; } }); const f = n / (w.path.length - 4); L.far = Math.max(L.far, f); moveMul = 1 - L.far * .42;
    if (L.n < 3 && L.far >= GR_LOST[L.n][0]) { grText(GR_LOST[L.n][1], { sec: 6, big: L.n === 2 }); L.n++; blip(52, 2.4, 'sine', .2); } if (L.far > .22) grSay('di', '指の先から、粒になって、ほどけていく。……痛くは、ない。', 5); if (L.far > .58) grSay('di2', '歩くほど、体が軽くなる。……軽くなりすぎている。', 4.5);
    if ((L.amb -= dt) < 0) { L.amb = 2.6; noiseHit(3.2, 'lowpass', 190, 2, .15, .8); noiseHit(2.4, 'highpass', 3400, .5, .02 + L.far * .05, .8); } if ((L.beat -= dt) < 0) { L.beat = 1.1 + L.far * 1.6; heartbeat(.3 * (1 - L.far * .7)); }
    if (f >= 1) { L.busy = true; state = 'transition'; setPrompt(''); let t = 0; animFn = dt => { t += dt; L.far = 1 + t * .7; gray.shady.dis = Math.min(1.9, .5 + t * .7); }; noiseHit(3, 'highpass', 2400, .5, .2, .6); setTimeout(() => { if (grOn(L, 'lost')) { L.busy = false; grGo('far', '', '#000', 1.2); } }, 2300); return true; } return false;
  } };

// ================= 2 F4R =================
const GR_FAR = [[.05, '深入りしすぎた。'], [.3, '進みすぎた。'], [.55, '現実の層が、崩れ落ちてくる。\nあまりにも多く。'], [.8, 'あなたが直面しているものを、\n理解していますか？']];
GR_BUILD.far = grFar;
GR_IN.far = L => { L.n = 0; L.prog = 0; };
GR_UP.far = {
  any(dt, L, w) { const S = w.shady; for (const o of S.slab) if (o.drop) { o.v += dt * 1.6; o.z -= o.v * dt; if (o.z < -7) o.hidden = true; } },
  run(dt, L, w) {
    const S = w.shady, [, n] = S.near(cam.x, cam.y), f = n / (S.path.length - 2); L.prog = Math.max(L.prog, n); S.slab.forEach((o, i) => { if (!o.drop && i < L.prog - 3.4) { o.drop = true; if (i > L.prog - 6) noiseHit(.5, 'lowpass', 200, 1, .3, .01); } });
    if (L.n < 4 && f >= GR_FAR[L.n][0]) { grText(GR_FAR[L.n][1], { sec: 6, big: L.n === 3 }); L.n++; blip(41, 3, 'sine', .22); } if (f > .12) grSay('bk', '後ろの道が、音もなく落ちていく。……戻ることは、できない。', 5);
    if ((L.amb -= dt) < 0) { L.amb = 3; blip(36 + Math.random() * 6, 4, 'sine', .14); }
    if (f >= .965) { L.busy = true; state = 'transition'; setPrompt(''); let t = 0, z = 0, v = 0; for (const o of S.slab) o.drop = true; noiseHit(2.4, 'lowpass', 150, 1, .8, .02); thump(); animFn = dt => { t += dt; v += dt * 1.4; z += v * dt; cam.h = .5 - z * .8; cam.pitch += (-PH * .4 - cam.pitch) * dt; }; setTimeout(() => { if (grOn(L, 'far')) { L.busy = false; grGo('end', '', '#fff', .9); } }, 2400); return true; } return false;
  } };

// ================= TH3 3ND と、結末 =================
const GR_LAST = [['TH3 3ND へ、ようこそ。', 5, 1], ['お前の魂は、死んでいる。燃えている。\n地獄の炎は全てを裁く。出られない。\n陰りゆく灰の中へと消えてゆく。', 8], ['虚空に溶けゆく。\nお前の罪は、お前を焼く。\n地下室に、行ってはならない。\nここから出ることは、出来ない。', 8.5], ['私は虚空と一つである。', 4.5, 1], ['私たちは一つである。', 4.5, 1], ['現実は消えてゆく。地獄は崩れていく。\n陰りゆく灰になりゆく。\n陰りゆく灰の中へと消えてゆく。', 8]];
GR_BUILD.end = grEnd;
GR_IN.end = L => { L.n = -1; L.next = 2.4; L.burn = .5; };
GR_UP.end = {
  any(dt, L, w) { const S = w.shady; L.burn = Math.min(L.over ? 1.3 : .85, L.burn + dt * (L.over ? .2 : .0075)); S.burn = L.burn + Math.sin(L.t * 1.7) * .035 + Math.sin(L.t * 4.3) * .02; S.heat = 1 + Math.sin(L.t * 2.1) * .06 + Math.sin(L.t * 5.3) * .03; },
  run(dt, L, w) {
    moveMul = 0; fxFilter = '';   // 一歩も動けない。見回すことだけができて、ずっと燃やされている
    if ((L.amb -= dt) < 0) { L.amb = 1.1; noiseHit(1.9, 'lowpass', 340, .7, .26, .4); noiseHit(.12, 'highpass', 2600, 1, .1, .002); setTimeout(() => grOn(L) && noiseHit(.05, 'highpass', 3200, 1, .12, .001), 300 + Math.random() * 500); }
    if ((L.next -= dt) < 0) { L.n++; if (L.n >= GR_LAST.length) return grFinish(L, w), true; const [s, sec, big] = GR_LAST[L.n]; L.next = sec + 1.4; grText(s, { sec, big, flip: L.n % 2 === 0 && L.n > 0 }); blip(44, 2.6, 'sine', .24); }
    return false;
  } };
// 炎は最後まで消えず、視界をおおっていく。……ここで、結末「TH3 SH4DY GR3Y」
function grFinish(L, w) {
  L.busy = L.over = true; state = 'transition'; setPrompt(''); grText(''); noiseHit(4, 'highpass', 1800, .5, .16, .6); setTimeout(() => grOn(L) && fadeTo(1, 2.6), 1500);
  setTimeout(() => { if (!grOn(L)) return; localStorage.removeItem(GR_SAVE); grClean(); unlockMouse(); endShow('gray', { time: $('counter').textContent, n: tapeLevels.size }, () => { if (grOn(L)) backToTitle(); }); }, 4600);
}
