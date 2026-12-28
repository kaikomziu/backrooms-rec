// ---------- Level 72（The Daydream：白昼夢） ----------
// ・果てのない草原の丘と、点々とあるプール。敵はいない。空もようは一定せず、ゆっくり移り変わる（v72Sky）
// ・プール：入れる。段のあるもの・はしごのあるもの・どちらも無いもの。水に触れると落ち着く。飲んではいけない。ときどき沸き立つ（v72Boil）
// ・高い所は寒く、息が続かない。登りつめると気を失い、ふもとで目を覚ます ／ 海の水は肌を刺す。長くいると、浜へ打ち上げられる
// ・記事どおりの出口（どれも、作って登録すると自動でつながる。無いうちは、下の「代わり」へ出る）
//     庭園の花の土 → Level 73（99%）・Level 3004（1%） ／ 深いプールへ潜る → Level 1036 ／ 溺れる → Level 1039 ／ 彫刻の影 → Level 7.1
//   代わり（この作品だけの行き先）：庭園の土 → Level 3645η、深いプール → Level 37。溺れたときは、プールのふちで目を覚ます。彫刻の影は何も起きない
// ・入口：Level 71 の、壁から離れた所にある暗がり（v71nook） ／ Level 35・2240・276・86・2787・730 は未作成
let level72 = null, l72 = null;
const V72TO = { soil: 'Level 73', rare: 'Level 3004', dive: 'Level 1036', drown: 'Level 1039', shade: 'Level 7.1' }, V72ALT = { soil: 'Level 3645 η', dive: 'Level 37' };
const v72On = L => scene === 'level72' && l72 === L, v72Ok = () => scene === 'level72' && l72 && !l72.busy && state === 'game', v72Later = (L, ms, f) => setTimeout(() => { if (v72On(L)) f(); }, ms);
const v72Say = (id, s, sec = 5) => { const L = l72; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); return true; };
const v72Dist = p => Math.hypot(v72W(p.x - cam.x), p.y - cam.y);
const v72Splash = (v = 1) => { noiseHit(.3, 'bandpass', 900 + Math.random() * 300, .8, .22 * v, .01); noiseHit(.5, 'lowpass', 420, .8, .2 * v, .03); };
// 今いる所：'deep'（足のつかない水）・'pool'・'rim'・'sea'・'sand'・'grass'
function v72Where(w, x, y) {
  const p = v72PoolAt(w, x, y); if (p) { const s = v72Sdf(p, x, y); if (s < 0) return v72Dep(p, s) > L72.SWIM ? 'deep' : 'pool'; if (s < L72.DECK) return 'rim'; }
  const e = w.shore(v72M(x)); if (y > e - 2 && v72Read(w.G, x, y) < -.03) return 'sea'; return y > e ? 'sand' : 'grass';
}

function enterLevel72(how) {
  const w = buildLevel72(levelSeed()); w.seed = lastSeed; level72 = w; world = w; scene = 'level72'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l72 = { how, t: 0, msg: {}, quiet: 0, busy: false, walk: 0, px: 0, py: 0, calm: 0, cold: 0, sting: 0, tired: 0, gust: 4, lap: 2, wave: 1, boil: 70 + Math.random() * 60, at: 'grass', touch: 0 };
  w.blockFn = (x, y) => v72Block(w, x, y); setLevelName('LEVEL 72'); saveProgress('level72'); placePlayer(w.spawn); w.feet = v72Ground(w, cam.x, cam.y); cam.h = w.feet + w.eye; L.px = cam.x; L.py = cam.y; v72Sky(w, 0); w.steam = []; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.2); fadeTo(0, 3.2, how === 'l71' ? '#000' : '#fff'); v72Later(L, 1100, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { l71: '暗がりを抜けたはずが、足もとは草だった。……空が、桃色をしている。', rewind: '……テープはここから続いている。草と、水と、知らない空だ。' };
  v72Later(L, 2000, () => { if (L.busy) return; L.quiet = L.t + 7; toast(m[how] || '草の上に立っていた。……どこかで見たことがある。来たことは、無いはずなのに。', 6); });
}

// ================= ぶつかる所・足もと =================
function v72Block(w, x, y) {
  if (y < 5 || y > 246) return true; const X = v72M(x), q = .17;
  for (const s of w.solids) { const c = (s[0] + s[2]) / 2, d = Math.abs(v72W(X - c)) - (s[2] - s[0]) / 2; if (d < q && y > s[1] - q && y < s[3] + q) { const e = Math.abs(v72W(cam.x - c)) - (s[2] - s[0]) / 2; if (e < q && cam.y > s[1] - q && cam.y < s[3] + q) continue; return true; } }
  return v72PoolAt(w, x, y) && v72Ground(w, x, y) - v72Ground(w, cam.x, cam.y) > .3;      // 深い水からは、ふちに手をかけて上がる
}
function v72Step() {
  const L = l72; if (!L) return; const a = L.at; if (a === 'grass') { noiseHit(.13, 'highpass', 2400 + Math.random() * 700, .7, .055, .02); noiseHit(.1, 'lowpass', 210, 1, .16, .006); }
  else if (a === 'rim') { noiseHit(.05, 'bandpass', 1500 + Math.random() * 300, 2.4, .13, .001); noiseHit(.09, 'lowpass', 260, 1, .16, .003); } else if (a === 'sand') noiseHit(.15, 'bandpass', 760 + Math.random() * 200, .8, .12, .02); else { noiseHit(.26, 'bandpass', 640 + Math.random() * 400, 1, .15, .02); noiseHit(.2, 'lowpass', 300, 1, .12, .02); }
}
// 目の前に、上がれるふちがあるか
function v72Edge() {
  if (!v72Ok()) return null; const w = level72, p = v72PoolAt(w, cam.x, cam.y); if (!p || !['deep', 'pool'].includes(l72.at)) return null; const z = v72Ground(w, cam.x, cam.y); if (p.z - z <= .3) return null;
  for (const d of [.15, .3, .45, .6]) { const x = cam.x + Math.cos(cam.a) * d, y = cam.y + Math.sin(cam.a) * d, s = v72Sdf(p, x, y); if (s >= 0) { const k = (d + .3); return { p, x: cam.x + Math.cos(cam.a) * k, y: cam.y + Math.sin(cam.a) * k, z: p.z, lad: p.lad && Math.hypot(v72W(p.lx - x), p.ly - y) < .45 }; } } return null;
}
FLOOR_USE.push({ label: () => { const e = v72Edge(); return e ? e.lad ? '[E] はしごを上る' : '[E] ふちに手をかけて、上がる' : ''; }, use: () => {
  const e = v72Edge(), w = level72, L = l72, x0 = cam.x, y0 = cam.y, z0 = w.feet; L.busy = true; state = 'transition'; setPrompt(''); v72Splash(.8); let t = 0; animFn = dt => { if (!v72On(L)) { animFn = null; return; } t += dt / (e.lad ? 1.1 : .9); const k = Math.min(1, t), a = Math.min(1, k * 1.5), b = Math.max(0, k * 1.8 - .8); w.feet = z0 + (e.z - z0) * a * a * (3 - 2 * a); cam.x = x0 + (e.x - x0) * b; cam.y = y0 + (e.y - y0) * b; cam.h = w.feet + w.eye - Math.sin(k * Math.PI) * .06; if (k < 1) return; animFn = null; L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; v72Say('dry', '水から上がった。……服は、もう乾いている。', 4); };
} });

// ================= プール =================
// 深いプール（約 3 m より深い）の、足のつかない所でだけ、潜れる
FLOOR_USE.push({ label: () => { if (!v72Ok() || l72.at !== 'deep' || v72Edge()) return ''; const p = v72PoolAt(level72, cam.x, cam.y); return p && p.dep >= 1 && cam.pitch < -PH * .1 ? '[E] 水の底へ、潜る' : ''; }, use: () => {
  const L = l72, w = level72, h = cam.h; L.busy = true; state = 'transition'; setPrompt(''); v72Splash(1.2); toast('息を吸って、水の中へ潜った。……底は、見えない。それなのに、下のほうが明るい。', 5); let t = 0; animFn = dt => { if (!v72On(L)) { animFn = null; return; } t += dt; cam.h = h - Math.min(.13, t * .1); }; fadeTo(1, 1.8, '#8fd0dc'); v72Later(L, 2700, () => v72Go(l20Has(V72TO.dive) ? V72TO.dive : V72ALT.dive));
} });
// 水ぎわで、水面のほうを見ているとき
const v72Reach = () => { if (!v72Ok() || l72.at !== 'rim' || cam.pitch > PH * .02) return null; const p = v72PoolAt(level72, cam.x, cam.y); return p && [.25, .45, .65].some(d => v72Sdf(p, cam.x + Math.cos(cam.a) * d, cam.y + Math.sin(cam.a) * d) < 0) ? p : null; };
const V72_TOUCH = ['手を入れてみた。冷たくも、熱くもない。……肩の力が、すっと抜けていく。', '波紋が、向こう岸まで広がって、消えた。……何を心配していたのか、思い出せない。', 'きれいな水だ。底に、葉の 1 枚も沈んでいない。\n……それでも、飲むのはやめておこう。', '指のあいだを、ぬるい水が流れる。だれかと、ここへ来たような気がする。'];
FLOOR_USE.push({ label: () => v72Reach() ? '[E] 水に触れる' : '', use: () => { const p = v72Reach(), L = l72, w = level72; if (w.boil === p) return toast('泡が、手のひらではじける。……熱くは、ない。', 4); v72Splash(.4); L.calm = 40; w.wake = { x: cam.x + Math.cos(cam.a) * .6, y: cam.y + Math.sin(cam.a) * .6, k: 1 }; L.quiet = L.t + 5.5; toast(V72_TOUCH[L.touch++ % V72_TOUCH.length], 5); } });
function v72Boil(dt, L, w) {
  if (w.boil) { L.bt -= dt; const p = w.boil; if (Math.random() < dt * 14) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * p.R, x = p.x + Math.cos(a) * q, y = p.y + Math.sin(a) * q; if (v72Sdf(p, x, y) < -.1) w.steam.push({ x, y, z: p.z, r: .16 + Math.random() * .16, t: 0 }); } if ((L.bub = (L.bub || 0) - dt) < 0) { L.bub = .16; const k = Math.max(0, 1 - v72Dist(p) / 16); noiseHit(.2, 'bandpass', 260 + Math.random() * 380, 3, .2 * k, .02); } if (L.bt < 0) { w.boil = null; v72Say('boil2', '沸き立っていた水が、何もなかったように静まった。……水かさは、減っていない。', 5); } }
  else if ((L.boil -= dt) < 0) { const p = w.pools.filter(p => v72Dist(p) < 17).sort((a, b) => v72Dist(a) - v72Dist(b))[0]; L.boil = p ? 110 + Math.random() * 90 : 8; if (p) { w.boil = p; L.bt = 9; v72Say('boil', 'プールの水が、急に沸き立った。湯気が、すごい速さで空へ消えていく。', 5); } }
  for (const s of w.steam) { s.t += dt; s.z += dt * .42; s.x += dt * .12; } if (w.steam.length) w.steam = w.steam.filter(s => s.t < 2.6);
}

// ================= 毎フレーム =================
function updateLevel72(dt) {
  const L = l72, w = level72; if (!L || !w) return; L.t += dt; w.t = L.t; v72Sky(w, L.t); w.skyT = Math.floor(L.t / 1.5); if (w.wake) { w.wake.k *= Math.exp(-dt * .7); if (w.wake.k < .03) w.wake = null; } v72Boil(dt, L, w); v72Sound(dt, L, w); if (state !== 'game' || L.busy) return;
  const mv = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += mv;
  if (cam.x < L72.P) cam.x += L72.P; else if (cam.x >= L72.P * 2) cam.x -= L72.P; L.px = cam.x; L.py = cam.y;      // 横は一周してつながる
  const z = v72Ground(w, cam.x, cam.y), was = L.at, at = L.at = v72Where(w, cam.x, cam.y), wet = at === 'deep' || at === 'pool' || at === 'sea'; w.feet += (z + (at === 'deep' ? Math.sin(L.t * 1.6) * .012 : 0) - w.feet) * (1 - Math.exp(-dt * (z < w.feet - .1 ? 7 : 12))); cam.h = w.feet + w.eye;
  if (wet && was !== at && (was === 'rim' || was === 'sand')) v72Splash(at === 'deep' ? 1.3 : .6); if (wet && mv > .003) w.wake = { x: cam.x, y: cam.y, k: .8 };
  // ---- 高い所の寒さ：息が続かず、足が重くなる ----
  const hi = Math.max(0, z - 10.5) / 6; L.cold = Math.max(0, Math.min(1, L.cold + (hi > 0 ? dt * hi * .028 : -dt * .07))); w.weather.wind = .3 + Math.min(1, hi) * .7 + v72S(180, 200, cam.y) * .55; moveMul = (at === 'deep' ? .5 : at === 'pool' || at === 'sea' ? .68 : 1) * (1 - L.cold * .5);
  if (hi > 0) { v72Say('cold', '風が、冷たくなってきた。……斜面を、薄い風が流れ下りている。', 5); if (L.cold > .3) v72Say('cold2', '指の先に、感覚が無い。吸っても、息が入ってこない。……下りたほうがいい。', 5.5); if (L.cold > .1 && (L.br = (L.br || 0) - dt) < 0) { L.br = 2.6 - L.cold; noiseHit(.7, 'bandpass', 900, 1.2, .05 + L.cold * .09, .25); } if (L.cold >= 1) return v72Wake('目の前が、白くなっていく。……膝が、草に落ちた。', w.first, '気がつくと、丘のふもとにいた。指先は、もう温かい。\n……だれかが、運んでくれたのだろうか。', '#fff'); }
  // ---- 海：肌を刺す ----
  L.sting = Math.max(0, Math.min(1, L.sting + (at === 'sea' ? dt * .034 : -dt * .05))); if (at === 'sea') { v72Say('sea', '波が、足首を洗った。……肌が、ちりちりと痛む。', 4.5); if (L.sting > .4) v72Say('sea2', '刺すような痛みが、骨のほうまで上ってくる。……海から、出たほうがいい。', 5); if (L.sting > .4 && (L.zap = (L.zap || 0) - dt) < 0) { L.zap = 2.4 - L.sting * 1.4; doGlitch(.12); } if (L.sting >= 1 || cam.y > 238) { const x = v72M(cam.x); return v72Wake('痛みで、足が動かない。……波が、頭の上を越えていった。', { x, y: w.shore(x) - 1.5, a: Math.PI / 2, raw: 1 }, '砂の上で、目を覚ました。波が、足もとまで来ている。\n……痛みは、もう無い。', '#38505c'); } }
  // ---- 足のつかない水に、長くいる ----
  L.tired = Math.max(0, L.tired + (at === 'deep' ? dt : -dt * 3)); if (L.tired > 48) v72Say('tired', '腕が、重くなってきた。……水が、やさしく引っぱっている気がする。', 5); if (L.tired > 80) { L.tired = 0; const p = v72PoolAt(w, cam.x, cam.y); if (l20Has(V72TO.drown)) { L.busy = true; state = 'transition'; setPrompt(''); toast('水が、口まで来た。……苦しくは、なかった。', 4.5); fadeTo(1, 2, '#0a2a34'); return v72Later(L, 3000, () => v72Go(V72TO.drown)); } return v72Wake('水が、口まで来た。……苦しくは、なかった。', p, 'プールのふちで、目を覚ました。水面は、波ひとつ無い。\n……どうやって上がったのか、覚えていない。', '#0a2a34'); }
  L.calm = Math.max(0, L.calm - dt); v72Talk(L, w, at); setPrompt(useLabel());
}
// 気を失って、別の所で目を覚ます
function v72Wake(a, p, b, col) {
  const L = l72, w = level72; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(a, 4); fadeTo(1, 2, col); v72Later(L, 3200, () => {
    let x = p.x, y = p.y, d = p.a || 0; if (!p.raw) { const k = Math.PI / 2; let r = 0; while (v72Sdf(p, p.x + Math.cos(k) * r, p.y + Math.sin(k) * r) < .75 && r < 14) r += .05; x = p.x + Math.cos(k) * r; y = p.y + Math.sin(k) * r; d = k + Math.PI; }
    placePlayer({ x: L72.P + v72M(x), y, a: d }); w.feet = v72Ground(w, cam.x, cam.y); cam.h = w.feet + w.eye; L.px = cam.x; L.py = cam.y; L.cold = L.sting = L.tired = 0; L.at = v72Where(w, cam.x, cam.y); moveMul = 1; L.busy = false; state = 'game'; fadeTo(0, 2.6, col); L.quiet = L.t + 7; toast(b, 6);
  });
}
function v72Go(name) { const L = l72; if (!v72On(L)) return; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; cam.pitch = 0; l20Go(name, 'l72'); }
function v72Sound(dt, L, w) {
  if ((L.gust -= dt) < 0) { L.gust = 4 + Math.random() * 3; const k = w.weather.wind; noiseHit(5.5, 'bandpass', 320 + k * 260, .5, .03 + k * .07, 2.2); if (k < .7) noiseHit(3.5, 'highpass', 3200, .5, .012, 1.4); }
  const c = v72S(188, 222, cam.y); if (c > 0 && (L.wave -= dt) < 0) { L.wave = 4.4 + Math.random() * 2; noiseHit(4.2, 'lowpass', 620, .5, .16 * c, 1.6); noiseHit(3, 'highpass', 1800, .5, .035 * c, 1.8); }
  if ((L.lap -= dt) < 0) { L.lap = 1.4 + Math.random() * 2.4; let d = 99; for (const p of w.pools) d = Math.min(d, Math.max(0, v72Dist(p) - p.R)); if (d < 7) noiseHit(.32, 'bandpass', 480 + Math.random() * 380, 2.4, .05 * (1 - d / 7), .06); }
}
function v72Talk(L, w, at) {
  if (at === 'deep') v72Say('deep', '足が、つかない。……ぬるくて、柔らかい水だ。力を抜くと、体が浮く。', 5); if (at === 'pool') v72Say('pool', '水は、ぬるい。底のタイルまで、はっきり見える。', 4.5);
  if (L.walk > 14 && at === 'grass') v72Say('grass', '草は、どこも同じ高さでそろっている。……だれも、刈っていないのに。', 5); if (L.walk > 60) v72Say('sky', '空の色が、さっきと違う。……時間が過ぎたのか、天気が変わったのか、分からない。', 5.5); if (L.walk > 130) v72Say('far', 'なつかしい。……来たことのない場所が、どうして、こんなになつかしいんだろう。', 5.5);
  for (const c of w.clouds) { const p = v72CloudAt(w, c); if (Math.hypot(v72W(p.x - cam.x), p.y - cam.y) < 2.6 && Math.abs((c.z || 99) - w.feet) < 1.6) v72Say('cloud', '小さな雲の中を通り抜けた。……ひんやりして、すこしだけ、雨の匂いがした。', 5); }
  for (const o of w.lens) if (v72Dist(o) < 6) v72Say('lens', '透明な円が、宙に浮いている。……向こう側の景色だけが、すこし遅れて揺れる。', 5);
  if (cam.y > 192) v72Say('coast', '背の高い草の向こうに、海が見える。……風の音が、ここだけ本物みたいだ。', 5); const g = w.garden; if (Math.hypot(v72W(g.door.x - cam.x), g.door.y - cam.y) < 9) v72Say('gard', '丘のあいだに、白い建物がある。……窓は無い。入口だけが、開いている。', 5);
  if (Math.abs(v72W(g.x - cam.x)) < g.X && Math.abs(g.y - cam.y) < g.Y) v72Say('gard2', '床が、無い。部屋いっぱいに、草と黄色い花が咲いている。\n……奥の出入り口から、日が差しこんでいる。', 6);
}

// ================= 調べる物・出口 =================
SPRITE_LABEL.v72note = () => v72Ok() ? '[E] 腰かけの上の紙を読む' : '';
SPRITE_USE.v72note = () => { rustle(); openReader(['<h3>反射</h3><p>水面に、丘と空が映っている。自分の顔も。<br>だけど、その後ろに立っている人を、ぼくは知らない。</p><p>振り返っても、草が揺れているだけだ。</p>', '<p>ここは、生まれる前に見た夢に似ている。<br>帰りたいのに、どこへ帰りたいのかが分からない。</p><p>だから、もう少しだけ座っていることにした。<br>水の向こうで、だれかが待っていてくれる気がするから。</p><p style="text-align:right">――ゲイリー</p>'], 0); };
SPRITE_LABEL.v72camp = () => v72Ok() ? '[E] 調査班の記録を読む' : '';
SPRITE_USE.v72camp = () => { rustle(); openReader(['<h3>調査記録　Level 72</h3><p>・草は、一定の高さで伸びるのをやめる。刈ると、その場で生えそろう。<b>焼いた所だけは、生えてこない</b><br>・食べられる植物は、見つかっていない<br>・プールは、ひとりでに澄んで、ひとりでに満ちる。深さは 60 cm から、60 m まで</p><p><b>水は飲まないこと。</b>腎臓をやられる。</p>', '<h3>注意</h3><p>・丘は、高いほど寒い。頂上を目指さないこと<br>・<b>海に入らないこと。</b>肌が焼けるように痛み、長くいるほどひどくなる</p>', '<h3>出口について</h3><p>・白い、新しい庭園。日の差す出入り口の手前で、花の土に触れる<br>・底の見えないプールの、まん中で、水面を見下ろして潜る</p><p>先に行った班は、まだ戻っていない。<br>……戻る理由が、無いのかもしれない。</p>'], 0); };
SPRITE_LABEL.v72soil = () => v72Ok() ? '[E] 花の土に、手をつく' : '';
SPRITE_USE.v72soil = () => { if (!v72Ok()) return; const L = l72, r = Math.random() < .01 ? [V72TO.rare, V72TO.soil] : [V72TO.soil, V72TO.rare], to = r.find(n => l20Has(n)) || V72ALT.soil; L.busy = true; state = 'transition'; setPrompt(''); rustle(); toast('手をついた土が、水のように沈んだ。……花の匂いが、体ごと包みこんでくる。', 4.5); const h = cam.h; let t = 0; animFn = dt => { if (!v72On(L)) { animFn = null; return; } t += dt; cam.h = h - Math.min(.4, t * t * .09); }; fadeTo(1, 2.2, '#fff6d0'); v72Later(L, 3100, () => v72Go(to)); };
SPRITE_LABEL.v72shade = () => v72Ok() && l20Has(V72TO.shade) ? '[E] 彫刻の影に触れる' : '';
SPRITE_USE.v72shade = () => { if (!v72Ok() || !l20Has(V72TO.shade)) return; const L = l72; L.busy = true; state = 'transition'; setPrompt(''); toast('影に触れた指が、そのまま、影の中へ入っていった。', 4); fadeTo(1, 1.8); v72Later(L, 2700, () => v72Go(V72TO.shade)); };
