// ---------- Level 8（The Cave System：洞窟網）の地形 ----------
// ・石灰岩の中に、どこまでも洞窟が続く。壁のマスではなく、床と天井の起伏（w.cave）で形を作る（描画は render/cave.js）
// ・16 マスおきの広間を、曲がりくねった通路でつなぐ。広間は 5 種類（丸天井・崩落・石柱・低い広間・割れ目）、通路は 4 種類（L8_LANE）
// ・壁は「床が切り立って、高い所で天井と出会う」形。目の高さに継ぎ目を作らないこと（床と天井を目の高さで閉じると、貝殻のように見える）
// ・双曲空間：通路の途中 2 組が、まったく別の場所の通路とつながっている（同じ形の曲がり角どうしを継ぎ目なく入れ替える）。
//   岩のむらは 16 マスごとに繰り返すので、16 の倍数だけ離れた曲がり角は寸分たがわず同じ形になる
// ・特別な広間：液体酸素の泉 / 酸の川 / タールの地底湖 / アーモンドウォーターの鍾乳石群 / 冠水した所（Level 7）
//   端の広間から：明るい「出口」（Level 10）/ コンクリートの通路（Level 9）
const T_L7DRY = 69;             // Level 7 の洞窟にある、水の無い横穴（Level 8 へ）
const L8_N = 5, L8_GAP = 16, L8_RES = 16;
// 通路の形：r 半分の幅 / top 天井の高さ / sig 壁が切り立っている割合（残りは丸い天井）
const L8_LANE = [
  { r: [.88, 1.08], top: [1.3, 1.7], sig: .6 },     // ふつうの通路
  { r: [.8, .9], top: [2.3, 3.3], sig: .8 },        // 峡谷：狭くて、天井がずっと上
  { r: [1.35, 1.7], top: [.86, .95], sig: .5 },     // 這い道：広くて低い
  { r: [1.15, 1.45], top: [1.7, 2.2], sig: .68 },   // 大きな横穴
];
// 広間の形：lobe 横に張り出すふくらみの数 / rock 崩れた岩 / col 石柱
const L8_HALL = {
  dome: { r: [2.5, 3.1], top: [2.8, 3.8], sig: .5, lobe: 2, rock: 3, col: 1 },
  fall: { r: [2.3, 2.9], top: [2, 2.7], sig: .75, lobe: 3, rock: 16, col: 0 },
  pillar: { r: [2.4, 3], top: [1.7, 2.3], sig: .6, lobe: 3, rock: 2, col: 7 },
  low: { r: [2.4, 3], top: [1.05, 1.25], sig: .55, lobe: 3, rock: 4, col: 3 },
  rift: { r: [1.3, 1.6], top: [3, 4], sig: .85, lobe: 2, rock: 5, col: 0 },
};
const L8_SPECIAL = ['water', 'oxygen', 'acid', 'tar', 'almond'];

// 出口や名所に、危ない液体へ入らずに歩いて行けない形になったら作り直す（種が同じなら結果も同じ）
function buildLevel8(seed) {
  let w = null, ok = null;                                // ok：歩いて行けるが、つなぎ目が少しずれている地図（ほかに無いときだけ使う）
  for (let t = 0; t < 12; t++) {
    w = l8Carve((seed + t * 7919) >>> 0);
    if (l8Seamless(w)) { if (l8AllReach(w)) return w; } else if (!ok && t > 7 && l8AllReach(w)) ok = w;
  }
  return ok || w;
}
// つなぎ目の曲がり角どうしが、寸分たがわず同じ形か（近くの通路やくぼみが掛かると、またいだ瞬間に景色が動く）
function l8Seamless(w) {
  const c = w.cave, m = 3.1 * c.RES | 0;
  return w.portals.every(p => {
    const a = caveIdx(c, p.ax, p.ay), b = caveIdx(c, p.bx, p.by);
    for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
      const i = a + y * c.GW + x, j = b + y * c.GW + x;
      if (c.hc[i] > c.hf[i] && (Math.abs(c.hf[i] - c.hf[j]) > .02 || Math.abs(c.hc[i] - c.hc[j]) > .02)) return false;
    }
    return true;
  });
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
  // （波を重ねると、通路にあばら骨のような等間隔の縞が出る。向きも間隔もそろわない、格子の乱数をなめらかにつないだもので作る）
  const sm = u => u * u * (3 - 2 * u);
  const wave = (...cells) => {
    const t = new Float32Array(P * P); let mx = 0;
    cells.forEach((g, q) => {
      const G = Float32Array.from({ length: g * g }, () => R() * 2 - 1), k = Math.pow(.6, q);
      for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
        const X = x * g / P, Y = y * g / P, a = X | 0, b = Y | 0, u = sm(X - a), v = sm(Y - b), a1 = (a + 1) % g, b1 = (b + 1) % g;
        const p = G[b * g + a] + (G[b * g + a1] - G[b * g + a]) * u, o = G[b1 * g + a] + (G[b1 * g + a1] - G[b1 * g + a]) * u;
        t[y * P + x] += (p + (o - p) * v) * k;
      }
    });
    for (const v of t) mx = Math.max(mx, Math.abs(v));
    for (let i = 0; i < t.length; i++) t[i] /= mx * .8;
    return t;
  };
  const big = wave(5, 9), mid = wave(15, 26), fine = wave(41, 73), soft = wave(4, 7), bed = wave(6, 11);

  // ---- 広間と通路のつながり ----
  const N = L8_N, nodes = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) nodes.push({ i, j, id: j * N + i, x: 8 + i * L8_GAP + rr(-1, 1), y: 8 + j * L8_GAP + rr(-1, 1), r: 2, top: 2, sig: .6, base: rr(-.35, .6), kind: '', shape: '' });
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
  L8_SPECIAL.forEach((k, q) => { const o = rest[q]; o.kind = k; o.x = 8 + o.i * L8_GAP; o.y = 8 + o.j * L8_GAP; });
  {
    const bag = [];
    for (const o of nodes) {
      const sp = L8_SPECIAL.includes(o.kind);
      if (!bag.length) bag.push(...shuffle(Object.keys(L8_HALL)));
      o.shape = sp || o.kind === 'start' || o.kind === 'exit' ? 'dome' : o.kind === 'concrete' ? 'fall' : bag.pop();
      // つなぎ目の曲がり角のとなりは、控えめな広間にする（張り出すと、つなぎ目の形がそろわなくなる）
      const by = edges.some(e => e.swap && (e.a === o || e.b === o));
      if (by && o.shape === 'rift') o.shape = 'dome';
      if (by) { o.x = 8 + o.i * L8_GAP; o.y = 8 + o.j * L8_GAP; }
      const h = L8_HALL[o.shape];
      o.r = sp ? 3.8 : rr(...h.r); o.top = sp ? rr(2.2, 3.2) : rr(...h.top); o.sig = h.sig;
      if (by && !sp) o.r = Math.min(o.r, 2.5);
      if (o.kind === 'exit' || o.kind === 'concrete') { o.x = 8 + o.i * L8_GAP; o.y = 8 + o.j * L8_GAP; }   // 外への通路が、地図の端を突き抜けないように
      if (o.kind) o.base = 0;                              // 液体の水面・コンクリートの床の高さは 0 で決まっている
    }
  }

  // ---- 掘る：各点で「壁までの距離 D（中は負）」と、まわりの天井の高さ・床の高さ・壁の割合を集める ----
  const D = new Float32Array(n).fill(9), sw = new Float32Array(n), sT = new Float32Array(n), sB = new Float32Array(n), sS = new Float32Array(n);
  // 太さの変わる棒の形に掘る。a・b：{ x, y, r, top, base, sig }　wt：天井の高さを決める重み（広間は強く）
  const dig = (a, b, wt = 1) => {
    const M = Math.max(a.r, b.r) + 1.1, dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1e-9;
    const x0 = Math.max(0, ((Math.min(a.x, b.x) - M) * RES) | 0), x1 = Math.min(GW - 1, ((Math.max(a.x, b.x) + M) * RES) | 0), y0 = Math.max(0, ((Math.min(a.y, b.y) - M) * RES) | 0), y1 = Math.min(GH - 1, ((Math.max(a.y, b.y) + M) * RES) | 0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = (x + .5) / RES - a.x, py = (y + .5) / RES - a.y, u = Math.max(0, Math.min(1, (px * dx + py * dy) / L2));
      const ex = px - dx * u, ey = py - dy * u, v = Math.sqrt(ex * ex + ey * ey) - (a.r + (b.r - a.r) * u);
      if (v > 1.1) continue;
      const i = y * GW + x, q = 1.15 - v, k = q * q * q * q * wt;
      if (v < D[i]) D[i] = v;
      sw[i] += k; sT[i] += k * (a.top + (b.top - a.top) * u); sB[i] += k * (a.base + (b.base - a.base) * u); sS[i] += k * (a.sig + (b.sig - a.sig) * u);
    }
  };
  const chain = l => { for (let k = 0; k < l.length - 1; k++) dig(l[k], l[k + 1]); };
  const P0 = (x, y, r, top, base = 0, sig = .55) => ({ x, y, r, top, base, sig });
  const nearJoin = (x, y, m) => portals.some(p => Math.hypot(x - p.ax, y - p.ay) < m || Math.hypot(x - p.bx, y - p.by) < m);
  for (const o of nodes) {
    const h = L8_HALL[o.shape], sp = L8_SPECIAL.includes(o.kind);
    if (o.shape === 'rift') {                              // 割れ目：細長く、天井が見えないほど高い
      const a = R() * 3.14, q = rr(1.6, 2.4), e = [Math.cos(a) * q, Math.sin(a) * q];
      dig(P0(o.x - e[0], o.y - e[1], o.r * .8, o.top * .7, o.base, o.sig), P0(o.x + e[0], o.y + e[1], o.r, o.top, o.base, o.sig), 8);
      o.r = Math.max(o.r, 1.6);
    } else dig(P0(o.x, o.y, o.r, o.top, o.base, o.sig), P0(o.x + .01, o.y, o.r, o.top, o.base, o.sig), 8);
    let a = R() * 6.28;
    for (let k = 0; k < h.lobe; k++, a += 6.28 / h.lobe + rr(-.5, .5)) {
      const q = o.r * (sp ? .8 : .85), r = o.r * (sp ? .4 : rr(.35, .6));
      if (nearJoin(o.x + Math.cos(a) * q, o.y + Math.sin(a) * q, r + 4.3)) continue;
      dig(P0(o.x + Math.cos(a) * q * .4, o.y + Math.sin(a) * q * .4, r, o.top, o.base, o.sig), P0(o.x + Math.cos(a) * q, o.y + Math.sin(a) * q, r, o.top * rr(.45, .75), o.base, o.sig), 5);
    }
  }
  const S8 = [[-4.5, 0], [-3.4, 0], [-2.5, 1.2], [-1.1, 1.45], [0, 0], [1.1, -1.45], [2.5, -1.2], [3.4, 0], [4.5, 0]];
  const lanes = [];                                       // 通路の中心線（物を置くのに使う）
  for (const e of edges) {
    const { a, b } = e;
    if (e.swap) {                                          // つなぎ目の曲がり角：どちらも寸分たがわず同じ形にする
      const mx = (a.i + 1) * L8_GAP, my = 8 + a.j * L8_GAP, c = S8.map(([x, y]) => P0(mx + x, my + y, .88, 1.45, 0, .62));
      chain([P0(a.x, a.y, 1, 1.5, a.base, .6), c[0]]); chain(c); chain([c[8], P0(b.x, b.y, 1, 1.5, b.base, .6)]);
      lanes.push([[a.x, a.y], [c[0].x, c[0].y]], [[c[8].x, c[8].y], [b.x, b.y]]);
      continue;
    }
    const L = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, sg = R() < .5 ? -1 : 1;
    const am = rr(1, 2.1) * sg, am2 = rr(.3, .7), f1 = rr(4, 8), f2 = rr(11, 17), p1 = R() * 6.28, p2 = R() * 6.28;
    // 途中で通路の種類が変わる
    const k0 = L8_LANE[(R() * 4) | 0], k1 = L8_LANE[(R() * 4) | 0], r0 = rr(...k0.r), r1 = rr(...k1.r), t0 = rr(...k0.top), t1 = rr(...k1.top), cu = rr(.35, .65), pts = [], ch = [];
    for (let k = 0; k <= 26; k++) {
      const u = k / 26, w = Math.sin(Math.PI * u), o = w * (am * Math.sin(u * f1 + p1) + am2 * Math.sin(u * f2 + p2)), m = sm(Math.max(0, Math.min(1, (u - cu) / .16 + .5)));
      const x = a.x + ux * L * u - uy * o, y = a.y + uy * L * u + ux * o;
      pts.push([x, y]);
      ch.push(P0(x, y, r0 + (r1 - r0) * m + .13 * Math.sin(u * 9 + p2), (t0 + (t1 - t0) * m) * (1 + .1 * Math.sin(u * 7 + p1)), a.base + (b.base - a.base) * sm(u), k0.sig + (k1.sig - k0.sig) * m));
    }
    chain(ch); lanes.push(pts);
    // 行き止まりのくぼみ
    for (let k = 0; k < 2; k++) if (R() < .7) {
      const q = ch[(rr(6, 20)) | 0], g = R() * 6.28, l = rr(.8, 1.5);
      if (nearJoin(q.x, q.y, 6.5)) continue;   // つなぎ目のそばには掘らない
      dig(q, P0(q.x + Math.cos(g) * l, q.y + Math.sin(g) * l, rr(.45, .75), q.top * rr(.5, .8), q.base, q.sig));
    }
  }
  // 端の広間から外へ延びる通路
  const outDir = o => o.i === 0 ? [-1, 0] : o.i === N - 1 ? [1, 0] : o.j === 0 ? [0, -1] : [0, 1];
  const eD = outDir(exitN), cD = outDir(conN), LEN = 6.2;
  const exitEnd = { x: exitN.x + eD[0] * LEN, y: exitN.y + eD[1] * LEN, dx: eD[0], dy: eD[1] };
  const conEnd = { x: conN.x + cD[0] * LEN, y: conN.y + cD[1] * LEN, dx: cD[0], dy: cD[1] };
  dig(P0(exitN.x, exitN.y, .95, 1.4), P0(exitEnd.x, exitEnd.y, 1.3, 1.9), 3);
  lanes.push([[exitN.x, exitN.y], [exitEnd.x, exitEnd.y]], [[conN.x, conN.y], [conEnd.x, conEnd.y]]);
  // 酸の川：広間を横切り、両側の低い穴へ流れていく
  const at = k => nodes.find(o => o.kind === k), acid = at('acid'), river = [];
  for (let k = -27; k <= 27; k++) river.push([acid.x + k * .2, acid.y + Math.sin(k * .22) * .45 + k * .06]);
  for (const [p, q] of [[0, 12], [42, 54]]) dig(P0(...river[p], .8, .55, 0, .5), P0(...river[q], .8, .6, 0, .5));

  // ---- 高さにする ----
  const hf = new Float32Array(n), hc = new Float32Array(n), base = new Float32Array(n), liq = new Uint8Array(n), mat = new Uint8Array(n), tint = new Int8Array(n);
  const c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x, p = (y % P) * P + x % P;
    tint[i] = (big[p] * .6 + mid[p] * .4) * 100;
    if (!sw[i]) { hf[i] = 3; hc[i] = -1; continue; }
    const T = sT[i] / sw[i] * (1 + big[p] * .1), B = base[i] = sB[i] / sw[i], sg = Math.max(.3, Math.min(.9, sS[i] / sw[i] + soft[p] * .18));
    const d = D[i] = -(D[i] + big[p] * .24 + mid[p] * .09 + fine[p] * .03);          // 壁からの距離（中が正）
    // 壁：地層に沿った段をつけて切り立つ。段のある所と、なめらかな所がある
    const v = c01((.4 - d) / .48 + bed[p] * .12), q = v * 3, k = Math.min(2, q | 0), st = (k + sm(c01((q - k - .5) / .5))) / 3, me = c01(.5 + soft[p] * 1.4);
    const rise = st * me + v * v * v * (1 - me) + Math.max(0, -d - .08) * 5;
    hf[i] = B + big[p] * .05 + mid[p] * .035 + fine[p] * .012 + Math.max(0, mid[p] - .4) * .3 * c01(bed[p] * 3) + rise * T * sg;
    // 天井：壁の上から丸くせり上がり、ところどころ板のようにはがれて段になっている
    const a = Math.min(1.3, .3 + T * .4), z = c01(d / a), arch = Math.sqrt(1 - (1 - z) * (1 - z));
    let h = T * (sg + (1 - sg) * arch) + (mid[p] * .1 + big[p] * .08 + fine[p] * .03) * Math.min(1.4, T) * z;
    const g = h / .26 + bed[p], gk = Math.floor(g); h += (gk + sm(c01((g - gk - .3) / .4)) - g) * .26 * .65 * c01(-soft[p] * 3 + .3);
    hc[i] = B + h - Math.max(0, -d) * 6 * T;
    if (d > .42) hc[i] = Math.max(hc[i], hf[i] + .64);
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
  pool(oxy.x, oxy.y, 1.3, .3, 2);
  pool(tar.x, tar.y, 2.25, .34, 4);
  for (const [x, y] of river) { brush(x, y, .62, (i, d) => { const k = Math.min(1, (1 - d) * 2); hf[i] = Math.min(hf[i], .03 - .21 * k); }); brush(x, y, .85, i => { liq[i] = 3; }); }
  // 川の飛び石
  const stones = [[-.36, .06], [.02, -.05], [.38, .05]].map(([v, u]) => [acid.x + u, acid.y + v]);
  for (const [x, y] of stones) brush(x, y, .27, (i, d) => { hf[i] = Math.max(hf[i], .015 - Math.max(0, d - .72) * .9); });

  // ---- 鍾乳石（天井から）・石筍（床から）・石柱（つながったもの）・崩れた岩 ----
  const lit = (i, d) => { tint[i] = Math.min(127, tint[i] + 70 * (1 - d)); };        // 濡れて白っぽい
  const icicle = (x, y, len, r) => brush(x, y, r, (i, d) => { const q = 1 - d; hc[i] -= len * (q * q * .75 + q * q * q * q * .25); lit(i, d); });
  const stal = (x, y, len, r) => brush(x, y, r, (i, d) => { if (!liq[i]) { const q = 1 - Math.sqrt(d * d + .012) / 1.006; if (q > 0) hf[i] += len * q * q; lit(i, d); } });
  const room = (x, y) => { const i = caveIdx({ RES, GW, GH }, x, y); return D[i] > .1 && !liq[i] ? hc[i] - hf[i] : 0; };
  // 人の通る線から離れているか（ふさがないように）
  const free = (x, y, m) => !lanes.some(l => l.some(([a, b], k) => { if (!k) return false; const [c, e] = l[k - 1], dx = a - c, dy = b - e, u = c01(((x - c) * dx + (y - e) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(x - c - dx * u, y - e - dy * u) < m; }));
  const bump = (x, y, r, h) => {                           // ごつごつした岩：上の面が少し傾いている
    const g = R() * 6.28, sx = Math.cos(g), sy = Math.sin(g), tl = rr(-.5, .5), z0 = hf[caveIdx({ RES, GW, GH }, x, y)];
    brush(x, y, r * 1.35, i => {
      const px = ((i % GW) + .5) / RES - x, py = (((i / GW) | 0) + .5) / RES - y, u = (px * sx + py * sy) / r, v = (py * sx - px * sy) / r / .75;
      const e = Math.max(Math.abs(u), Math.abs(v), (Math.abs(u) + Math.abs(v)) * .72), q = c01(e / 1.25), z = z0 - .1 + (h * (1 + u * tl) + .1) * Math.pow(1 - q * q * q, .75) + (mid[(((i / GW) | 0) % P) * P + (i % GW) % P] * .1 + fine[(((i / GW) | 0) % P) * P + (i % GW) % P] * .05) * h;
      if (z > hf[i] && !liq[i]) { hf[i] = z; tint[i] = Math.max(-127, Math.min(127, tint[i] + tl * 40)); }
    });
  };
  for (const o of nodes) {
    const many = o.kind === 'almond', sp = L8_SPECIAL.includes(o.kind), h = L8_HALL[o.shape], any = q => { const a = R() * 6.28, d = Math.sqrt(R()) * o.r * q; return [o.x + Math.cos(a) * d, o.y + Math.sin(a) * d]; };
    // 鍾乳石は、数本ずつかたまって下がる
    for (let k = many ? 13 : 3 + ((R() * 4) | 0); k > 0; k--) {
      const [x, y] = any(.95);
      for (let q = 2 + ((R() * 4) | 0); q > 0; q--) {
        const X = x + rr(-.4, .4), Y = y + rr(-.4, .4), g = room(X, Y);
        if (g > .8) icicle(X, Y, Math.min(g - .7, rr(.15, .5) * g), rr(.16, .34));
      }
    }
    if (o.kind === 'exit' || o.kind === 'concrete') continue;
    for (let k = 0, t = 0; k < (many ? 3 : sp ? 0 : h.col) && t < 60; t++) {
      const [x, y] = any(1), g = room(x, y); if (g < .7 || !free(x, y, .75)) continue;
      const r = rr(.24, .42); k++;
      brush(x, y, r * 1.5, (i, d) => { if (liq[i]) return; const q = Math.max(0, (d - .3) / .7), s = d < .3 ? .56 : .56 * Math.pow(1 - q, 4) + .06 * (1 - q); hf[i] += g * s; hc[i] -= g * s; lit(i, d * .7); });
    }
    for (let k = sp ? 5 : h.rock, t = 0; k > 0 && t < 120; t++) {
      const [x, y] = any(1.1); if (!room(x, y) || !free(x, y, .7)) continue;
      const r = rr(.16, .5); bump(x, y, r, r * rr(.6, 1.2)); k--;
    }
    for (let k = 0; k < 5; k++) { const [x, y] = any(1); if (room(x, y) > .8 && free(x, y, .7)) stal(x, y, rr(.15, .5), rr(.18, .34)); }
    if (many) brush(o.x, o.y, o.r + 1.4, i => { mat[i] = 2; });
  }
  for (const pts of lanes) if (pts.length > 4) for (let k = 3; k < 24; k++) if (R() < .35) { const [x, y] = pts[k], a = R() * 6.28, X = x + Math.cos(a) * .55, Y = y + Math.sin(a) * .55, g = room(X, Y); if (g > .9) icicle(X, Y, Math.min(g - .75, rr(.12, .4) * g), rr(.14, .24)); }
  // アーモンドウォーターの小さな水たまり（鍾乳石群の下）
  const drip = { x: almond.x + .8, y: almond.y + .3 };
  pool(drip.x, drip.y, .55, .2, 1);

  // ---- コンクリートの通路：四角く、まっすぐ ----
  {
    const s0 = conN.r * .72, HW = .5;
    for (let y = Math.max(0, ((conN.y - LEN - 1) * RES) | 0); y < Math.min(GH, (conN.y + LEN + 1) * RES); y++) for (let x = Math.max(0, ((conN.x - LEN - 1) * RES) | 0); x < Math.min(GW, (conN.x + LEN + 1) * RES); x++) {
      const dx = (x + .5) / RES - conN.x, dy = (y + .5) / RES - conN.y, al = dx * cD[0] + dy * cD[1], ac = Math.abs(dx * cD[1] - dy * cD[0]), i = y * GW + x;
      if (al < s0 || al > LEN + .7 || ac > HW + .4) continue;
      const inHall = D[i] > .1 && al < conN.r;
      if (ac < HW && al < LEN + .3) { hf[i] = 0; base[i] = 0; if (!inHall) { hc[i] = .95; mat[i] = 1; } }
      else if (!inHall) { hf[i] = 1.6; hc[i] = .95; mat[i] = 1; }
    }
  }

  // ---- 立てる所だけを空いたマスにする（ほかの処理は、壁かどうかだけを見る） ----
  const map = new Uint8Array(MW * MH).fill(T_WALL);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x;
    if (hf[i] - base[i] > .36 || hc[i] - hf[i] < .5) continue;
    const X = (x + .5) / RES, Y = (y + .5) / RES;
    for (const [ox, oy] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32], [0, 0]]) { const mx = (X + ox) | 0, my = (Y + oy) | 0; if (mx > 0 && my > 0 && mx < MW - 1 && my < MH - 1) map[my * MW + mx] = 0; }
  }
  const w = createWorld({
    name: 'level8', MW, MH, map, rand: R, LR: 2, fogK: .055, eye: .47, fog: [3, 4, 4], ambient: .1, damp: 0, lightRadius: 1, lightPower: 0, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l8RockTex, l8RockTex, l8RockTex], floor: l8RockTex, floors: [l8RockTex], ceil: [l8RockTex, l8RockTex], light: l8RockTex, deadLight: l8RockTex, doors: {}, cave: [l8RockTex, l8ConcreteTex, l8FlowTex] },
    panelFn: () => 0,
  });
  w.cave = { RES, GW, GH, hf, hc, base, liq, mat, tint };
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
  Object.assign(w, { nodes, edges, portals, exitEnd, conEnd, start, bags, oxy, acid, tar, almond, water, drip, river, stones, lanes });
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
  const c = w.cave, z = c.base[caveIdx(c, x, y)];
  for (let k = 0; k < 9; k++) {
    const a = k * Math.PI / 4, r = k === 8 ? 0 : .15, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, f = caveAt(c, c.hf, X, Y);
    if (f - z > .34 || caveAt(c, c.hc, X, Y) - Math.max(f, -.2) < .46) return true;
  }
  return false;
}
