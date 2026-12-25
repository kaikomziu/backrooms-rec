// ---------- Level 421（Plastic Mariana）の地形と、入口のボールプール ----------
// ・海に端は無い。区画ごとに、番号から「同じ色のボールの塊」と「だれかの懐中電灯」の場所を決める（同じ seed なら同じ）
// ・塊に近づくほど、その色のボールが増えていく。これが、暗い海でただ 1 つの道しるべ
const J421 = { C: 6000, G: 14, TG: 9, EYE: .15, NEAR: 6 };        // C：着く所 / G・TG：塊と懐中電灯の区画の大きさ / EYE：ボールの面から目までの高さ / NEAR：色が混ざりはじめる距離
const J421TO = { far: 'Level 729', masses: [{ c: 2, to: 'Level 0' }, { c: 0, to: 'Level 3' }] };
// 面の高さ：ゆるいうねりと、塊の盛り上がり
function jbZ(w, x, y) { let z = .03 * Math.sin(x * .83 + w.p1) * Math.sin(y * .71 + w.p2) + .012 * Math.sin(x * 2.3 + y * 1.6 + w.p1); for (const m of w.near) { const d2 = (x - m.x) ** 2 + (y - m.y) ** 2; if (d2 < 3) z += .11 * Math.exp(-d2 * 1.5); } return z; }
// ボールの色：ふだんは 5 色。塊の近くでは、その色が増える
function jbPick(w, h, x, y) {
  for (const m of w.near) { const a = x - m.x, b = y - m.y, d2 = a * a + b * b; if (d2 > 36) continue; const d = Math.sqrt(d2), p = d < 1.05 ? 1 : .85 * ((J421.NEAR - d) / (J421.NEAR - 1.05)) ** 1.7; if ((h >>> 12 & 1023) / 1023 <= p) return m.c; } return (h >>> 5) % 5;
}
function buildLevel421(seed) {
  const R = mulberry32(seed + 421), M = J421.C * 2;
  const w = { name: 'level421', open: true, field: true, balls: true, noCeil: true, MW: M, MH: M, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .3, eye: J421.EYE, fog: [0, 0, 0], tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, sd: seed % 100000, boxes: [], sprites: [], sampleFn: () => .1, t: 0, p1: R() * 6, p2: R() * 6, near: [], torches: [], fx: [], hands: [], jig: 0, bow: 0, bx: 1, by: 0, taken: new Set(), fall: null };
  w.spawn = { x: J421.C, y: J421.C, a: 0 }; const all = w.massAt = (a, b) => {
    const h = jbHash(a * 3 + w.sd, b * 5 - w.sd), x = (a + .5 + ((h & 255) / 255 - .5) * .5) * J421.G, y = (b + .5 + ((h >>> 8 & 255) / 255 - .5) * .5) * J421.G, k = a + b & 1, one = l20Has(J421TO.far), q = J421TO.masses[k]; return Math.hypot(x - J421.C, y - J421.C) < 6.5 ? null : { x, y, c: one ? [1, 3, 4][(h >>> 16) % 3] : q.c, to: one ? J421TO.far : q.to };
  };
  w.torchAt = (a, b) => { const h = jbHash(a * 7 - w.sd, b * 11 + w.sd), id = a + ',' + b; if ((h >>> 20 & 7) > 4 || w.taken.has(id)) return null; return { id, x: (a + .2 + (h & 255) / 425) * J421.TG, y: (b + .2 + (h >>> 8 & 255) / 425) * J421.TG, a: (h >>> 16 & 63) / 10, k: 1, col: [[150, 34, 30], [40, 44, 48], [196, 150, 30]][(h >>> 23) % 3] }; };
  // 着いた所の近くに、必ず 1 本。いちばん近い塊の方を向いて浮いている
  let best = null; const g = Math.floor(J421.C / J421.G); for (let b = g - 2; b <= g + 2; b++) for (let a = g - 2; a <= g + 2; a++) { const m = all(a, b); if (m && (!best || Math.hypot(m.x - J421.C, m.y - J421.C) < best.d)) best = { ...m, d: Math.hypot(m.x - J421.C, m.y - J421.C) }; }
  w.first = best; const q = Math.atan2(best.y - J421.C, best.x - J421.C); w.spawn.a = q - .55; w.gift = { id: 'gift', x: J421.C + Math.cos(q) * 2.6, y: J421.C + Math.sin(q) * 2.6, a: q, k: 1, col: [150, 34, 30] };
  p421Near(w, w.spawn.x, w.spawn.y); return w;
}
// カメラのまわりの塊と懐中電灯を選び直す
function p421Near(w, x, y) {
  w.nx = x; w.ny = y; w.near = []; w.torches = []; const a0 = Math.floor(x / J421.G), b0 = Math.floor(y / J421.G), c0 = Math.floor(x / J421.TG), d0 = Math.floor(y / J421.TG); for (let b = b0 - 1; b <= b0 + 1; b++) for (let a = a0 - 1; a <= a0 + 1; a++) { const m = w.massAt(a, b); if (m && Math.hypot(m.x - x, m.y - y) < 13) w.near.push(m); }
  for (let b = d0 - 2; b <= d0 + 2; b++) for (let a = c0 - 2; a <= c0 + 2; a++) { const t = w.torchAt(a, b); if (t && Math.hypot(t.x - J421.C, t.y - J421.C) > 5) w.torches.push(t); } if (!w.taken.has('gift')) w.torches.push(w.gift);
}

// ================= 入口：Level 0 の広間と、Level 3 の通路のくぼみ =================
const p421Pit = (w, x0, y0, x1, y1, z, loose) => { const p = { x0, y0, x1, y1, z, loose }; (w.jbPits = w.jbPits || []).push(p); return p; };
// 低い囲い（布を張った、やわらかい縁）。sides：'x-' などの辺
function p421Rim(B, tex, p, h, t, sides) { const { x0, y0, x1, y1 } = p, C = [[196, 52, 44], [44, 92, 190], [220, 176, 44], [58, 150, 78]], E = { 'y-': [x0 - t, y0 - t, x1 + t, y0], 'y+': [x0 - t, y1, x1 + t, y1 + t], 'x-': [x0 - t, y0, x0, y1], 'x+': [x1, y0, x1 + t, y1] }; sides.forEach((s, k) => { const [a, b, c, d] = E[s]; B.box([a, b, 0], [c, d, h], tex, C[k % 4]); }); }
function p421Put0(w, seed, o) {
  if (!l20Key('Level 421')) return; const R = mulberry32((seed ^ 0x0421) >>> 0), { MW } = w, c = [];
  for (const i of o.cells) { const x = i % MW, y = (i / MW) | 0, d = w.reach[i], far = (p, m) => !p || Math.hypot((p.cx ?? p.x) - x - .5, (p.cy ?? p.y) - y - .5) > m; if (d < 9 || d > 34 || w.floor[i] || w.map[i] || o.free8(x, y) < 9 || !o.clear(x, y, 4) || w.props.some(p => Math.hypot(p.x - x - .5, p.y - y - .5) < 3) || w.weak.some(p => Math.hypot(p.x - x, p.y - y) < 4) || ![w.station, w.win188, w.vent01, w.pails].every(p => far(p, 3.2))) continue; c.push(i); }
  if (!c.length) return; const i = c[R() * c.length | 0], X = i % MW + .5, Y = ((i / MW) | 0) + .5, B = l2Kit(w, []), T = l0Tex3(), r = .56, loose = []; for (let k = 0; k < 9; k++) { const a = R() * 6.28, q = .78 + R() * .5; loose.push([X + Math.cos(a) * q, Y + Math.sin(a) * q, R() * 5 | 0]); }
  const p = p421Pit(w, X - r, Y - r, X + r, Y + r, .17, loose); p421Rim(B, T.white, p, .19, .075, ['y-', 'x+', 'y+', 'x-']); w.parts.push({ x: X, y: Y, r: 1, far: 24, q: B.Q }); w.solids.push({ x0: X - r - .07, y0: Y - r - .07, x1: X + r + .07, y1: Y + r + .07 });
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) w.sprites.push({ x: X + a * .5, y: Y + b * .5, w: .3, h: .3, hidden: true, r: 0, tex: l61Smoke[0], use: 'jbpit', pit: p }); w.pit421 = { x: X, y: Y };
}
// Level 3：通路の脇の、1×2 マスのくぼみを 1 つ、ボールで埋める（独房と同じ作り。js/world/level3map.js から）
function p421Put3(o) {
  if (!l20Key('Level 421')) return null; const { map, MW, MH, edges, edgeCell, roomCell, busy, seed, DIRS, S, O, sx, sy } = o, R = mulberry32((seed ^ 0x3421) >>> 0), c = [];
  for (let y = 2; y < MH - 2; y++) for (let x = 2; x < MW - 2; x++) for (const [ix, iy] of DIRS) {
    const i = y * MW + x, p = (y - iy) * MW + x - ix; if (map[i] !== T_WALL || edgeCell[i] || roomCell[i] || busy[i] || map[p] !== 0 || !edgeCell[p]) continue; const k = (iy ? x - O : y - O) % S, dist = Math.hypot(x - sx, y - sy); if (k < 2 || k > 4 || dist < 9 || dist > 40 || x + ix * 2 < 0 || y + iy * 2 < 0 || x + ix * 2 >= MW || y + iy * 2 >= MH) continue;
    const at = (a, u) => (y + iy * u + ix * a) * MW + x + ix * u - iy * a, ring = [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, 1], [-1, 2], [0, 2], [1, 2]].map(([a, u]) => at(a, u)); if (ring.some(q => map[q] !== T_WALL || roomCell[q] || busy[q] || edgeCell[q])) continue; c.push({ i, i2: at(0, 1), ring, x: x + .5, y: y + .5, ix, iy, pit: true, e: edges.find(e => e.cells.includes(p)) });
  }
  const q = c.filter(q => q.e && q.e.open); if (!q.length) return null; const p = q[R() * q.length | 0]; map[p.i] = map[p.i2] = 0; for (const k of p.ring.concat(p.i)) busy[k] = 1; p.e.fixed = true; return p;      // この通路は、組み変わっても閉じない
}
function p421Fit3(w, c) {
  const a = c.x - c.ix * .42, b = c.y - c.iy * .42, x2 = c.x + c.ix * 1.5, y2 = c.y + c.iy * 1.5, sd = .5, loose = []; for (let k = 0; k < 5; k++) { const s = (l2Hash(k, 4, 21) - .5) * .8, u = -.62 - l2Hash(k, 9, 21) * .3; loose.push([c.x + c.ix * u + c.iy * s, c.y + c.iy * u + c.ix * s, k]); }
  const p = p421Pit(w, Math.min(a, x2) - (c.iy ? sd : 0), Math.min(b, y2) - (c.ix ? sd : 0), Math.max(a, x2) + (c.iy ? sd : 0), Math.max(b, y2) + (c.ix ? sd : 0), .19, loose); c.p = p; w.pit421 = { x: c.x - c.ix * .5, y: c.y - c.iy * .5 }; return p;
}
function p421Cell3(w, c) { const T = esTex(), B = l2Kit(w, esLamps(w, c.x, c.y, 3)), s = c.ix > 0 ? 'x-' : c.ix < 0 ? 'x+' : c.iy > 0 ? 'y-' : 'y+'; p421Rim(B, T.white, c.p, .21, .075, [s]); esLamp(B, T, c.x + c.ix * .3, c.y + c.iy * .3, true); return { q: B.Q, fine: [] }; }
