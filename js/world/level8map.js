// ---------- Level 8（The Cave System：洞窟網）の地形 ----------
// ・石灰岩の中に、どこまでも洞窟が続く。壁のマスではなく、床と天井の起伏（w.cave）で形を作る（描画は render/cave.js）
// ・16 マスおきの広間を、曲がりくねった通路でつなぐ
// ・双曲空間：通路の途中 2 組が、まったく別の場所の通路とつながっている（同じ形の曲がり角どうしを継ぎ目なく入れ替える）。
//   岩のむらは 16 マスごとに繰り返すので、16 の倍数だけ離れた曲がり角は寸分たがわず同じ形になる
// ・特別な広間：液体酸素の泉 / 酸の川 / タールの地底湖 / アーモンドウォーターの鍾乳石群 / 冠水した所（Level 7）
//   端の広間から：明るい「出口」（Level 10）/ コンクリートの通路（Level 9）
const T_L7DRY = 69;             // Level 7 の洞窟にある、水の無い横穴（Level 8 へ）
const L8_N = 5, L8_GAP = 16, L8_RES = 12;

// 出口や名所に、危ない液体へ入らずに歩いて行けない形になったら作り直す（種が同じなら結果も同じ）
function buildLevel8(seed) {
  let w = null;
  for (let t = 0; t < 8; t++) { w = l8Carve((seed + t * 7919) >>> 0); if (l8AllReach(w)) break; }
  return w;
}
function l8AllReach(w) {
  const G = .2, N = Math.round(w.MW / G), seen = new Uint8Array(N * N), st = [], c = w.cave;
  const push = (x, y) => {
    const i = Math.floor(y / G) * N + Math.floor(x / G);
    if (seen[i]) return;
    seen[i] = 1;
    if (blockedMap(w, x, y) || l8Blocked(w, x, y)) return;
    if (c.liq[caveIdx(c, x, y)] > 1 && caveAt(c, c.hf, x, y) < LIQ_LEVEL - .02) return;
    seen[i] = 2; st.push([x, y]);
  };
  push(w.spawn.x, w.spawn.y);
  while (st.length) {
    const [x, y] = st.pop();
    push(x + G, y); push(x - G, y); push(x, y + G); push(x, y - G);
    for (const p of w.portals) { if (Math.hypot(x - p.ax, y - p.ay) < .3) push(x + p.bx - p.ax, y + p.by - p.ay); if (Math.hypot(x - p.bx, y - p.by) < .3) push(x + p.ax - p.bx, y + p.ay - p.by); }
  }
  const near = (o, r) => { for (let y = o.y - r; y <= o.y + r; y += G) for (let x = o.x - r; x <= o.x + r; x += G) if (Math.hypot(x - o.x, y - o.y) <= r && seen[Math.floor(y / G) * N + Math.floor(x / G)] === 2) return true; return false; };
  return near(w.exitEnd, .8) && near(w.conEnd, .8) && near(w.water, 1.2) && near(w.almond, 2) && w.nodes.every(o => near(o, o.r)) && w.bags.every(b => near(b, .75));
}

function l8Carve(seed) {
  const R = mulberry32(seed), RES = L8_RES, MW = L8_N * L8_GAP, MH = MW, GW = MW * RES, GH = GW, n = GW * GH, P = L8_GAP * RES;
  const rr = (a, b) => a + R() * (b - a);
  // ---- 16 マスで繰り返す岩のむら ----
  const wave = (lo, hi, cnt) => {
    const cs = [], t = new Float32Array(P * P); let mx = 0;
    for (let k = 0; k < cnt; k++) { const f = () => Math.round(rr(lo, hi)) * (R() < .5 ? -1 : 1); cs.push([f(), f(), R() * 6.28, 1 / Math.sqrt(1 + k)]); }
    for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
      let v = 0; for (const [a, b, p, k] of cs) v += Math.sin((x * a + y * b) / P * 6.2832 + p) * k;
      t[y * P + x] = v; mx = Math.max(mx, Math.abs(v));
    }
    for (let i = 0; i < t.length; i++) t[i] /= mx;
    return t;
  };
  const big = wave(1, 7, 8), mid = wave(8, 22, 9), fine = wave(22, 52, 9), rope = wave(3, 9, 6);

  // ---- 広間と通路のつながり ----
  const N = L8_N, nodes = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) nodes.push({ i, j, id: j * N + i, x: 8 + i * L8_GAP + rr(-1, 1), y: 8 + j * L8_GAP + rr(-1, 1), r: rr(1.6, 2.7), top: rr(1, 1.7), kind: '' });
  const all = [];
  for (const a of nodes) { if (a.i < N - 1) all.push({ a, b: nodes[a.id + 1], hz: true }); if (a.j < N - 1) all.push({ a, b: nodes[a.id + N], hz: false }); }
  const shuffle = l => { for (let k = l.length - 1; k > 0; k--) { const q = (R() * (k + 1)) | 0; [l[k], l[q]] = [l[q], l[k]]; } return l; };
  const root = nodes.map((_, i) => i), find = i => root[i] === i ? i : (root[i] = find(root[i]));
  const edges = [];
  for (const e of shuffle(all.slice())) { const p = find(e.a.id), q = find(e.b.id); if (p !== q) { root[p] = q; edges.push(e); } else if (R() < .42) edges.push(e); }
  // 入れ替えたあとのつながりで、start からの歩数
  const walk = (es, start) => {
    const adj = nodes.map(() => []), d = nodes.map(() => -1), qu = [start]; d[start] = 0;
    for (const e of es) { const b = e.swap ? e.swap.b : e.b; adj[e.a.id].push(b.id); adj[b.id].push(e.a.id); }
    for (let k = 0; k < qu.length; k++) for (const o of adj[qu[k]]) if (d[o] < 0) { d[o] = d[qu[k]] + 1; qu.push(o); }
    return d;
  };
  const portals = [];
  const hz = shuffle(edges.filter(e => e.hz));
  for (const e of hz) for (const g of hz) {
    if (portals.length >= 2 || e === g || e.swap || g.swap || Math.abs(e.a.j - g.a.j) < 2) continue;
    e.swap = g; g.swap = e;
    if (walk(edges, 0).some(v => v < 0)) { e.swap = g.swap = null; continue; }
    portals.push({ e, g, ax: (e.a.i + 1) * L8_GAP, ay: 8 + e.a.j * L8_GAP, bx: (g.a.i + 1) * L8_GAP, by: 8 + g.a.j * L8_GAP });
  }
  // ---- 特別な広間を決める ----
  const border = shuffle(nodes.filter(o => o.i === 0 || o.j === 0 || o.i === N - 1 || o.j === N - 1));
  const exitN = border[0]; exitN.kind = 'exit';
  const conN = border.slice(1).sort((p, q) => Math.hypot(q.i - exitN.i, q.j - exitN.j) - Math.hypot(p.i - exitN.i, p.j - exitN.j))[0]; conN.kind = 'concrete';
  const dEx = walk(edges, exitN.id), dCo = walk(edges, conN.id);
  const start = nodes.filter(o => !o.kind).sort((p, q) => Math.min(dEx[q.id], dCo[q.id]) - Math.min(dEx[p.id], dCo[p.id]))[0]; start.kind = 'start';
  const rest = shuffle(nodes.filter(o => !o.kind));
  ['water', 'oxygen', 'acid', 'tar', 'almond'].forEach((k, q) => { const o = rest[q]; o.kind = k; o.x = 8 + o.i * L8_GAP; o.y = 8 + o.j * L8_GAP; o.r = k === 'oxygen' ? 2.7 : 3.5; o.top = rr(1.4, 1.9); });
  if (start.r < 2) start.r = 2;

  // ---- 掘る：各点で「穴の中心からの近さ q（0 中心・1 壁）」と「天井の高さ」を集める ----
  const Q = new Float32Array(n).fill(9), sw = new Float32Array(n), st = new Float32Array(n);
  const dig = (cx, cy, r, top) => {
    const R2 = r * 1.5, x0 = Math.max(0, ((cx - R2) * RES) | 0), x1 = Math.min(GW - 1, ((cx + R2) * RES) | 0), y0 = Math.max(0, ((cy - R2) * RES) | 0), y1 = Math.min(GH - 1, ((cy + R2) * RES) | 0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const q = Math.hypot((x + .5) / RES - cx, (y + .5) / RES - cy) / r, i = y * GW + x;
      if (q > 1.5) continue;
      if (q < Q[i]) Q[i] = q;
      const k = Math.pow(1.55 - q, 5); sw[i] += k; st[i] += k * top;
    }
  };
  const line = (pts, rFn, topFn) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [xa, ya] = pts[k], [xb, yb] = pts[k + 1], m = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) / .2));
      for (let s = 0; s < m; s++) { const u = (k + s / m) / (pts.length - 1); dig(xa + (xb - xa) * s / m, ya + (yb - ya) * s / m, rFn(u), topFn(u)); }
    }
  };
  for (const o of nodes) {
    dig(o.x, o.y, o.r, o.top);
    if (!['water', 'oxygen', 'acid', 'tar', 'almond'].includes(o.kind)) for (let k = 0; k < 2; k++) { const a = R() * 6.28; dig(o.x + Math.cos(a) * o.r * .6, o.y + Math.sin(a) * o.r * .6, o.r * .7, o.top * rr(.7, 1)); }
  }
  const S8 = [[-3.4, 0], [-2.5, 1.2], [-1.1, 1.45], [0, 0], [1.1, -1.45], [2.5, -1.2], [3.4, 0]];
  const lanes = [];                                       // 通路の中心線（物を置くのに使う）
  for (const e of edges) {
    const { a, b } = e;
    if (e.swap) {
      const mx = (a.i + 1) * L8_GAP, my = 8 + a.j * L8_GAP, c = S8.map(([x, y]) => [mx + x, my + y]);
      line([[a.x, a.y], c[0]], () => .85, () => 1); line(c, () => .76, () => .98); line([c[6], [b.x, b.y]], () => .85, () => 1);
      continue;
    }
    const L = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, ph = R() * 6.28, am = rr(.8, 1.9) * (R() < .5 ? -1 : 1), fq = rr(3, 8), pts = [];
    for (let k = 0; k <= 26; k++) { const u = k / 26, o = am * Math.sin(Math.PI * u) * Math.sin(u * fq + ph); pts.push([a.x + ux * L * u - uy * o, a.y + uy * L * u + ux * o]); }
    const r0 = rr(.72, .95), p2 = R() * 6.28, low = R() < .35;
    line(pts, u => r0 + .14 * Math.sin(u * 14 + p2), u => 1.02 + .22 * Math.sin(u * 9 + p2) - (low ? .3 * Math.exp(-(((u - .5) / .1) ** 2)) : 0));
    lanes.push(pts);
  }
  // 端の広間から外へ延びる通路
  const outDir = o => o.i === 0 ? [-1, 0] : o.i === N - 1 ? [1, 0] : o.j === 0 ? [0, -1] : [0, 1];
  const eD = outDir(exitN), cD = outDir(conN), LEN = 6.2;
  const exitEnd = { x: exitN.x + eD[0] * LEN, y: exitN.y + eD[1] * LEN, dx: eD[0], dy: eD[1] };
  const conEnd = { x: conN.x + cD[0] * LEN, y: conN.y + cD[1] * LEN, dx: cD[0], dy: cD[1] };
  line([[exitN.x, exitN.y], [exitEnd.x, exitEnd.y]], u => .85 + u * .25, u => 1.05 + u * .2);
  // 酸の川：広間を横切り、両側の低い穴へ流れていく
  const at = k => nodes.find(o => o.kind === k), acid = at('acid'), river = [];
  for (let k = -24; k <= 24; k++) river.push([acid.x + k * .2 + .0, acid.y + Math.sin(k * .22) * .45 + k * .06]);
  line([river[0], river[8]], () => .6, () => .5); line([river[40], river[48]], () => .6, () => .5);

  // ---- 高さにする ----
  const hf = new Float32Array(n), hc = new Float32Array(n), liq = new Uint8Array(n), mat = new Uint8Array(n), tint = new Int8Array(n);
  const Zm = .44;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x, p = (y % P) * P + x % P;
    tint[i] = (big[p] * .6 + mid[p] * .4) * 127;
    if (Q[i] > 2) { hf[i] = 1.2; hc[i] = -.4; continue; }
    const q = Math.max(0, Q[i] + big[p] * .1 + mid[p] * .11 + fine[p] * .035), top = st[i] / sw[i];
    const S = Math.sqrt(Math.max(0, 1 - q * q)), e = Math.max(0, Math.min(1, (q - .42) / .58));
    // 溶岩のしわのように、うねった筋（写真の床の縄目）
    const rp = 1 - Math.abs(Math.sin(rope[p] * 9 + mid[p] * 1.2));
    hf[i] = Zm * e * e * (3 - 2 * e) + big[p] * .024 + mid[p] * .028 + fine[p] * .02 + rp * rp * .05;
    hc[i] = Zm + (top - Zm) * S + (mid[p] * .09 + fine[p] * .05 + big[p] * .06) * S;
    if (q > 1) { hf[i] += (q - 1) * 1.4; hc[i] -= (q - 1) * 1.4; }
  }
  const brush = (cx, cy, r, fn) => {
    for (let y = Math.max(0, ((cy - r) * RES) | 0); y <= Math.min(GH - 1, (cy + r) * RES); y++) for (let x = Math.max(0, ((cx - r) * RES) | 0); x <= Math.min(GW - 1, (cx + r) * RES); x++) {
      const d = Math.hypot((x + .5) / RES - cx, (y + .5) / RES - cy) / r;
      if (d < 1) fn(y * GW + x, d);
    }
  };
  // 液体のたまり
  const pool = (cx, cy, r, depth, kind) => { brush(cx, cy, r, (i, d) => { const k = Math.min(1, (1 - d) * 2.2); hf[i] = Math.min(hf[i], hf[i] * (1 - k) - depth * k * k * (3 - 2 * k)); }); brush(cx, cy, r + .4, i => { liq[i] = kind; }); };
  const water = at('water'), oxy = at('oxygen'), tar = at('tar'), almond = at('almond');
  pool(water.x, water.y, 2.7, .5, 1);
  pool(oxy.x, oxy.y, 1.15, .3, 2);
  pool(tar.x, tar.y, 2.25, .34, 4);
  for (const [x, y] of river) { brush(x, y, .62, (i, d) => { const k = Math.min(1, (1 - d) * 2); hf[i] = Math.min(hf[i], .03 - .21 * k); }); brush(x, y, .85, i => { liq[i] = 3; }); }
  // 川の飛び石
  const stones = [[-.36, .06], [.02, -.05], [.38, .05]].map(([v, u]) => [acid.x + u, acid.y + v]);
  for (const [x, y] of stones) brush(x, y, .27, (i, d) => { hf[i] = Math.max(hf[i], .015 - Math.max(0, d - .72) * .9); });

  // ---- 鍾乳石（天井から）と石筍（床から） ----
  const icicle = (x, y, len, r) => brush(x, y, r, (i, d) => { hc[i] -= len * Math.pow(1 - d, 1.7); });
  const stal = (x, y, len, r) => brush(x, y, r, (i, d) => { if (!liq[i]) hf[i] += len * Math.pow(1 - d, 1.5); });
  for (const o of nodes) {
    const many = o.kind === 'almond', cnt = many ? 46 : 5 + ((R() * 9) | 0);
    for (let k = 0; k < cnt; k++) {
      const a = R() * 6.28, d = Math.sqrt(R()) * o.r * .85, x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d;
      icicle(x, y, many ? rr(.3, .85) : rr(.15, .6), rr(.13, .32));
      if (R() < .3 && d > o.r * .5 && o.kind !== 'exit' && o.kind !== 'concrete') stal(x, y, rr(.1, .45), rr(.16, .32));
    }
    if (many) brush(o.x, o.y, o.r + .8, i => { mat[i] = 2; });
  }
  for (const pts of lanes) for (let k = 3; k < 24; k++) if (R() < .4) { const [x, y] = pts[k], a = R() * 6.28; icicle(x + Math.cos(a) * .5, y + Math.sin(a) * .5, rr(.08, .3), rr(.1, .2)); }
  // アーモンドウォーターの小さな水たまり（鍾乳石群の下）
  const drip = { x: almond.x + .8, y: almond.y + .3 };
  pool(drip.x, drip.y, .55, .2, 1);

  // ---- コンクリートの通路：四角く、まっすぐ ----
  {
    const s0 = conN.r * .72, HW = .5;
    for (let y = Math.max(0, ((conN.y - LEN - 1) * RES) | 0); y < Math.min(GH, (conN.y + LEN + 1) * RES); y++) for (let x = Math.max(0, ((conN.x - LEN - 1) * RES) | 0); x < Math.min(GW, (conN.x + LEN + 1) * RES); x++) {
      const dx = (x + .5) / RES - conN.x, dy = (y + .5) / RES - conN.y, al = dx * cD[0] + dy * cD[1], ac = Math.abs(dx * cD[1] - dy * cD[0]), i = y * GW + x;
      if (al < s0 || al > LEN + .7 || ac > HW + .4) continue;
      const inHall = Q[i] < 1 && al < conN.r;
      if (ac < HW && al < LEN + .3) { hf[i] = 0; hc[i] = Math.max(.95, inHall ? hc[i] : 0); mat[i] = 1; }
      else if (!inHall) { hf[i] = Math.max(hf[i], .48); hc[i] = Math.min(hc[i], .47); mat[i] = 1; }
    }
  }

  // ---- 立てる所だけを空いたマスにする（ほかの処理は、壁かどうかだけを見る） ----
  const map = new Uint8Array(MW * MH).fill(T_WALL);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x;
    if (hf[i] > .36 || hc[i] - hf[i] < .5) continue;
    const X = (x + .5) / RES, Y = (y + .5) / RES;
    for (const [ox, oy] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32], [0, 0]]) { const mx = (X + ox) | 0, my = (Y + oy) | 0; if (mx > 0 && my > 0 && mx < MW - 1 && my < MH - 1) map[my * MW + mx] = 0; }
  }
  const w = createWorld({
    name: 'level8', MW, MH, map, rand: R, LR: 2, fogK: .055, eye: .47, fog: [3, 4, 4], ambient: .1, damp: 0, lightRadius: 1, lightPower: 0, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l8RockTex, l8RockTex, l8RockTex], floor: l8RockTex, floors: [l8RockTex], ceil: [l8RockTex, l8RockTex], light: l8RockTex, deadLight: l8RockTex, doors: {}, cave: [l8RockTex, l8ConcreteTex, l8FlowTex] },
    panelFn: () => 0,
  });
  w.cave = { RES, GW, GH, hf, hc, liq, mat, tint };
  // 明るさ：ほとんど真っ暗。「出口」の光と、コンクリートの通路の非常灯、青白い泉のまわりだけ少し見える
  for (let j = 0; j < w.LH; j++) for (let i = 0; i < w.LW; i++) {
    const x = (i + .5) / w.LR, y = (j + .5) / w.LR, D = (o, m) => { const d = Math.hypot(x - o.x, y - o.y); return d < m ? d : 1e9; };
    w.lmap[j * w.LW + i] = w.fmap[j * w.LW + i] = .1 + 7 * Math.exp(-D(exitEnd, 9) * .8) + .9 * Math.exp(-D({ x: conN.x + cD[0] * 4, y: conN.y + cD[1] * 4 }, 6) * .8) + .4 * Math.exp(-D(oxy, 5) * .7) + .12 * Math.exp(-D(acid, 5) * .5);
  }
  // ---- 置いてある物：先に来た誰かの鞄（箱で作る） ----
  const boxes = [], bags = [], B = (x0, y0, x1, y1, z0, z1, o) => boxes.push(Object.assign({ x0, y0, x1, y1, z0, z1 }, o));
  w.boxes = boxes; w.sprites = [];
  const bagAt = o => {
    for (let t = 0; t < 60; t++) {
      const a = R() * 6.28, d = o.r * rr(.3, .6), x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d;
      if (l8Blocked(w, x, y) || liq[caveIdx(w.cave, x, y)]) continue;
      const z = caveAt(w.cave, hf, x, y) - .02;
      B(x - .1, y - .07, x + .1, y + .07, z, z + .2, { col: [96, 74, 44] }); B(x - .085, y - .1, x + .085, y - .07, z + .02, z + .11, { col: [78, 60, 36] });
      B(x - .11, y - .075, x + .11, y + .075, z + .2, z + .235, { col: [70, 54, 34] }); B(x - .02, y - .105, x + .02, y - .1, z + .1, z + .13, { col: [170, 160, 130] });
      bags.push({ x, y, note: bags.length, open: false });
      return;
    }
  };
  bagAt(start); shuffle(nodes.filter(o => !o.kind)).slice(0, 5).forEach(bagAt);
  // コンクリートの通路の非常灯
  const lx = conN.x + cD[0] * 4, ly = conN.y + cD[1] * 4;
  B(lx - .1, ly - .1, lx + .1, ly + .1, .92, .96, { col: [255, 226, 170], emit: 1 });
  Object.assign(w, { nodes, edges, portals, exitEnd, conEnd, start, bags, oxy, acid, tar, almond, water, drip, river, stones });
  w.blockFn = (x, y) => l8Blocked(w, x, y);
  // 着く場所：出口から遠い広間の、平らな所
  let sp = null;
  for (let t = 0; t < 400 && !sp; t++) { const a = R() * 6.28, d = start.r * .6 * R(), x = start.x + Math.cos(a) * d, y = start.y + Math.sin(a) * d; if (!l8Blocked(w, x, y) && !blockedMap(w, x, y)) sp = { x, y, a: R() * 6.28 }; }
  w.spawn = sp || { x: start.x, y: start.y, a: 0 };
  return w;
}
const blockedMap = (w, x, y) => [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]].some(([a, b]) => solidIn(w, x + a, y + b));
// そこに立てないか：岩が高く盛り上がっている / 天井が低すぎる
function l8Blocked(w, x, y) {
  const c = w.cave;
  for (let k = 0; k < 9; k++) {
    const a = k * Math.PI / 4, r = k === 8 ? 0 : .15, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, f = caveAt(c, c.hf, X, Y);
    if (f > .34 || caveAt(c, c.hc, X, Y) - Math.max(f, -.2) < .46) return true;
  }
  return false;
}
