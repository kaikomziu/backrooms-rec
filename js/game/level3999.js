// ---------- Level 3999（The True Ending：本当の終わり） ----------
// ・ゲームコーナー・フードコート・屋内プール・トイレ・個室が、端なく続くゲームセンター。敵はいない。危険度 0/5
// ・筐体とパソコンは本当に遊べる（arcadegames.js）。最初にこいんを 1 枚。やめても、同じゲームは続きから始まる
// ・マナーを破る（台をたたく・揺らす、キーボードを持ち出す）と気を失い、ロビーで目が覚める。何も残らない
// ・窓を通り抜けると The Frontrooms（結末「本当の終わり」）。天井から落ちる隕石は、さわれない映像
// ・一度来ると「赤いボタン」をもらう。ポーズメニューの「3999」から、どの階層にいても（The Void からも）ここへ戻れる
// ・入口：Level 11 のビルの隙間の、紫に光る壁。Level 153・3998・The End は、そちらを作るときに enterLevel3999(how) を呼ぶ
// ・出口：水たまり → Level 4000 / 撃ち合いの筐体 → Level 522。どちらも、行き先ができると現れる
let level3999 = null, l3999 = null;
const gcOn = L => scene === 'level3999' && l3999 === L, gcLater = (L, ms, f) => setTimeout(() => { if (gcOn(L)) f(); }, ms), gcSay = (id, s, sec = 5) => { const L = l3999; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
// ---- 端末に残すもの：赤いボタン・こいん・遊びかけのゲーム・最高点 ----
const gcSave = (() => { let s = null; try { s = JSON.parse(localStorage.getItem('brrec_gc')); } catch { /* 読めなければ、はじめから */ } return { red: 0, coins: 3, g: {}, hi: {}, ...(s || {}) }; })(), gcStore = () => { try { localStorage.setItem('brrec_gc', JSON.stringify(gcSave)); } catch { /* 保存できない端末でも、遊べる */ } };

function enterLevel3999(how) {
  const w = buildLevel3999(levelSeed()); w.seed = lastSeed; level3999 = w; world = w; scene = 'level3999'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l3999 = { how, t: 0, msg: {}, quiet: 0, busy: false, walk: 0, px: 0, py: 0, play: null, wet: 0, met: 16 + Math.random() * 14, falls: [], amb: 1, note: 0, room: '', seen: {}, scr: gcScreens(), first: !gcSave.red };
  setLevelName('LEVEL 3999'); saveProgress('level3999'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; gcNear(w); gcBuild(w, 60); if (humGain) humGain.gain.setTargetAtTime(.02, actx.currentTime, .5);
  state = 'transition'; doGlitch(how === 'l11' ? .5 : .25); fadeTo(0, 2.2); gcLater(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; }); if (!gcSave.red) { gcSave.red = 1; gcStore(); }
  gcLater(L, 1500, () => { L.quiet = L.t + 7; toast(how === 'red' ? '赤いボタンを押した指先に、夕日が当たっている。……戻ってきた。' : how === 'rewind' ? '……テープはここから続いている。どこかで、ゲームの音がする。' : how === 'l61n' ? 'ガラスの扉を抜けると、ゲームの音が押し寄せてきた。……ポケットに、紙ナプキンが入っている。' : how === 'l11' ? '紫の光が消えると、夕日の差すロビーに立っていた。……どこかで、ゲームの音がする。' : '夕日の差す、広いロビーだ。……どこかで、ゲームの音がする。', 6); });
  if (L.first) gcLater(L, 9500, () => { L.quiet = L.t + 8; blip(880, .1, 'square', .03); setTimeout(() => blip(1320, .2, 'square', .03), 130); toast(IS_TOUCH ? 'スマホに、名前の無いはずのアプリが増えている。「3999」。\n……ポーズメニューの「3999」から、いつでもここへ戻れる。' : '手の中に、小さな赤いボタンがある。……捨てても、戻ってくる。\nポーズメニューの「3999」から、いつでもここへ戻れる。', 7); });
}
// 足音：タイル・絨毯・水の中
function gcStep() {
  const w = level3999, r = w.region(cam.x, cam.y); if (l3999.wet > .5) { noiseHit(.3, 'bandpass', 620 + Math.random() * 300, 1, .2, .03); noiseHit(.2, 'lowpass', 260, 1, .16, .02); return; }
  if (r === 'arcade' || r === 'pc') return noiseHit(.09, 'lowpass', 260, 1, .2, .006); noiseHit(.05, 'bandpass', 1500 + Math.random() * 400, 1.6, r === 'pool' ? .16 : .11, .002); noiseHit(.08, 'lowpass', 240, 1, .18);
}

function updateLevel3999(dt) {
  const L = l3999, w = level3999; if (!L || !w) return; L.t += dt; gcWrap(L, w); gcNear(w); gcBuild(w, 2); gcFalls(dt, L, w); gcDraw(dt, L, w); gcSound(dt, L, w);
  if (L.play) return gcPlaying(dt, L, w); if (state !== 'game' || L.busy) return;
  const mv = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += mv;
  // ---- プール：底に立つと、腰まで水につかる ----
  const i = (cam.y | 0) * w.MW + (cam.x | 0), pit = !!w.pit[i]; if (pit !== !!L.in) { L.in = pit; noiseHit(.7, 'bandpass', 700, .8, .4, .04); noiseHit(.5, 'lowpass', 300, 1, .3, .05); if (pit) gcSay('pool', '温かい。……底までよく見える、きれいな水だ。', 4); } L.wet += ((pit ? 1 : 0) - L.wet) * (1 - Math.exp(-dt * 5)); cam.h = w.eye - L.wet * (GC.DEEP - .02) + L.wet * Math.sin(L.t * 1.2) * .003 * swayK(); moveMul = pit ? .55 : 1;
  gcTalk(L, w); if (gcOn(L) && !L.busy && state === 'game') setPrompt(useLabel());
}
// 地図の真ん中の一周ぶんから出たら、反対側へ
function gcWrap(L, w) {
  const { M, P } = GC, dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (!dx && !dy) return; cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; for (const f of L.falls) { f.x += dx; f.y += dy; } if (L.play) { const p = L.play; p.x += dx; p.y += dy; p.bx += dx; p.by += dy; }
}
function gcTalk(L, w) {
  const b = w.blockAt(cam.x, cam.y), r = w.region(cam.x, cam.y); if (r && r !== L.room) { L.room = r; L.seen[r] = 1; }
  if (r === 'lobby' && L.t > 17) gcSay('lobby', '大きな窓の外は、駐車場だ。車と、木と、夕日。……ガラスが、はまっていない気がする。', 6);
  if (r === 'arcade') gcSay('arcade', '筐体が、どこまでも並んでいる。こいんは、台のそばの両替機で足りるらしい。', 5); if (r === 'food') gcSay('food', '自動販売機が、壁いっぱいに並んでいる。……売り切れの札は、1 つも無い。', 5); if (r === 'pool') gcSay('poolr', '屋内プールだ。水の匂いが、清潔すぎるくらい清潔だ。', 4.5); if (r === 'pc') gcSay('pc', '古いパソコンの個室が並んでいる。どの画面にも、ゲームのアイコンがある。', 5); if (r === 'bath') gcSay('bath', '磨きたてのトイレだ。……紙まで、きちんと三角に折ってある。', 4.5);
  if (L.walk > 60) gcSay('loop', 'また、ロビーと、ゲームコーナーと、プール。……どこまで行っても、終わらない。', 5); const g = gcWindow(); if (g) gcSay('win' + (g.th === 0 ? '' : g.th), ['窓に手を伸ばすと、指が、外の空気に触れた。……ガラスが、無い。', 'こちらの窓は、昼間だ。……同じ駐車場ではない。', 'こちらの窓は、夜だ。街灯が、だれも乗っていない車を照らしている。', 'こちらの窓は、雨だ。……濡れたアスファルトの匂いがする。', 'こちらの窓は、朝だ。もやの向こうで、街が起きはじめている。', 'こちらの窓は、日が沈んだばかりだ。……帰る時間の、空の色。'][g.th], 5);
}

// ================= 天井から落ちる、隕石の映像 =================
let gcRockQ = null;
function gcRock() { if (gcRockQ) return gcRockQ; const T = gcTex(), B = fnKit(0), g = [1.25, .95, .8], N = 6; B.lathe([0, 0, 0], [0, 0, 1], Array.from({ length: N + 1 }, (_, k) => { const a = -1.5708 + 3.1416 * k / N, r = .15 * (1 + .16 * Math.sin(k * 2.7)); return [Math.max(.001, Math.cos(a) * r), Math.sin(a) * .15]; }), T.rock, undefined, 9, g); B.lathe([0, 0, .1], [0, 0, 1], [[.12, 0], [.08, .25], [.001, .7]], T.plain, [255, 150, 60], 8, [1.3, .7, .3]); return gcRockQ = B.Q; }
function gcFalls(dt, L, w) {
  if (state === 'game' && !L.play && (L.met -= dt) < 0) { L.met = 24 + Math.random() * 40; const n = 2 + (Math.random() * 4 | 0), over = Math.random() < .3 && !L.play; for (let k = 0; k < n; k++) { const a = cam.a + (Math.random() - .5) * 1.3, r = k === 0 && over ? .1 : 1.6 + Math.random() * 4.5; L.falls.push({ x: cam.x + Math.cos(a) * r, y: cam.y + Math.sin(a) * r, z: 1.2 + k * .5 + Math.random() * .4, v: .5 + Math.random() * .3, me: k === 0 && over }); } }
  for (const f of L.falls) { f.z -= f.v * dt; if (f.z < .95 && !f.s) { f.s = 1; for (let k = 0; k < 5; k++) setTimeout(() => gcOn(L) && blip(1500 - k * 170, .16, 'sine', .012), k * 90); } if (f.z < .4 && f.me) { f.me = false; gcSay('fallme', '燃える石が、体をすり抜けていった。……熱くも、重くもない。映像だ。', 4.5); } if (f.z < 0) gcSay('fall', '天井から、隕石が落ちてきた。……音も無く床を抜けて、消えた。', 4.5); } if (L.falls.length) L.falls = L.falls.filter(f => f.z > -.9);
  w.wraiths = L.falls.filter(f => f.z < 1.05 && l33Clear(f.x, f.y)).map(f => ({ x: f.x, y: f.y, k: .55 + .1 * Math.sin(L.t * 31 + f.x), tint: [.95, 1, 1.15], q: gcRock().map(q => { const P = q.P.slice(); for (let k = 0; k < 12; k += 3) { P[k] += f.x; P[k + 1] += f.y; P[k + 2] = Math.min(.999, P[k + 2] + f.z); } return { ...q, P }; }) }));
}

// ================= 画面 =================
function gcScreens() { const S = { list: GG_LIST.map((G, k) => ({ s: new GCScreen(), G, st: G.init(), t: k * .02, n: 0, o: 0 })), pc: { s: new GCScreen(), t: 0, n: 0 }, me: new GCScreen(), dead: new GCScreen() }; const g = S.dead.g; ggR(g, 0, 0, 128, 128, '#1238c8'); for (let k = 0; k < 9; k++) ggR(g, 0, 8 + k * 14, 128, 4, k & 1 ? '#2a58ff' : '#0c2690'); ggT(g, 'ERROR', 64, 60, 22, '#fff'); ggT(g, 'しばらくおまちください', 64, 82, 9, '#fff'); S.dead.flush(); return S; }
function gcDraw(dt, L, w) {
  const S = L.scr, use = new Set(), step = LDM ? .16 : .09; for (const q of w.scr) { const c = q.scr; if (L.play && L.play.base === c.base) q.tex = S.me.tex; else if (c.dead) q.tex = S.dead.tex; else if (c.g === 'pc') { q.tex = S.pc.s.tex; use.add('pc'); } else { q.tex = S.list[c.g].s.tex; use.add(c.g); } }
  for (const k of use) { const A = k === 'pc' ? S.pc : S.list[k]; A.n += dt; if ((A.t -= dt) > 0) continue; A.t = step; const e = Math.min(.12, A.n); A.n = 0; if (k === 'pc') ggDesk(A.s.g, L.t); else { for (let j = 0; j < 3; j++) A.G.step(A.st, e / 3, j ? { ...A.G.ai(A.st), px: 0, py: 0 } : A.G.ai(A.st)); A.st.ev = 0; if (A.st.over && (A.o += e) > 1.2) { A.st = A.G.init(); A.o = 0; } A.G.draw(A.s.g, A.st); if (L.t % 1.4 < .9) { ggR(A.s.g, 18, 58, 92, 15, 'rgba(0,0,0,.6)'); ggT(A.s.g, 'INSERT COIN', 64, 66, 11, '#fff'); } } A.s.flush(); }
}

// ================= ゲームを遊ぶ =================
const gcP = (o, a, d) => [o.x + (o.n[0] * d + o.n[1] * a) * GC.K, o.y + (o.n[1] * d - o.n[0] * a) * GC.K];
function gcCoin(L) { if (gcSave.coins < 1) { toast('こいんが、もう無い。……両替機を探そう。', 3.5); return false; } gcSave.coins--; gcStore(); noiseHit(.05, 'bandpass', 4200, 9, .3, .001); setTimeout(() => { blip(988, .07, 'square', .04); setTimeout(() => blip(1319, .25, 'square', .04), 75); }, 160); return true; }
// o：台 / G：ゲーム / pc：パソコンか
function gcStart(L, o, G, pc) {
  const old = gcSave.g[G.name]; if (!old && !gcCoin(L)) return; const s = old || G.init(), [x, y] = gcP(o, 0, pc ? .5 : .86), h = (pc ? 1.02 : 1.44) * GC.K, tz = (pc ? .932 : 1.275) * GC.K, td = (pc ? .755 : .72) * GC.K;
  L.play = { base: o.base, o, G, pc, s, x, y, h, a: Math.atan2(-o.n[1], -o.n[0]), z: pc ? 1.75 : 1.32, p: -(h - tz) / td, bx: cam.x, by: cam.y, ba: cam.a, bh: cam.h, t: 0, ix: 0, iy: 0, over: 0 }; setPrompt(''); toast(old ? `${G.name}\n……やめたときの、続きから始まった。` : `${G.name}\n${G.help}`, 4);
}
function gcSfx(ev) { ({ hit: () => blip(330, .05, 'square', .04), tick: () => blip(520, .03, 'square', .03), get: () => { blip(740, .05, 'square', .035); setTimeout(() => blip(990, .07, 'square', .035), 45); }, jump: () => { blip(420, .06, 'square', .035); setTimeout(() => blip(620, .07, 'square', .03), 50); }, clear: () => [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => blip(f, .1, 'square', .035), k * 70)), miss: () => [392, 311, 233].forEach((f, k) => setTimeout(() => blip(f, .16, 'square', .045), k * 110)) }[ev] || (() => {}))(); }
function gcPlaying(dt, L, w) {
  const p = L.play, k = 1 - Math.exp(-dt * 9), { G } = p; p.t += dt; moveMul = 0; cam.x += (p.x - cam.x) * k; cam.y += (p.y - cam.y) * k; cam.h += (p.h - cam.h) * k; const da = Math.atan2(Math.sin(p.a - p.ca || 0), Math.cos(p.a - p.ca || 0)); if (p.ca === undefined) p.ca = p.ba; else p.ca += da * k; cam.a = cam.ta = p.ca; cam.tzoom = p.z; cam.zoom += (p.z - cam.zoom) * k; cam.pitch = p.p * (PW / 2) / Math.tan(settings.fov * Math.PI / 360) * cam.zoom * Math.min(1, p.t * 2.5); L.px = cam.x; L.py = cam.y;
  if (state !== 'game') return; let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + touchMove.x, y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) - touchMove.y; x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y));
  const ex = Math.abs(x) > .5 && Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 0, ey = Math.abs(y) > .5 && Math.abs(y) > Math.abs(x) ? Math.sign(y) : 0, i = { x, y, px: ex !== p.ix ? ex : 0, py: ey !== p.iy ? ey : 0 }; p.ix = ex; p.iy = ey;
  if (p.t > .7) { if (!p.s.over) { G.step(p.s, Math.min(.05, dt), i); if (p.s.ev) { gcSfx(p.s.ev); p.s.ev = 0; } if (p.s.over) { p.over = 0; gcSave.hi[G.name] = p.pc && G.name === 'PIECES' ? Math.min(gcSave.hi[G.name] || 1e9, p.s.score) : Math.max(gcSave.hi[G.name] || 0, p.s.score); delete gcSave.g[G.name]; gcStore(); } } else if ((p.over += dt) > .8 && i.py < 0 && gcCoin(L)) { p.s = G.init(); } }
  const g = L.scr.me.g; G.draw(g, p.s); if (p.s.over) { ggR(g, 8, 36, 112, 60, 'rgba(0,0,0,.78)'); ggT(g, p.s.win ? 'そろった！' : 'GAME OVER', 64, 48, 14, '#fff'); ggT(g, `こんかい ${p.s.score}　さいこう ${gcSave.hi[G.name]}`, 64, 65, 9, '#ffd84a'); ggT(g, `↑ もういちど（こいん ${gcSave.coins}）`, 64, 82, 9, '#8fe0ff'); } L.scr.me.flush();
  setPrompt(p.t > .5 ? '[E] やめる' : '');
}
function gcStop() { const L = l3999, p = L && L.play; if (!p || p.t < .4) return; if (!p.s.over) { p.s.ev = 0; gcSave.g[p.G.name] = p.s; } gcStore(); L.play = null; moveMul = 1; Object.assign(cam, { x: p.bx, y: p.by, h: level3999.eye, pitch: 0, zoom: 1, tzoom: 1 }); L.px = cam.x; L.py = cam.y; if (!p.s.over) toast('席を立った。……画面は、止まったまま待っている。', 3); }

// ================= マナー =================
function gcFaint(text) {
  const L = l3999, w = level3999; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 3.5); noiseHit(.5, 'lowpass', 90, 1, .6, .01); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = h0 - Math.min(.26, t * t * .22); lightLevel = Math.max(0, 1 - t * .8); }; fadeTo(1, 1.3);
  gcLater(L, 3600, () => { placePlayer(w.wake); gcWrap(L, w); gcNear(w); gcBuild(w, 60); L.px = cam.x; L.py = cam.y; L.wet = 0; L.in = false; cam.h = .2; let u = 0; animFn = dt => { u += dt; lightLevel = Math.min(1, u * .6); cam.h = .2 + (w.eye - .2) * Math.min(1, Math.max(0, u - 1.4) / 1.4); if (u > 3) { animFn = null; cam.h = w.eye; lightLevel = 1; L.busy = false; state = 'game'; } }; fadeTo(0, 2); toast('……ロビーのソファで、目が覚めた。体は、どこも痛くない。\n台も、備品も、大切に使おう。', 6); L.quiet = L.t + 8; });
}

// ================= 窓 =================
function gcWindow() {
  const w = level3999, L = l3999; if (scene !== 'level3999' || !w || !L || L.busy || L.play) return null; const fx = Math.cos(cam.a), fy = Math.sin(cam.a);
  return w.glass.find(g => { const dx = cam.x - g.x, dy = cam.y - g.y, d = dx * g.n[0] + dy * g.n[1], u = dx * g.u[0] + dy * g.u[1]; return d > 0 && d < .95 && Math.abs(u) < g.hw - .1 && -(fx * g.n[0] + fy * g.n[1]) > .6; }) || null;
}
async function gcLeave() {
  const L = l3999, g = gcWindow(); if (!g) return; talkOpen(); const c = await ask(['窓を通り抜ける', 'まだ、ここにいる'], '', '外の風が、頬に当たる。……一歩踏み出せば、帰れる。'); if (!gcOn(L)) return; talkClose(); if (c) return;
  L.busy = true; state = 'transition'; setPrompt(''); let t = 0; const x0 = cam.x, y0 = cam.y, d = (x0 - g.x) * g.n[0] + (y0 - g.y) * g.n[1] - .12, a0 = cam.a, a1 = Math.atan2(-g.n[1], -g.n[0]), da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)); noiseHit(3, 'bandpass', 500, .6, .1, 1.2); toast('ガラスは、無かった。……足の裏が、アスファルトを踏んだ。', 3.5);
  animFn = dt => { t += dt; const k = Math.min(1, t / 1.7); cam.x = x0 - g.n[0] * d * k; cam.y = y0 - g.n[1] * d * k; cam.a = cam.ta = a0 + da * Math.min(1, t); }; gcLater(L, 700, () => fadeTo(1, 1.5, '#fff2dc')); gcLater(L, 2600, () => { animFn = null; moveMul = 1; enterFrontrooms('l3999'); });
}
FLOOR_USE.push({ label: () => gcWindow() ? '[E] 窓の外へ、手を伸ばす' : '', use: gcLeave });

// ================= 触れるもの =================
// いちばん正面にある物を選ぶ（台が並んでいるので、近さだけでは隣の台になる）
function gcPick() { const fx = Math.cos(cam.a), fy = Math.sin(cam.a); let best = null, bs = -9; for (const s of level3999.sprites) { if (s.use !== 'gcobj') continue; const dx = s.x - cam.x, dy = s.y - cam.y, d = Math.hypot(dx, dy); if (d > .95) continue; const c = d < .1 ? 1 : (dx * fx + dy * fy) / d, v = c - d * .3; if (c > .82 && v > bs) { bs = v; best = s.o; } } return best; }
SPRITE_LABEL.gcobj = () => {
  const L = l3999; if (!L || L.busy) return ''; if (L.play) return L.play.t > .5 ? '[E] やめる' : ''; if (gcWindow()) return FLOOR_USE.map(f => f.label()).find(l => l) || ''; const o = gcPick(); if (!o) return '';
  if (o.kind === 'cab') { if (o.doom) return '[E] 赤い画面の、撃ち合いのゲーム'; if (o.dead) return '[E] 止まった筐体を見る'; const G = GG_LIST[o.g]; return `[E] ${G.name} ${gcSave.g[G.name] ? '（続きから）' : `（こいん 1 / 手持ち ${gcSave.coins}）`}`; }
  return { bfdoor: o.kyo ? '[E] 「御宿」の扉を開ける' : '[E] 「万国ビュッフェ」の扉を開ける', racer: '[E] 運転席をのぞく', claw: `[E] クレーンゲーム（こいん 1 / 手持ち ${gcSave.coins}）`, hockey: '[E] 円盤を打つ', change: '[E] 両替機を使う', vend: `[E] ${(GC_FOOD[o.f] || {}).name}を買う`, table: o.food ? '[E] ポテトをつまむ' : '[E] テーブルにさわる', sofa: '[E] ソファをなでる', poster: o.tex ? '[E] 貼り紙を読む' : '[E] ポスターを見る', booth: '[E] 売り場に声をかける', sink: '[E] 手を洗う', pc: '[E] 個室のパソコンを使う', chair: '[E] 寝いすにさわる' }[o.kind] || '';
};
SPRITE_USE.gcobj = () => { const L = l3999; if (!L || L.busy) return; if (L.play) return gcStop(); if (gcWindow()) return gcLeave(); const o = gcPick(); if (o && GC_DO[o.kind]) GC_DO[o.kind](o, L); };
const gcAsk = async (L, list, text) => { talkOpen(); const c = await ask(list, '', text); if (!gcOn(L)) return -1; talkClose(); return c; };
const GC_DO = {
  bfdoor(o, L) { L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.12, 'bandpass', 1500, 4, .15, .005); toast(o.kyo ? '扉の向こうは、磨かれた板の廊下だ。……電子音が、遠くなる。' : '扉の向こうから、温かい匂いと、知らない言葉の笑い声がする。', 4); fadeTo(1, 1.5, o.kyo ? '#000' : '#fff'); gcLater(L, 2100, () => { animFn = null; moveMul = 1; fxFilter = ''; cam.pitch = 0; if (o.kyo) l20Go('Level 178 η', 'l3999'); else enterLevel61n('l3999'); }); },
  async cab(o, L) {
    if (o.doom) { L.busy = true; state = 'transition'; setPrompt(''); toast('銃を構えた手が、画面いっぱいに映った。……操作しているのは、自分の手だ。', 3.5); fadeTo(1, 1.6, '#500'); return gcLater(L, 2100, () => l20Go('Level 522', 'l3999')); }
    if (!o.dead) return gcStart(L, o, GG_LIST[o.g], false); const c = await gcAsk(L, ['そっとしておく', '台をたたいてみる'], '画面が、青いまま止まっている。……横に「おねがい」の紙が貼ってある。'); if (c === 1) gcFaint('こぶしが台に触れた瞬間、目の前が暗くなった。'); else if (!c) toast('待っていれば、そのうち直るだろう。', 3);
  },
  racer() { noiseHit(.8, 'bandpass', 160, 3, .16, .1); toast('座席に、だれかの体温が残っている気がする。……ハンドルは、軽く回った。', 4.5); },
  async claw(o, L) {
    const c = await gcAsk(L, ['こいんを入れる', '台を揺らしてみる', 'やめておく'], `山積みのぬいぐるみが、こちらを向いている。（手持ちのこいん ${gcSave.coins}）`); if (c === 1) return gcFaint('台が傾いた瞬間、足から力が抜けた。'); if (c !== 0 || !gcCoin(L)) return;
    L.quiet = L.t + 7; [0, 1, 2, 3, 4].forEach(k => setTimeout(() => gcOn(L) && blip(300 + k * 30, .12, 'triangle', .03), 500 + k * 260)); gcLater(L, 2300, () => { if (Math.random() < .4) { gcSfx('clear'); L.toy = (L.toy || 0) + 1; toast(pick(['くまのぬいぐるみが、取り出し口に落ちた。……やわらかい。', 'うさぎのぬいぐるみが取れた。首に、小さな 3999 の札。', 'ねこのぬいぐるみだ。……帰ったら、枕元に置こう。']), 4.5); } else { gcSfx('miss'); toast('つかんで……落とした。あと少しだった。', 3.5); } });
  },
  hockey() { noiseHit(.04, 'bandpass', 1900, 5, .4, .001); [260, 620, 900].forEach(t => setTimeout(() => noiseHit(.03, 'bandpass', 2100, 6, .22, .001), t)); toast('円盤は台を何度か往復して、手元へ戻ってきた。', 3.5); },
  change(o, L) { gcSave.coins = Math.min(99, gcSave.coins + 5); gcStore(); for (let k = 0; k < 5; k++) setTimeout(() => noiseHit(.05, 'bandpass', 3600 + Math.random() * 1200, 9, .28, .001), k * 90); toast(`ポケットの物を入れると、こいんが 5 枚出てきた。……何でもいいらしい。\n手持ちのこいん ${gcSave.coins} 枚`, 4); },
  vend(o) { const F = GC_FOOD[o.f]; blip(1200, .06, 'square', .03); setTimeout(() => noiseHit(.25, 'lowpass', 260, 1.2, .5, .005), 500); setTimeout(() => { if (scene === 'level3999') toast(F.eat, 4.5); }, 900); },
  table(o) { toast(o.food ? 'まだ温かい。……だれも、取りに戻ってこない。' : 'べたつきも、傷も無い。いま拭いたばかりのようだ。', 3.5); }, sofa() { rustle(); toast('よく沈む、紫のソファだ。……座ったら、もう立ちたくなくなりそうだ。', 4); },
  poster(o) { rustle(); toast(o.tex ? '「おねがい」\n台をたたかない。キーボードを壊さない。備品を持ち出さない。\n守れなかった人は、少しだけ眠ることになります。' : ['『METEOR』「空から、ほんものが」。……ほんもの、とは何だろう。', '『LONG TAIL』「のびる。のびる。」', '『BOUNCE』「はねかえせ」。……絵の中の球が、少し動いた気がした。'][o.c % 3], 5.5); },
  booth(o, L) { L.booth = (L.booth || 0) + 1; blip(1760, .5, 'sine', .03); toast(['呼び鈴を鳴らした。……返事は無い。料金表には「帰るとき　無料」とある。', '棚の菓子は、どれも新しい。……店の人だけが、いない。', '「窓は、いつでも開いています」。……レシートの裏に、そう書いてあった。'][(L.booth - 1) % 3], 5); },
  sink() { noiseHit(1.6, 'bandpass', 1900, .8, .16, .15); toast('ちょうどいい温度の湯が出た。……鏡の中の自分は、思ったより疲れた顔をしている。', 4.5); }, chair() { toast('乾いている。……泳いだあとは、ここで休める。', 3); },
  async pc(o, L) {
    const has = G => gcSave.g[G.name] ? '（続きから）' : ''; const c = await gcAsk(L, [...GG_PC.map(G => `${G.name} で遊ぶ${has(G)}`), 'キーボードを持っていく', 'やめておく'], `古いパソコンだ。硬貨の箱が付いている。（手持ちのこいん ${gcSave.coins}）`); if (c < 0) return; if (c < 2) return gcStart(L, o, GG_PC[c], true); if (c === 2) gcFaint('線を抜いた瞬間、画面と一緒に、意識が消えた。');
  },
};
// 水たまり（Level 4000 を作ると、ロビーに現れる）
FLOOR_USE.push({ label: () => { const L = l3999; if (scene !== 'level3999' || !L || L.busy || L.play || !l20Has('Level 4000')) return ''; const p = level3999.lazy.find(q => q.o.kind === 'puddle'); return p && Math.hypot(p.x - cam.x, p.y - cam.y) < .3 ? '[E] 水たまりの上に、じっと立つ' : ''; }, use: () => { const L = l3999; L.busy = true; state = 'transition'; setPrompt(''); toast('足もとの水に、知らない空が映っている。……体が、ゆっくり沈みはじめた。', 4); fadeTo(1, 2, '#dff2ff'); gcLater(L, 2600, () => l20Go('Level 4000', 'l3999')); } });

// ================= 音 =================
function gcSound(dt, L, w) {
  if (state === 'pause') return; const r = L.room; if ((L.amb -= dt) < 0) { L.amb = 5; noiseHit(6, 'lowpass', 320, .5, r === 'pool' ? .06 : .035, 2); if (r === 'pool' || r === 'bath') noiseHit(5, 'bandpass', 900, .5, .025, 1.6); }
  // 並んだ台から聞こえてくる、短い曲のかけら
  if ((L.note -= dt) < 0) { const v = r === 'arcade' ? .011 : r === 'lobby' || r === 'pc' ? .005 : .003, S = [0, 3, 5, 7, 10, 12, 15], n = L.nk = ((L.nk || 0) + 1) % 32; L.note = L.play ? .26 : .19; if (n % 8 === 0) L.nb = S[Math.random() * 5 | 0]; if (n % 4 !== 3) blip(220 * 2 ** (((L.nb || 0) + S[(n * 3 + (n >> 3)) % 7]) / 12), .1, n & 8 ? 'triangle' : 'square', v * (L.play ? .4 : 1)); if (r === 'arcade' && Math.random() < .05) gcSfxFar(); }
}
function gcSfxFar() { const f = 500 + Math.random() * 900; for (let k = 0; k < 4; k++) setTimeout(() => blip(f * (1 + k * .12 * (Math.random() < .5 ? 1 : -.6)), .05, 'square', .007), k * 60); }

// ================= 赤いボタン：どの階層からでも、ここへ戻る =================
const gcRedHas = () => !!gcSave.red && scene !== 'level3999' && scene !== 'title';
function gcRed() {
  if (!gcRedHas()) return; resumeGame(); if (state !== 'game') return; const from = scene, W0 = world; talkAbort(); animFn = null; state = 'transition'; setPrompt(''); noiseHit(.05, 'bandpass', 2400, 6, .4, .001); blip(180, .5, 'square', .05); toast('赤いボタンを、押した。', 2); fadeTo(1, 1, '#a00c14');
  setTimeout(() => { if (scene !== from || world !== W0) return; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; cam.zoom = cam.tzoom = 1; cam.pitch = 0; if (scene === 'hub') hubLeave(); enterLevel3999('red'); }, 1300);
}
