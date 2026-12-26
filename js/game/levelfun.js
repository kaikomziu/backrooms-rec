// ---------- Level Fun（=)） ----------
// ・終わらないパーティー。小さな会場が、数えきれないほどつながっている（js/world/levelfunmap.js）
// ・Partygoer（pfGoers）：3 体。ふだんは立っているか、部屋から部屋へ歩いている。1 体に見つかると、3 体が組んで追ってくる
//   いちばん近い 1 体が後ろから、ほかの 2 体は行く手と横へ回りこむ。歩くより速く、走るより遅い。2 回つかまると終わり
// ・逃げ方：走って見えなくなる ／ 布の垂れた長いテーブルの下に隠れる（入るところを見られていなければ、見つからない）
// ・童謡（pfTune）：どこからか流れている。ときどき止まり、そのあいだ Partygoer も止まる。止まっているうちに動くと、居場所を知られる。動かなければ、見失わせられる
// ・貼り紙：知らないだれかの書いた、うその案内。最初の 1 枚だけは、人が書いた本当の手がかり
// ・出口：模様のずれた床を踏み抜く（外れ落ちる）→ Level 0・Level 1。確かな出口は、知られていない
// ・入口：Level 1 の割れた床（pfPut1）／ Level 7 のアヒル（pfPut7）／ Level 188 の紙吹雪の窓 ／ ??? η の黄色い観覧車 ／ Level 521 の飾りのテーブル ／ 📦η の箱。Level 283 は未作成
let levelfun = null, lfun = null;
const pfOn = L => scene === 'levelfun' && lfun === L, pfLater = (L, ms, f) => setTimeout(() => { if (pfOn(L)) f(); }, ms);
const pfSay = (id, s, sec = 5) => { const L = lfun; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + .8; toast(s, sec); return true; };
const pfClear = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) if (solid(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
const PF_IN = {
  rewind: '……テープはここから続いている。どこかで、童謡が鳴っている。',
  l1: '床が抜けて、柔らかいじゅうたんの上に落ちた。……黄色い壁。風船。どこからか、童謡が聞こえる。',
  l7: '目を開けると、水は、どこにも無かった。……黄色い壁。風船。アヒルの声が、まだ耳に残っている。',
  l188: '紙吹雪を抜けると、小さなパーティー会場だった。……さっきまでの笑い声は、しない。窓も、もう無い。',
};

function enterLevelfun(how) {
  const w = buildLevelfun(levelSeed()); w.seed = lastSeed; levelfun = w; world = w; scene = 'levelfun'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = lfun = { how, t: 0, msg: {}, quiet: 0, busy: false, hide: null, hp: 1, hitT: 0, beat: 0, flowT: 0, flow: null, flank: [], flankT: 0, hunt: false, lost: 0, blind: 9, hush: 0, songT: 46 + Math.random() * 20, still: 0, moved: 0, laugh: 10, tune: { k: 0, i: 0, t: 1.2, ang: Math.random() * 6.28 }, stomp: 0, thinT: 0, px: 0, py: 0, vx: 0, vy: 0, goers: [] };
  setLevelName('LEVEL FUN'); saveProgress('levelfun'); if (humGain) humGain.gain.setTargetAtTime(.022, actx.currentTime, .4); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; pfFlow(L, w); pfGoers(L, w);
  state = 'transition'; doGlitch(.4); if (how === 'l1') thump(0); fadeTo(0, 2); pfLater(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  pfLater(L, 1800, () => { if (L.busy) return; L.quiet = L.t + 7; toast(PF_IN[how] || '気がつくと、小さなパーティー会場に立っていた。黄色い壁に、子どもの絵。……どこからか、童謡が聞こえる。', 6.2); });
}

// ================= 音 =================
// 古くから歌われている童謡（作者の権利の切れた曲）を、オルゴールの音で。[音の高さ（ド＝0）, 拍]
const PF_TUNES = [
  [[0, 1], [0, 1], [7, 1], [7, 1], [9, 1], [9, 1], [7, 2], [5, 1], [5, 1], [4, 1], [4, 1], [2, 1], [2, 1], [0, 2]],                                   // きらきら星
  [[4, 1], [2, 1], [0, 1], [2, 1], [4, 1], [4, 1], [4, 2], [2, 1], [2, 1], [2, 2], [4, 1], [7, 1], [7, 2], [4, 1], [2, 1], [0, 1], [2, 1], [4, 1], [4, 1], [4, 1], [4, 1], [2, 1], [2, 1], [4, 1], [2, 1], [0, 3]],      // メリーさんの羊
  [[7, 1.5], [9, .5], [7, 1], [5, 1], [4, 1], [5, 1], [7, 2], [2, 1], [4, 1], [5, 2], [4, 1], [5, 1], [7, 2], [7, 1.5], [9, .5], [7, 1], [5, 1], [4, 1], [5, 1], [7, 2], [2, 2], [7, 2], [4, 1], [0, 3]],                // ロンドン橋
];
function pfNote(n, ang, vol, cut = 1500) {
  if (!actx) return; const t = actx.currentTime, out = soundFrom(ang, cut, 3), f = 523.25 * 2 ** (n / 12) * (1 + Math.sin(t * .7) * .006);
  for (const [m, v, d] of [[1, 1, 1.5], [2.01, .32, .8], [4.02, .12, .3]]) { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); }
}
function pfTune(dt, L) {
  const S = L.tune; if (L.hush > 0 || (S.t -= dt) > 0) return; const Q = PF_TUNES[S.k]; if (S.i >= Q.length) { S.i = 0; S.k = (S.k + 1 + (Math.random() * 2 | 0)) % 3; S.t = 2.6; S.ang += 1 + Math.random() * 2; return; }
  if (!S.i) cap('どこかで鳴っている童謡', S.ang); const [n, b] = Q[S.i++]; pfNote(n, S.ang, L.hunt ? .05 : .034, L.hide ? 600 : 1500); S.t += b * (L.hunt ? .27 : .46); if (S.t < 0) S.t = 0;
}
// 笑い声：人の声に似せた、高さのそろった声。g：どの Partygoer か
function pfLaugh(ang, v, low = 1) {
  if (!actx || v < .004) return; const out = soundFrom(ang, 1700, 2), t0 = actx.currentTime, f0 = (250 + Math.random() * 60) * low, n = 5 + (Math.random() * 3 | 0); cap('笑い声', ang);
  for (let k = 0; k < n; k++) { const t = t0 + k * .17, o = actx.createOscillator(), b = actx.createBiquadFilter(), g = actx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.12, t); o.frequency.linearRampToValueAtTime(f0 * .86, t + .12); b.type = 'bandpass'; b.frequency.value = 900; b.Q.value = 3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.exponentialRampToValueAtTime(.0004, t + .15); o.connect(b); b.connect(g); g.connect(out); o.start(t); o.stop(t + .17); }
}
function pfStepSnd() { noiseHit(.12, 'lowpass', 300 + Math.random() * 80, 1, .24); }

// ================= Partygoer =================
function pfGoers(L, w) {
  const c = []; for (let i = 0; i < L.flow.length; i++) if (L.flow[i] > 15) c.push(i);
  for (let k = 0; k < 3 && c.length; k++) {
    let i = pick(c); for (let q = 0; q < 40 && L.goers.some(g => Math.hypot(g.x - i % w.MW, g.y - (i / w.MW | 0)) < 9); q++) i = pick(c);
    const g = { x: i % w.MW + .5, y: (i / w.MW | 0) + .5, a: Math.random() * 6.28, ph: Math.random() * 6, k: 0, hat: k === 0, tilt: 0, st: 'stand', t: Math.random() * 6, F: null, stun: 0, role: k, see: false, d: 99 };
    g.part = { x: g.x, y: g.y, r: .55, far: 26, q: [], dyn: () => pfBody(w, g) }; w.parts.push(g.part); L.goers.push(g);
  }
}
const pfOpen = (w, x, y) => x > 0 && y > 0 && x < w.MW && y < w.MH && !w.navMap[y * w.MW + x];
// (x, y) か、そのいちばん近くの、歩けるマス
function pfCell(w, x, y) { x = Math.floor(x); y = Math.floor(y); if (pfOpen(w, x, y)) return [x, y]; for (let r = 1; r < 5; r++) { let b = null, m = 99; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) if (pfOpen(w, x + p, y + q) && Math.hypot(p, q) < m) { m = Math.hypot(p, q); b = [x + p, y + q]; } if (b) return b; } return [w.spawn.x | 0, w.spawn.y | 0]; }
// 見失って少したつと、最後に見た場所へ向かう（どこにいるかまでは、分からない）
function pfFlow(L, w) { const h = L.hide; L.flowT = .35; if (L.hunt && !h && L.lost > 1.4 && L.flow) return; L.cell = pfCell(w, h ? h.x : cam.x, h ? h.y : cam.y); L.flow = bfs(w.nav, ...L.cell); L.flowT = .35; }
// F（行き先までの歩数）が減るほうへ進む
function pfWalk(g, F, sp, dt, w) {
  const cx = Math.floor(g.x), cy = Math.floor(g.y); let b = F[cy * w.MW + cx], tx = cx + .5, ty = cy + .5; if (b < 0) { [tx, ty] = pfCell(w, g.x, g.y).map(v => v + .5); b = 1e9; } else for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = F[(cy + q) * w.MW + cx + p]; if (v >= 0 && v < b) { b = v; tx = cx + p + .5; ty = cy + q + .5; } }
  return pfGo(g, tx, ty, sp, dt);
}
function pfGo(g, tx, ty, sp, dt) { const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy); if (d < .02) return 0; const s = Math.min(d, sp * dt); g.x += dx / d * s; g.y += dy / d * s; g.a = z01Turn(g.a, Math.atan2(dy, dx), dt * 7); g.ph += s * 6; return s; }
function pfHunt(L, w, g, text) {
  L.lost = 0; if (L.hunt) return; L.hunt = true; L.flankT = 0; L.quiet = 0; pfLaugh(Math.atan2(g.y - cam.y, g.x - cam.x), .2); doGlitch(.2); heartbeat(.4); pfLater(L, 700, () => { for (const o of L.goers) if (o !== g) pfLaugh(Math.atan2(o.y - cam.y, o.x - cam.x), .07, .85); });
  if (L.msg.hunt) toast(text || '見つかった。……笑い声が、いくつも返ってくる。', 3); else { L.msg.hunt = 1; toast('顔に描かれた笑顔が、こちらを向いた。……遠くで、別の笑い声が答える。1 体では、ない。逃げろ。', 5); }
}
// 3 体の役割：いちばん近い 1 体は後ろから。ほかの 2 体は、行く手と、その横の部屋へ先回りする
function pfPlan(L, w) {
  L.flankT = 1.1; if (L.lost > 1.4) return; const G = L.goers.slice().sort((a, b) => a.d - b.d); G.forEach((g, k) => { g.role = k; }); const v = Math.hypot(L.vx, L.vy), a = v > .2 ? Math.atan2(L.vy, L.vx) : cam.a, s = L.turn = L.turn || (Math.random() < .5 ? 1 : -1);
  L.flank = [[a, 6], [a + s * 1.2, 6.5]].map(([q, r]) => bfs(w.nav, ...pfCell(w, Math.max(1, Math.min(w.MW - 2, cam.x + Math.cos(q) * r)), Math.max(1, Math.min(w.MH - 2, cam.y + Math.sin(q) * r)))));
}
function pfGoerTick(dt, L, w) {
  let any = false, near = 99; const frozen = L.hush > 0;
  for (const g of L.goers) {
    const dx = g.x - cam.x, dy = g.y - cam.y, d = g.d = Math.hypot(dx, dy), front = -(Math.cos(g.a) * dx + Math.sin(g.a) * dy) / (d || 1); near = Math.min(near, d); g.part.x = g.x; g.part.y = g.y; g.part.hidden = d > 28;
    g.see = !L.hide && L.blind <= 0 && !frozen && d < (L.hunt ? 8 : 11) && (front > (L.hunt ? -.4 : .12) || d < 1.5) && pfClear(g.x, g.y, cam.x, cam.y); if (g.see) any = true;
    g.k += ((L.hunt && !frozen ? 1 : 0) - g.k) * Math.min(1, dt * 4); if (frozen) continue; g.t -= dt; g.stun -= dt; g.tilt += (((L.hunt ? 0 : Math.sin(g.ph * .3 + g.role * 2) * .25)) - g.tilt) * Math.min(1, dt * 2);
    if (g.stun > 0) continue;
    if (L.hunt) {
      const h = L.hide; if (h) { if (h.seen) { if (pfWalk(g, L.flow, 1.75, dt, w) < .001 || L.flow[Math.floor(g.y) * w.MW + Math.floor(g.x)] <= 1 && Math.hypot(h.x - g.x, h.y - g.y) < 1.7) { pfPull(L, w, g); return true; } } else pfWalk(g, L.flow, 1.1, dt, w); continue; }
      const direct = g.see && d < 4.6; if (direct && pfWay(w, g.x, g.y, cam.x, cam.y)) { pfGo(g, cam.x, cam.y, d < .5 ? 0 : 1.74, dt); if (d < .5) g.a = z01Turn(g.a, Math.atan2(-dy, -dx), dt * 9); } else pfWalk(g, direct || !g.role || !L.flank[g.role - 1] || L.flow[Math.floor(g.y) * w.MW + Math.floor(g.x)] < 6 ? L.flow : L.flank[g.role - 1], 1.74, dt, w);
      if (d < 7 && (g.stp = (g.stp || 0) + dt) > .34) { g.stp = 0; noiseHit(.08, 'lowpass', 170, 1, .34 * (1 - d / 8), .004); }
      if (d < .6 && L.hitT <= 0 && !cheat.god) { if (pfHit(L, w, g, dx, dy, d)) return true; }
    } else if (g.st === 'stand') { if (g.t < 0) { g.st = 'roam'; g.F = null; } }
    else { if (!g.F) { const r = pick(w.rooms), c = pfCell(w, r.x0 + Math.random() * (r.x1 - r.x0 + 1), r.y0 + Math.random() * (r.y1 - r.y0 + 1)); g.F = bfs(w.nav, ...c); if (g.F[Math.floor(g.y) * w.MW + Math.floor(g.x)] < 0 && !pfOpen(w, Math.floor(g.x), Math.floor(g.y))) g.F = null; } if (g.F && pfWalk(g, g.F, .66, dt, w) < .0005) { g.st = 'stand'; g.t = 4 + Math.random() * 9; } }
    if (!L.hunt && g.see && L.t > 8) { pfHunt(L, w, g); any = true; }
  }
  if (near < 6 && (L.hunt || near < 4) && !frozen && (L.beat -= dt) < 0) { L.beat = .42 + near * .08; heartbeat(.3 - near * .03); }
  if (!L.hunt) { if (near < 8 && L.blind <= 0 && !L.hide) { const g = L.goers.find(g => g.d < 8 && pfClear(cam.x, cam.y, g.x, g.y) && (g.x - cam.x) * Math.cos(cam.a) + (g.y - cam.y) * Math.sin(cam.a) > g.d * .75); if (g) pfSay('g1', '誰かが立っている。……つるりとした、黄色い体。顔には、赤い塗料で笑顔が描いてある。', 5); } if ((L.laugh -= dt) < 0) { L.laugh = 16 + Math.random() * 18; const g = pick(L.goers); if (g) pfLaugh(Math.atan2(g.y - cam.y, g.x - cam.x), Math.max(.015, .07 * (1 - g.d / 30))); } return false; }
  if (any) L.lost = 0; else L.lost += dt; if ((L.flankT -= dt) < 0) pfPlan(L, w); if (L.lost > (L.hide ? 3.5 : 3) && !(L.hide && L.hide.seen)) pfGiveUp(L, w, L.hide ? '足音が、テーブルの横を通り過ぎていった。……見つかって、いない。' : '笑い声が、遠ざかっていく。……見失ったらしい。'); return false;
}
// 途中に、テーブルや椅子の置かれたマスが無いか
const pfWay = (w, x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .25); for (let i = 1; i < n; i++) if (!pfOpen(w, Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n))) return false; return true; };
function pfGiveUp(L, w, text) {
  L.hunt = false; L.lost = 0; L.turn = 0; L.blind = Math.max(L.blind, 5); if (text) toast(text, 4); for (const g of L.goers) { g.st = 'roam'; const far = w.rooms.map(r => [L.flow[r.y0 * w.MW + r.x0], r]).filter(q => q[0] > 12); g.F = far.length ? bfs(w.nav, ...pfCell(w, ...(r => [r.x0, r.y0])(pick(far)[1]))) : null; }
}
function pfHit(L, w, g, dx, dy, d) {
  L.hitT = 2.4; L.hp -= .55; for (const o of L.goers) if (o.d < 2.4) o.stun = 1.5; g.stun = 1.9; doGlitch(.7); staticBurst(.25, .2); noiseHit(.25, 'lowpass', 260, 1, .7, .004); pfLaugh(Math.atan2(dy, dx), .2); for (let k = 0; k < 8; k++) if (!blockedAt(cam.x - dx / (d || 1) * .07, cam.y - dy / (d || 1) * .07)) { cam.x -= dx / (d || 1) * .07; cam.y -= dy / (d || 1) * .07; }
  if (L.hp <= 0) { pfDead(L, 'つるりとした手が、いくつも、肩と腕をつかんだ。<br>テープの最後に映っていたのは、覗きこむ、三つの笑顔だった。'); return true; } toast('なめらかで、冷たい手が、腕をつかんだ。……振りほどいた。次は、逃げられない。', 3.5); return false;
}
function pfPull(L, w, g) { if (cheat.god) { L.hide.seen = false; return; } pfDead(L, 'テーブルの布が、ゆっくりとめくられた。<br>=)'); }

// ================= 音楽が止まる =================
function pfHush(dt, L, w) {
  if (L.hush > 0) {
    L.hush -= dt; L.hushT += dt; const mv = Math.hypot(cam.x - L.hx, cam.y - L.hy);
    if (L.hushT > 1.5 && !L.hide && mv > .16) { L.hush = 0; L.songT = 45 + Math.random() * 25; let g = L.goers.slice().sort((a, b) => a.d - b.d)[0]; if (g && L.blind < 90) { L.blind = 0; if (L.hunt) { L.lost = 0; toast('動いた音を、聞かれた。', 2.5); } else if (g.d < 26) pfHunt(L, w, g, '静けさの中で、足音が響いた。……笑い声が、いっせいにこちらを向く。'); } return; }
    if (L.hushT <= 1.5) { L.hx = cam.x; L.hy = cam.y; }
    if (L.hush <= 0) { L.songT = 45 + Math.random() * 25; L.tune.t = .1; if (L.hunt) pfGiveUp(L, w, '音楽が、また始まった。……動かなかったからか、こちらを見失っている。今のうちに、離れろ。'); else if (L.msg.hush < 2) { L.msg.hush = 2; toast('……音楽が、また始まった。', 2.5); } }
    return;
  }
  if ((L.songT -= dt) > 0 || L.stomp) return; L.hush = 7.5; L.hushT = 0; L.hx = cam.x; L.hy = cam.y; noiseHit(.09, 'bandpass', 700, 4, .2, .003); L.quiet = L.t + 5.5; toast(L.msg.hush ? '音楽が止まった。……動くな。' : '音楽が、急に止まった。……笑い声も、足音も、しない。動かないほうがいい気がする。', 4); L.msg.hush = L.msg.hush || 1;
}

// ================= 毎フレーム =================
function updateLevelfun(dt) {
  const L = lfun, w = levelfun; if (!L || !w) return; L.t += dt; pfTune(dt, L); if (state !== 'game' || L.busy) return;
  const vx = (cam.x - L.px) / dt, vy = (cam.y - L.py) / dt, k = Math.min(1, dt * 3); L.vx += (vx - L.vx) * k; L.vy += (vy - L.vy) * k; L.px = cam.x; L.py = cam.y; L.hitT -= dt; L.blind -= dt; L.hp = Math.min(1, L.hp + dt * .015);
  if (L.hide) { const h = L.hide; cam.x = h.x; cam.y = h.y; L.px = h.x; L.py = h.y; cam.h += (.08 - cam.h) * Math.min(1, dt * 8); } else cam.h += (w.eye - cam.h) * Math.min(1, dt * 7);
  if ((L.flowT -= dt) < 0) pfFlow(L, w); pfHush(dt, L, w); if (pfGoerTick(dt, L, w)) return; pfThin(dt, L, w); pfHints(L, w);
  fxFilter = L.hp < .8 ? `saturate(${(.4 + L.hp * .6).toFixed(2)}) brightness(${(.65 + L.hp * .4).toFixed(2)})` : ''; setPrompt(useLabel());
}
function pfHints(L, w) {
  if (L.hide) return; const look = (x, y, r) => { const a = x - cam.x, b = y - cam.y, q = Math.hypot(a, b); return q < r && (a * Math.cos(cam.a) + b * Math.sin(cam.a)) / q > .8 && pfClear(cam.x, cam.y, x - a / q * .1, y - b / q * .1); };
  if (L.t > 14 && w.tables.some(t => look(t.x, t.y, 3.5))) pfSay('table', '長いテーブルだ。布が、床まで垂れている。……下に、隠れられそうだ。', 5);
  if (L.t > 26) pfSay('song', '童謡は、どの部屋でも、同じ大きさで聞こえる。……どこで鳴っているのか、分からない。', 5);
  if (w.sprites.some(s => s.bad && look(s.x, s.y, 2.6))) pfSay('bad', 'ケーキの匂いが、しない。……飾りの形が、何か、おかしい。', 4.5);
}

// ================= テーブルの下 =================
// 布の内側だけを見せる。下のすきまから、床と足もとが見える
function pfCloth(w, t) {
  const B = l2Kit(w, [], () => .3), T = pfTex(), z0 = .15, z1 = .266, a = t.a * .97, b = t.b * .97, C = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [t.x + p, t.y + q]), c = t.col.map(v => v * .55);
  C.forEach((p, k) => { const q = C[(k + 1) % 4], n = 9; for (let i = 0; i < n; i++) { const m = u => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], A = m(i / n), D = m((i + 1) / n), h = v => z0 + Math.sin(v * 2.3 + k) * .012; B.quad([[...A, z1], [...D, z1], [...D, h(i + 1)], [...A, h(i)]], [i * .3, 0, i * .3 + .3, 0, i * .3 + .3, .4, i * .3, .4], [0, 0, 1], T.cloth, c); } }); B.quad([[...C[0], z1], [...C[1], z1], [...C[2], z1], [...C[3], z1]], [0, 0, .9, 0, .9, .5, 0, .5], [0, 0, -1], T.wood, [70, 58, 44]); for (const q of B.Q) q.two = true; return { x: t.x, y: t.y, r: 1.2, far: 6, q: B.Q };
}
const pfLabel = s => () => scene === 'levelfun' && lfun && !lfun.busy ? lfun.hide ? '[E] テーブルの下から出る' : s : '';
SPRITE_LABEL.funhide = pfLabel('[E] テーブルの下に隠れる');
SPRITE_USE.funhide = s => {
  const L = lfun, w = levelfun, t = w.tables[s.t]; if (!L || L.busy || L.hide) return pfLeave(); const seen = L.hunt && L.goers.some(g => g.see || g.d < 2.4); L.out = { x: cam.x, y: cam.y }; L.busy = true; state = 'transition'; setPrompt(''); rustle(); fadeTo(1, .2);
  pfLater(L, 230, () => { L.busy = false; state = 'game'; const hz = t.a > t.b, u = Math.max(-.5, Math.min(.5, hz ? cam.x - t.x : cam.y - t.y)); L.hide = { x: hz ? t.x + u : t.x, y: hz ? t.y : t.y + u, t, seen }; L.cloth = pfCloth(w, t); w.parts.push(L.cloth); cam.x = L.hide.x; cam.y = L.hide.y; cam.h = .08; cam.a = cam.ta = Math.atan2(L.out.y - t.y, L.out.x - t.x); cam.pitch = 0; L.flowT = 0; fadeTo(0, .3); L.quiet = 0; if (seen) toast('布の下に、もぐりこんだ。……入るところを、見られた。', 3); else pfSay('hide', 'テーブルの下は、薄暗い。布のすきまから、床が見える。……息を、ひそめる。', 5); });
};
function pfLeave() {
  const L = lfun, w = levelfun; if (!L || !L.hide || L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); rustle(); fadeTo(1, .18);
  pfLater(L, 210, () => { const h = L.hide; L.busy = false; state = 'game'; L.hide = null; w.parts = w.parts.filter(p => p !== L.cloth); cam.x = L.px = L.out.x; cam.y = L.py = L.out.y; L.hx = cam.x; L.hy = cam.y; cam.a = cam.ta = Math.atan2(cam.y - h.t.y, cam.x - h.t.x); L.flowT = 0; fadeTo(0, .25); });
}
FLOOR_USE.push({ label: () => scene === 'levelfun' && lfun && lfun.hide && !lfun.busy ? '[E] テーブルの下から出る' : '', use: pfLeave });

// ================= ケーキ・貼り紙 =================
SPRITE_LABEL.funcake = pfLabel('[E] ケーキをよく見る');
SPRITE_USE.funcake = s => { const L = lfun; if (L.hide) return pfLeave(); if (s.bad) { heartbeat(.35); if (!s.on) doGlitch(.15); s.on = 1; toast(pick(['ろうそくだと思っていたものは、指だった。……人の、指だ。', '白いクリームの下に、爪が見える。……だれかの手だった物だ。', '飾りの 1 本ずつに、関節がある。……数えるのを、やめた。']), 5); } else toast(pick(['ふつうのケーキに見える。ろうそくの火は、揺れもしない。……いつから、燃えているのだろう。', '甘い匂いがする。だれも手をつけていない。……食べる気には、なれない。', 'クリームに、名前が書いてある。かすれて読めないが、最後に「=)」とだけある。']), 5); };
const PF_NOTES = [
  '破れた手帳のページ。「道の模様を見ろ。つながっていない所がある。そこだけ、床が薄い。音楽が止まったら、動くな。あの子たちに、聞かれる」',
  '「ようこそ =) ケーキも、クッキーも、ジュースも、いくらでもあります。みんな待っています =)」',
  '「ここは安全です。危ない生き物はいません。ともだちを呼びましょう =)」',
  '「出口を探さなくても大丈夫。パーティーは終わりません =)」',
  '「笑っている人には、手をふりましょう。すぐに、そばへ来てくれます =)」',
  '「ケーキの材料が足りません。手を貸してください =)」',
  '「テーブルの下に隠れるのは、ルール違反です =)」',
  '「帰った人は、まだ、ひとりもいません。みんな楽しいからです =)」',
];
SPRITE_LABEL.funnote = pfLabel('[E] 貼り紙を読む');
SPRITE_USE.funnote = s => { if (lfun.hide) return pfLeave(); rustle(); lfun.quiet = lfun.t + 7.5; toast(PF_NOTES[s.k % PF_NOTES.length], 7); };

// ================= 出口：模様のずれた床 =================
const pfThinAt = () => { const w = levelfun; return scene === 'levelfun' && w && lfun && !lfun.busy && !lfun.hide && w.thin.find(e => Math.hypot(e.x - cam.x, e.y - cam.y) < .62) || null; };
function pfThin(dt, L, w) {
  let e = null, m = 9; for (const q of w.thin) { const d = Math.hypot(q.x - cam.x, q.y - cam.y); if (d < m) { m = d; e = q; } } if (!e) { L.stomp = 0; return; }
  if ((L.thinT -= dt) < 0) { L.thinT = 1.6 + Math.random() * 1.4; const v = (1 - m / 9) ** 2; noiseHit(.12, 'highpass', 3200, 2, .05 * v, .002); if (actx) { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.frequency.value = 58; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1 * v, t + .4); g.gain.linearRampToValueAtTime(0, t + 1.5); o.connect(g); g.connect(soundFrom(Math.atan2(e.y - cam.y, e.x - cam.x), 400, 2)); o.start(t); o.stop(t + 1.6); } }
  if (m > 1.4) L.stomp = 0; if (m < 3.2 && pfClear(cam.x, cam.y, e.x, e.y)) pfSay('thin', 'じゅうたんの道が、そこだけ、ずれている。……すきまから、暗い下が見える。', 5);
}
FLOOR_USE.push({ label: () => pfThinAt() ? '[E] ずれた床を踏みつける' : '', use: () => {
  const L = lfun, w = levelfun, e = pfThinAt(); if (!e || L.stT > L.t) return; L.stT = L.t + .55; L.stomp++; noiseHit(.22, 'lowpass', 150, 1, .75, .003); noiseHit(.3, 'bandpass', 900 + L.stomp * 200, 3, .16, .01); doGlitch(.12 + L.stomp * .05);
  for (const g of L.goers) if (!L.hunt && g.d < 24) { g.st = 'roam'; g.F = L.flow; g.t = 9; }       // 音のするほうへ、歩いてくる
  if (L.stomp < 5) { toast(['床が、たわんだ。', '足が、床にめりこむ。……音が、大きすぎる。', '床の模様が、ちらついた。もう少しだ。', '足もとの色が、消えかけている。'][L.stomp - 1], 1.8); return; }
  L.busy = true; state = 'transition'; setPrompt(''); toast('床が、消えた。……笑い声が、頭の上へ遠ざかっていく。', 4); noiseHit(1.4, 'lowpass', 300, 1, .6, .02); doGlitch(1); staticBurst(.6, .22); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.x += (e.x - cam.x) * Math.min(1, dt * 6); cam.y += (e.y - cam.y) * Math.min(1, dt * 6); cam.h = Math.max(.03, h0 - t * t * 1.5); cam.pitch = -Math.min(60, t * 70); }; fadeTo(1, .9);
  pfLater(L, 1900, () => { pfClean(); l20Gate(e.to, '床を踏み抜いて、外れ落ちた。', () => { if (!pfOn(L)) return; L.busy = false; L.stomp = 0; state = 'game'; fadeTo(0, 1); }, e.to === 'Level 1' ? 'pit' : 'lfun'); });
} });

function pfDead(L, text) {
  if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1); staticBurst(.7, .28); noiseHit(.8, 'lowpass', 160, 1, .7, .01); for (const g of L.goers) pfLaugh(Math.atan2(g.y - cam.y, g.x - cam.x), .16); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.max(.1, h0 - t * .35); }; fadeTo(1, 1.2);
  pfLater(L, 2000, () => { pfClean(); unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? (forcedSeed = levelfun.seed, enterLevelfun('rewind')) : backToTitle()); });
}
function pfClean() { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; }

// ================= 入口 =================
// Level 1：明かりのもれる、割れた床
FLOOR_USE.push({ label: () => { const f = scene === 'level1' && level1 && level1.funF; return f && Math.hypot(f.x - cam.x, f.y - cam.y) < .75 ? '[E] 明かりのもれる床を踏みつける' : ''; }, use: () => {
  const w = level1, f = w.funF; state = 'transition'; setPrompt(''); noiseHit(.3, 'lowpass', 160, 1, .8, .003); noiseHit(.5, 'bandpass', 1400, 2, .25, .01); toast('コンクリートの床が、紙のように破れた。', 3); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; if (t < .5) return; const k = t - .5; cam.x += (f.x - cam.x) * Math.min(1, dt * 6); cam.y += (f.y - cam.y) * Math.min(1, dt * 6); cam.h = Math.max(.02, h0 - k * k * 1.8); }; setTimeout(() => fadeTo(1, .5), 750); setTimeout(() => { if (scene === 'level1' && world === w) { animFn = null; fallSound(); } }, 1300); setTimeout(() => { if (scene === 'level1' && world === w) enterLevelfun('l1'); }, 2500);
} });
// 近くでは、床の下から童謡が聞こえる（main.js から毎フレーム）
let pfNear1 = { i: 0, t: 0 };
function pfNear(dt) {
  if (state !== 'game') return; const f = scene === 'level1' ? level1 && level1.funF : scene === 'level7' ? level7 && level7.duckF : null; if (!f) return; const d = Math.hypot(f.x - cam.x, f.y - cam.y); if (d > 9 || (pfNear1.t -= dt) > 0) return;
  if (scene === 'level7') { pfNear1.t = 5 + Math.random() * 5; if (d < 6) pfQuack(Math.atan2(f.y - cam.y, f.x - cam.x), .05 * (1 - d / 7)); return; }
  const Q = PF_TUNES[0], [n, b] = Q[pfNear1.i++ % Q.length]; if (pfNear1.i % Q.length === 1) cap('床の下の童謡', Math.atan2(f.y - cam.y, f.x - cam.x)); pfNear1.t = b * .5; pfNote(n - 12, Math.atan2(f.y - cam.y, f.x - cam.x), .07 * (1 - d / 9.5) ** 1.5, 420);
  if (d < 4 && !w1Said.has(level1)) { w1Said.add(level1); toast('床のひびから、黄色い明かりがもれている。……下で、音楽が鳴っている。', 4.5); }
}
const w1Said = new WeakSet();
// Level 7：黄色いゴムのアヒル。3 回話しかけると、返事をする
function pfQuack(ang, v) { if (!actx) return; const out = soundFrom(ang, 2600, 1), t = actx.currentTime; cap('ゴムのアヒルの鳴る音', ang); for (const [o, f] of [[0, 900], [.13, 700]]) { const s = actx.createOscillator(), g = actx.createGain(); s.type = 'triangle'; s.frequency.setValueAtTime(f, t + o); s.frequency.exponentialRampToValueAtTime(f * 1.5, t + o + .05); s.frequency.exponentialRampToValueAtTime(f * .8, t + o + .11); g.gain.setValueAtTime(0, t + o); g.gain.linearRampToValueAtTime(v, t + o + .01); g.gain.exponentialRampToValueAtTime(.0004, t + o + .12); s.connect(g); g.connect(out); s.start(t + o); s.stop(t + o + .14); } }
SPRITE_LABEL.funduck = '[E] 黄色いアヒルに話しかける';
SPRITE_USE.funduck = () => {
  const w = level7, d = w.duckF, n = d.n = (d.n || 0) + 1; d.talk = true; pfQuack(Math.atan2(d.y - cam.y, d.x - cam.x), .16); if (n < 3) { toast(['ゴムのアヒルだ。声をかけると、ゆっくりと、こちらへ向きを変えた。', '「……ひとり？」　そう聞こえた。アヒルの口は、動いていない。'][n - 1], 4.5); return; }
  state = 'transition'; setPrompt(''); toast('「パーティーに、おいでよ」　……アヒルの目が、=) の形に、ゆがんだ。', 4.5); setTimeout(() => { if (scene === 'level7' && world === w) { doGlitch(.8); fadeTo(1, 1.8, '#f2c83a'); [0, 4, 7, 12].forEach((k, i) => setTimeout(() => pfNote(k, cam.a, .06, 2400), i * 170)); } }, 1900); setTimeout(() => { if (scene === 'level7' && world === w) enterLevelfun('l7'); }, 4100);
};
