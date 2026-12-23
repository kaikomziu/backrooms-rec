// ---------- Level 901η（書物）の絵 ----------
// ・はじめて入ったときに作る（読み込みを重くしないため）。フェーズごとの絵は l901Skin(フェーズ, 題材) がまとめて返す
// ・壁は「上は壁、下に巾木」。本棚は、箱の正面に貼る 1 枚（1 棚に L901_PER 冊）
const L901_PER = 96, L901T = {};
const L901_THEMES = ['fire', 'ice', 'wood', 'clock', 'sea'];                // フェーズ 5 の本の題材
function l901Wall(top, board, o = {}) {                                     // top：(x, y) => 色 / board：巾木の色
  return withMip(makeTex((x, y) => { const c = top(x, y); if (y > 117) { const v = (rnd() - .5) * 8 + (y < 119 ? 16 : 0); return [board[0] + v, board[1] + v, board[2] + v]; } return c; }));
}
// 本棚の正面：6 段 × 16 冊。tone：本の色の寄せ方、mud：下ほど泥をかぶる、dim：全体の暗さ
function l901Shelf(o = {}) {
  const R = rnd, cs = o.cols || [[112, 40, 34], [44, 62, 92], [60, 82, 56], [150, 122, 74], [86, 58, 42], [168, 156, 130], [70, 48, 78], [44, 42, 40]], w = o.wood || [84, 56, 36];
  const t = l53Draw(l53Flat(20, 14, 10, 6), c => {
    const rgb = (q, k) => `rgb(${q.map(v => Math.max(0, Math.min(255, v * k | 0))).join()})`;
    for (let r = 0; r < 6; r++) {
      const y0 = 3 + r * 21, y1 = y0 + 18; let x = 4;
      for (let k = 0; k < 16; k++) {
        const bw = 5 + R() * 4 | 0, h = 11 + R() * 6 | 0, q = cs[R() * cs.length | 0], m = .75 + R() * .45; if (x + bw > 124) break;
        c.fillStyle = rgb(q, m); c.fillRect(x, y1 - h, bw, h); c.fillStyle = rgb(q, m * 1.35); c.fillRect(x, y1 - h, 1, h); c.fillStyle = rgb(q, m * .5); c.fillRect(x + bw - 1, y1 - h, 1, h);
        if (R() < .6) { c.fillStyle = R() < .5 ? 'rgba(220,190,120,.75)' : 'rgba(235,230,214,.6)'; c.fillRect(x + 1, y1 - h + 3, bw - 2, R() < .5 ? 1 : 3); } x += bw;
      }
      c.fillStyle = rgb(w, 1.1); c.fillRect(0, y1, 128, 3); c.fillStyle = rgb(w, .5); c.fillRect(0, y1 + 3, 128, 1);
    }
    c.fillStyle = rgb(w, 1.2); c.fillRect(0, 0, 3, 128); c.fillRect(125, 0, 3, 128); c.fillRect(0, 0, 128, 3);
  });
  if (!o.mud) return t;
  const f = makeFbm(7); return paintOver(t, (x, y, q) => { const k = Math.max(0, Math.min(.92, (y - 40) / 110 + f(x, y) * .32 + o.mud)); return [q[0] * (1 - k) + 74 * k, q[1] * (1 - k) + 56 * k, q[2] * (1 - k) + 36 * k]; });
}
function l901Tex() {
  const T = L901T; if (T.white) return T;
  const f = makeFbm(7), g = makeFbm(5), nz = k => (rnd() - .5) * k, red = [92, 40, 26];
  T.white = l901Wall((x, y) => { const v = f(x, y) * 5 + nz(5); return [206 + v, 202 + v, 190 + v]; }, red);
  // 花柄の壁紙（廊下の奥の部屋）
  T.floral = l901Wall((x, y) => {
    const v = nz(6); for (const [a, b, s] of [[16, 16, 1], [48, 40, .8], [16, 64, .9], [48, 88, 1], [16, 106, .7]]) { const X = (x % 64) - a, Y = y - b, r = Math.hypot(X, Y) / s, q = Math.atan2(Y, X); if (r < 3) return [226 + v, 188 + v, 84 + v]; if (r < 8.5 + 1.4 * Math.cos(q * 5)) return [196 + v, 116 + v, 96 + v]; if (r < 15 && Math.abs(Math.sin(q * 1.5 + 1)) > .95) return [120 + v, 140 + v, 82 + v]; }
    return Math.abs((x % 64) - 32 - Math.sin(y * .1) * 6) < 1 ? [168 + v, 170 + v, 110 + v] : [232 + v, 218 + v, 178 + v];
  }, red);
  T.damp = l901Wall((x, y) => { const v = f(x, y) * 7 + nz(8), k = Math.max(0, g(x, y) * .5 + (y - 60) / 90), d = Math.min(.75, k); return [176 * (1 - d) + 82 * d + v, 172 * (1 - d) + 72 * d + v, 148 * (1 - d) + 48 * d + v]; }, [58, 40, 28]);
  T.night = l901Wall((x, y) => { const v = f(x, y) * 9 + nz(9), s = x % 32 < 1 ? -14 : 0; return [118 + v + s, 112 + v + s, 108 + v + s]; }, [46, 34, 28]);
  T.cold = l901Wall((x, y) => { const v = f(x, y) * 7 + nz(6), wl = y > 92 + g(x, 0) * 4 ? -46 : 0; return [142 + v + wl, 158 + v + wl, 166 + v + wl]; }, [44, 52, 56]);
  T.red = l901Wall((x, y) => { const X = x % 32, v = f(x, y) * 10 + nz(8), d = Math.abs(X - 16) + Math.abs(y % 32 - 16); return d > 13 && d < 16 ? [88 + v, 12 + v * .3, 14 + v * .3] : [146 + v, 20 + v * .4, 22 + v * .4]; }, [40, 8, 8]);
  const lam = (r, gg, b, wear = 0) => withMip(makeTex((x, y) => { const p = y >> 4, v = Math.sin((x + p * 41) * .13 + f(x, y) * 1.6) * 6 + nz(10) + ((p * 7) % 5) * 3 - 6, j = y % 16 < 1 || (x + p * 53) % 128 < 1 ? -26 : 0, w = wear ? -wear * 1.5 * Math.min(1, Math.max(0, (g(x, y) - .05) * .8)) : 0; return [r + v + j + w, gg + v * .7 + j * .7 + w * .9, b + v * .5 + j * .5 + w * .7]; }));
  T.fRed = lam(142, 66, 40); T.fDamp = lam(104, 74, 50, 26); T.fNight = lam(92, 74, 62, 14); T.fHell = lam(96, 18, 18);
  T.fMud = withMip(makeTex((x, y) => { const v = f(x, y) * 14 + nz(12); return [82 + v, 60 + v, 38 + v]; }));
  T.fWater = withMip(makeTex((x, y) => { const v = f(x, y) * 8 + nz(5); return [44 + v, 66 + v, 74 + v]; }));
  T.fSea = withMip(makeTex((x, y) => { const v = f(x, y) * 8 + nz(5); return [40 + v, 12 + v * .6, 22 + v * .6]; }));
  const ceil = (r, gg, b, stain) => withMip(makeTex((x, y) => { const v = f(x, y) * 4 + nz(5), s = stain ? -stain * 1.5 * Math.min(1, Math.max(0, (g(x, y) - .1) * .8)) : 0; return [r + v + s, gg + v + s, b + v + s * 1.3]; })), bulb = (c, col) => withMip(paintOver(c.near, (x, y) => { const d = Math.hypot(x - 64, y - 64); return d < 11 ? [255, col[1], col[2]] : d < 14 ? [120, 104, 84] : null; }));
  T.cWhite = ceil(196, 192, 182); T.cDamp = ceil(166, 160, 136, 40); T.cNight = ceil(100, 96, 94, 20); T.cCold = ceil(136, 148, 156, 18); T.cHell = ceil(96, 14, 16, 20);
  T.lWhite = bulb(T.cWhite, [255, 240, 206]); T.lDamp = bulb(T.cDamp, [255, 232, 176]); T.lCold = bulb(T.cCold, [255, 252, 250]); T.lHell = bulb(T.cHell, [255, 120, 90]);
  // 窓：昼（白く飛んだ光）・夜・水の青
  const win = (wall, lit, e) => { const t = paintOver(wall.near, (x, y) => { if (x < 24 || x > 104 || y < 20 || y > 86) return null; const fr = x < 29 || x > 99 || y < 25 || y > 81 || Math.abs(x - 64) < 3 || Math.abs(y - 48) < 2, v = nz(6); return fr ? [96 + v, 76 + v, 56 + v] : [lit[0] + v, lit[1] + v, lit[2] + v]; }); return withEmit(t, (x, y, r, gg, b) => e && x > 28 && x < 100 && y > 24 && y < 82 && Math.abs(x - 64) > 2 && Math.abs(y - 48) > 1 ? e : 0); };
  T.wDay = win(T.white, [244, 248, 255], 255); T.wDamp = win(T.damp, [168, 176, 160], 150); T.wNight = win(T.night, [8, 9, 14], 0); T.wCold = win(T.cold, [150, 186, 204], 130); T.wHell = win(T.red, [190, 16, 14], 170);
  T.curtain = makeTex((x, y) => { const v = Math.sin(x * .55 + Math.sin(y * .05) * .8) * 12 + nz(6); return [30 + v, 24 + v, 30 + v]; });
  T.rad = makeTex((x, y) => { const v = nz(5), X = x % 11; return X < 2 ? [120 + v, 118 + v, 110 + v] : X < 4 || y < 8 || y > 120 ? [228 + v, 226 + v, 216 + v] : [204 + v, 202 + v, 192 + v]; });
  T.frame = makeTex((x, y) => { const v = Math.sin(y * .1 + Math.sin(x * .3)) * 5 + nz(8); return [70 + v, 32 + v * .7, 22 + v * .5]; });
  T.rug = makeTex((x, y) => { const v = nz(16), s = (y >> 3) % 4; return s === 0 ? [40 + v, 34 + v, 36 + v] : s === 2 ? [150 + v, 136 + v, 112 + v] : [70 + v, 58 + v, 56 + v]; });
  T.shelf = [0, 1, 2, 3].map(() => l901Shelf()); T.shelfMud = [0, .22].map(m => l901Shelf({ mud: m + .01 })); T.shelfOld = [0, 1].map(() => l901Shelf({ cols: [[70, 60, 54], [50, 48, 50], [88, 72, 58], [40, 44, 52]], wood: [54, 42, 36] }));
  T.shelfCold = [0, 1].map(() => l901Shelf({ cols: [[80, 96, 110], [58, 74, 92], [120, 128, 128], [70, 84, 80]], wood: [66, 72, 74], mud: 0 }));
  T.shelfHell = [0, 1].map(() => l901Shelf({ cols: [[96, 10, 12], [40, 6, 8], [24, 20, 22], [130, 24, 20], [80, 60, 30]], wood: [46, 14, 12] }));
  T.page = makeTex((x, y) => { const v = nz(8); return y % 9 < 2 && x > 12 && x < 116 && (x * 7 + y * 13) % 23 > 5 && x % 64 > 5 ? [96 + v, 84 + v, 72 + v] : [222 + v, 212 + v, 186 + v]; });
  T.glyph = {};
  return T;
}
// 読み方のポスター：文字の種類 s の、文字と音の対応
function l901Poster(s) {
  const T = l901Tex(); if (T.glyph[s]) return T.glyph[s]; const ks = [...'あいうえおかきくけこさし'];
  return (T.glyph[s] = l53Draw(l53Flat(226, 216, 186, 8), c => { c.fillStyle = '#7a2a20'; c.fillRect(4, 4, 120, 20); l20Text(c, [['文字の よみかた', 64, 14, 15, '#fff4dc', 110, .9]]); ks.forEach((k, i) => { const x = 22 + (i % 4) * 28, y = 42 + (i / 4 | 0) * 30; l20Text(c, [[l901Glyph(k, s), x, y, 14, '#22201c', 24, 1], [k, x, y + 14, 10, '#7a2a20', 14, 1]]); }); }));
}
// フェーズ 5：本の題材に変わった部屋
function l901Theme(k) {
  const T = l901Tex(); if (T['w_' + k]) return; const f = makeFbm(7), g = makeFbm(5), nz = q => (rnd() - .5) * q;
  const W = { fire: [(x, y) => { const v = f(x, y) * 12 + nz(12), e = Math.abs(g(x, y)) < .07; return e ? [255, 110 + v, 30] : [54 + v, 24 + v, 18 + v]; }, [30, 14, 10]], ice: [(x, y) => { const v = f(x, y) * 14 + nz(8), e = Math.abs(g(x, y)) < .04 ? 40 : 0; return [122 + v + e, 158 + v + e, 186 + v + e]; }, [86, 116, 140]], wood: [(x, y) => { const v = Math.sin(x * .5 + f(x, y * .25) * 3) * 16 + nz(12); return [52 + v, 40 + v, 32 + v]; }, [26, 22, 16]],
    clock: [(x, y) => { const X = x % 64 - 32, Y = (y % 64) - 30, r = Math.hypot(X, Y), v = nz(8); if (r < 20) return r > 17 ? [150 + v, 108 + v, 50 + v] : (Math.abs(X) < 1.5 && Y < 0 && Y > -13) || (Math.abs(Y) < 1.5 && X > 0 && X < 9) ? [30, 16, 14] : [206 + v, 184 + v, 146 + v]; return [70 + v, 24 + v, 22 + v]; }, [40, 16, 12]], sea: [(x, y) => { const v = f(x, y) * 12 + nz(10), d = y / 128; return [70 - d * 40 + v, 22 + v, 34 + d * 10 + v]; }, [16, 10, 18]] }[k];
  T['w_' + k] = k === 'fire' ? withEmit(l901Wall(...W).near, (x, y, r) => r > 200 ? 190 : 0) : l901Wall(...W);
  const F = { fire: [44, 26, 22], ice: [140, 170, 192], wood: [58, 46, 30], clock: [84, 36, 28], sea: [40, 12, 22] }[k], C = { fire: [40, 18, 14], ice: [110, 140, 164], wood: [20, 20, 18], clock: [60, 22, 20], sea: [36, 10, 18] }[k];
  T['f_' + k] = k === 'sea' ? T.fSea : withMip(makeTex((x, y) => { const v = f(x, y) * 12 + nz(k === 'wood' ? 34 : 14), j = k === 'clock' && (x % 32 < 1 || y % 32 < 1) ? -20 : 0; return [F[0] + v + j, F[1] + v + j, F[2] + v + j]; }));
  T['c_' + k] = withMip(makeTex((x, y) => { const v = f(x, y) * 8 + nz(8); return [C[0] + v, C[1] + v, C[2] + v]; }));
  T['l_' + k] = withMip(paintOver(T['c_' + k].near, (x, y) => { const d = Math.hypot(x - 64, y - 64); return d < 10 ? [255, k === 'ice' ? 250 : 130, k === 'ice' ? 255 : 90] : null; }));
}
// 壁の裂け目：縦に細長く裂けた 1 本の割れ目だけを描く（放射状のひびは、脚のある生き物に見えるので描かない）
function l901Crack(th) {
  const T = l901Tex(), id = 'k_' + (th || ''); if (T[id]) return T[id]; const L = [], N = 13; for (let k = 0; k <= N; k++) { const e = Math.sin(k / N * Math.PI); L.push([64 + Math.sin(k * 1.3) * 5 + (rnd() - .5) * 6, 12 + k * 8, 1 + e * (9 + rnd() * 5)]); }
  return (T[id] = l53Draw(th ? T['w_' + th].near : T.red.near, c => { for (const [m, col] of [[5, 'rgba(14,2,4,.45)'], [0, '#040102']]) { c.fillStyle = col; c.beginPath(); L.forEach(([x, y, w], i) => c[i ? 'lineTo' : 'moveTo'](x - w - m, y)); [...L].reverse().forEach(([x, y, w]) => c.lineTo(x + w + m, y)); c.fill(); } }));
}
function l901Skin(ph, th) {
  const T = l901Tex(); if (th) l901Theme(th);
  return [null,
    { wall: T.white, floor: T.fRed, floors: [T.fRed], ceil: T.cWhite, lamp: T.lWhite, win: T.wDay, shelf: T.shelf, amb: .3, pow: .95, fog: [24, 18, 14], fogK: .05 },
    { wall: T.damp, floor: T.fDamp, floors: [T.fDamp, T.fMud], ceil: T.cDamp, lamp: T.lDamp, win: T.wDamp, shelf: T.shelfMud, amb: .24, pow: .75, fog: [34, 32, 22], fogK: .085 },
    { wall: T.night, floor: T.fNight, floors: [T.fNight], ceil: T.cNight, lamp: T.cNight, win: T.wNight, shelf: T.shelfOld, amb: .035, pow: 0, fog: [2, 2, 3], fogK: .12 },
    { wall: T.cold, floor: T.fWater, floors: [T.fWater], ceil: T.cCold, lamp: T.lCold, win: T.wCold, shelf: T.shelfCold, amb: .22, pow: .7, fog: [30, 42, 50], fogK: .07 },
    { wall: th ? T['w_' + th] : T.red, floor: th ? T['f_' + th] : T.fHell, floors: [th ? T['f_' + th] : T.fHell], ceil: th ? T['c_' + th] : T.cHell, lamp: th ? T['l_' + th] : T.lHell, win: T.wHell, shelf: T.shelfHell, amb: .34, pow: .8, fog: th === 'ice' ? [40, 54, 66] : th === 'wood' ? [10, 12, 9] : [48, 6, 6], fogK: .06 }][ph];
}
