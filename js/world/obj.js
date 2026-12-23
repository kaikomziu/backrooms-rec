// ============================================================
//  OBJ ファイルの読み込みと配置（描くのは js/render/objdraw.js）
//  使い方（階層を作るところで）：
//    objPut(w, 'models/chair.obj', { x: 12.5, y: 8, a: 90, solid: true });
//  ・w：置く階層  ・x, y：床の上の場所  ・z：高さ（床 0・天井 1）  ・a：向き（度）
//  ・scale：1 = メートルで作った物をそのままの大きさで（1 マス = 3 m）  ・h：高さを直接決める（マスの単位。scale より優先）
//  ・solid：ぶつかる（形に沿う。頭より上の部分はくぐれる）  ・ground：ぶつかりを見る床の高さ（既定 0）
//  ・up：'z' なら Z が上のファイル  ・raw：原点を動かさない（既定は、真ん中・底を原点にする）
//  ・lit：明るさを決め打ち（既定は、その場所の明かり）  ・far：見える距離  ・wrap：端がつながる階層の、一周の長さ
//  読み込みはあとから終わる。終わるまでは何も描かず、ぶつからない
// ============================================================
const OBJ_M = 1 / 3;             // 1 m が何マスか
const OBJ_MAX = 60000;           // これより面の多いファイルは断る
const OBJ_TEX = 256;             // 貼り絵の大きさの上限（2 のべき乗に直す）

// ---------- 文字を読む ----------
const objBase = p => p.replace(/\\/g, '/').split('/').pop().trim();
function mtlParse(text) {
  const out = new Map(); let m = null;
  for (const raw of text.replace(/\\\r?\n/g, ' ').split(/\r?\n/)) {
    const s = raw.trim(), i = s.search(/\s/); if (i < 0 || s[0] === '#') continue;
    const k = s.slice(0, i).toLowerCase(), v = s.slice(i).trim(), n = v.split(/\s+/).map(Number);
    if (k === 'newmtl') out.set(v, m = { kd: [.8, .8, .8], d: 1, ke: 0, map: null });
    else if (!m) continue;
    else if (k === 'kd' && n.length >= 3 && n.every(isFinite)) m.kd = n.slice(0, 3);
    else if (k === 'ke' && n.length >= 3 && n.every(isFinite)) m.ke = Math.max(...n.slice(0, 3));
    else if (k === 'd' && isFinite(n[n.length - 1])) m.d = n[n.length - 1];
    else if (k === 'tr' && isFinite(n[0])) m.d = 1 - n[0];
    // 「-s 1 1 1」などの指定は読み飛ばし、ファイル名だけを取る
    else if (k === 'map_kd') m.map = v.replace(/^(-(?:blendu|blendv|cc|clamp|imfchan|texres|bm|boost)\s+\S+\s+|-mm\s+\S+\s+\S+\s+|-[ost]\s+(?:-?[\d.]+(?:e-?\d+)?\s+){1,3})+/i, '').replace(/^"|"$/g, '');
  }
  return out;
}
// へこみのある多角形も、はみ出さないように三角形へ分ける。p：[[x, y, z], ...] → 番号の三つ組
function objEar(p) {
  const n = p.length; if (n === 3) return [[0, 1, 2]];
  const N = [0, 0, 0]; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; for (let k = 0; k < 3; k++) { const u = (k + 1) % 3, v = (k + 2) % 3; N[k] += (a[u] - b[u]) * (a[v] + b[v]); } }
  let ax = 0; for (let k = 1; k < 3; k++) if (Math.abs(N[k]) > Math.abs(N[ax])) ax = k;
  const s = N[ax] < 0 ? -1 : 1, u = (ax + 1) % 3, v = (ax + 2) % 3, X = p.map(q => q[u]), Y = p.map(q => q[v] * s), id = p.map((_, i) => i), out = [];
  const cr = (a, b, c) => (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]);
  while (id.length > 3) {
    let hit = -1;
    for (let i = 0; i < id.length && hit < 0; i++) {
      const a = id[(i + id.length - 1) % id.length], b = id[i], c = id[(i + 1) % id.length]; if (cr(a, b, c) <= 0) continue;
      if (!id.some(q => q !== a && q !== b && q !== c && cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0)) hit = i;
    }
    if (hit < 0) hit = 1;                                                       // つぶれた形は、あきらめて順に切る
    out.push([id[(hit + id.length - 1) % id.length], id[hit], id[(hit + 1) % id.length]]); id.splice(hit, 1);
  }
  out.push(id); return out;
}
// OBJ の文字 → { nv, V（頂点。x 右・y 奥・z 上）, nt, I（三角形→頂点）, UV, N（角ごと）, G（三角形→材質）, mats, closed, lo, hi }
function objParse(text, up) {
  const v = [], col = [], vt = [], vn = [], I = [], UV = [], NI = [], G = [], names = [], libs = [], idx = new Map(); let g = -1;
  const mat = n => { if (!idx.has(n)) { idx.set(n, names.length); names.push(n); } g = idx.get(n); };
  // OBJ は右手系、ゲームの床は y が右回りの左手系。軸を 1 組入れ替えて、左右が逆にならないようにする
  const put = (a, x, y, z) => up === 'z' ? a.push(x, -y, z) : a.push(x, z, y);
  for (const raw of text.replace(/\\\r?\n/g, ' ').split(/\r?\n/)) {
    const s = raw.trim(); if (!s || s[0] === '#') continue;
    const t = s.split(/\s+/), k = t[0];
    if (k === 'v') { put(v, +t[1] || 0, +t[2] || 0, +t[3] || 0); col.push(t.length >= 7 ? [+t[4], +t[5], +t[6]] : null); }
    else if (k === 'vt') vt.push(+t[1] || 0, 1 - (+t[2] || 0));
    else if (k === 'vn') put(vn, +t[1] || 0, +t[2] || 0, +t[3] || 0);
    else if (k === 'usemtl') mat(s.slice(6).trim());
    else if (k === 'mtllib') libs.push(s.slice(6).trim());
    else if (k === 'f') {
      if (g < 0) mat('');
      const at = (q, n) => { const i = parseInt(q, 10); return !i ? -1 : i < 0 ? n + i : i - 1; }, nv = v.length / 3;
      const c = t.slice(1).map(q => { const [a, b, d] = q.split('/'); return [at(a, nv), at(b, vt.length / 2), at(d, vn.length / 3)]; }).filter(q => q[0] >= 0 && q[0] < nv);
      if (c.length < 3) continue;
      for (const tr of objEar(c.map(q => [v[q[0] * 3], v[q[0] * 3 + 1], v[q[0] * 3 + 2]]))) {
        for (const j of tr) { const [a, b, d] = c[j]; I.push(a); UV.push(b >= 0 ? vt[b * 2] || 0 : 0, b >= 0 ? vt[b * 2 + 1] || 0 : 0); NI.push(d * 3 < vn.length ? d : -1); }
        G.push(g);
      }
      if (G.length > OBJ_MAX) throw new Error(`面が多すぎます（${OBJ_MAX} 面まで）`);
    }
  }
  const nt = G.length; if (!nt) throw new Error('面が 1 つもありません');
  const N = new Float32Array(nt * 9), F = new Float32Array(nt * 3); let vol = 0;
  // 面の向き。軸を入れ替えたので、外積の符号を逆にする
  const face = t => { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, e = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], f = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]]; const n = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]]; vol += n[0] * v[a] + n[1] * v[a + 1] + n[2] * v[a + 2]; const l = Math.hypot(...n) || 1; return n.map(q => q / l); };
  for (let t = 0; t < nt; t++) F.set(face(t), t * 3);
  // 穴の無い閉じた形なら、裏側の面を描かずに済む
  const ek = new Map(), pk = new Map(), pid = i => { const q = j => Math.round(v[i * 3 + j] * 1e5) + 0, k = q(0) + ',' + q(1) + ',' + q(2); if (!pk.has(k)) pk.set(k, pk.size); return pk.get(k); };
  const Q = I.map(pid); for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) { const a = Q[t * 3 + e], b = Q[t * 3 + (e + 1) % 3]; if (a === b) continue; const k = a < b ? a * 1e6 + b : b * 1e6 + a; const q = ek.get(k) || [0, 0]; q[a < b ? 0 : 1]++; ek.set(k, q); }
  let closed = true; for (const q of ek.values()) if (q[0] !== q[1]) { closed = false; break; }
  if (closed && vol < 0) { for (let t = 0; t < nt; t++) { const s = (A, n) => { for (let k = 0; k < n; k++) { const a = t * 3 * n + n + k, q = A[a]; A[a] = A[a + n]; A[a + n] = q; } }; s(I, 1); s(UV, 2); s(NI, 1); } for (let i = 0; i < F.length; i++) F[i] *= -1; }   // 裏返しのファイル
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
    let n = [F[t * 3], F[t * 3 + 1], F[t * 3 + 2]]; const j = NI[t * 3 + k];
    if (j >= 0) { const m = [vn[j * 3], vn[j * 3 + 1], vn[j * 3 + 2]], l = Math.hypot(...m); if (l > 1e-6) { const s = m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0 ? -1 / l : 1 / l; n = m.map(q => q * s); } }
    N.set(n, (t * 3 + k) * 3);
  }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of I) for (let k = 0; k < 3; k++) { const q = v[i * 3 + k]; if (q < lo[k]) lo[k] = q; if (q > hi[k]) hi[k] = q; }
  const vc = col.some(Boolean) ? new Float32Array(nt * 9).map((_, i) => { const c = col[I[i / 3 | 0]]; return c ? c[i % 3] : 1; }) : null;
  return { nv: v.length / 3, V: new Float32Array(v), nt, I: new Uint32Array(I), UV: new Float32Array(UV), N, G: new Uint16Array(G), vc, names, libs, closed, lo, hi };
}

// ---------- 貼り絵 ----------
// 画像 → 半分ずつ縮めた絵の列（遠くではぼけた小さい絵を使い、ちらつきを防ぐ）
function objMips(img) {
  const p2 = n => Math.max(4, Math.min(OBJ_TEX, 2 ** Math.round(Math.log2(n || 4)))), out = []; let w = p2(img.naturalWidth || img.width), h = p2(img.naturalHeight || img.height), src = img, cut = false;
  for (; ;) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, w, h);
    const d = c.getImageData(0, 0, w, h).data, n = w * h, t = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: null }, a = new Uint8Array(n); let hole = false;
    for (let i = 0; i < n; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; a[i] = d[i * 4 + 3] > 110 ? 1 : 0; if (!a[i]) hole = true; }
    if (hole) { t.a = a; cut = true; } out.push(t);
    if (w <= 4 || h <= 4) break; src = cv; w >>= 1; h >>= 1;
  }
  return { mips: out, cut };
}
const objImage = url => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ng(new Error('画像を読めません')); i.src = url; });

// ---------- ファイルを読む ----------
const objCache = new Map();
// src：'models/x.obj'。files を渡すと、選んだファイル（File の並び）の中から MTL と画像を探す
function objLoad(src, files, up) {
  if (files) return objRead(src, files, up);
  const k = src + '|' + (up || 'y'); if (!objCache.has(k)) { const p = objRead(src, null, up); objCache.set(k, p); p.catch(() => objCache.delete(k)); }
  return objCache.get(k);
}
async function objRead(src, files, up) {
  const by = files && new Map([...files].map(f => [f.name.toLowerCase(), f])), base = files ? '' : new URL(src, document.baseURI).href;
  const rel = p => { const q = p.replace(/\\/g, '/'); return new URL((/^([a-z]:|\/)/i.test(q) ? objBase(q) : q).split('/').map(encodeURIComponent).join('/'), base).href; };
  const text = async p => { if (files) { const f = by.get(objBase(p).toLowerCase()); if (!f) throw new Error(objBase(p) + ' がありません'); return f.text(); } const r = await fetch(p === src ? base : rel(p)); if (!r.ok) throw new Error(`${p} を読めません（${r.status}）`); return r.text(); };
  const m = objParse(files ? await src.text() : await text(src), up), lib = new Map(); m.warn = [];
  for (const l of m.libs) try { for (const [k, q] of mtlParse(await text(l))) lib.set(k, q); } catch (e) { m.warn.push(e.message); }
  const pics = new Map(), pic = p => { if (!pics.has(p)) pics.set(p, (async () => {
    let u; if (files) { const f = by.get(objBase(p).toLowerCase()); if (!f) throw new Error(objBase(p) + ' がありません'); u = URL.createObjectURL(f); } else u = rel(p);
    try { return objMips(await objImage(u)); } finally { if (files) URL.revokeObjectURL(u); }
  })()); return pics.get(p); };
  m.mats = await Promise.all(m.names.map(async n => {
    const q = lib.get(n) || { kd: [.8, .8, .8], d: 1, ke: 0, map: null }, o = { r: q.kd[0] * 255, g: q.kd[1] * 255, b: q.kd[2] * 255, d: q.d, ke: Math.min(1.2, q.ke), tex: null, cut: false };
    if (q.map) try { const t = await pic(q.map); o.tex = t.mips; o.cut = t.cut; } catch (e) { m.warn.push(objBase(q.map) + '：' + e.message); }
    return o;
  }));
  return m;
}

// ---------- 置く ----------
function objPut(w, src, opt = {}) {
  const o = { x: 0, y: 0, z: 0, a: 0, scale: 1, far: 26, ground: 0, ...opt, w, m: null };
  (w.objs || (w.objs = [])).push(o);
  o.ready = objLoad(src, opt.files, o.up).then(m => { o.m = m; objSet(o); return o; }).catch(e => { o.err = e; w.objs = w.objs.filter(q => q !== o); console.warn('[OBJ]', src.name || src, e.message); return o; });
  return o;
}
function objDrop(o) { if (o.w.objs) o.w.objs = o.w.objs.filter(q => q !== o); }
// 場所・向き・大きさを変える（置いたあとに呼び直せる）
function objSet(o, opt) {
  if (opt) Object.assign(o, opt); const m = o.m; if (!m) return o;
  const { lo, hi, V, N, I, nv, nt } = m, k = o.k = o.h ? o.h / Math.max(1e-6, hi[2] - lo[2]) : o.scale * OBJ_M, c = Math.cos(o.a * Math.PI / 180), s = Math.sin(o.a * Math.PI / 180);
  const ox = o.raw ? 0 : (lo[0] + hi[0]) / 2, oy = o.raw ? 0 : (lo[1] + hi[1]) / 2, oz = o.raw ? 0 : lo[2], P = o.P = new Float32Array(nv * 3); let r = 0, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < nv; i++) { const x = (V[i * 3] - ox) * k, y = (V[i * 3 + 1] - oy) * k; P[i * 3] = x * c - y * s; P[i * 3 + 1] = x * s + y * c; P[i * 3 + 2] = (V[i * 3 + 2] - oz) * k + o.z; }
  for (const i of I) { const q = Math.hypot(P[i * 3], P[i * 3 + 1]); if (q > r) r = q; const z = P[i * 3 + 2]; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  o.r = r; o.z0 = z0; o.z1 = z1;
  // 角ごとの明るさ（表・裏）。向きの付け方は、立体の箱と同じ：上 1・横 .82 と .66・下 .45
  const S = o.S = new Float32Array(nt * 6), sh = (x, y, z) => { const h = .74 + (y * y - x * x) * .08; return z > 0 ? h + (1 - h) * z * z : h - (h - .45) * z * z; };
  for (let i = 0; i < nt * 3; i++) {
    const x = N[i * 3] * c - N[i * 3 + 1] * s, y = N[i * 3] * s + N[i * 3 + 1] * c, z = N[i * 3 + 2], p = I[i] * 3; let L = o.lit;
    if (L === undefined) { const w = o.w, px = Math.max(.01, Math.min(w.MW - .01, o.x + P[p] * .9 + x * .06)), py = Math.max(.01, Math.min(w.MH - .01, o.y + P[p + 1] * .9 + y * .06)); L = w.lmap || w.sampleFn ? sampleL(w, w.lmap, px, py) : .8; }
    S[i * 2] = L * sh(x, y, z); S[i * 2 + 1] = L * sh(-x, -y, -z);
  }
  o.grid = o.solid ? objGrid(o) : null; return o;
}
// ぶつかる所：体の高さ（足もと〜頭）にかかる面だけを、細かいマス目に写す
function objGrid(o) {
  const { I, nt } = o.m, P = o.P, c = Math.max(.04, Math.min(.25, o.r / 60)), n = Math.ceil(o.r / c) + 1, W = n * 2 + 1, g = new Uint8Array(W * W), lo = o.ground + .06, hi = o.ground + .52;
  const cut = (p, z, s) => { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], A = (a[2] - z) * s >= 0, B = (b[2] - z) * s >= 0; if (A) q.push(a); if (A !== B) { const t = (z - a[2]) / (b[2] - a[2]); q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]); } } return q; };
  for (let t = 0; t < nt; t++) {
    let p = [0, 1, 2].map(k => { const i = I[t * 3 + k] * 3; return [P[i], P[i + 1], P[i + 2]]; });
    if (p.every(q => q[2] < lo) || p.every(q => q[2] > hi)) continue; p = cut(p, lo, 1); if (p.length > 2) p = cut(p, hi, -1);
    for (let j = 1; j + 1 < p.length; j++) {
      const A = p[0], B = p[j], C = p[j + 1], e = Math.max(Math.hypot(B[0] - A[0], B[1] - A[1]), Math.hypot(C[0] - A[0], C[1] - A[1]), Math.hypot(C[0] - B[0], C[1] - B[1])), m = Math.min(400, Math.ceil(e / (c * .7)) || 1);
      for (let a = 0; a <= m; a++) for (let b = 0; a + b <= m; b++) { const u = a / m, v = b / m, x = A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v, y = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v; g[(Math.round(y / c) + n) * W + Math.round(x / c) + n] = 1; }
    }
  }
  return { c, n, W, g };
}
// 端がつながる階層では、いちばん近い写しの場所を使う
const objNear = (p, c, wrap) => wrap ? p + Math.round((c - p) / wrap) * wrap : p;
function objBlocked(w, x, y, r) {
  for (const o of w.objs) {
    const G = o.grid; if (!G) continue; const dx = x - objNear(o.x, x, o.wrap), dy = y - objNear(o.y, y, o.wrap); if (Math.hypot(dx, dy) > o.r + r + G.c) continue;
    const { c, n, W, g } = G, x0 = Math.max(0, Math.floor((dx - r) / c) + n), x1 = Math.min(W - 1, Math.ceil((dx + r) / c) + n), y0 = Math.max(0, Math.floor((dy - r) / c) + n), y1 = Math.min(W - 1, Math.ceil((dy + r) / c) + n);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (g[j * W + i] && Math.hypot((i - n) * c - dx, (j - n) * c - dy) < r) return true;
  }
  return false;
}
