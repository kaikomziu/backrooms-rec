// ============================================================
//  Wiki の地図の書き出し（ブラウザ側）。tools/wiki-maps.mjs から読み込む
//  ・MAPS に 1 件足すと、地図が 1 枚増える。id が画像の名前（wiki/maps/<id>.webp）になる
//      id   ：画像の名前      lv：Wiki のページの名前（wiki/levels.js の id）      t：地図の題
//      seed ：地形を決める種（同じ番号なら、いつも同じ地図になる）
//      go   ：その階層を作る手順      draw(w, m)：描き方（w は world）
//      fix  ：毎回同じ所・変わる所の説明
//  ・目印（m.mark）は絵に焼き付けず、位置だけを maps.js に書き出す。Wiki の側で番号を重ねる
//      種類：spawn 着く所 / exit 出口 / none 行き先が未作成の出口 / key 大事な物・場所 / danger 危険
// ============================================================
const WM = (() => {
  const PAL = { bg: '#0b0c0a', wall: '#4a4a42', edge: '#6d6c60', floor: '#b9b08c' };
  const mod = (v, p) => ((v % p) + p) % p;
  const rgb = a => `rgb(${a.map(v => Math.max(0, Math.min(255, v | 0))).join(',')})`;

  // 1 枚の地図。x0〜y1 は階層の座標、px は横幅の画素数
  class Sheet {
    view(x0, y0, x1, y1, px = 1000) {
      this.x0 = x0; this.y0 = y0; this.s = Math.min(px / (x1 - x0), 1100 / (y1 - y0)); this.w = Math.round((x1 - x0) * this.s); this.h = Math.round((y1 - y0) * this.s);
      this.x1 = x1; this.y1 = y1; const c = this.c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const g = this.g = c.getContext('2d'); g.fillStyle = PAL.bg; g.fillRect(0, 0, this.w, this.h); g.lineJoin = g.lineCap = 'round'; this.items = []; return this;
    }
    X(x) { return (x - this.x0) * this.s; }
    Y(y) { return (y - this.y0) * this.s; }
    rect(x0, y0, x1, y1, col) { this.g.fillStyle = col; const a = this.X(x0), b = this.Y(y0); this.g.fillRect(a, b, this.X(x1) - a + .4, this.Y(y1) - b + .4); }
    frame(x0, y0, x1, y1, col, lw = 2, dash = []) { const g = this.g; g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash); g.strokeRect(this.X(x0), this.Y(y0), (x1 - x0) * this.s, (y1 - y0) * this.s); g.setLineDash([]); }
    disc(x, y, r, col, ry) { const g = this.g; g.fillStyle = col; g.beginPath(); g.ellipse(this.X(x), this.Y(y), r * this.s, (ry ?? r) * this.s, 0, 0, 7); g.fill(); }
    ring(x, y, r, col, lw = 2) { const g = this.g; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(this.X(x), this.Y(y), r * this.s, 0, 7); g.stroke(); }
    line(ps, col, lw, dash = []) { const g = this.g; g.strokeStyle = col; g.lineWidth = lw * this.s; g.setLineDash(dash); g.beginPath(); ps.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](this.X(p[0]), this.Y(p[1]))); g.stroke(); g.setLineDash([]); }
    // 向きのある箱：(c, s) は横の向き、hw・hd は半分の幅
    box(o, col, hw = o.hw, hd = o.hd) { const g = this.g; g.fillStyle = col; g.beginPath(); [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](this.X(o.x + a * o.c - b * o.s), this.Y(o.y + a * o.s + b * o.c))); g.fill(); }
    text(t, x, y, size = 15, col = '#efe9d2', bg = 'rgba(8,9,7,.62)') {
      const g = this.g; g.font = `600 ${size}px "Yu Gothic UI","Hiragino Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const W = g.measureText(t).width + 8, a = Math.max(W / 2, Math.min(this.w - W / 2, this.X(x))), b = Math.max(size * .7, Math.min(this.h - size * .7, this.Y(y)));
      if (bg) { g.fillStyle = bg; g.fillRect(a - W / 2, b - size * .68, W, size * 1.36); } g.fillStyle = col; g.fillText(t, a, b);
    }
    // 1 画素ずつ色を決める。fn(x, y) → [r, g, b] か null（何もしない）
    paint(fn, step = 1) { const im = this.g.getImageData(0, 0, this.w, this.h), d = im.data; for (let j = 0; j < this.h; j += step) for (let i = 0; i < this.w; i += step) { const c = fn(this.x0 + (i + step / 2) / this.s, this.y0 + (j + step / 2) / this.s); if (!c) continue; for (let b = j; b < Math.min(this.h, j + step); b++) for (let a = i; a < Math.min(this.w, i + step); a++) { const k = (b * this.w + a) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; } } this.g.putImageData(im, 0, 0); }
    mark(k, t, x, y) {
      if (!(x >= this.x0 && y >= this.y0 && x <= this.x1 && y <= this.y1)) return; let o = this.items.find(q => q.k === k && q.t === t); if (!o) this.items.push(o = { k, t, p: [] });
      if (o.p.some(p => Math.hypot(p[2] - x, p[3] - y) * this.s < 16)) return; o.p.push([+(this.X(x) / this.w * 100).toFixed(2), +(this.Y(y) / this.h * 100).toFixed(2), x, y]);
    }
  }

  // ---- マス目の階層 ----
  const lum = (w, x, y) => { const N = w.LR, i = Math.min(w.LW - 1, x * N | 0), j = Math.min(w.LH - 1, y * N | 0); return w.lmap ? w.lmap[j * w.LW + i] : 1; };
  function grid(m, w, o = {}) {
    const { MW, MH, map } = w, F = o.floor || [186, 176, 140], W = o.wall || [92, 90, 78], ox = o.ox || 0, oy = o.oy || 0, at = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? 1 : map[y * MW + x];
    const open = o.solid ? (x, y) => !o.solid(x, y) : (x, y) => !at(x, y), sh = (x, y) => o.dark ? 1 : .5 + .5 * Math.min(1, lum(w, x, y) * (o.gain || 1.2));
    m.paint((x, y) => {
      const X = Math.floor(x + ox), Y = Math.floor(y + oy); if (X < 0 || Y < 0 || X >= MW || Y >= MH) return null;
      if (open(X, Y)) { let c = o.tint && o.tint(X, Y, x + ox, y + oy) || F, k = sh(x + ox, y + oy); return [c[0] * k, c[1] * k, c[2] * k]; }
      let near = false; for (let b = -1; b < 2 && !near; b++) for (let a = -1; a < 2; a++) if (X + a >= 0 && Y + b >= 0 && X + a < MW && Y + b < MH && open(X + a, Y + b)) { near = true; break; } if (!near) return null;
      const v = at(X, Y), q = o.cells && o.cells[v]; return q || W;
    });
    if (o.boxes !== false && w.boxes) furn(m, w.all || w.boxes, o.furn, ox, oy);
  }
  // 家具・段差などの立体
  function furn(m, list, col = 'rgba(70,58,40,.55)', ox = 0, oy = 0) { for (const b of list) { if (!b.solid || b.hidden || b.z0 > .9 || b.x1 - b.x0 > 60 || b.y1 - b.y0 > 60) continue; m.rect(b.x0 - ox, b.y0 - oy, b.x1 - ox, b.y1 - oy, col); } }
  function cells(m, w, tb, ox = 0, oy = 0) { for (let i = 0; i < w.map.length; i++) { const q = tb[w.map[i]]; if (q) m.mark(q[0], q[1], i % w.MW + .5 - ox, (i / w.MW | 0) + .5 - oy); } }
  function uses(m, w, tb, map = (x, y) => [x, y]) { for (const s of w.sprites) { const q = tb[s.use]; if (q) { const p = map(s.x, s.y); m.mark(q[0], q[1], p[0], p[1]); } } }
  const spawn = (m, w, t = '着く場所（例）') => m.mark('spawn', t, w.spawn.x, w.spawn.y);
  // 歩ける所を調べて塗る（形がマス目ではない階層）
  function walk(m, w, floor, wall, off = [0, 0], step = 2) { const s = step; const free = (x, y) => { try { return !blockedAt(x + off[0], y + off[1]); } catch (e) { return false; } }; m.paint((x, y) => free(x, y) ? (typeof floor === 'function' ? floor(x, y) : floor) : typeof wall === 'function' ? wall(x, y) : wall, s); }
  // 地面の色がそのまま入っている階層（vale）
  function vale(m, w, gain = 1, flat = [150, 130, 98], soft = 0) { const v = w.vale; m.paint((x, y) => { const i = Math.min(v.w - 1, Math.max(0, x * v.N | 0)), j = Math.min(v.h - 1, Math.max(0, y * v.N | 0)), k = (j * v.w + i) * 3; if (!(v.rgb[k] + v.rgb[k + 1] + v.rgb[k + 2])) return flat; return [soft + v.rgb[k] * gain, soft + v.rgb[k + 1] * gain, soft + v.rgb[k + 2] * gain]; }); }

  // 拡張都市 η：屋内と、街並み
  function cnRoom(m, w, T) { m.view(0, 0, w.MW, w.MH, 1100); grid(m, w, { floor: [214, 206, 186], wall: [92, 90, 84], gain: 1.6, furn: 'rgba(96,78,56,.55)' }); for (const s of w.sprites) { const q = T[s.k] || T[s.role]; if (q && s.use) m.mark(q[0], q[1], s.x, s.y); } }
  function town(m, w, bld) { const c = w.cn, G = CN_G, P = { [G.ns]: [112, 110, 104], [G.ew]: [112, 110, 104], [G.cross]: [112, 110, 104], [G.zns]: [150, 148, 140], [G.zew]: [150, 148, 140], [G.park]: [84, 122, 74], [G.lawn]: [84, 122, 74], [G.river]: [74, 122, 156], [G.walk]: [146, 140, 124], [G.lot]: [130, 126, 116] }; m.paint((x, y) => { const i = cnI(c, x, y); if (c.ht[i] > .3) { const k = .8 + Math.min(.5, c.ht[i] / 90); return bld.map(v => v * k); } return P[c.gt[i]] || [130, 126, 116]; }); }

  // 陰りゆく灰の屋外：木や岩を、影の丸で描く
  const gray = (m, S) => { for (const o of new Set(S.objs.concat(S.cells.flat()))) if (!o.dyn && o.r > .5) m.disc(o.x, o.y, Math.min(.9, o.r * .4), 'rgba(40,42,38,.55)'); };
  return { gray, PAL, mod, rgb, Sheet, grid, furn, cells, uses, spawn, walk, vale, lum, cnRoom, town };
})();

// ============================================================
//  描く地図の表
// ============================================================
const WM_MADE = n => /20 ?η$/.test(n) && !/420/.test(n) || !!l20Key(n);
const wmTo = list => list.map(n => n.replace(/ η/, 'η') + (WM_MADE(n) ? '' : '（未作成）')).join('・');
const wmKind = list => list.some(WM_MADE) ? 'exit' : 'none';
// 行き先（name）の階層があれば「出口」、無ければ、その物だけの印（key）。key が空なら印を付けない（ゲームにも出ていない）
const wmTry = (name, label, key = '') => WM_MADE(name) ? ['exit', `${label} → ${name.replace(/ η/, 'η')}`] : key ? ['key', key] : null;
const MAPS = [
  { id: 'level0', lv: 'level0', seed: 1207, go: () => dev.start(), t: 'The Lobby', fix: '毎回、部屋の並びと出口の場所が変わる。全体の広さ（63×63 マス）と、中央から始まること、出口の種類と数は同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); const r = w.remodel, b = w.blueRoom, S = (q, x, y) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1;
    WM.grid(m, w, { floor: [206, 186, 104], wall: [104, 92, 44], tint: (x, y) => w.floor[y * w.MW + x] === 1 ? [20, 18, 12] : S(r, x, y) ? [206, 206, 200] : S(b, x, y) ? [96, 140, 214] : null });
    WM.spawn(m, w, '始まる場所（いつも中央）'); for (const e of w.exits) m.mark('exit', e.type === 'pit' ? '床の穴 → Level 1' : '下り階段 → Level 1', e.x + .5, e.y + .5);
    for (const s of w.weak) m.mark('exit', '傷んだ床（踏み破る）→ The Void', s.x + .5, s.y + .5); m.mark('exit', '改装された区画の白い扉 → Level 0.2', r.door.x + .5, r.door.y + .5); m.mark('exit', '青い光の区画 → Level 1005η', (b.x0 + b.x1 + 1) / 2, (b.y0 + b.y1 + 1) / 2); m.mark('exit', '駅の入口の階段 → Level 20η', w.station.cx, w.station.cy);
    if (w.pails) m.mark('exit', '水のたまったバケツ（6 回飲む）→ Level 0.6η', w.pails.x, w.pails.y);
    if (w.pit421) m.mark('exit', 'ボールプール → Level 421', w.pit421.x, w.pit421.y);
    if (w.vent01) m.mark('exit', '壁の通気口 → Level 0.1', w.vent01.cx, w.vent01.cy);
    const t = w.tun8n; if (t) m.mark('exit', '白いパネルの通路 → Level 8η', t.x + t.dx * .6, t.y + t.dy * .6); } },
  { id: 'level01', lv: 'level01', seed: 777, go: () => dev.level01(), t: 'The Danger Zone', fix: '部屋の並び、物置と裂け目の場所は毎回変わる。西に着いて東ほど荒れていること、どこからでも 13 マス以内に物置があること、裂け目が東の奥に 2 か所あることは同じ。', draw(w, m) {
    m.view(0, 3, w.MW, w.MH); WM.grid(m, w, { floor: [214, 120, 92], wall: [104, 34, 28], tint: (x, y) => { const d = z01Dec(x); return [214 - d * 70, 120 - d * 62, 92 - d * 46]; } }); WM.spawn(m, w, '着く場所'); for (const d of w.doors) m.mark('key', '物置の扉（消灯のあいだ隠れる）', d.x + .5, d.y + .5); for (const e of w.exits) if (e.type === 'torn') m.mark('exit', '白い壁が見える裂け目 → Level 0.2', e.x + .5, e.y + .5); } },
  // 出口のある区画は、ふつうは歩いているうちに現れる。地図では、1 つずつ置いて見せる
  { id: 'level06n', lv: 'level06n', seed: 606, go: () => { dev.level06n(); const w = level06n; w.chunks[25 - 7] = g6Chunk(w.R, 'inf'); w.chunks[23 + 7] = g6Chunk(w.R, 'ruin'); g6Compose(w); }, t: 'Glitch Lobby（ある瞬間の一部）', fix: '果てが無く、見ていない所は歩くたびに作り直される。この地図は、ある瞬間のまわりだけを写した例。10×10 マスの区画が並ぶことと、出口の種類は同じ。', draw(w, m) {
    m.view(10, 10, 60, 60); WM.grid(m, w, { floor: [186, 186, 186], wall: [84, 84, 84], gain: 1.3, tint: (x, y) => w.floorVar[y * w.MW + x] === 1 ? [226, 120, 96] : null }); WM.spawn(m, w, '着く場所（例）');
    for (const c of w.chunks) { if (c.inf) m.mark('exit', '「Infinity」の扉 → Level 0', c.px + 5.5, c.py + 5.4); if (c.ruin) { m.rect(c.px + 3, c.py + 3.2, c.px + 7.4, c.py + 6.8, '#000'); m.mark('exit', '無と化した廃墟 → Level !', c.px + 5.2, c.py + 6); } }
    let n = 0; for (let i = 0; i < w.floorVar.length; i++) if (w.floorVar[i] === 1 && n++ < 60) m.mark('danger', 'ちらつく床（外れ落ちる）', i % w.MW + .5, (i / w.MW | 0) + .5); } },
  { id: 'level02', lv: 'level02', seed: 22, go: () => dev.level02(), t: 'Remodeled Mess', fix: '部屋の並びは毎回変わる。見ていない間にも改装が進み、壁や扉が変わる。白い扉（西）と、凍った部屋（北東か南東の隅）が離れて置かれるのは同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); const q = w.ice; WM.grid(m, w, { floor: [198, 196, 184], wall: [96, 98, 96], tint: (x, y) => x >= q.ax && x <= q.bx && y >= q.ay && y <= q.by ? [150, 200, 226] : null });
    WM.spawn(m, w, '着く場所'); WM.cells(m, w, { 52: ['exit', '白い扉 → Level 0'], 53: ['danger', 'ふさがれた偽の扉（開かない）'] }); WM.uses(m, w, { l02radio: ['exit', '凍った部屋のラジオ → Level 0.3'] }); } },
  { id: 'level03', lv: 'level03', seed: 33, go: () => dev.level03(), t: 'The Icy Rooms', fix: '部屋の並びと物の場所は毎回変わる。ヒーター 7 台、木の扉 1 枚は同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [176, 200, 212], wall: [76, 92, 102] }); WM.spawn(m, w); WM.cells(m, w, { 54: ['danger', '通気口（霜の霧で、早く凍える）'], 55: ['exit', '木の扉 → Level 4'] }); WM.uses(m, w, { l03heater: ['key', 'ヒーター（暖まる）'], l03mail: ['key', 'ノートパソコン（メールが読める）'] }); } },
  { id: 'level1', lv: 'level1', seed: 41, go: () => dev.level1(), t: 'Habitable Zone', fix: '倉庫の並び、エレベーター、階段の場所は毎回変わる。The Hub へ行く手順の場所（枠で囲んだ所）だけは、いつも同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [160, 160, 152], wall: [84, 84, 80], cells: { 5: [122, 92, 58] } }); const r = w.route, d = r.dup;
    WM.spawn(m, w, '着く場所（階段から来たとき）'); WM.cells(m, w, { 10: ['exit', 'エレベーター → Level 2'], 6: ['exit', '扉 → Level 2'], 11: ['key', '上り階段（別の倉庫へ）'], 121: ['exit', '電車のロゴの扉 → Level 20η'] });
    m.frame(9, 11, 15, 36, '#ffd24a', 2.5, [8, 6]); m.frame(r.room.x0 - 2, r.room.y0 - 2, r.room.x1 + 3, r.room.y1 + 3, '#ffd24a', 2.5, [8, 6]);
    m.mark('key', 'Hub への手順：鉄の扉', r.door[0] + .5, r.door[1] + .5); m.mark('key', 'Hub への手順：行き止まり', r.deadEnd[0] + .5, r.deadEnd[1] + .5); m.mark('exit', 'Hub への手順：A と B の部屋 → The Hub', (r.room.x0 + r.room.x1 + 1) / 2, (r.room.y0 + r.room.y1 + 1) / 2); WM.uses(m, w, { crate: ['key', '木箱（水・電池・食べ物）'] }); if (w.funF) m.mark('exit', '明かりのもれる床 → Level Fun', w.funF.x, w.funF.y); } },
  { id: 'hub', lv: 'hub', seed: 51, go: () => dev.hub(), t: '中心のまわり（上：マイナス側、下：プラス側）', fix: '番号の扉の場所はいつも同じ。黒い扉の並びは毎回変わる。中心から ±54・±162・±486 マスの扉（番号 4・5・6）は、この図の外にある。', draw(w, m) {
    const X = w.x0; m.view(0, 0, 62, 24); const half = (a, oy) => { const s = new WM.Sheet().view(a, 0, a + 62, 10, m.w); WM.grid(s, w, { floor: [214, 142, 66], wall: [96, 66, 38], gain: 1.6 }); m.g.drawImage(s.c, 0, m.Y(oy)); for (let y = 0; y < 10; y++) for (let x = a; x < a + 62; x++) { const v = w.map[y * w.MW + x]; if (v === 12) { const n = w.doorNum.get(x) ?? w.doorNum.get(y * w.MW + x); m.mark('exit', n < 0 ? '茶色い扉（マイナスの番号の階層へ）' : '茶色い扉（0 から順に、その番号の階層へ）', x + .5 - a, y + .5 + oy); m.text(String(n), x + .5 - a, oy + 2.2, 17); } if (v === 13) m.mark('danger', '黒い扉（開かない）', x + .5 - a, y + .5 + oy); } for (const q of w.sprites) if (q.x > a && q.x < a + 62 && q.use === 'hubcot') m.mark('key', '避難所（水・缶詰・寝台）', q.x - a, q.y + oy); if (X >= a && X < a + 62) m.mark('spawn', '中心（番号 0 の扉の前）', X + .5 - a, 3 + oy); }; half(X - 59, 1); half(X - 2, 13); } },
  { id: 'manila', lv: 'manila', seed: 52, wait: 1800, go: () => { dev.start(); dev.enterManila(); }, t: 'The Manila Room', fix: '部屋の形はいつも同じ。', draw(w, m) {
    m.view(0, 0, 7, 7, 520); WM.grid(m, w, { floor: [206, 176, 112], wall: [112, 92, 56] }); m.mark('exit', '西の扉（入ってきた側）→ Level 0 の元の場所', .5, 3.5); m.mark('exit', '東の扉（もう一方）→ Level 0 の知らない場所', 6.5, 3.5); WM.uses(m, w, { pamphlet: ['key', 'テーブルのパンフレット'], water: ['key', 'アーモンドウォーター'] }); } },
  { id: 'level2', lv: 'level2', seed: 61, go: () => dev.level2(), t: 'Pipe Dreams', fix: '通路の並びは毎回変わり、歩いている間にも、見ていない所で組み変わる。円形の部屋 3 つと、その中の時計のような機械は動かない。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [176, 122, 82], wall: [84, 56, 42] }); WM.spawn(m, w); WM.uses(m, w, { clock: ['key', '円形の部屋（時計のような機械）'], l2down: ['exit', '下り階段 → Level 3'] }); WM.cells(m, w, { 10: ['exit', 'エレベーター（何度か「上」を押す）→ Level 20η'] }); } },
  { id: 'level3', lv: 'level3', seed: 72, go: () => dev.level3(), t: 'Electrical Station', fix: '通路と電気室の場所は毎回変わる。西の端に着き、東の端に非常口があるのは同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [168, 154, 122], wall: [92, 66, 52] }); WM.spawn(m, w, '着く場所（西の端）'); for (const r of w.rooms) { const c = r.center; m.mark('key', '電気室（ブレーカー）', c % w.MW + .5, (c / w.MW | 0) + .5); } m.mark('exit', '非常口 → Level 4', w.exit.x + .5, w.exit.y + .5); if (w.pit421) m.mark('exit', 'ボールプール → Level 421', w.pit421.x, w.pit421.y); for (const s of w.sprites) if (s.use === 'esgen') m.mark('key', '発電機', s.x, s.y); for (const s of w.sprites) if (s.use === 'esmach') m.mark('danger', '機械（赤いランプが点いたら離れる）', s.x, s.y); m.mark('danger', 'ふさがった上り階段', w.up.x, w.up.y + .5); } },
  { id: 'level4', lv: 'level4', seed: 81, go: () => dev.level4(), t: 'The Abandoned Office（同じ番号の扉どうしがつながる）', fix: '部屋の並びと扉のつながりは、着くたびに変わる。部屋は 9 つ。同じ回の中では、つながりは変わらない。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH, 1100); WM.grid(m, w, { floor: [186, 192, 186], wall: [84, 94, 98], cells: { 32: [126, 164, 190] } }); WM.spawn(m, w, '着く場所');
    WM.cells(m, w, { 39: ['exit', '閉まったエレベーター → Level 5（まれに Level 6）'], 122: ['exit', '地下鉄のロゴの扉 → Level 20η'], 38: ['danger', '非常口（戻れない）'], 33: ['key', '自動販売機（水・食べ物・電池）'], 37: ['key', 'コンセント（ライトの充電）'], 36: ['key', 'Wi-Fi ルーター'], 34: ['key', '更衣室のロッカー'] }); WM.uses(m, w, { l4cool: ['key', 'ウォーターサーバー'], l4dir: ['key', '案内板（エレベーターへの道順）'], ad521: ['exit', '広告「休憩室あります」 → Level 521'], base71: ['exit', '板でふさがれた扉 → Level 71'] }); for (const r of w.rooms) m.text(r.name, r.cx, r.cy, 15, '#ffffff', '#1c2a30'); m.mark('exit', '扉の開いたエレベーター → Level 110η', w.elev110.at.x ?? w.elev110.P?.[0], w.elev110.at.y ?? w.elev110.P?.[1]);
    let n = 0; const seen = new Set(); for (const [i, d] of w.doors) { if (seen.has(i) || !d.to) continue; seen.add(i); seen.add(d.to.i); n++; for (const q of [d, d.to]) m.text(String(n), q.x + .5 - q.nx * .4, q.y + .5 - q.ny * .4, 15, '#ffe48a', '#3a2408'); } } },
  { id: 'level5', lv: 'level5', seed: 91, go: () => dev.level5(), t: 'The Hotel', fix: '客室や廊下の並びは、階を移るたびに変わる。「LOBBY」の扉、下り階段、エレベーター、ビバリールーム、ボイラールーム、青い田園の絵は、どの階にもある。', draw(w, m) {
    const S = (q, x, y) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1; m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [172, 96, 82], wall: [92, 62, 40], gain: 1.6, furn: 'rgba(48,24,16,.5)', tint: (x, y) => S(w.bev, x, y) ? [196, 160, 92] : S(w.boil, x, y) ? [150, 146, 140] : S(w.hall, x, y) ? [186, 122, 74] : null });
    const mid = q => [(q.x0 + q.x1 + 1) / 2, (q.y0 + q.y1 + 1) / 2]; WM.spawn(m, w); m.mark('danger', '「LOBBY」の扉（入ると終わり）', w.lobby.x + .5, w.lobby.y + .5); m.mark('exit', '下り階段 → Level 6', w.stairs.x + .5, w.stairs.y + .5); m.mark('exit', '青い田園の絵 → Level 28', w.keepPic.x + .5, w.keepPic.y + .5); WM.cells(m, w, { 42: ['key', 'エレベーター（別の階へ）'], 43: ['danger', '電話（出ると誘われる）'], 210: ['exit', '「レストランコーナー」の扉 → Level 6.1η'] }); m.mark('key', 'ビバリールーム', ...mid(w.bev)); m.mark('danger', 'ボイラールーム（蒸気）', ...mid(w.boil)); m.mark('key', 'メインルーム', ...mid(w.hall)); WM.uses(m, w, { bag: ['key', '布の袋（銅貨）'] }); } },
  { id: 'level6', lv: 'level6', seed: 101, go: () => dev.level6(), t: 'Lights Out（明かりを付けて見た図）', fix: '壁の並びはいつも同じで、着く場所だけが変わる。実際は真っ暗で、ライトも手の届く範囲しか照らさない。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [92, 92, 98], wall: [44, 44, 52], dark: true, tint: (x, y) => w.floor[y * w.MW + x] === 1 ? [6, 6, 10] : null }); WM.spawn(m, w); m.mark('exit', '上り階段（ジャズが聞こえる）→ Level 5', w.stairs.x + .5, w.stairs.y + .5); m.mark('exit', '潮の匂いの扉 → Level 7', w.sea.x + .5, w.sea.y + .5); for (const h of w.holes) m.mark('exit', '床の穴（冷たい風）→ Level 8', h.x + .5, h.y + .5); WM.cells(m, w, { 211: ['exit', '騒々しい声が聞こえるドア → Level 6.1η'] }); WM.uses(m, w, { l6note: ['key', '落ちている紙'] }); } },
  { id: 'level61', lv: 'level61', seed: 111, go: () => dev.level61(), t: 'The Snackrooms', fix: '店の間取りはいつも同じ。飾りつけと、客の顔ぶれは変わる。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [190, 140, 92], wall: [84, 56, 40], gain: 1.5 }); WM.spawn(m, w, '着く場所'); WM.cells(m, w, { 96: ['exit', '表の扉 → Level 11'], 59: ['exit', '裏口（STAFF ONLY）→ Level 11'], 60: ['exit', '物置の「-206」の階段 → Level -206'], 58: ['danger', '酒瓶（取ると怒られる）'] });
    WM.uses(m, w, { l61staff: ['key', 'カウンターの店員（注文）'], l61pie: ['key', 'ケースのパイ'], l61fridge: ['danger', '冷蔵庫（勝手に開けない）'], l61pool: ['key', 'ビリヤード台'], l61juke: ['key', 'ジュークボックス'], l61clock: ['key', '柱時計'], l61talk: ['key', '客（話せる）'], l61cook: ['key', '料理人'], l61mirror: ['key', '洗面所の鏡'] }); } },
  { id: 'level7', lv: 'level7', seed: 121, go: () => dev.level7(), t: 'Thalassophobia', fix: '家の間取り、島の並び、洞窟の場所は毎回変わる。家が 11 軒前後と、鍾乳洞が 2 つあるのは同じ。海の端は霧。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [52, 104, 128], wall: [150, 140, 118], dark: true, furn: 'rgba(120,92,60,.75)', tint: (x, y) => { const z = w.zone[y * w.MW + x]; return z === 1 ? [150, 172, 172] : z > 1 ? [88, 112, 104] : null; } }); WM.spawn(m, w); WM.cells(m, w, { 61: ['exit', '「EXIT」の扉 → Level 4'], 62: ['exit', '洞窟の奥の入口 → Level 37'], 69: ['exit', '水の無い横穴 → Level 8'], 212: ['exit', '「BUFFET」の扉 → Level 6.1η'] }); WM.uses(m, w, { l7bed: wmTry('Level 178', 'ベッド') }); if (w.duckF) m.mark('exit', '黄色いアヒル → Level Fun', w.duckF.x, w.duckF.y); for (const c of w.caves) m.text('鍾乳洞', c.cx, c.cy - 4, 15); } },
  { id: 'level8', lv: 'level8', seed: 131, go: () => dev.level8(), t: 'The Cave System', fix: '洞窟の並びは毎回変わる。広間の種類（酸の川・タール・液体酸素・アーモンド鍾乳石・冠水）は 1 つずつある。同じ記号の曲がり角どうしが、離れた場所でつながっている。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.walk(m, w, [138, 122, 98], [30, 27, 23]); const T = { acid: ['danger', '酸の川（平らな石を渡る）', 'rgba(150,210,60,.45)'], tar: ['danger', 'タール（沈む）', 'rgba(14,12,14,.6)'], oxy: ['danger', '液体酸素（近づくと凍える）', 'rgba(110,190,240,.5)'], almond: ['key', 'アーモンド鍾乳石の水（回復）', 'rgba(230,214,180,.4)'], water: ['exit', '冠水の広間（潜る）→ Level 7', 'rgba(50,110,160,.55)'] };
    for (const k in T) { const n = w[k]; m.disc(n.x, n.y, n.r * .72, T[k][2]); } for (const s of w.stones) m.disc(s[0], s[1], .5, '#d8d0b8'); for (const k in T) m.mark(T[k][0], T[k][1], w[k].x, w[k].y);
    WM.spawn(m, w); m.mark('exit', '明るい「出口」 → Level 10', w.exitEnd.x, w.exitEnd.y); m.mark('exit', 'コンクリートの通路 → Level 9', w.conEnd.x, w.conEnd.y); for (const b of w.bags) m.mark('key', '落ちている鞄（電池・メモ）', b.x, b.y); w.portals.forEach((p, i) => { m.text('◇△○'[i] || '□', p.ax, p.ay, 16, '#ffe48a', '#3a2408'); m.text('◇△○'[i] || '□', p.bx, p.by, 16, '#ffe48a', '#3a2408'); }); } },
  { id: 'level9', lv: 'level9', seed: 146, wait: 2500, go: () => dev.level9(), t: 'The Darkened Suburbs（一区画のまとまり）', fix: '町は果てなく続き、見ていない間に道も家も組み変わる。この図は、着いた直後のまわりだけ。目印の種類は変わらない。', draw(w, m) {
    const S = 28, X = 199 * S, a = [X, X, X + 3 * S, X + 3 * S]; m.view(...a); m.rect(...a, '#1d2a1e'); const cs = [...w.chunks.values()].filter(c => c.houses);
    for (const c of cs) { for (const p of c.paths) { if (p.arc) { const q = []; for (let i = 0; i <= 24; i++) { const t = p.a0 + (p.a1 - p.a0) * i / 24; q.push([p.cx + Math.cos(t) * p.r, p.cy + Math.sin(t) * p.r]); } m.line(q, '#6f6d66', 2.7); } else m.line([[p.x0, p.y0], [p.x1, p.y1]], '#6f6d66', 2.7); } if (c.round) m.disc(c.round.x, c.round.y, c.round.r, '#6f6d66'); }
    for (const c of cs) { for (const h of c.houses) m.box(h, '#a89a7c'); for (const t of c.trees) m.disc(t.x, t.y, .8, 'rgba(58,92,56,.9)'); for (const l of c.lamps) m.disc(l.x, l.y, 1.1, 'rgba(255,214,120,.55)'); }
    WM.spawn(m, w, '着く場所'); for (const c of cs) { for (const h of c.houses) if (h.diner) m.mark('exit', '「大衆食堂」の家 → Level 6.1η', h.x, h.y); if (c.sign) { m.mark('exit', '矢印の標識（従って歩く）→ Level 11', c.sign.x, c.sign.y); m.line([[c.sign.rx, c.sign.ry], [c.sign.rx + c.sign.tx * 4, c.sign.ry + c.sign.ty * 4]], '#ffe48a', .45); } if (c.alley) m.mark('exit', '板塀の細い道 → Level 364η', c.alley.x, c.alley.y); if (c.rails) m.mark('exit', '踏切と線路 → Level 20η', c.rails.x, c.rails.y); }
    const f = cs.find(c => !c.open.some(Boolean)); const h = cs.flatMap(c => c.houses)[0]; if (h) m.mark('key', '家（暖まる・寝る・引き出し）', h.x, h.y); for (const q of cs.flatMap(c => c.houses)) if (q.fantasy) m.mark('exit', '「Fantasy」と書かれた扉の家 → Level Fantasy', q.x, q.y); if (f) m.mark('exit', '道の無い野原（歩き続ける）→ Level 10', f.ox + 14, f.oy + 14); } },
  { id: 'level10', lv: 'level10', seed: 152, go: () => dev.level10(), t: 'The Field of Wheat（一部）', fix: '畑は果てなく続く。農道・小屋・乗り物の場所は毎回変わるが、着いた所から見える距離に、必ず小屋が 1 軒ある。', draw(w, m) {
    const S = 24, a = 200 * S - 3 * S; m.view(a, a, a + 7 * S, a + 7 * S); const cs = []; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) cs.push(l10Chunk(w, 200 + i, 200 + j)); w.clears = cs.flatMap(c => c.clears); m.paint((x, y) => { const v = l10Bare(w, x, y), n = 6 * Math.sin(x * 3.1) * Math.sin(y * 2.7); return [196 + n - v * 70, 172 + n - v * 74, 104 + n - v * 44]; }, 2);
    for (const c of cs) { for (const h of c.huts) m.box(h, '#6a4a34'); for (const u of c.uses) { if (u.use === 'l10car' || u.use === 'l10tractor') { m.disc(u.x, u.y, 1.2, '#4a5c66'); m.mark('key', '古い車・トラクター（まれに電池）', u.x, u.y); } if (u.use === 'l10lump') { m.disc(u.x, u.y, 1.3, '#d8d6d0'); m.mark('key', '灰色の塊（中の水で疲れがとれる）', u.x, u.y); } } }
    WM.spawn(m, w, '着く場所'); for (const h of cs.flatMap(c => c.huts)) m.mark('key', '小屋（鍬・干し草）', h.x, h.y); } },
  { id: 'levelfun', lv: 'levelfun', seed: 283, go: () => dev.levelfun(), t: '=)', fix: '部屋の並び、テーブル、ずれた床の場所は毎回変わる。部屋が 7×6 に並ぶこと、ずれた床が着いた所から離れた部屋に 2 か所あることは同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [186, 66, 56], wall: [214, 176, 60] }); for (const t of w.tables) m.rect(t.x - t.a, t.y - t.b, t.x + t.a, t.y + t.b, '#f2ead6'); for (const s of w.solids) if (!w.tables.some(t => Math.abs(t.x - (s.x0 + s.x1) / 2) < .1 && Math.abs(t.y - (s.y0 + s.y1) / 2) < .1)) m.rect(s.x0, s.y0, s.x1, s.y1, 'rgba(60,30,20,.45)');
    WM.spawn(m, w, '着く場所'); for (const t of w.tables) m.mark('key', '布の垂れたテーブル（下に隠れられる）', t.x, t.y); for (const e of w.thin) m.mark('exit', `模様のずれた床 → ${e.to}`, e.x, e.y); const q = w.notes[0]; if (q) m.mark('key', '手帳のページ（本当の手がかり）', q.x, q.y); } },
  { id: 'level421', lv: 'level421', seed: 421, go: () => dev.level421(), t: 'Plastic Mariana（一部）', fix: '海は果てなく続く。塊と懐中電灯の場所は毎回変わるが、着いた所の近くに懐中電灯が 1 つあり、そのまっすぐ先に、いちばん近い塊がある。', draw(w, m) {
    const R = 21, C = J421.C; m.view(C - R, C - R, C + R, C + R); const S = []; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const g = Math.floor(C / J421.G), q = w.massAt(g + i, g + j); if (q) S.push(q); }
    m.paint((x, y) => { let c = [58, 64, 78]; for (const q of S) { const d = Math.hypot(x - q.x, y - q.y), k = d < 1.05 ? 1 : .85 * (Math.max(0, J421.NEAR - d) / (J421.NEAR - 1.05)) ** 1.7; c = c.map((v, n) => v + (JB.COL[q.c][n] * .82 - v) * k); } return c; }, 3); WM.spawn(m, w, '着く場所');
    for (const q of S) if (Math.abs(q.x - C) < R - 1 && Math.abs(q.y - C) < R - 1) m.mark('exit', q.c === 2 ? '黄色のボールの塊 → Level 0' : '赤いボールの塊 → Level 3', q.x, q.y); m.mark('key', '落ちている懐中電灯（電池）', w.gift.x, w.gift.y);
    const h = Math.floor(C / J421.TG); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const t = w.torchAt(h + i, h + j); if (t && Math.hypot(t.x - C, t.y - C) > 5 && Math.abs(t.x - C) < R - 1 && Math.abs(t.y - C) < R - 1) m.mark('key', '落ちている懐中電灯（電池）', t.x, t.y); } } },
  { id: 'level107n', lv: 'level107n', seed: 107, go: () => dev.level107n(), t: 'Cookies Save the World（くり返しの一区画）', fix: 'この 96×96 マスの地形が、上下左右にくり返す。明るい所ほど高い。白い点は、味を確かめられるクッキー。山の並び・ポスター・機械の場所は毎回変わるが、ポスターの 1 枚は、必ず着く場所の近くにある。', draw(w, m) {
    const M = C107.M; m.view(0, 0, M, M, 1100); m.paint((x, y) => { const z = c107Floor(w, x, y, 99), c = c107F.c, k = c107Lit(w, x, y, z + .03, 0, 0, 1)[0] * (.5 + Math.max(0, z + 1.5) * .06), b = c ? c.col : [176, 134, 88]; return b.map(v => Math.min(255, v * k)); }, 3);
    for (const g of w.grains) m.disc(g.x, g.y, .14, `rgb(${g.col})`); for (const s of w.items) if (s.use === 'taste') m.disc(s.x, s.y, .42, '#fff8e8');
    for (const s of w.items) if (s.use === 'poster') m.mark('exit', `ポスター → ${s.po.to.replace(/ η/, 'η')}`, s.x, s.y); const N = { oven: '焼き窯', clock: '動力の無い歯車', phone: '声の箱（ポスターの方向を教える）', drill: '掘る機械' }; for (const s of w.machs || []) m.mark('key', N[s.kind], s.x, s.y);
    m.mark('key', '高く積まれたクッキー', w.tower.x, w.tower.y); m.mark('key', 'クッキーの棒の門', w.shrine.x, w.shrine.y); m.mark('spawn', '着く場所', w.home.x, w.home.y); } },
  { id: 'level3999', lv: 'level3999', seed: 3999, go: () => dev.level3999(), t: 'The True Ending（繰り返しの一区画）', fix: 'この 48×48 マスの並びが、上下左右に繰り返す。部屋の並びは毎回変わる。ロビーは一区画に 2 つあり、大きな窓は西と北にある。', draw(w, m) {
    const { M, P } = GC, q = v => M + (((v - M) % P) + P) % P, C = { lobby: [176, 158, 140], arcade: [86, 62, 132], food: [196, 112, 92], pool: [150, 190, 196], pc: [96, 112, 150], bath: [190, 196, 196] }; m.view(M, M, M + P, M + P); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); return w.map[i] ? [44, 42, 50] : w.pit[i] ? [58, 140, 176] : C[w.region(x, y)] || [120, 120, 124]; });
    for (const o of w.objs39) if (['cab', 'racer', 'claw', 'hockey', 'vend', 'table', 'sofa', 'pc', 'stall'].includes(o.kind)) m.disc(q(o.x), q(o.y), o.kind === 'hockey' ? .3 : .14, 'rgba(24,20,34,.75)');
    const NM = { lobby: 'ロビー', arcade: 'ゲームコーナー', food: 'フードコート', pool: '屋内プール', split: '個室とトイレ' }; for (const b of w.blocks) m.text(NM[b.kind], M + b.x + 6, M + b.y + 6, 15);
    for (const g of w.glass) m.mark('exit', '大きな窓 → The Frontrooms', q(g.x + g.n[0] * .4), q(g.y + g.n[1] * .4)); for (const o of w.objs39) { if (o.kind === 'change') m.mark('key', '両替機（こいん）', q(o.x), q(o.y)); if (o.kind === 'booth') m.mark('key', '売り場', q(o.x), q(o.y)); if (o.kind === 'bfdoor') m.mark('exit', '「万国ビュッフェ」の扉 → Level 6.1η', q(o.x), q(o.y)); } m.mark('spawn', '着く場所', q(w.spawn.x), q(w.spawn.y)); } },
  ...[[1, 'level61n', '地上 1 階・世界の屋台（繰り返しの一区画）', '出口の扉は 5 つとも、この階にある。'], [-4, 'level61nb', '地下 4 階・自動販売機（繰り返しの一区画）', '大きな自動販売機があるのは、この階だけ。']].map(([f, id, t, x]) => ({ id, lv: 'level61n', seed: 61, go: () => dev.level61n(f), t, fix: `この 48×48 マスの並びが、上下左右に繰り返す。エレベーターと階段は 2 か所ずつで、どの階でも同じ位置にある。部屋の並びは、階ごと、来るたびに変わる。${x}`, draw(w, m) {
    const { M, P } = GC, q = v => M + (((v - M) % P) + P) % P, C = { core: [206, 178, 128], buf: [196, 132, 88], dine: [186, 164, 132], drink: [120, 160, 176], vend: [128, 136, 168], eat: [186, 164, 132] }; m.view(M, M, M + P, M + P); m.paint((a, b) => { const i = (b | 0) * w.MW + (a | 0); return w.map[i] ? [52, 40, 34] : C[w.blockAt(a, b).kind] || [150, 130, 110]; });
    for (const o of w.objs61) if (['bar', 'drink', 'table', 'vm', 'super', 'heat'].includes(o.kind)) m.disc(q(o.x), q(o.y), o.kind === 'table' ? .24 : .15, o.kind === 'table' ? 'rgba(244,238,224,.9)' : 'rgba(40,24,16,.75)');
    const NM = { core: 'エレベーターの広間', buf: '料理', dine: '食卓', drink: '飲み物', vend: '自動販売機', eat: '食卓' }; for (const b of w.blocks) m.text(NM[b.kind], M + b.x + 5.5, M + b.y + 5.5, 14);
    for (const l of w.lifts) m.mark('key', 'エレベーター', q(l.x + M), q(l.y + M)); for (const s of w.stairs) m.mark('key', s.up ? '上りの階段' : '下りの階段', q(s.x + M), q(s.y + M)); for (const o of w.objs61) { if (o.kind === 'super') m.mark('key', '大きな自動販売機', q(o.x), q(o.y)); if (o.kind === 'door') m.mark('exit', `${BF_EX[o.id].lb} → ${{ city: 'Level 11', near: 'The Backrooms Expansion City η', sky: 'Level 256η', court: 'Level 3999', tun: 'Level 8η', grass: 'Level 420η' }[o.id]}`, q(o.x), q(o.y)); }
    m.mark('spawn', 'エレベーターの前（目が覚める所）', q(w.spawn.x), q(w.spawn.y)); } })),
  ...[['亜階層 0', '下りの階段は、どれも亜階層 1 につながる。'], ['亜階層 1', '鏡の行き先は、映っている部屋で分かる。'], ['亜階層 2', '本物のスイッチは 5 つ。'], ['亜階層 3', '出口の扉の場所だけは、いつも同じ。'], ['亜階層 4', '廊下の形はいつも同じ。開く扉は、歩いた向きで決まる。'], ['亜階層 5', '黒い所には床が無い。明るい線が、床の続いている道。']].map(([t, x], k) => ({ id: 'downrooms' + k, lv: 'downrooms', seed: 77, go: () => dev.downrooms(k), t: `${t}（繰り返しの一区画）`, fix: `この 48×48 マスの並びが、上下左右に繰り返す。部屋の並びは来るたびに変わるので、この地図は例。${x}`, draw(w, m) {
    const { M, P } = GC, q = v => M + (((v - M) % P) + P) % P, C = [[176, 158, 116], [138, 138, 136], [150, 108, 72], [196, 200, 198], [142, 52, 54], [128, 112, 92]][k], F5 = [[176, 158, 116], [138, 138, 136], [150, 108, 72], [196, 200, 198], [142, 52, 54]], O = w.objsD, at = (kind, mk, tx, f = () => 1) => { for (const o of O) if (o.kind === kind && f(o)) m.mark(mk, tx(o), q(o.x), q(o.y)); }; m.view(M, M, M + P, M + P); m.paint((a, b) => { const i = (b | 0) * w.MW + (a | 0); return w.map[i] ? [52, 46, 42] : w.pit[i] ? [10, 9, 14] : k === 5 ? F5[w.floorVar[i]] : C; });
    for (const s of w.solids) { if (s.k === 'thin') continue; const a = q((s.x0 + s.x1) / 2 + M), b = q((s.y0 + s.y1) / 2 + M), u = Math.max(.12, (s.x1 - s.x0) / 2), v = Math.max(.12, (s.y1 - s.y0) / 2); m.rect(a - u, b - v, a + u, b + v, s.thin ? '#342e2a' : s.k === 'gond' ? '#7a3034' : 'rgba(30,26,22,.6)'); }
    if (w.path) { for (let i = 0; i + 1 < w.path.length; i++) { const [a, b] = w.path[i], dx = w.nr(w.path[i + 1][0] - a), dy = w.nr(w.path[i + 1][1] - b); for (let j = 0; j < 24; j++) m.disc(q(a + dx * j / 24 + M), q(b + dy * j / 24 + M), .13, '#ffe9a8'); } m.mark('key', '最後の記録がある机（読むと The Void へ）', q(w.core.x + M), q(w.core.y + M)); }
    at('down', 'key', () => '下りの階段（亜階層 1 へ）'); at('mirror', 'key', o => `鏡（亜階層 ${o.to} へ）`); at('sw', 'key', () => '本物のスイッチ（亜階層 3 へ）', o => o.live); at('exit3', 'key', () => '塗りつぶされた札の扉（亜階層 4 へ）'); at('radio', 'key', () => '無線機の録音'); at('note', 'key', () => '書き置き', o => o.id !== 'fx'); m.mark('spawn', '着く場所', q(w.spawn.x), q(w.spawn.y)); } })),
  { id: 'level958', lv: 'level958', seed: (() => { let s = 958; while (s9Form(s) !== 4) s++; return s; })(), go: () => dev.level958(), t: 'Stargazing（川岸の形態）', fix: '入るたびに、牧草地・小麦畑・草原・山地・川岸のどれかになる。図は川岸。どの形態でも、着いた所のすぐ北に望遠鏡があり、点線の外まで歩くと、来る前の階層へ戻る。', draw(w, m) {
    const O = S9.O, R = S9.R + 6, W1 = [48, 78, 128]; m.view(O - R, O - R, O + R, O + R); m.paint((x, y) => { const n = 5 * Math.sin(x * 2.3) * Math.sin(y * 1.9), a = s9Near(x), b = s9Far(x); return y < a && y > b ? W1 : y >= a && y < a + 9 ? [120 + n, 122 + n, 120 + n] : [52 + n, 72 + n, 54 + n]; });
    for (const t of w.trees) m.disc(t.x, t.y, .8, 'rgba(24,44,32,.85)'); m.g.setLineDash([9, 8]); m.ring(w.spawn.x, w.spawn.y, S9.R, '#efe9d2', 2); m.g.setLineDash([]);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('key', '望遠鏡', w.scope.x, w.scope.y - 2.2); for (const p of w.points) m.mark('key', '倒木（座れる）', p.x, p.y); m.mark('exit', '点線の外 → 来る前の階層', w.spawn.x, w.spawn.y + S9.R); } },
  { id: 'level11', lv: 'level11', seed: 161, go: () => dev.level11(), t: 'The Endless City（着いた所のまわり）', fix: '街は果てなく続く。着いた所のまわり 6×6 区画に、図の名所がひととおりそろうのは同じで、並び順は毎回変わる。', draw(w, m) {
    const S = 30, a = 200 * S - 3 * S; m.view(a, a, a + 6 * S, a + 6 * S, 1100); m.rect(a, a, a + 6 * S, a + 6 * S, '#4a4c50'); const COL = { tower: '#8b8d92', park: '#4f7c4c', yuen: '#b884a8', kyoto: '#9a7650', house: '#a08a68', hole: '#8a8378' };
    const TO = { l0: ['exit', 'Level 0'], l1: ['exit', 'Level 1'], l2: ['exit', 'Level 2'], l3: ['exit', 'Level 3'], l4: ['exit', 'Level 4'], l5: ['exit', 'Level 5'], snack: ['exit', 'Level 6.1'], buffet: ['exit', 'Level 6.1η（奥の扉）'], fox: ['exit', 'Level 1005η'], lib: ['exit', 'Level 11.111η'], apart: ['exit', 'Level 13'], yuen: ['exit', 'Level ??? η'], hole: ['exit', 'Level -206（輝くマンホール）'], sand: ['exit', 'Level 48'], kyoto: ['exit', 'Level 178'], house: ['exit', 'Level 478η'], bow: ['exit', 'Level Fantasy（弓を 2 つ持って転送装置へ）'], store: ['key', '水・食べ物・電池・工具'], metro: ['key', '外側の街へ'], park: ['key', '木とベンチ'] };
    for (let j = -3; j < 3; j++) for (let i = -3; i < 3; i++) { const c = l11Lay(w, 200 + i, 200 + j), k = c.sp === 'void' ? 'tower' : c.sp; m.rect(c.x0 - 1.5, c.y0 - 1.5, c.x1 + 1.5, c.y1 + 1.5, '#b4b2aa'); if (COL[k] && k !== 'tower' && k !== 'hole') m.rect(c.x0, c.y0, c.x1, c.y1, COL[k]); for (const b of c.boxes) if (!b.z0) m.rect(b.x0, b.y0, b.x1, b.y1, c.room && c.room.box === b ? '#d0a84a' : '#83868c'); for (const t of c.trees) m.disc(t.x, t.y, .9, 'rgba(66,112,60,.9)');
      const P = L11_SP[k], q = c.room || { x: (c.x0 + c.x1) / 2, y: (c.y0 + c.y1) / 2 }; if (P) { m.text(P.name, (c.x0 + c.x1) / 2, c.y0 + 2, 14); if (TO[k]) m.mark(TO[k][0], P.name + ' → ' + TO[k][1], q.x, q.y); } }
    const b = l11Bang(w, l11Lay(w, 200, 200)) && w.bang; if (b) m.mark('exit', 'ビルの隙間の「!」の扉 → Level !', b.x, b.y); if (w.violet) m.mark('exit', '紫に光る壁 → Level 3999', w.violet.x, w.violet.y); WM.uses(m, w, { ad521: ['exit', '広告「休憩室あります」 → Level 521'] }); WM.spawn(m, w, '着く場所（案内図の近く）'); } },
  { id: 'level12', lv: 'level12', seed: 171, go: () => dev.level12(), t: 'Matrix', fix: '部屋の形と、机・椅子はいつも同じ。', draw(w, m) {
    const r = w.room; m.view(r.x0 - .4, r.y0 - .4, r.x1 + .4, r.y1 + .4, 620); m.rect(r.x0 - .1, r.y0 - .1, r.x1 + .1, r.y1 + .1, '#8f9092'); m.rect(r.x0, r.y0, r.x1, r.y1, '#eceded'); m.paint((x, y) => x > r.x0 + .3 && x < r.x1 - .3 && y > r.y0 + .3 && y < r.y1 - .3 && w.blockFn(x, y, .02) ? [150, 152, 156] : null, 2); WM.uses(m, w, { l12table: ['key', '机（印を付けられる）'], l12chair: ['key', '椅子（座ると時間が早まる）'] }); } },
  { id: 'level13', lv: 'level13', seed: 181001, go: () => { dev.level13(); }, enter: () => { forcedSeed = 181001; enterLevel13('dev'); }, t: 'The Infinite Apartments（1 階・一区画）', fix: 'この 72×68 マスの並びが、同じ階の中で繰り返す。間取りは建物ごとに変わる。階段の場所は、どの階でも同じ。', draw(w, m) {
    const { NX, NY, OX, OY } = L13, C = { [K13.hall]: [122, 112, 84], [K13.live]: [196, 176, 132], [K13.kit]: [186, 180, 160], [K13.bed]: [170, 146, 126], [K13.bath]: [150, 176, 180], [K13.up]: [96, 150, 96], [K13.dn]: [110, 130, 160], [K13.elev]: [150, 150, 160] }; m.view(0, 0, NX, NY, 1100); m.paint((x, y) => C[w.kind[w.I(Math.floor(x), Math.floor(y))]] || [30, 30, 26]);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = w.I(x, y), D = { [E13.wall]: '#2a261c', [E13.door]: '#d8a24a', [E13.elev]: '#e8e8f0', [E13.exit]: '#e05a4a' }; if (D[w.EV[i]]) m.line([[x, y], [x, y + 1]], D[w.EV[i]], .16); if (D[w.EH[i]]) m.line([[x, y], [x + 1, y]], D[w.EH[i]], .16); }
    for (const f of w.feats) if (f) { const x = f.x - f.s * .45, T = { elev: ['exit', 'エレベーター → 選べない別の階層'], up: ['key', '階段（1 階ずつ上下する）'], exit: wmTry('Level !', '非常口'), pipe: ['exit', '錆びたパイプ → Level 3'], red: wmTry('Level -1', '赤い壁') }[f.k]; if (T) m.mark(T[0], T[1], x, f.y); } m.mark('spawn', '着く場所', w.spawn.x - OX, w.spawn.y - OY); } },
  { id: 'levelrun', lv: 'levelrun', seed: 911, go: () => dev.levelrun(), t: 'Run For Your Life!（一本の廊下を、4 段に折って描いた図）', fix: '実際は、まっすぐな一本の廊下。上の段の右端は、次の段の左端につながる。着く場所と両端の扉は同じ。横道と障害物の場所は、着くたびに変わる。', draw(w, m) {
    const L = w.MW / 4, H = 15, P = (x, y) => [x - Math.min(3, x / L | 0) * L, y + Math.min(3, x / L | 0) * H]; m.view(-.5, -.5, L + .5, H * 4, 1400); m.paint((x, y) => { const r = Math.floor(y / H), Y = Math.floor(y - r * H), X = Math.floor(x + r * L); return x < 0 || x >= L || r < 0 || r > 3 || Y < 0 || Y >= w.MH || w.map[Y * w.MW + X] ? null : [172, 74, 66]; });
    for (const o of w.objsR) if (o.hb && o.hb[0]) { const [x, y] = P(o.x, o.y); m.box({ x, y, c: o.c, s: o.s }, '#e8d2c4', o.hb[0], o.hb[1]); } const M = (k, t, x, y) => m.mark(k, t, ...P(x, y));
    M('spawn', '着く場所（いつも真ん中）', w.mid, 7); for (const x of [RN.X0 + .3, w.MW - RN.X0 - .3]) M('exit', '端の扉 → Level 0 か、ほかの階層', x, 7); for (const b of Object.values(w.brAt)) M('danger', '横道（行き止まり）', b.x + .5, 7 + b.s * 3); const f = wmTry('Level Fantasy', '「Fantasy」と書かれた壁'); if (f) for (const q of w.fants) M(f[0], f[1], q.x, q.y || 7); } },
  { id: 'fantasy', lv: 'fantasy', seed: 1206, go: () => dev.fantasy(), t: 'Level Fantasy（平原の全体）', fix: '社・人里・湖・水車小屋・前哨基地・塔の場所は、いつも同じ。木の並びだけが変わる。点線の外へ出ると、里へ向かう道に戻っている。', draw(w, m) {
    const K = FN_K, C = { [K.grass]: [122, 156, 82], [K.pave]: [196, 194, 184], [K.dirt]: [184, 160, 118], [K.paddy]: [110, 150, 128], [K.lake]: [96, 170, 206], [K.brook]: [118, 166, 190], [K.gravel]: [204, 200, 186], [K.forest]: [70, 104, 58], [K.field]: [146, 122, 84], [K.plank]: [150, 116, 84] }, A = FN_AT; m.view(FN.C - 67, FN.C - 67, FN.C + 67, FN.C + 67, 1100);
    m.paint((x, y) => { const q = C[fnKindAt(w, x, y)] || C[K.grass], n = 4 * Math.sin(x * 1.7 + Math.sin(y)) * Math.cos(y * 1.3); return [q[0] + n, q[1] + n, q[2] + n]; }); for (const t of w.trees) m.disc(t.x, t.y, .8 * t.k, 'rgba(44,80,40,.8)'); for (const s of w.solids) if (s.b && s.b[2] - s.b[0] > .8 && s.b[3] - s.b[1] > .8) { const u = (s.b[0] + s.b[2]) / 2, v = (s.b[1] + s.b[3]) / 2; m.box({ x: s.x + u * s.c - v * s.s, y: s.y + u * s.s + v * s.c, c: s.c, s: s.s }, '#5a5048', (s.b[2] - s.b[0]) / 2, (s.b[3] - s.b[1]) / 2); }
    m.g.setLineDash([9, 8]); m.ring(FN.C, FN.C, FN.R, '#f4f0dc', 2); m.g.setLineDash([]); for (const [k, t, d] of [['shrine', '社', -4.5], ['town', '人里', 8], ['lake', '光る湖', 0], ['power', '水車小屋', -4], ['meg', 'M.E.G. 前哨基地', -5], ['tower', '大きな塔', -8], ['wood', '林', -4]]) m.text(t, A[k][0], A[k][1] + d, 16);
    m.mark('spawn', '着く場所（参道）', w.spawn.x, w.spawn.y); m.mark('spawn', '着く場所（Level 9 から）', ...w.at.l9); m.mark('spawn', '着く場所（Level 14 から）', ...w.at.l14); m.mark('spawn', '着く場所（Level 11 から）', ...w.at.l11); const N = { guide: ['key', '案内人'], keeper: ['exit', '社の番人（帰りたいと頼む）→ The Frontrooms'], inn: ['key', '宿の女将（空き家を貸してくれる）'], kite: ['key', '凧の子（飛べるようになる）'], wheel: ['key', '水車守'], farm: ['key', '田の人'], meg: ['key', 'M.E.G. の隊員'] }; for (const f of w.folk) if (N[f.id]) m.mark(...N[f.id], f.x, f.y);
    const U = { station: ['exit', '里の駅 → Level 20η'], well: ['key', '井戸（足が速くなる）'], board: ['key', '案内図'], futon: ['key', '貸してもらえる空き家'] }; for (const s of w.sprites) if (U[s.o]) m.mark(...U[s.o], s.x, s.y); m.mark('danger', '林の大きなもの（のろい。石で気をそらす）', ...A.wood); } },
  { id: 'frontrooms', lv: 'frontrooms', seed: 1225, go: () => dev.frontrooms(), t: 'The Frontrooms（帰り道）', fix: '通りの形と、帰る家の場所はいつも同じ。まわりの家の色や庭木だけが変わる。', draw(w, m) {
    const K = FN_K, C = { [K.asphalt]: [112, 114, 116], [K.line]: [226, 226, 220], [K.curb]: [176, 174, 168] }; m.view(FR.X - 9, FR.Y0 - 3, FR.X + 9, FR.Y1 + 3, 620); m.paint((x, y) => C[fnKindAt(w, x, y)] || [140, 158, 112]); for (const t of w.trees) m.disc(t.x, t.y, 1.1 * t.k, 'rgba(54,92,46,.85)');
    for (const s of w.solids) if (s.b) { const u = (s.b[0] + s.b[2]) / 2, v = (s.b[1] + s.b[3]) / 2, o = { x: s.x + u * s.c - v * s.s, y: s.y + u * s.s + v * s.c, c: s.c, s: s.s }, big = s.b[2] - s.b[0] > 2; m.box(o, !big ? '#8c8a84' : s.x < FR.X && Math.abs(s.y - 19.2) < .2 ? '#e0b060' : '#6e6a66', (s.b[2] - s.b[0]) / 2, (s.b[3] - s.b[1]) / 2); }
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); for (const s of w.sprites) { if (s.o === 'home') m.mark('exit', '明かりのついた家の玄関（結末「帰還」）', s.x, s.y); if (s.o === 'vend') m.mark('key', '自動販売機（眺めるだけ）', s.x, s.y); } } },
  { id: 'level14', lv: 'level14', seed: 191, wait: 1500, go: () => dev.level14(), t: 'Bloodstained Forest（5×5 区画のひとまとまり）', fix: '森は果てなく続く。5×5 区画ごとに、図の目印がひととおりそろうのは同じで、並びは毎回変わる。最初の荷物は、必ず隣の区画にある。', draw(w, m) {
    const S = 24, a = 198 * S; m.view(a, a, a + 5 * S, a + 5 * S); m.paint((x, y) => { const n = 9 * Math.sin(x * 1.3 + Math.sin(y * .7) * 2) * Math.cos(y * 1.1); return [92 + n, 38 + n * .4, 42 + n * .4]; }, 2);
    for (const p of w.pools) m.disc(p.x, p.y, p.r, { blood: '#7c1018', stars: '#14183a', yellow: '#c8a838', glow: '#c890a8', hole: '#0a0806', pale: '#a89098', thin: '#bcd8a4' }[p.k] || '#7a5a62'); for (const c of w.chunks.values()) for (const t of c.trees) m.disc(t.x, t.y, Math.max(.45, t.r * 2), 'rgba(40,14,20,.9)');
    const T = { fall: ['danger', '赤い滝（音で正気が減る）'], stars: ['danger', '地面の星空（正気が減る）'], howl: ['danger', '吠えるもの（近づかない）'], yellow: wmTry('Level -25η', '黄色い大穴'), sword: wmTry('Level -14η', '燃える剣'), glitch: ['exit', '映像の乱れた木 → Level 14 (OLD)'], mall: ['exit', 'ショッピングモール → Level ZH 338'], arrow: wmTry('Level -2', '木に刻まれた矢印'), thin: wmTry('Level Fantasy', '光の漏れる地面'), climb: wmTry('Level 26', '登れる木', '登れる木'), pack: ['key', '荷物（アーモンドウォーター）'], note: ['danger', '案内の貼り紙（嘘が混じる）'], buried: ['key', '埋もれた物'], bones: ['key', '大きな骨'] };
    for (const c of w.chunks.values()) { const q = T[c.kind], u = c.uses[0], p = u || c.clears[0] || { x: (c.cx + .5) * S, y: (c.cy + .5) * S }; if (q) m.mark(q[0], q[1], p.x, p.y); } WM.spawn(m, w, '着く場所'); } },
  { id: 'level14old', lv: 'level14old', seed: 201, go: () => dev.level14old(), t: 'The Military Hospital', fix: '病室の並びと、穴・足場の場所は毎回変わる。着く手術室から正面玄関まで、床に黄色い矢印が続くのは同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH, 1100); WM.grid(m, w, { floor: [128, 164, 176], wall: [64, 84, 96], gain: 2, tint: (x, y) => w.floor[y * w.MW + x] === 1 ? [16, 20, 24] : null }); for (const [a, b, c, d] of w.holes) m.frame(a, b, c + 1, d + 1, 'rgba(255,120,90,.8)', 2, [6, 5]); m.line(w.path.map(p => [p[0] + (Number.isInteger(p[0]) ? .5 : 0), p[1] + (Number.isInteger(p[1]) ? .5 : 0)]), 'rgba(255,214,60,.75)', .22);
    WM.spawn(m, w, '着く手術室'); WM.cells(m, w, { 73: ['exit', '正面玄関 → Level 2'], 71: wmTry('Level 409', '409 番の扉'), 72: wmTry('Level 312', '312 番の扉') }); WM.uses(m, w, { hskit: ['key', '救急箱（薬は 1 本まで）'], hsnote: ['key', '書類'], hsheap: wmTry('Level 359', 'がれきの山'), hsband: ['exit', '「336」の包帯 → Level ZH 336'] }); for (const [a, b, c, d] of w.holes) m.mark('danger', '落ちそうな天井・抜けた天井', (a + c + 1) / 2, (b + d + 1) / 2); } },
  { id: 'level28', lv: 'level28', seed: 211, go: () => dev.level28(), t: 'Stormstone Keep（まわりの森まで）', fix: '砦・道・森の広さはいつも同じ。木の並びだけが変わる。', draw(w, m) {
    m.view(44, 44, 212, 212); const col = (x, y, g = 210) => { const k = Math.min(511, y * 2 | 0) * 512 + Math.min(511, x * 2 | 0); return [w.cr[k] * g, w.cg[k] * g, w.cb[k] * g]; }; m.paint((x, y) => Math.hypot(x - 128, y - 128) > K28.SAFE ? [16, 16, 24] : col(x, y)); for (const t of w.trees) m.disc(t.x, t.y, .9, 'rgba(24,52,52,.85)'); m.line(K28_PATH, 'rgba(210,190,140,.7)', 1.4); for (const [a, b, c, d] of w.solids) m.rect(128 + a, 128 + b, 128 + c, 128 + d, '#c8ccd8');
    WM.spawn(m, w, '着く場所（森の道）'); m.mark('danger', '森の外の黒い地面（嵐が石。踏まない）', 62, 90); m.mark('danger', '森の外の黒い地面（嵐が石。踏まない）', 196, 160); m.mark('key', '砦', 128, 128); } },
  { id: 'level28b', lv: 'level28', seed: 211, go: () => dev.level28(), t: '砦の中', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(114, 114, 142, 142, 820); m.paint((x, y) => { const k = Math.min(511, y * 2 | 0) * 512 + Math.min(511, x * 2 | 0), X = x - 128, Y = y - 128; return k28In(X, Y) ? [124, 110, 92] : [w.cr[k] * 190, w.cg[k] * 190, w.cb[k] * 190]; }); for (const [a, b, c, d] of w.solids) m.rect(128 + a, 128 + b, 128 + c, 128 + d, '#c8ccd8'); m.rect(128 + K28_RAMP.x0, 128 + K28_RAMP.y0, 128 + K28_RAMP.x1, 128 + K28_RAMP.y1, 'rgba(220,210,180,.35)');
    WM.uses(m, w, { k28bread: ['exit', '広間の棚（カビの生えたパン）→ Level ZH 338'], k28lamp: ['key', 'ランタン'], k28bed: ['key', '寝床'], k28tally: ['key', '壁の印'], k28well: ['key', '井戸'], k28garden: ['key', '庭のベンチ'], k28view: ['key', '見張り台'], k28talk: ['key', '青い騎士'] }); } },
  { id: 'level37', lv: 'level37', seed: 221, go: () => dev.level37(), t: 'Sublimity (Pool Rooms)', fix: '部屋の並びと水路は、入るたびに変わる。深い穴、長い廊下、「-206」の扉、らせん階段があるのは同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH, 1100); WM.walk(m, w, (x, y) => { const c = p37Cell(w, x, y); if (c.kind === 'none') return [14, 18, 20]; return { pit: [40, 104, 150], hall: [196, 200, 190], spiral: [150, 196, 196] }[c.kind] || (c.fz > P37.WL ? [206, 214, 208] : [122, 186, 192]); }, (x, y) => p37Cell(w, x, y).kind === 'none' ? [14, 18, 20] : [226, 232, 228]);
    WM.spawn(m, w); m.mark('exit', '長い廊下 → Level 4', w.hall.cx, w.hall.cy); m.mark('exit', '深い穴（潜る）→ Level 7 の上空', w.pit.cx, w.pit.cy); for (const c of w.cells) if (c.kind === 'spiral') m.mark('key', 'らせん階段（別の Pool Rooms へ）', c.cx, c.cy); WM.uses(m, w, { l37tunnel: wmTry('Level 43', '小さなトンネル'), l37door: wmTry('Level 330', '暗い出口'), l37neon: ['exit', '「-206」のネオンの扉 → Level -206'] }); } },
  { id: 'level206', lv: 'level206', seed: 231, go: () => dev.level206(), t: 'Shining Sewers（くり返しの一区画）', fix: 'この 64×64 マスが、どの向きにもくり返す。水路のつながり方と、個室・はしごの場所は毎回変わる。', draw(w, m) {
    const P = 64, c = (x, y) => [WM.mod(x, P), WM.mod(y, P)]; m.view(0, 0, P, P); WM.walk(m, w, [124, 92, 160], [18, 14, 28], [P, P]); m.mark('spawn', '着く場所', ...c(w.spawn.x, w.spawn.y));
    for (const p of w.paths) m.mark('exit', '「6.1」の廊下（上り階段）→ Level 6.1', ...c(p.x, p.y)); WM.uses(m, w, { n6ladder: ['exit', 'はしご → Level 11'], n6door33: wmTry('Level 330', '個室の「-33」の扉'), n6vend: ['key', '自動販売機'], n6bed: ['key', '個室のベッド'], n6tube: ['danger', '光の管（触れると赤くなる）'] }, c); } },
  { id: 'level4n', lv: 'level4n', seed: 241, go: () => dev.level4n(), t: 'Playroom（部屋のつながりの図）', fix: '間取りはつじつまが合わないので、部屋どうしのつながりだけを図にした。部屋の数やつながりは来るたびに変わるが、その回の間は変わらない。', draw(w, m) {
    // つながりを、ばねの力で平らに並べる
    const R = mulberry32(5), n = w.rooms.length, p = w.rooms.map((r, i) => [Math.cos(i / n * 6.28) * 30 + R(), Math.sin(i / n * 6.28) * 22 + R()]), id = new Map(w.rooms.map((r, i) => [r, i])), E = w.edges.filter(e => e.a && e.b).map(e => [id.get(e.a), id.get(e.b)]);
    for (let t = 0; t < 900; t++) { const f = p.map(() => [0, 0]), T = 1 - t / 900; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const dx = p[i][0] - p[j][0], dy = (p[i][1] - p[j][1]) * 1.7, d = Math.hypot(dx, dy) + .01, k = Math.min(3, 190 / d / d); f[i][0] += dx / d * k; f[i][1] += dy / d * k; f[j][0] -= dx / d * k; f[j][1] -= dy / d * k; } for (const [a, b] of E) { const dx = p[a][0] - p[b][0], dy = p[a][1] - p[b][1], d = Math.hypot(dx, dy) + .01, k = (d - 9) * .09; f[a][0] -= dx / d * k; f[a][1] -= dy / d * k; f[b][0] += dx / d * k; f[b][1] += dy / d * k; } p.forEach((q, i) => { q[0] += (f[i][0] - q[0] * .006) * T; q[1] += (f[i][1] - q[1] * .012) * T; }); }
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]); m.view(Math.min(...xs) - 6, Math.min(...ys) - 3, Math.max(...xs) + 6, Math.max(...ys) + 3, 1200); m.g.fillStyle = '#1c1a22'; m.g.fillRect(0, 0, m.w, m.h); for (const [a, b] of E) m.line([p[a], p[b]], 'rgba(255,238,190,.5)', .22);
    const COL = { hall: '#8a8494', dark: '#3a3844', gym: '#d8a84a', ladder: '#7a8a5a', ball: '#c86a7a', lilac: '#a890d0' }; w.rooms.forEach((r, i) => { const W = 1.6 + r.w * .16, H = 1 + r.h * .09; m.rect(p[i][0] - W, p[i][1] - H, p[i][0] + W, p[i][1] + H, COL[r.type] || '#6a8fae'); m.text(L4N_NAME[r.type].replace('のような', '').replace('の部屋', ''), p[i][0], p[i][1] + H * .45, 12, '#fff', ''); });
    w.rooms.forEach((r, i) => { const [x, y] = [p[i][0], p[i][1] - .75]; if (r.type === 'ladder') m.mark('exit', 'ものおきのはしご → Level 4', x, y); if (r.type === 'dark') m.mark('exit', '暗い通路の奥 → Level 8η', x, y); if (r.type === 'gym') m.mark('key', '風船の体育館（人がいる）', x, y); if (w.rifts.some(q => q.r === r)) m.mark('exit', '灰色にちらつく壁のある部屋 → Level 0.6η', x - 1.6, y); if (w.noisy.some(d => d.r === r)) m.mark('exit', '騒がしい扉のある部屋 → Level 6.1η', x + 1.6, y); }); m.mark('spawn', '着く部屋', p[id.get(w.cur)][0] - 1.4, p[id.get(w.cur)][1] - .75); } },
  { id: 'level5n', lv: 'level5n', seed: 251, go: () => dev.level5n(), t: 'Distant Memories', fix: '南の端のトンネルから始まり、北の端に神社があるのは同じ。ほかの目印の並びは、来るたびに変わる。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.vale(m, w, .5, [196, 172, 126], 34); WM.furn(m, w.all, 'rgba(214,190,150,.75)');
    const N = { village: '集落', park: '公園', bus: '動かないバス', phone: '電話ボックス', spring: '湧き水', school: '学校', engawa: '縁側のある家', crossing: '踏切', dagashi: '駄菓子屋', tv: 'テレビ', lantern: '灯籠', camp: '野営の跡', shrine: '神社', hub: '分かれ道' }; for (const q of w.places) if (N[q.k]) m.text(N[q.k], q.x, q.y + 4.5, 14);
    WM.spawn(m, w, 'トンネルの出口（始まる場所）'); const B = { cave: '洞窟', hole: '洞穴', stairs: '地下への階段', rest: '廃墟のレストラン', mount: '山道', church: '古びた教会', temple: '古びた寺院', rust: '錆びたドア', station: '朽ちた駅舎' }; for (const s of w.sprites) if (s.use === 'l5nx') { const to = L5N_EXITS[s.ex].to; m.mark(wmKind([to]), `${B[s.ex]} → ${wmTo([to])}`, s.x, s.y); } if (WM_MADE(L5N_EXITS.dense.to)) m.mark('exit', '木が濃い場所の奥 → ' + wmTo([L5N_EXITS.dense.to]), w.dn.x, w.dn.y); m.mark('key', '神社の拝殿（二礼二拍手一礼）', 56, 11); WM.uses(m, w, { l5nwater: ['key', '湧き水・飲み水'], l5nsleep: ['key', 'ござ（朝まで休む）'] }); } },
  { id: 'level14n', lv: 'level14n', seed: 261, go: () => dev.level14n(), t: 'The Crushed Struggle（一周ぶん）', fix: '96 マスで一周し、端は反対側へつながる。野営地 4 つ・橋 2 つ・池 2 つの並び方はほぼ同じで、小道と果物の場所が変わる。', draw(w, m) {
    const P = 96, c = (x, y) => [WM.mod(x - N14.M, P), WM.mod(y - N14.M, P)]; m.view(0, 0, P, P); m.paint((x, y) => { const i = n14I(x, y), k = w.kind[i]; return k === 4 ? [112, 92, 60] : k === 5 ? [70, 140, 150] : [w.rgb[i * 3] * .9, w.rgb[i * 3 + 1] * .9, w.rgb[i * 3 + 2] * .9]; });
    const near = v => [v - P, v, v + P]; for (const b of w.all) { if (!b.solid || b.z0 > .9) continue; const [x, y] = c(b.x0, b.y0); m.rect(x, y, x + b.x1 - b.x0, y + b.y1 - b.y0, 'rgba(70,50,34,.9)'); } for (const d of w.decks) for (const ox of near(-N14.M)) for (const oy of near(-N14.M)) m.rect(d[0] + ox, d[1] + oy, d[2] + ox, d[3] + oy, '#a88458');
    for (const q of w.camps) m.text({ main: '最初の野営地', store: '倉庫の野営地', old: '古い野営地', med: '手当ての野営地' }[q.k], q.x, q.y - 6.5, 15); m.mark('spawn', '着く場所', ...c(w.spawn.x, w.spawn.y));
    const T = { sun: ['exit', '古い壁（炭で太陽を描く）→ Level 420η'], door: wmTry('Level 420.1η', '小屋の扉'), gen: ['key', '発電機'], fuel: ['key', '燃料缶'], medkit: ['key', '救急箱'], well: ['key', '井戸'], map: ['key', '壁の地図'], fruit: ['key', '果物'], trap: ['danger', 'つぼ形の花'] }; for (const s of w.props) { const q = T[s.o && (s.o.k || s.o)]; if (q) m.mark(q[0], q[1], ...c(s.x, s.y)); } for (const s of w.snakes) m.mark('danger', '毒蛇', ...c(s.x, s.y)); m.mark('danger', '川のワニ', ...c(w.croc.x, w.croc.y)); if (WM_MADE('Level 16η')) m.mark('exit', '赤い葉の道 → Level 16η', WM.mod(w.maple.x, P), WM.mod(w.maple.y, P)); } },
  { id: 'level17', lv: 'level17', seed: 441, go: () => dev.level17(), t: '客室の廊下', fix: '廊下・階段・出口の扉の場所は同じ。客室の並びと、開く扉は毎回変わる。', draw(w, m) { WM.ship(m, w, [0, 0, 59, 28]); } },
  { id: 'level17u', lv: 'level17', seed: 441, go: () => dev.level17(), t: '上階', fix: '造りはいつも同じ。', draw(w, m) { WM.ship(m, w, [0, 28, 59, 50]); } },
  { id: 'level17b', lv: 'level17', seed: 441, go: () => dev.level17(), t: '船橋', fix: '造りはいつも同じ。', draw(w, m) { WM.ship(m, w, [61, 29, 81, 39]); } },
  { id: 'level17h', lv: 'level17', seed: 441, go: () => dev.level17(), t: '船倉', fix: 'コンテナと積み荷の置き方は、毎回変わる。扉と階段は同じ。', draw(w, m) { WM.ship(m, w, [59, 0, 95, 28]); } },
  { id: 'level17e', lv: 'level17', seed: 441, go: () => dev.level17(), t: '機関室', fix: '機械の並びは同じ。落ちている工具の場所は変わる。', draw(w, m) { WM.ship(m, w, [59, 42, 95, 72]); } },
  { id: 'level18', lv: 'level18', seed: 1000, go: () => dev.level18(), t: '虚空に浮く思い出（上から）', fix: '幼稚園から始まるのは同じ。ほかの 10 か所の並びは毎回変わる。灰色の線は、跳んで渡れるつながり。', draw(w, m) {
    const I = w.isl, x0 = Math.min(...I.map(o => o.x)) - 2.5, x1 = Math.max(...I.map(o => o.x + o.a)) + 2.5, y0 = Math.min(...I.map(o => o.y)) - 2.5, y1 = Math.max(...I.map(o => o.y + o.b)) + 2.5; m.view(x0, y0, x1, y1); m.rect(x0, y0, x1, y1, '#0d0e18');
    for (const [a, b] of w.links) { const p = w.by[a], q = w.by[b]; m.line([[p.cx, p.cy], [q.cx, q.cy]], 'rgba(150,156,176,.45)', .16); } const C = { park: '#7d9a52', road: '#6c6c72', pool: '#cfcabc', fair: '#77747a', dinner: '#b9b074', school: '#dcdcd2', clinic: '#a5b5a4', living: '#8a5f3c', candy: '#8a5f3c', room: '#8a5f3c' };
    for (const o of I) { if (o.e) m.rect(o.x - o.e, o.y - o.e, o.x + o.a + o.e, o.y + o.b + o.e, '#4a453e'); m.rect(o.x, o.y, o.x + o.a, o.y + o.b, C[o.id] || '#c69e6a'); if (o.pit) m.rect(o.pit.x0, o.pit.y0, o.pit.x1, o.pit.y1, '#66b4d2'); }
    for (const s of w.solids) if (!s.lid) m.rect(s.x0, s.y0, s.x1, s.y1, 'rgba(48,40,32,.62)');
    for (const o of I) { m.text(L18_MEM[o.id][0], o.cx, o.y - o.e - .55, 15); if (o.id === 'fair') m.mark('exit', '切符売り場と門 → Level ??? η', o.x + 1.8, o.y + .9); if (o.id === 'dinner') m.mark('key', '食卓（正気が少し戻る）', o.x + 1.3, o.y + 1.35); }
    WM.spawn(m, w); for (const b of w.bots) m.mark('key', '漂うアーモンドウォーター', b.x, b.y); for (const s of w.sprites) if (s.use === 'l18photo') m.mark('key', '写真', s.x, s.y); m.mark('exit', '虚空へ落ちる（どこからでも）→ Level 17', x0 + 1, y0 + 1); } },
  { id: 'level521', lv: 'level521', seed: 74, go: () => dev.level521(), t: 'Duality of the Parade：Day（一周ぶん）', fix: '48×48 マス・16 部屋で一周し、端は反対側へつながる。着く部屋の、長い台とバーカウンターは同じ。ほかの部屋の大きさ・家具・数字は、着くたびに変わる。暗い通路は 3 か所のうち 2 か所が開いていて、見ていない間に入れ替わる。', draw(w, m) {
    const { P, M } = L52, wood = '#5a3226', C = { fold: '#f2efe4', card: '#3f8a58', pool: '#3f8a58', pong: '#3a6c9c', trestle: '#c58a4a', work: '#c58a4a', saw: '#c58a4a', stack: '#c58a4a', nest: '#c4602e', marble: '#f2efe4', heater: '#d8d6cc', sheets: '#aaa79c' }; m.view(-.5, -.5, P, P, 1400);
    m.paint((x, y) => { const X = WM.mod(x, P) + M, Y = WM.mod(y, P) + M, i = (Y | 0) * w.MW + (X | 0), v = w.floorVar[i]; return w.map[i] ? [92, 84, 68] : v === 3 ? [58, 40, 32] : v === 2 ? [150, 148, 142] : [214, 194, 154]; });
    for (const o of w.objs521) { const S = L52SOL[o.kind]; if (['soffit', 'post', 'studs'].includes(o.kind) || !S) continue; m.disc(o.x, o.y, o.kind === 'shuffle' ? .1 : .42, C[o.kind] || wood); if (['shuffle', 'bar', 'pool', 'pong', 'fold', 'trestle', 'oval'].includes(o.kind)) { const h = o.kind === 'shuffle' ? 1.7 : o.kind === 'bar' ? .8 : .6; m.line([[o.x - o.n[1] * h, o.y + o.n[0] * h], [o.x + o.n[1] * h, o.y - o.n[0] * h]], C[o.kind] || wood, .5); } }
    m.mark('spawn', '着く場所', w.spawn.x - M, w.spawn.y - M); for (const s of w.stubs) m.mark('key', 'Night への暗い通路（2 か所だけ開いている）', s.x + 8, s.y + 7.5); for (const o of w.objs521) if (o.kind === 'num') m.mark('exit', o.s === '!' ? '「!」のテーブル → Level !' : '数字のテーブル → その番号の階層', o.x, o.y); } },
  { id: 'level521b', lv: 'level521', seed: 74, go: () => dev.level521(), t: 'Duality of the Parade：Night（一例）', fix: '暗い通路・迷路・懐かしい家の順につながるのは同じ。迷路の道筋、部屋の種類と並び、家具は、着くたびに変わる。', draw(w, m) {
    const R = { living: [150, 108, 78], tatami: [142, 150, 100], kitchen: [196, 176, 146], bed: [160, 118, 122], child: [100, 128, 156], study: [98, 124, 104] }, id = (x, y) => w.homes.find(h => x >= h.x0 && x < h.x1 && y >= h.y0 && y < h.y1); m.view(L52.NX - 1, L52.NY + 5, w.MW, Math.max(...w.homes.map(h => h.y1)) + 2, 1100);
    m.paint((x, y) => { const X = x | 0, Y = y | 0, i = Y * w.MW + X; if (x < 0 || Y >= w.MH || X >= w.MW || (w.map[i] && w.map[i] !== T_L52BACK && w.map[i] !== T_L52EXIT)) return null; const h = id(X, Y); return h ? R[h.kind] : w.homeAt[i] ? [128, 92, 60] : [62, 46, 38]; });
    const N = { living: '居間', tatami: '和室', kitchen: '台所', bed: '寝室', child: '子ども部屋', study: '書斎' }; for (const h of w.homes) m.text(N[h.kind], (h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, 17);
    m.mark('spawn', 'Day から入ってくる所', L52.NX + 9.5, L52.NY + 9.5); m.mark('key', '家の玄関', w.front.x + .5, w.front.y + .5); m.mark('exit', '白い扉 → Day へ戻る', w.back.x + .5, w.back.y + .5); if (w.exit) m.mark('exit', '赤い EXIT → Level !', w.exit.x + .5, w.exit.y + .5); } },
  { id: 'level71', lv: 'level71', seed: 717, go: () => { dev.level71(); cheat.god = true; }, t: 'Void Basement（くり返す地形の 1 回ぶん）', fix: '入口と出口の間の長さ、置いてある物の場所は毎回変わる。横は 160 マスで一周し、奥は同じ地形がくり返す。階段のある壁が 1 枚だけなのは同じ。', draw(w, m) {
    const { M, P, WY, LAND } = V71; m.view(M, 1, M + P, 78, 1500); m.rect(M, 1, M + P, WY, '#4a4a48'); m.rect(M, WY, M + P, 78, '#8e8e8a'); for (const s of w.shafts) m.rect(s.c - .41, LAND - .78, s.c + .41, WY, '#c6c6c0');
    for (const o of w.tracks) if (o.kind === 'shoe') m.disc(o.x, o.y, .16, '#55554f'); for (const [x, y] of w.lamps) m.ring(x, y, 3, 'rgba(255,240,190,.8)', 3); for (const s of w.solids) m.rect(s.x0 - .15, s.y0 - .15, s.x1 + .15, s.y1 + .15, 'rgba(30,30,28,.75)');
    WM.spawn(m, w, '着く場所（離れると消える階段）'); m.mark('exit', '上りの階段 → Level 4', w.exit.c, V71.WY - 1); WM.uses(m, w, { v71box: ['key', '電池の箱'], v71camp: ['key', 'ランタンと荷物（電池・書き置き）'], v71gray: ['exit', '変な扉 → TH3 SH4DY GR3Y'], v71nook: ['exit', '草の生えたすき間 → Level 72'] }); } },
  { id: 'level72', lv: 'level72', seed: 7272, go: () => dev.level72(), t: 'The Daydream（丘とプールと海岸）', fix: '横は 192 マスで一周してつながる。丘・プール・庭園の場所は毎回変わる。北が高い山、南が海なのと、着く所にはしごの付いた丸いプールがあるのは同じ。明るい所ほど高い。', draw(w, m) {
    m.view(0, 0, L72.P, 246, 1000); m.paint((x, y) => { const p = v72PoolAt(w, x, y); if (p) { const s = v72Sdf(p, x, y); if (s < 0) return v72Dep(p, s) >= 1 ? [38, 96, 140] : [112, 186, 206]; if (s < L72.DECK) return [226, 220, 232]; } const z = v72Read(w.G, x, y), k = .45 + v72Read(w.SH, x, y) * .5 + z * .022, e = w.shore(x), c = z < 0 && y > e - 2 ? [70, 120, 142] : y > e ? [206, 192, 160] : y > 192 ? [158, 164, 98] : z > 12 ? [150, 172, 138] : [98, 150, 62]; return c.map(v => Math.min(255, v * (z < 0 ? 1 : k))); });
    const g = w.garden, q = v72M; m.rect(g.x - g.X, g.y - g.Y, g.x + g.X, g.y + g.Y, '#f4f1e6'); m.mark('spawn', '着く場所', q(w.spawn.x), w.spawn.y); m.mark('exit', '白い庭園の花の土 → Level 3645η', q(g.soil.x), g.soil.y); for (const p of w.pools) if (p.dep >= 1) m.mark('exit', '深いプールに潜る → Level 37', q(p.x), p.y); m.mark('key', '腰かけの上の書き置き', q(w.first.x + 2.2), w.first.y + 3); m.mark('key', '調査班の天幕（記録）', w.camp.x, w.camp.y); m.mark('danger', '高い山（寒さで気を失う）', 96, 14); m.mark('danger', '海（肌を刺す）', 96, 238); } },
  { id: 'levelfinal', lv: 'levelfinal', seed: 807, go: () => dev.levelfinal(), t: '階段のまわり', fix: 'まわりは、どこまでも同じ平らな床。階段の形はいつも同じ。', draw(w, m) {
    m.view(22, 22, 42, 42, 800); m.rect(20, 20, 44, 44, '#8e8e8c'); m.disc(32, 32, F807.R1, '#c9c9c6'); m.disc(32, 32, F807.R0, '#4c4c4a'); for (let k = 0; k < 34; k++) { const a = -Math.PI * .98 + (k + .5) * Math.PI * .96 / 34; m.disc(32 + Math.cos(a) * 3.3, 32 + Math.sin(a) * 3.3, .14, '#565654'); }
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('key', '階段の 1 段目', 32 - .2, 33); m.mark('exit', '29 段目の先の「終わり」', 32 + Math.cos(F807.A0 + 29.8 * F807.D), 32 + Math.sin(F807.A0 + 29.8 * F807.D)); } },
  { id: 'level162n', lv: 'level162n', seed: 162, go: () => dev.level162n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [38, 14, 30]; return [[120, 56, 84], [190, 50, 80], [150, 112, 120], [150, 60, 150], [120, 160, 210]][w.floorVar[i]]; });
    for (const [t, x, y] of [['カラオケ', 40, 40], ['大小の部屋', 56, 40], ['大広間', 39, 56], ['カラオケ', 56, 56], ['階段', 46, 52], ['トイレ', 46, 59]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '番号の扉', 59.5, 45.5); m.mark('exit', '紫の継ぎ目 → Level 0・0.1・1', 48, 40.4); m.mark('key', '案内の人', 49.6, 46.6); } },
  { id: 'level6n', lv: 'level6n', seed: 600, go: () => dev.level6n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [104, 72, 60]; return [[62, 62, 68], [128, 124, 116], [170, 136, 96], [90, 90, 90]][w.floorVar[i]]; });
    for (const [t, x, y] of [['石の建物', 38.5, 38.5], ['集合住宅', 57.5, 37], ['食堂の建物', 38.5, 57.5], ['集落', 57, 58.5]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '地下への階段 → Level 8η', 57, 41.5); m.mark('exit', 'レストラン → Level 6.1η', 38, 52.7); m.mark('key', '毒の湯気', 56.5, 47.5); } },
  { id: 'level966n', lv: 'level966n', seed: 966, go: () => dev.level966n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 92, 88]; return [[150, 108, 70], [186, 170, 146]][w.floorVar[i]]; });
    for (const [t, x, y] of [['寝室と居間', 40, 40], ['書斎と台所', 56, 39], ['寝室と物置', 40, 55], ['居間と階段', 56, 55]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '緑の扉 → Level 420η', 61.5, 34.5); m.mark('exit', '大理石の扉 → -753η', 34.5, 60.5); m.mark('exit', '金属の扉 → 64η', 34.5, 54.5); m.mark('exit', '「出口」→ 9・11', 34.5, 40); } },
  { id: 'level519n', lv: 'level519n', seed: 519, go: () => dev.level519n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [100, 74, 52]; return [[200, 178, 134], [208, 156, 98], [96, 140, 66], [168, 166, 108]][w.floorVar[i]]; });
    for (const [t, x, y] of [['的場', 48, 33.6], ['射場', 48, 42], ['廊下', 40, 49], ['部屋', 48, 56]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '正門 → 178η', 52, 59.5); m.mark('exit', '裏口 → 20η', 39.5, 58.5); m.mark('exit', '寝室の扉 → 966η', 47.4, 58.5); } },
  { id: 'level9n', lv: 'level9n', seed: 900, go: () => dev.level9n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [80, 80, 80]; return [[96, 124, 80], [170, 158, 130], [128, 128, 124], [58, 60, 42]][w.floorVar[i]]; });
    for (const [t, x, y] of [['砂場', 39, 39], ['深い森', 58, 58]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'マンホール → Level 8η', 47.5, 41); m.mark('key', '水飲み場', 45.4, 45); m.mark('key', '水飲み場', 58, 38); } },
  { id: 'level13n', lv: 'level13n', seed: 1300, go: () => dev.level13n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [108, 92, 72]; return [[146, 148, 92], [190, 166, 84], [172, 150, 116], [178, 100, 40]][w.floorVar[i]]; });
    for (const [t, x, y] of [['テント', 38, 52], ['石の家', 40, 37], ['麦の畑', 56, 39], ['紅葉の林', 38, 59]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '洞窟 → Level 8', 60.6, 51); m.mark('exit', '石の門', 48, 59); } },
  { id: 'level200n', lv: 'level200n', seed: 2000, go: () => dev.level200n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [240, 238, 232]; return [[112, 166, 74], [214, 210, 200], [82, 124, 56]][w.floorVar[i]]; });
    for (const [t, x, y] of [['白い街', 48, 38], ['花の丘', 55, 56], ['森', 38, 58]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '高速列車', 58.3, 47.7); m.mark('exit', '地下鉄 → 拡張都市 η', 34.9, 47.6); m.mark('exit', '門 → 420η', 45, 56); } },
  { id: 'level23n', lv: 'level23n', seed: 2300, go: () => dev.level23n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 96, 80]; return [[164, 120, 78], [146, 36, 40], [208, 204, 192]][w.floorVar[i]]; });
    for (const [t, x, y] of [['礼拝堂', 48, 46], ['図書室', 36.5, 37], ['会議室', 36.5, 44], ['医務室', 36.5, 52], ['子ども部屋', 59.5, 37], ['手洗い', 59.5, 52]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '調理場の扉 → 6.1η', 35, 62); m.mark('exit', '「道場」→ 519η', 44.5, 62); m.mark('exit', '瞑想 → 3645η', 57.5, 61.4); } },
  { id: 'level69n', lv: 'level69n', seed: 690, go: () => dev.level69n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [20, 24, 26]; return [[70, 82, 62], [128, 100, 74]][w.floorVar[i]]; });
    for (const [t, x, y] of [['白樺の森', 40, 40]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('key', 'テントとランタン', 48, 48); } },
  { id: 'level569n', lv: 'level569n', seed: 5690, go: () => dev.level569n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 150, 156]; return [[214, 216, 220], [186, 190, 196]][w.floorVar[i]]; });
    for (const [t, x, y] of [['塩のドーム', 41, 45], ['塩の街', 56, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '地下通路 → Level 2', 56.3, 49); } },
  { id: 'level66n', lv: 'level66n', seed: 660, go: () => dev.level66n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [84, 72, 58]; return [[140, 128, 108], [168, 122, 80]][w.floorVar[i]]; });
    for (const [t, x, y] of [['大広間', 48, 40], ['寝室と集会所', 39, 57], ['休憩室', 56, 57]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '木のドア → 23η', 34.5, 62); m.mark('exit', '「食堂」→ 6.1η', 39.5, 62); m.mark('exit', 'エレベーター → -1η', 57, 62); } },
  { id: 'level3n', lv: 'level3n', seed: 300, go: () => dev.level3n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 90, 70]; return [[130, 126, 118], [166, 158, 142]][w.floorVar[i]]; });
    for (const [t, x, y] of [['下町', 48, 35], ['古民家', 48, 44.8]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '公衆電話 → 4η', 59.3, 42.5); m.mark('exit', 'マンホール → 8η', 36, 44); m.mark('exit', '大衆食堂 → 6.1η', 36.7, 35); m.mark('exit', '古民家 → 6η', 49.6, 44.8); m.mark('exit', '民宿 → 178η', 51.3, 44); m.mark('exit', '教会 → 23η', 44.7, 51); } },
  { id: 'level723n', lv: 'level723n', seed: 7230, go: () => dev.level723n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [30, 28, 26]; return [[70, 60, 50]][w.floorVar[i]]; });
    for (const [t, x, y] of [['廃墟の町', 48, 40]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '街灯の下 → Level 11', 48, 54); m.mark('exit', '街灯の下 → Level 11', 48, 40.5); } },
  { id: 'level16n', lv: 'level16n', seed: 1600, go: () => dev.level16n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 96, 80]; return [[172, 96, 44], [90, 150, 166], [178, 158, 128]][w.floorVar[i]]; });
    for (const [t, x, y] of [['川', 40, 46.5], ['紅葉の林', 56, 39]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '滝の裏 → 17η', 48, 34); m.mark('exit', '小屋 → 6.1η', 57, 53.5); m.mark('exit', 'サザンカ → 178η', 38.6, 52); m.mark('exit', '岩肌 → 13η', 35, 37.5); } },
  { id: 'level231n', lv: 'level231n', seed: 2310, go: () => dev.level231n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [100, 76, 56]; return [[156, 108, 70], [170, 168, 108], [184, 178, 164]][w.floorVar[i]]; });
    for (const [t, x, y] of [['本堂', 48, 46], ['経蔵', 36.5, 37], ['法堂', 36.5, 44], ['医務室', 36.5, 52], ['宿坊', 59.5, 37], ['庫裏', 59.5, 44]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '宿坊の通路 → 178η', 39.5, 62); m.mark('exit', '道場 → 519η', 44.5, 62); m.mark('exit', '石の通路 → 66η', 50.5, 62); m.mark('exit', '光の門 → 420η', 56, 62); } },
  { id: 'level4049n', lv: 'level4049n', seed: 4049, go: () => dev.level4049n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [46, 36, 28]; return [[108, 88, 68]][w.floorVar[i]]; });
    for (const [t, x, y] of [['トンネル', 48, 48.5]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'きれいな壁 → 8η', 45.3, 46.4); } },
  { id: 'level1216n', lv: 'level1216n', seed: 1216, go: () => dev.level1216n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [120, 124, 128]; return [[110, 96, 86], [200, 204, 202]][w.floorVar[i]]; });
    for (const [t, x, y] of [['執務室', 48, 40], ['通路', 48, 51], ['部屋の並び', 48, 58]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '専用通路 → Level 28', 40, 62); m.mark('exit', 'エレベーター', 57, 48); } },
  { id: 'levelm3n', lv: 'levelm3n', seed: 30, go: () => dev.levelm3n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [230, 236, 224]; return [[136, 166, 124]][w.floorVar[i]]; });
    for (const [t, x, y] of [['ロッカーの廊下', 48, 34]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '旅行ポスター → 66η', 50, 40); } },
  { id: 'level4201n', lv: 'level4201n', seed: 4201, go: () => dev.level4201n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [214, 186, 150]; return [[176, 112, 90], [90, 60, 110]][w.floorVar[i]]; });
    for (const [t, x, y] of [['大広間', 48, 38], ['図書室', 48, 52], ['扉の廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '光の門 → 420η', 48, 62.5); } },
  { id: 'level335n', lv: 'level335n', seed: 335, go: () => dev.level335n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [52, 40, 80]; return [[60, 36, 96], [110, 90, 130], [60, 160, 200], [150, 120, 130]][w.floorVar[i]]; });
    for (const [t, x, y] of [['池', 57, 41], ['遊具', 38, 54], ['砂場', 36.5, 58]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '食堂の戸 → 6.1η', 57.5, 57); } },
  { id: 'level93n', lv: 'level93n', seed: 93, go: () => dev.level93n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [92, 66, 44]; return [[140, 96, 54], [90, 140, 150], [90, 124, 66]][w.floorVar[i]]; });
    for (const [t, x, y] of [['川', 57.5, 45], ['キノコの家', 38, 36]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '川上 → 13η', 55.4, 35); m.mark('exit', '川下 → 16η', 55.4, 61); m.mark('exit', '屋台 → 420.1η', 38.5, 56); m.mark('exit', '空き地 → 3645η', 61.5, 55); } },
  { id: 'level330', lv: 'level330', seed: 330, go: () => dev.level330(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 90, 74]; return [[168, 154, 138], [100, 210, 200], [96, 108, 124], [60, 88, 58], [40, 70, 110]][w.floorVar[i]]; });
    for (const [t, x, y] of [['プール', 48, 39], ['廊下', 40, 51], ['草原', 48, 57]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '水色の扉 → 37', 40.8, 51.5); m.mark('exit', 'Hotel Office → 4', 53.5, 51.5); m.mark('exit', '和風の家 → 178η', 59, 54); m.mark('exit', '夜景 → 11 ほか', 50, 61); } },
  { id: 'level56n', lv: 'level56n', seed: 56, go: () => dev.level56n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [120, 88, 60]; return [[190, 180, 160], [160, 124, 86], [150, 146, 140]][w.floorVar[i]]; });
    for (const [t, x, y] of [['駄菓子屋', 40, 36], ['通り', 48, 52]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'お食事処 → 6.1η', 40, 41); m.mark('exit', '宿屋 → 178η', 55.5, 41); m.mark('exit', '古びた店 → Fantasy', 40, 57); m.mark('exit', '弓道場 → 519η', 55.5, 57); m.mark('exit', 'マンホール → 8η', 48, 44); } },
  { id: 'level77n', lv: 'level77n', seed: 77, go: () => dev.level77n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 100, 140]; return [[46, 48, 62], [92, 86, 92]][w.floorVar[i]]; });
    for (const [t, x, y] of [['十字の通り', 48, 48], ['地上駅', 48, 35]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '地上駅 → 20η', 51, 37); m.mark('exit', '地下鉄 → 11 ほか', 36.8, 48); m.mark('exit', '扉 → 0・4η ほか', 38, 44.5); m.mark('exit', '扉 → 43η ほか', 56, 51.5); } },
  { id: 'level118', lv: 'level118', seed: 118, go: () => dev.level118(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [128, 88, 60]; return [[236, 240, 248], [80, 120, 150], [150, 100, 70]][w.floorVar[i]]; });
    for (const [t, x, y] of [['川', 40, 48], ['橋', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '標識 → 11', 47, 60.7); m.mark('exit', '旅館 → 178η', 37, 52.6); m.mark('exit', '道場 → 519η', 59, 52.6); } },
  { id: 'level30n', lv: 'level30n', seed: 30, go: () => dev.level30n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [60, 48, 40]; return [[150, 84, 52], [186, 180, 170]][w.floorVar[i]]; });
    for (const [t, x, y] of [['部屋', 36.5, 36.5], ['廊下', 33, 44]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '扉 → 178η ほか', 35, 33.6); m.mark('exit', '階段 → 42η ほか', 41, 44.4); m.mark('exit', '下り → 8η', 49, 47.4); m.mark('exit', '雨音 → 353η', 57.2, 53.4); } },
  { id: 'level61x', lv: 'level61x', seed: 61, go: () => dev.level61x(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 70, 48]; return [[92, 88, 82], [128, 122, 82]][w.floorVar[i]]; });
    for (const [t, x, y] of [['廊下', 33, 46]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '戸 → 178η', 49, 33.6); m.mark('exit', '玄関 → 42η', 55.5, 38.6); m.mark('exit', '仏壇 → 23.1η', 39, 35); m.mark('exit', '食卓 → 6.1η', 43.4, 43); m.mark('exit', '埃 → 63η', 57.6, 48.2); } },
  { id: 'level42n', lv: 'level42n', seed: 42, go: () => dev.level42n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [140, 120, 100]; return [[84, 86, 96], [92, 104, 90], [78, 100, 84], [20, 20, 24]][w.floorVar[i]]; });
    for (const [t, x, y] of [['畑', 38, 58], ['小屋', 38, 55]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'トンネル → Void', 60.6, 46.8); m.mark('exit', '道 → Void', 48, 34.2); m.mark('exit', '路地 → 3η', 57.8, 50); } },
  { id: 'level353n', lv: 'level353n', seed: 353, go: () => dev.level353n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [86, 92, 104]; return [[52, 60, 76], [80, 84, 96], [170, 176, 190]][w.floorVar[i]]; });
    for (const [t, x, y] of [['通り', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '西の扉 → 4η ほか', 41.4, 39); m.mark('exit', '東の扉 → 20η ほか', 54.6, 39); } },
  { id: 'level4848', lv: 'level4848', seed: 4848, go: () => dev.level4848(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 70, 52]; return [[170, 160, 140], [56, 110, 150], [160, 158, 150], [170, 132, 88]][w.floorVar[i]]; });
    for (const [t, x, y] of [['神社', 48, 38], ['食事の家', 57.5, 50], ['海', 48, 62]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '鐘 → 11 ほか', 50, 40.3); m.mark('exit', '海 → 7', 43, 60.4); } },
  { id: 'level15n', lv: 'level15n', seed: 15, go: () => dev.level15n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [90, 66, 44]; return [[104, 146, 52]][w.floorVar[i]]; });
    for (const [t, x, y] of [['草原', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黒い木 → -1η', 39, 53); m.mark('exit', '歩き続ける → 16η', 55, 40); } },
  { id: 'level1781n', lv: 'level1781n', seed: 1781, go: () => dev.level1781n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [112, 68, 40]; return [[146, 96, 58], [168, 164, 106], [150, 158, 166]][w.floorVar[i]]; });
    for (const [t, x, y] of [['浴場', 37, 36], ['玄関', 48, 47], ['厨房', 48, 35], ['ボイラー室', 58, 59]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '扉 → 118 ほか', 40, 42); m.mark('exit', '扉 → 178η ほか', 56, 42); m.mark('exit', 'ゲーム → 3999', 45, 61); } },
  { id: 'level1n', lv: 'level1n', seed: 1, go: () => dev.level1n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 142, 76]; return [[92, 84, 46]][w.floorVar[i]]; });
    for (const [t, x, y] of [['黄色い部屋', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '通路 → 8η', 56, 34); m.mark('exit', '駅 → 20η', 48, 62); m.mark('exit', '扉 → 30η ほか', 35, 46); } },
  { id: 'levelm2n', lv: 'levelm2n', seed: 2, go: () => dev.levelm2n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [196, 170, 130]; return [[236, 230, 218]][w.floorVar[i]]; });
    for (const [t, x, y] of [['ロビー', 48, 46], ['客室の扉', 38, 41]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '客室 → 0', 34, 40); m.mark('exit', '玄関 → -3η', 48, 62); m.mark('exit', '3 体 → 178η', 59, 55); } },
  { id: 'level100n', lv: 'level100n', seed: 100, go: () => dev.level100n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 205, 212]; return [[84, 86, 90], [60, 120, 145], [190, 160, 40]][w.floorVar[i]]; });
    for (const [t, x, y] of [['火力', 37, 37], ['原子力', 58, 37], ['水力', 39, 57]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '送電線 → 178η ほか', 54, 60); } },
  { id: 'level339n', lv: 'level339n', seed: 339, go: () => dev.level339n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [214, 208, 196]; return [[168, 170, 172], [90, 140, 66]][w.floorVar[i]]; });
    for (const [t, x, y] of [['広場', 48, 48], ['畑', 48, 59]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'ロッカー → 176η', 59, 42); m.mark('exit', 'スロット → 399', 40, 42); m.mark('exit', '端 → 340η ほか', 60.5, 48); } },
  { id: 'level771n', lv: 'level771n', seed: 771, go: () => dev.level771n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [226, 150, 190]; return [[66, 56, 86], [190, 180, 166]][w.floorVar[i]]; });
    for (const [t, x, y] of [['通り', 48, 50], ['神殿', 48, 36], ['鉄の塔', 36, 39]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '地上駅 → 20η ほか', 59, 54); m.mark('exit', '地下鉄 → 11 ほか', 37, 52); m.mark('exit', '地下 → -753η', 58, 60); m.mark('exit', '黄色い部屋 → 0', 59, 43); } },
  { id: 'level2n', lv: 'level2n', seed: 2, go: () => dev.level2n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [120, 128, 134]; return [[62, 64, 70], [90, 120, 50], [20, 24, 30]][w.floorVar[i]]; });
    for (const [t, x, y] of [['食堂', 57, 50], ['造船所', 39, 60], ['汚染', 40, 49]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '食堂 → 6.1η', 57, 52); m.mark('exit', '控室 → 966η', 39, 58); m.mark('exit', '階段 → 8η', 49, 36); m.mark('exit', '床 → 1η/-1η', 44.7, 55); } },
  { id: 'level41n', lv: 'level41n', seed: 41, go: () => dev.level41n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [206, 196, 178]; return [[170, 160, 150]][w.floorVar[i]]; });
    for (const [t, x, y] of [['商店街', 48, 44], ['噴水', 48, 41]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '豪華な扉 → 420.1η', 45, 62); m.mark('exit', '出口 → 拡張都市 η', 51, 62); m.mark('exit', 'ネオン → 77η', 50, 55); } },
  { id: 'level48n', lv: 'level48n', seed: 48, go: () => dev.level48n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [118, 96, 128]; return [[120, 112, 72]][w.floorVar[i]]; });
    for (const [t, x, y] of [['和室', 48, 46]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '掛け軸 → 43η', 51, 44); m.mark('exit', '北へ進む → 399', 48, 34); } },
  { id: 'level35n', lv: 'level35n', seed: 35, go: () => dev.level35n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 70, 44]; return [[186, 156, 116], [70, 110, 140]][w.floorVar[i]]; });
    for (const [t, x, y] of [['社', 38, 38], ['社', 57, 57], ['廊下', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '鳥居 → 42η', 48, 34); m.mark('exit', '弓道場 → 519η', 38, 42); } },
  { id: 'level1x5n', lv: 'level1x5n', seed: 15, go: () => dev.level1x5n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [196, 190, 176]; return [[112, 100, 84], [134, 44, 54]][w.floorVar[i]]; });
    for (const [t, x, y] of [['客室', 38, 38], ['廊下', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'エレベーター → 6.1η', 48, 33); m.mark('exit', '黄色い壁 → 1η/0', 33, 48); m.mark('exit', '階段 → 200η', 61, 48); } },
  { id: 'level1x1n', lv: 'level1x1n', seed: 11, go: () => dev.level1x1n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 150, 200]; return [[200, 202, 240]][w.floorVar[i]]; });
    for (const [t, x, y] of [['犬のいる所', 59, 59], ['貯蔵庫', 50, 40]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '貯蔵庫 → -1η', 50, 38); m.mark('exit', 'エレベーター → 2η〜10η', 42, 55); } },
  { id: 'level20x2n', lv: 'level20x2n', seed: 202, go: () => dev.level20x2n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 156, 146]; return [[136, 136, 132], [60, 54, 50], [230, 190, 60]][w.floorVar[i]]; });
    for (const [t, x, y] of [['ホーム', 40, 48], ['ホーム', 56, 48], ['休憩室', 35, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '列車 → 各階層', 44, 48); m.mark('exit', '非常階段', 60, 48); } },
  { id: 'levelm25n', lv: 'levelm25n', seed: 25, go: () => dev.levelm25n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [170, 140, 110]; return [[96, 150, 60], [120, 118, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['住宅街', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '古城 → 66η', 48, 60); m.mark('exit', '廃病院 → 14', 35, 45); m.mark('exit', '絵の裏 → 256η', 61, 53); } },
  { id: 'level7701n', lv: 'level7701n', seed: 7701, go: () => dev.level7701n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 60, 170]; return [[60, 20, 56], [200, 200, 220], [70, 200, 230]][w.floorVar[i]]; });
    for (const [t, x, y] of [['踊り場', 39, 37], ['遊戯場', 56, 37], ['プール', 56, 56], ['店', 37, 56]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '通用門 → 77η', 48, 34); m.mark('exit', '出口 → 各階層', 48, 62); } },
  { id: 'level421x1n', lv: 'level421x1n', seed: 421, go: () => dev.level421x1n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [160, 140, 130]; return [[232, 236, 242], [180, 188, 198]][w.floorVar[i]]; });
    for (const [t, x, y] of [['住宅街', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '洋風の建物 → 966η', 57, 58); m.mark('exit', '祈る → 420η', 53, 52); } },
  { id: 'level666n', lv: 'level666n', seed: 666, go: () => dev.level666n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [140, 100, 80]; return [[50, 52, 62], [46, 84, 38]][w.floorVar[i]]; });
    for (const [t, x, y] of [['小屋', 48, 42]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '亀裂 → The Void', 54, 52); m.mark('exit', '赤い扉 → Level Fun', 59, 61); } },
  { id: 'level36n', lv: 'level36n', seed: 36, go: () => dev.level36n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [196, 188, 160]; return [[98, 108, 100]][w.floorVar[i]]; });
    for (const [t, x, y] of [['治療室', 36, 36], ['受付', 49, 41]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '受付 → 各階層', 49, 43); } },
  { id: 'levelm999n', lv: 'levelm999n', seed: 999, go: () => dev.levelm999n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 158, 170]; return [[206, 210, 216]][w.floorVar[i]]; });
    for (const [t, x, y] of [['螺旋階段', 48, 44]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '下りる → 帰還', 48, 37); m.mark('exit', '飛び降りる', 54, 44); m.mark('exit', '手すり → -10000η', 42, 44); } },
  { id: 'level196n', lv: 'level196n', seed: 196, go: () => dev.level196n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [140, 132, 118]; return [[74, 100, 92], [96, 92, 82]][w.floorVar[i]]; });
    for (const [t, x, y] of [['本通り', 48, 48], ['裏路地', 57, 34]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黒猫 → 420η', 50, 40); m.mark('exit', '地下鉄 → 101η', 37, 50); } },
  { id: 'level77x2n', lv: 'level77x2n', seed: 9000, go: () => dev.level77x2n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [214, 204, 210]; return [[150, 104, 74], [110, 60, 90]][w.floorVar[i]]; });
    for (const [t, x, y] of [['邸宅', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '出口の扉', 34, 41); } },
  { id: 'levelm178n', lv: 'levelm178n', seed: 9001, go: () => dev.levelm178n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [218, 204, 224]; return [[150, 130, 150], [90, 190, 200], [150, 120, 90]][w.floorVar[i]]; });
    for (const [t, x, y] of [['湯', 44, 44], ['寝床', 37, 36]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '玄関', 36, 49); m.mark('exit', 'VIP', 52, 49); m.mark('exit', '個室', 36, 33); m.mark('exit', '特別室', 52, 33); } },
  { id: 'level11n', lv: 'level11n', seed: 9002, go: () => dev.level11n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [24, 30, 22]; return [[96, 84, 62], [44, 58, 34]][w.floorVar[i]]; });
    for (const [t, x, y] of [['広場', 48, 48], ['町の眺め', 48, 40]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '焚火 → 42η', 48, 47); m.mark('exit', '林 → 7η', 37, 48); } },
  { id: 'level18n', lv: 'level18n', seed: 9003, go: () => dev.level18n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [230, 226, 220]; return [[96, 90, 92], [150, 130, 120]][w.floorVar[i]]; });
    for (const [t, x, y] of [['町', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'ゲート', 55, 34); } },
  { id: 'level24n', lv: 'level24n', seed: 9004, go: () => dev.level24n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [60, 140, 220]; return [[120, 180, 230], [240, 130, 170]][w.floorVar[i]]; });
    for (const [t, x, y] of [['洞窟', 48, 50]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '石の扉', 48, 44); m.mark('exit', '金属', 44, 48); m.mark('exit', '黒', 52, 48); m.mark('exit', 'ポータル', 46, 53); } },
  { id: 'level111n', lv: 'level111n', seed: 9005, go: () => dev.level111n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 140, 150]; return [[92, 88, 100], [140, 120, 124]][w.floorVar[i]]; });
    for (const [t, x, y] of [['通り', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '駅', 49, 35); } },
  { id: 'level57n', lv: 'level57n', seed: 9006, go: () => dev.level57n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [104, 82, 58]; return [[78, 94, 50], [110, 96, 72], [110, 160, 180]][w.floorVar[i]]; });
    for (const [t, x, y] of [['村', 48, 48], ['入口', 48, 59]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '食事処', 55, 48); m.mark('exit', '寺', 40, 57); m.mark('exit', '神社', 55, 39); m.mark('exit', '都市', 48, 34); m.mark('exit', '小川', 60, 44); m.mark('exit', '森', 35, 50); } },
  { id: 'level73n', lv: 'level73n', seed: 9007, go: () => dev.level73n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 192, 172]; return [[184, 170, 148], [96, 140, 70], [40, 96, 140]][w.floorVar[i]]; });
    for (const [t, x, y] of [['銀色の城', 48, 44]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '地下通路', 53, 50); m.mark('exit', '海', 48, 62); } },
  { id: 'level28n', lv: 'level28n', seed: 9008, go: () => dev.level28n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [232, 234, 232]; return [[206, 208, 206], [150, 110, 76]][w.floorVar[i]]; });
    for (const [t, x, y] of [['研究室', 40, 36], ['図書館', 40, 44]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '通路', 38, 50); m.mark('exit', 'エレベーター', 40, 56); } },
  { id: 'level113n', lv: 'level113n', seed: 9009, go: () => dev.level113n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [206, 200, 188]; return [[110, 106, 104], [128, 120, 100]][w.floorVar[i]]; });
    for (const [t, x, y] of [['住宅街', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '排水溝', 34, 40); m.mark('exit', '食堂', 43, 42); m.mark('exit', '駄菓子屋', 53, 42); m.mark('exit', '東欧風の家', 58, 47); } },
  { id: 'level44n', lv: 'level44n', seed: 9010, go: () => dev.level44n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [214, 200, 140]; return [[188, 176, 130], [130, 140, 128]][w.floorVar[i]]; });
    for (const [t, x, y] of [['病室', 36, 35], ['廊下', 48, 40]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'すり抜け', 52, 56); } },
  { id: 'level26n', lv: 'level26n', seed: 9011, go: () => dev.level26n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [120, 126, 140]; return [[36, 38, 46]][w.floorVar[i]]; });
    for (const [t, x, y] of [['商店街', 36, 56]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'マンホール', 44, 46); m.mark('exit', 'ベンチ', 53, 55); } },
  { id: 'level45n', lv: 'level45n', seed: 9012, go: () => dev.level45n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [92, 66, 44]; return [[84, 60, 40], [80, 72, 60]][w.floorVar[i]]; });
    for (const [t, x, y] of [['入口', 36, 36], ['屋敷', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '暗い通路', 62, 52); m.mark('exit', '出口', 52, 57); } },
  { id: 'level50n', lv: 'level50n', seed: 9013, go: () => dev.level50n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [226, 218, 198]; return [[170, 168, 110], [130, 96, 62]][w.floorVar[i]]; });
    for (const [t, x, y] of [['茶室', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '人型の存在', 52, 36); } },
  { id: 'level101n', lv: 'level101n', seed: 9014, go: () => dev.level101n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [134, 132, 122]; return [[112, 110, 104], [36, 34, 34]][w.floorVar[i]]; });
    for (const [t, x, y] of [['ホーム', 38, 48], ['線路', 44, 40]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '電車', 58, 42); m.mark('exit', '鳥居', 34, 46); } },
  { id: 'level47n', lv: 'level47n', seed: 9015, go: () => dev.level47n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [112, 108, 98]; return [[76, 70, 62], [90, 110, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['廃墟', 47, 47]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'エレベーター', 45, 43); m.mark('exit', '畳', 36, 56); m.mark('exit', '探索', 37, 47); } },
  { id: 'level99n', lv: 'level99n', seed: 9016, go: () => dev.level99n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [70, 134, 60]; return [[236, 222, 176], [40, 190, 200], [90, 156, 66]][w.floorVar[i]]; });
    for (const [t, x, y] of [['淵', 48, 42], ['浜', 48, 56]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '光の柱', 48, 52); } },
  { id: 'level7n', lv: 'level7n', seed: 9017, go: () => dev.level7n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [196, 200, 190]; return [[150, 130, 96], [86, 96, 58]][w.floorVar[i]]; });
    for (const [t, x, y] of [['工場', 48, 40], ['廃品置き場', 48, 52]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '車', 56, 53); m.mark('exit', 'ROJAVA', 45, 54); m.mark('exit', '看板の建物', 59, 43); } },
  { id: 'level10n', lv: 'level10n', seed: 9018, go: () => dev.level10n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 108, 102]; return [[50, 50, 52]][w.floorVar[i]]; });
    for (const [t, x, y] of [['穴', 40, 43]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '扉', 37, 37); m.mark('exit', '鉄', 43, 37); m.mark('exit', '木', 53, 37); m.mark('exit', '漂う', 40, 40); } },
  { id: 'level21n', lv: 'level21n', seed: 9019, go: () => dev.level21n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [84, 76, 68]; return [[80, 72, 66], [136, 72, 40], [120, 190, 60]][w.floorVar[i]]; });
    for (const [t, x, y] of [['工場', 48, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '地面 → 16η', 56, 56); m.mark('exit', '地下', 61, 59); } },
  { id: 'level340n', lv: 'level340n', seed: 9020, go: () => dev.level340n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [232, 232, 228]; return [[214, 214, 208]][w.floorVar[i]]; });
    for (const [t, x, y] of [['売り場', 40, 48]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '野菜', 46, 33); m.mark('exit', '肉', 39, 49); } },
  { id: 'level995n', lv: 'level995n', seed: 9100, go: () => dev.level995n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [170, 130, 88]; return [[150, 128, 96], [206, 172, 80]][w.floorVar[i]]; });
    for (const [t, x, y] of [['果てない小麦畑', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '食料棚の下をすり抜ける → L6.1η', 44.6, 42.4); m.mark('exit', '道のマンホールを開ける → L8η', 48, 44); m.mark('exit', '小屋の地下へはしごを下りる → L8η', 40.5, 44.4); m.mark('exit', '小屋に入る → L234η', 40.5, 43.5); m.mark('exit', '山の中でしばらく過ごす → L16η', 54, 38); } },
  { id: 'level478n', lv: 'level478n', seed: 9101, go: () => dev.level478n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [206, 198, 186]; return [[98, 96, 100], [140, 130, 108]][w.floorVar[i]]; });
    for (const [t, x, y] of [['操られる住宅街', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '駄菓子屋に入る → L56η', 52, 42); m.mark('exit', '屋敷の床をすり抜ける → L1444η', 44, 52); m.mark('exit', '自販機をすり抜ける → L483η', 41.35, 53.2); m.mark('exit', '高架の道路を見つめる → L2013η', 58, 34); } },
  { id: 'level203n', lv: 'level203n', seed: 9102, go: () => dev.level203n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [190, 70, 40]; return [[150, 60, 40], [60, 130, 70]][w.floorVar[i]]; });
    for (const [t, x, y] of [['炬燵の中', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '緑色のラグをすり抜ける → L117η', 54, 54); m.mark('exit', '橙の光に身を任せる → LZH 336', 44, 44); m.mark('exit', '布のすき間をくぐる → L204η', 60, 36); } },
  { id: 'level424n', lv: 'level424n', seed: 9103, go: () => dev.level424n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 156, 170]; return [[236, 240, 246]][w.floorVar[i]]; });
    for (const [t, x, y] of [['雪の工場通路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「食料はこちらから」の矢印を追う → L24η', 45, 43.2); m.mark('exit', '格子のネットを登り続ける → L249η', 53, 52); m.mark('exit', '不自然な金網に触れる → L-620η', 37, 52); } },
  { id: 'level1x2n', lv: 'level1x2n', seed: 9104, go: () => dev.level1x2n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 176, 110]; return [[214, 110, 50], [236, 228, 214]][w.floorVar[i]]; });
    for (const [t, x, y] of [['扉の続く廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '金属製の扉を開ける → L1.5η', 43, 41.2); m.mark('exit', 'いい匂いのする扉を開ける → L411η', 51, 41.2); m.mark('exit', '何日も歩き回る → L1η', 59, 57.2); } },
  { id: 'level693n', lv: 'level693n', seed: 9105, go: () => dev.level693n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [90, 74, 66]; return [[96, 100, 110], [120, 118, 122]][w.floorVar[i]]; });
    for (const [t, x, y] of [['蝕の夜の街', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '時計を逆に回す → L339η', 45.2, 48); m.mark('exit', '端のトンネルを抜ける → L4049η', 48, 62.4); m.mark('exit', '道ばたで眠る → L629η', 50.8, 42); } },
  { id: 'level23x3n', lv: 'level23x3n', seed: 9106, go: () => dev.level23x3n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 60, 40]; return [[86, 120, 60], [178, 176, 166]][w.floorVar[i]]; });
    for (const [t, x, y] of [['無限の社', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '光る鳥居をくぐる → L420η', 57, 48); m.mark('exit', '静かな礼拝の間へ → L23η', 39, 48); m.mark('exit', '線香の匂いのする間へ → L23.1η', 39, 54); } },
  { id: 'level696n', lv: 'level696n', seed: 9107, go: () => dev.level696n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 62, 44]; return [[150, 90, 48], [54, 92, 46]][w.floorVar[i]]; });
    for (const [t, x, y] of [['高層階と照葉樹の森', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'エレベーターに乗る → L110η', 38, 34); m.mark('exit', '防火扉を開ける → L697η', 59, 34); m.mark('exit', '受電設備の扉を開ける → L510η', 59.7, 59); } },
  { id: 'level49n', lv: 'level49n', seed: 9108, go: () => dev.level49n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 128, 94]; return [[106, 86, 66], [196, 196, 190]][w.floorVar[i]]; });
    for (const [t, x, y] of [['暗い部屋の迷路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '明るく照らされた扉を開ける → L11', 36, 34); m.mark('exit', '行き止まりの椅子をすり抜ける → L4', 44.5, 42); m.mark('exit', '光の当たる手洗い台をすり抜ける → L37', 58.3, 34); m.mark('exit', '暗い手洗い台をすり抜ける → L37.1', 34.3, 50); m.mark('exit', '自分が映らない鏡を見つめる → L49.14η', 52, 34); } },
  { id: 'level676n', lv: 'level676n', seed: 9109, go: () => dev.level676n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 74, 46]; return [[170, 168, 108], [120, 84, 54]][w.floorVar[i]]; });
    for (const [t, x, y] of [['古書店', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '行きたい所のページを探す → L11.111η', 35, 34); m.mark('exit', '閉店の後も居残る → L26η', 47, 60); m.mark('exit', '本棚をすり抜ける → L1986η', 59, 48); m.mark('exit', '「よわがいめ」という本を読む → L-24η', 53, 48); } },
  { id: 'level258n', lv: 'level258n', seed: 9110, go: () => dev.level258n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [176, 146, 108]; return [[240, 228, 190], [60, 196, 196]][w.floorVar[i]]; });
    for (const [t, x, y] of [['孤島の小屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '開けたままの扉を抜ける → L4η', 52, 47.4); m.mark('exit', '流れ着いた缶を飲む → L102η', 45, 51); m.mark('exit', '誰も要らないと思いながら沈む → L138η', 56, 54); m.mark('exit', '流れ星の方へ海を進む → L314 N', 38, 48); } },
  { id: 'level665n', lv: 'level665n', seed: 9111, go: () => dev.level665n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [100, 90, 66]; return [[124, 112, 90], [150, 146, 136], [50, 130, 140]][w.floorVar[i]]; });
    for (const [t, x, y] of [['遊歩道の鍾乳洞', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '地底湖に潜る → L81η', 52.6, 46); m.mark('exit', '植物を燃やす → L995η', 41.4, 53); m.mark('exit', '灰色の扉を開ける → L666η', 48, 34); m.mark('exit', '湖の底に触れる → The Void', 59.4, 48); } },
  { id: 'level2x07n', lv: 'level2x07n', seed: 9112, go: () => dev.level2x07n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [120, 112, 100]; return [[96, 98, 100], [30, 60, 72]][w.floorVar[i]]; });
    for (const [t, x, y] of [['海上プラント', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '室内を探索する → L2.04η', 55.5, 44.2); m.mark('exit', '階段を使う → L2.02η', 40, 37); m.mark('exit', '足場の下へすり抜ける → L2η', 56, 56); } },
  { id: 'level31n', lv: 'level31n', seed: 9113, go: () => dev.level31n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 70, 70]; return [[216, 190, 160], [96, 160, 70]][w.floorVar[i]]; });
    for (const [t, x, y] of [['観光地の遊園地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'プールのスライダーで遊ぶ → L37.5', 46, 45); m.mark('exit', 'ゴーカートに何度も乗る → L278', 60, 46); m.mark('exit', '鏡の館に入る → L308', 54, 39.4); m.mark('exit', '奥のテナントに入る → L455', 59, 43.4); m.mark('exit', '園内のホテルに入る → L1.5η', 39, 56.4); m.mark('exit', '園内のレストランに入る → L6.1η', 44.6, 56.4); m.mark('exit', 'マンホールを開ける → L8η', 34.5, 54); } },
  { id: 'level338n', lv: 'level338n', seed: 9114, go: () => dev.level338n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 150, 126]; return [[160, 170, 160]][w.floorVar[i]]; });
    for (const [t, x, y] of [['緑の夜間灯の廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「Publiczone」のネオンを追う → L339η', 44.8, 41.2); m.mark('exit', 'ロッカーに囲まれた所をすり抜ける → L-3η', 34.4, 47); m.mark('exit', '掛け軸に触れる → L-666η', 34.6, 49.2); m.mark('exit', '鏡の中のものを割る → The Insanity townη', 52.5, 57.2); } },
  { id: 'level500n', lv: 'level500n', seed: 9115, go: () => dev.level500n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [120, 134, 164]; return [[130, 140, 160], [86, 114, 120]][w.floorVar[i]]; });
    for (const [t, x, y] of [['青い団地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '公衆トイレに入る → L62η', 46.4, 52.8); m.mark('exit', '公園を歩き回る → L501η', 43.6, 44); m.mark('exit', '団地の一室に入る → L0', 38, 36.4); } },
  { id: 'level888n', lv: 'level888n', seed: 9116, go: () => dev.level888n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [180, 60, 50]; return [[96, 90, 92], [96, 84, 62]][w.floorVar[i]]; });
    for (const [t, x, y] of [['終わらない縁日', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '明かりの消えた区画の奥へ進む → L42η', 48, 36); m.mark('exit', '屋台の裏の闇へ入る → The Void', 57, 48); } },
  { id: 'levelelightn', lv: 'levelelightn', seed: 9117, go: () => dev.levelelightn(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [90, 96, 110]; return [[60, 62, 72]][w.floorVar[i]]; });
    for (const [t, x, y] of [['電灯の塔', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'スマホで白い部屋の映像を見る → L12', 54.25, 54.2); m.mark('exit', '青い街灯の光を浴び続ける → L34η', 45, 50); m.mark('exit', '星の形の穴に入る → The starη', 41, 56); m.mark('exit', '丸い穴に入る → L3.14η', 57, 57); } },
  { id: 'level27n', lv: 'level27n', seed: 9118, go: () => dev.level27n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 134, 112]; return [[98, 94, 92]][w.floorVar[i]]; });
    for (const [t, x, y] of [['施錠された扉の街', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黄色い家の扉を開ける → L337η', 36.1, 38.7); m.mark('exit', '鍵のかかった扉に入る → L30η', 43.1, 38.7); m.mark('exit', 'ネオンの漏れる扉に入る → L77.01η', 50.1, 38.7); m.mark('exit', '石造りの家の扉を開ける → L66η', 57.1, 38.7); m.mark('exit', '青い家の扉を開ける → L334η', 36.1, 46.7); m.mark('exit', '赤い家の扉を開ける → L-2η', 43.1, 46.7); } },
  { id: 'level543n', lv: 'level543n', seed: 9119, go: () => dev.level543n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 76, 54]; return [[150, 130, 100], [110, 92, 44]][w.floorVar[i]]; });
    for (const [t, x, y] of [['晩秋の山道', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '道を外れて森を進む → L3645η', 35, 46); m.mark('exit', '曇るまで山道を歩き続ける → L544η', 48, 34.4); } },
  { id: 'level19n', lv: 'level19n', seed: 9120, go: () => dev.level19n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 120, 84]; return [[236, 220, 180], [66, 130, 56], [40, 160, 190]][w.floorVar[i]]; });
    for (const [t, x, y] of [['熱帯の島', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '海の上を進む → L7', 48, 63.4); m.mark('exit', '前線基地の転移ゲートに入る → L-753η', 48, 48); } },
  { id: 'level97n', lv: 'level97n', seed: 9121, go: () => dev.level97n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [224, 220, 208]; return [[196, 186, 160], [30, 30, 34]][w.floorVar[i]]; });
    for (const [t, x, y] of [['階段と小ホール', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '何日もここで過ごす → L98η', 44, 36); m.mark('exit', '暗い通路を探る → L338η', 52, 44.2); m.mark('exit', 'カートに乗って階段を下る → L536η', 37.5, 36.4); m.mark('exit', '黒いタイルを踏む → L52η', 59.4, 59.4); m.mark('exit', '見慣れない廊下を進む → L966η', 36, 60); m.mark('exit', '大理石の扉を進む → L-753η', 60, 36); } },
  { id: 'level117n', lv: 'level117n', seed: 9122, go: () => dev.level117n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 104, 70]; return [[90, 140, 56], [90, 150, 110], [134, 116, 84]][w.floorVar[i]]; });
    for (const [t, x, y] of [['最後に居た場所の気候', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '霧の中をさまよう → L-667η', 59, 37); m.mark('exit', 'しばらく放浪する → L16η', 50, 34.4); m.mark('exit', '鳥の様子を書き留める → L555η', 44.5, 46); } },
  { id: 'level364n', lv: 'level364n', seed: 9123, go: () => dev.level364n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 78, 72]; return [[80, 72, 76]][w.floorVar[i]]; });
    for (const [t, x, y] of [['19時の裏路地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '曲がり角を曲がる → L365η', 33.5, 34.6); m.mark('exit', '呼ばれた扉に入る → L!', 41.5, 46); } },
  { id: 'level629n', lv: 'level629n', seed: 9124, go: () => dev.level629n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [120, 124, 120]; return [[118, 118, 120], [128, 126, 62]][w.floorVar[i]]; });
    for (const [t, x, y] of [['森の舗装路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '日が落ちるまで歩く → L419η', 48, 34.4); m.mark('exit', '看板をすり抜ける → L114η', 52, 38.2); m.mark('exit', '止まった警報器をすり抜ける → L218η', 52, 45); m.mark('exit', '警報を聞き続ける → L338η', 51, 48); } },
  { id: 'level999n', lv: 'level999n', seed: 9125, go: () => dev.level999n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [214, 180, 130]; return [[110, 160, 66], [230, 212, 160], [240, 244, 250]][w.floorVar[i]]; });
    for (const [t, x, y] of [['旅の終わりの土地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'それでも旅を続ける → L420η', 34, 60); } },
  { id: 'level109n', lv: 'level109n', seed: 9126, go: () => dev.level109n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [180, 150, 130]; return [[140, 72, 56]][w.floorVar[i]]; });
    for (const [t, x, y] of [['日没後の遊園地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '迷子センターで待つ → L11', 59, 59); m.mark('exit', '扉の開いたエレベーターに乗る → L110η', 37, 59); m.mark('exit', 'ホテルに入る → L5', 37, 37); m.mark('exit', 'お化け屋敷に入る → L45η', 59, 37); } },
  { id: 'level750n', lv: 'level750n', seed: 9127, go: () => dev.level750n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 148, 144]; return [[190, 188, 180], [120, 118, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['退屈かリスクかの部屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '窓をすり抜ける → L233', 35.5, 34); m.mark('exit', '階段を下り続ける → L233', 57, 52); } },
  { id: 'level22cn', lv: 'level22cn', seed: 9128, go: () => dev.level22cn(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [244, 240, 232]; return [[196, 154, 108], [120, 170, 90]][w.floorVar[i]]; });
    for (const [t, x, y] of [['猫の部屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '猫に見送られて扉を開ける → L4η', 40, 34); } },
  { id: 'level80n', lv: 'level80n', seed: 9129, go: () => dev.level80n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [160, 114, 74]; return [[100, 176, 70], [200, 180, 150], [236, 214, 150]][w.floorVar[i]]; });
    for (const [t, x, y] of [['真昼の森林公園', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '砂場をすり抜ける → L5η', 40, 52); m.mark('exit', '噴水に飛び込む → L42η', 54, 55.8); m.mark('exit', 'ジャングルジムを登る → L90η', 41.6, 59.6); } },
  { id: 'level774n', lv: 'level774n', seed: 9100, go: () => dev.level774n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 154, 158]; return [[82, 96, 150]][w.floorVar[i]]; });
    for (const [t, x, y] of [['秘密基地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「ソフトウェア工房」の扉を開ける → L77.2η', 40, 34.5); m.mark('exit', '画面の中の道をたどる → L8η', 56, 50); m.mark('exit', '自販機の裏の扉を開ける → L6.1η', 56, 34.5); } },
  { id: 'level137n', lv: 'level137n', seed: 9101, go: () => dev.level137n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 72, 52]; return [[76, 96, 60], [118, 118, 110], [62, 82, 50]][w.floorVar[i]]; });
    for (const [t, x, y] of [['杉沢村', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '森の奥へ分け入る → L494η', 42, 37); m.mark('exit', '鳥居をくぐる → L178η', 48, 37.4); m.mark('exit', '村の家の戸を開ける → L75η', 55.5, 48.4); } },
  { id: 'levelm111n', lv: 'levelm111n', seed: 9102, go: () => dev.levelm111n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 146, 140]; return [[176, 156, 116], [108, 108, 110]][w.floorVar[i]]; });
    for (const [t, x, y] of [['悠か忘却の都市', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '古い関所をくぐる → L-8η', 49, 34); m.mark('exit', 'トンネルの扉を開ける → L892η', 33.5, 40); m.mark('exit', '止まったバスの停留所の扉を開ける → L20η', 59, 62); } },
  { id: 'level194n', lv: 'level194n', seed: 9103, go: () => dev.level194n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [196, 178, 134]; return [[150, 90, 100], [150, 52, 56]][w.floorVar[i]]; });
    for (const [t, x, y] of [['ザ・プレイルーム', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'すべり台の穴に入る → L0', 57, 45); m.mark('exit', '「オフィス」の扉を開ける → L4', 48.5, 55); } },
  { id: 'level52', lv: 'level52', seed: 9104, go: () => dev.level52(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [62, 100, 148]; return [[192, 190, 180]][w.floorVar[i]]; });
    for (const [t, x, y] of [['学校', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「入口」の大扉を開ける → L11', 47.5, 34); m.mark('exit', '「出口」の大扉を開ける → L53', 47.5, 56); } },
  { id: 'level46n', lv: 'level46n', seed: 9105, go: () => dev.level46n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 200, 196]; return [[34, 34, 36], [60, 60, 66]][w.floorVar[i]]; });
    for (const [t, x, y] of [['無限の廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '茶色のドアを開ける → L11', 46, 33.4); m.mark('exit', '緑色のドアを開ける → L8η', 34, 62); m.mark('exit', 'グリッチした床に触れる → The Void', 58, 45.5); } },
  { id: 'level494n', lv: 'level494n', seed: 9106, go: () => dev.level494n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [104, 76, 54]; return [[54, 92, 50], [172, 150, 100]][w.floorVar[i]]; });
    for (const [t, x, y] of [['対局', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '川の上流へ歩き続ける → L93η', 36, 48); m.mark('exit', '盤の前で対局する（勝ち・負け・不正で行き先が変わる） → L178η', 48, 46.8); } },
  { id: 'level450', lv: 'level450', seed: 9107, go: () => dev.level450(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 130, 120]; return [[96, 96, 100], [176, 170, 158]][w.floorVar[i]]; });
    for (const [t, x, y] of [['叶えられた街', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '見覚えのない無地の扉を開ける → L11', 60, 48); } },
  { id: 'level140n', lv: 'level140n', seed: 9108, go: () => dev.level140n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [170, 190, 196]; return [[118, 128, 148], [150, 110, 76]][w.floorVar[i]]; });
    for (const [t, x, y] of [['衣装の部屋々', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'ワードローブに入って扉を開け閉めする → L-16η', 44, 41.6); m.mark('exit', '撮影ブースでシャッターを切る → L-16η', 52, 52); m.mark('exit', 'ベッドで眠る → L4112', 60, 59); } },
  { id: 'level252n', lv: 'level252n', seed: 9109, go: () => dev.level252n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 190, 140]; return [[196, 198, 196]][w.floorVar[i]]; });
    for (const [t, x, y] of [['聞いている部屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '奥の扉を開ける → L0', 44, 33.6); } },
  { id: 'level294n', lv: 'level294n', seed: 9110, go: () => dev.level294n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 140, 100]; return [[90, 90, 94], [74, 74, 78]][w.floorVar[i]]; });
    for (const [t, x, y] of [['終わらない駐車場', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '平面駐車場の出口を出る → L11', 48, 34); m.mark('exit', '地下駐車場の出口を出る → L1', 52, 62); m.mark('exit', 'オフィスビルに入る → L4', 34.5, 50); m.mark('exit', '空間の狭間に足を入れる → The Void', 62, 56); } },
  { id: 'level1165n', lv: 'level1165n', seed: 9111, go: () => dev.level1165n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 82, 62]; return [[102, 96, 92]][w.floorVar[i]]; });
    for (const [t, x, y] of [['とある路地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '建物の中の黄色い部屋に入る → L0', 48.5, 34.5); m.mark('exit', 'マンホールを下りる → L8η', 34.5, 50); m.mark('exit', '古い石造りの建物に入る → L66η', 50, 62); m.mark('exit', '知らない四つ辻を曲がり続ける → L11', 62, 34.5); } },
  { id: 'level560n', lv: 'level560n', seed: 9112, go: () => dev.level560n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 166, 178]; return [[190, 198, 202], [30, 64, 120]][w.floorVar[i]]; });
    for (const [t, x, y] of [['タイルの迷路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '水色の扉を開ける → L499η', 54, 36); m.mark('exit', '最上部の鉄の扉を開ける → L906η', 60, 54); m.mark('exit', '狭い通路を這って進む → L930η', 35, 59); m.mark('exit', '青い液のたまりに足を入れる → L665η', 42, 42); } },
  { id: 'level810n', lv: 'level810n', seed: 9113, go: () => dev.level810n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [100, 74, 56]; return [[226, 228, 236], [120, 116, 120]][w.floorVar[i]]; });
    for (const [t, x, y] of [['雪のトンネル', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '小屋に入る → L571η', 53.2, 43.4); m.mark('exit', '深い雪に足を取られる → L0', 43, 38); } },
  { id: 'level375n', lv: 'level375n', seed: 9114, go: () => dev.level375n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 130, 146]; return [[160, 136, 104]][w.floorVar[i]]; });
    for (const [t, x, y] of [['自分の家だと思うマンション', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '回転扉から外へ出る → L11', 47.9, 34.4); m.mark('exit', 'エレベーターで、でたらめにボタンを押す → L!', 59, 34.5); m.mark('exit', '階段で足を踏み外す → L9223372036854775807', 57.5, 49); m.mark('exit', '部屋の窓を割って中に入る → The Void', 60, 58); } },
  { id: 'level142', lv: 'level142', seed: 9115, go: () => dev.level142(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [180, 180, 176]; return [[142, 138, 132], [244, 244, 244]][w.floorVar[i]]; });
    for (const [t, x, y] of [['アースジャンプスタジオ', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「スタッフオンリー」の扉を開ける → L11', 56.5, 44); } },
  { id: 'levelm14n', lv: 'levelm14n', seed: 9116, go: () => dev.levelm14n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 104, 96]; return [[124, 104, 74], [150, 150, 148]][w.floorVar[i]]; });
    for (const [t, x, y] of [['穏やかな枯れ森', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '霧の砂利道を進み続ける → L-14', 48, 34); m.mark('exit', 'キャンプ地が見える方へ進む → L14η', 56, 59); m.mark('exit', '「14」と書かれた廃墟に入る → L14', 38.8, 40.4); } },
  { id: 'level670n', lv: 'level670n', seed: 9117, go: () => dev.level670n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 190, 170]; return [[170, 126, 82]][w.floorVar[i]]; });
    for (const [t, x, y] of [['階段の続く家', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '階段の途中の木のドアにふれる → L324η', 46.7, 46); m.mark('exit', '階段に現れたマンホールに入る → L8η', 57, 47); m.mark('exit', '冷蔵庫の中に入る → L24η', 54.35, 33.9); m.mark('exit', '階段の鉢植えをすり抜ける → L68η', 57, 57); } },
  { id: 'level75n', lv: 'level75n', seed: 9118, go: () => dev.level75n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [110, 80, 54]; return [[160, 154, 98]][w.floorVar[i]]; });
    for (const [t, x, y] of [['重なる古い日本家屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「山城」の掛け軸にふれる → L178η', 49.5, 33.6); m.mark('exit', 'ガラス戸を開ける → L76η', 56.5, 33.6); m.mark('exit', '床下を進み続ける → L95η', 42, 49); m.mark('exit', '仏壇の前で手を合わせる → L23.1η', 43.2, 34.4); m.mark('exit', '冷気の流れる戸を開ける → L42.1η', 56.5, 54); } },
  { id: 'level264n', lv: 'level264n', seed: 9119, go: () => dev.level264n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 202, 190]; return [[150, 152, 138]][w.floorVar[i]]; });
    for (const [t, x, y] of [['タイルの監獄', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '座りこんで、すべてを諦める → L!', 46.6, 46.5); m.mark('exit', '長い時間、じっと待つ → L0', 49.4, 46.5); m.mark('exit', '床のタイルをはがす → The Void', 49.4, 49.4); } },
  { id: 'levelm1a', lv: 'levelm1a', seed: 9120, go: () => dev.levelm1a(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [206, 206, 204]; return [[104, 104, 108]][w.floorVar[i]]; });
    for (const [t, x, y] of [['黒い扉の廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黒い扉を開ける → L0', 47.4, 55.2); m.mark('exit', '別の黒い扉を開ける → L-2', 48.6, 43.2); } },
  { id: 'level90n', lv: 'level90n', seed: 9121, go: () => dev.level90n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [216, 176, 50]; return [[150, 146, 140], [130, 134, 140]][w.floorVar[i]]; });
    for (const [t, x, y] of [['改修工事', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '建築資材の山に埋もれる → L20', 46, 44); m.mark('exit', 'クーラーボックスの中をのぞきこむ → L55', 44.6, 58); m.mark('exit', 'エレベーターで下の階へ行く → L8η', 34.5, 34); m.mark('exit', 'ビルの中のレストランに入る → L6.1η', 59, 34); m.mark('exit', '駐車スペースに近づく → L503η', 62, 52); m.mark('exit', 'ゆるんだ足場板に乗る → The Void', 54, 57.5); } },
  { id: 'level226n', lv: 'level226n', seed: 9122, go: () => dev.level226n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [196, 150, 100]; return [[206, 190, 160], [96, 66, 50]][w.floorVar[i]]; });
    for (const [t, x, y] of [['終わらないトイレ通路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '通路を 4 回くり返すと現れるドアに入る → L8η', 49.6, 48); } },
  { id: 'level128n', lv: 'level128n', seed: 9123, go: () => dev.level128n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 70, 60]; return [[158, 148, 136]][w.floorVar[i]]; });
    for (const [t, x, y] of [['ひらがなの商店街', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'あたらしい　まちへ　はいる → L11', 48, 34); m.mark('exit', 'スピーカーの演説にやじを飛ばす → L30η', 46, 41); } },
  { id: 'level600n', lv: 'level600n', seed: 9124, go: () => dev.level600n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [130, 116, 104]; return [[96, 110, 70], [70, 46, 66]][w.floorVar[i]]; });
    for (const [t, x, y] of [['冷たい海の廃墟', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '海にもぐる → L7', 62, 48); m.mark('exit', '建物の中で祈る → L23η', 51.5, 42); } },
  { id: 'level232n', lv: 'level232n', seed: 9125, go: () => dev.level232n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [180, 140, 90]; return [[214, 190, 104], [72, 130, 190], [102, 140, 68]][w.floorVar[i]]; });
    for (const [t, x, y] of [['初夏の麦畑と湖', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '何にもつながっていない階段を上る → L233η', 52, 56); m.mark('exit', '森の奥の灰色の砂利道へ入る → L-14η', 38, 38); } },
  { id: 'level399n', lv: 'level399n', seed: 9126, go: () => dev.level399n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [140, 100, 66]; return [[168, 158, 108], [168, 178, 180]][w.floorVar[i]]; });
    for (const [t, x, y] of [['無限の銭湯', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '水たまりに足を入れる → L400η', 46, 51); m.mark('exit', '風呂場で眠る → L-753η', 52, 51); m.mark('exit', '「客室はこちら」の道を進む → L178η', 62, 36); } },
  { id: 'level204n', lv: 'level204n', seed: 9127, go: () => dev.level204n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [200, 200, 196]; return [[166, 130, 92]][w.floorVar[i]]; });
    for (const [t, x, y] of [['音のない扉の部屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '照明のない部屋で長くすごす → L205η', 45, 57); m.mark('exit', '開いていた扉を閉めて、もう一度開ける → L234η', 54, 44); m.mark('exit', '扉を壊す → L90η', 63, 54); m.mark('exit', '荷物の入った段ボールをすり抜ける → L📦η', 37.8, 46.6); } },
  { id: 'level612n', lv: 'level612n', seed: 9128, go: () => dev.level612n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [150, 110, 74]; return [[186, 132, 62], [78, 78, 84], [64, 64, 70]][w.floorVar[i]]; });
    for (const [t, x, y] of [['果てない道と草原', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '草原の先の森に入る → L-43η', 34, 48); } },
  { id: 'level68n', lv: 'level68n', seed: 9129, go: () => dev.level68n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [182, 174, 154]; return [[166, 150, 112], [214, 200, 170]][w.floorVar[i]]; });
    for (const [t, x, y] of [['果てない果樹園', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '夜の霧の中を歩く → L17η', 37, 61); m.mark('exit', '小屋の地下で夜を待つ → L66η', 53.6, 47.4); m.mark('exit', '光る門をくぐる → L420η', 59, 37); m.mark('exit', 'やけにきれいな扉を開ける → L420.1η', 40, 45); } },
  { id: 'level001n', lv: 'level001n', seed: 9100, go: () => dev.level001n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['青い商業施設', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「0」と書かれた扉を開ける → L0', 44.5, 34.5); } },
  { id: 'level00n', lv: 'level00n', seed: 9101, go: () => dev.level00n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['城の見える公園', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '緑の家に入る → The Frontrooms', 44.5, 34.5); m.mark('exit', '青い穴に入る → L5η', 52.5, 50.5); m.mark('exit', '森の奥の白い扉を開ける → TH3 SH4DY GR3Y', 36.5, 42.5); } },
  { id: 'level012n', lv: 'level012n', seed: 9102, go: () => dev.level012n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['木の家', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '庭の柵を飛び越える → L429η', 44.5, 34.5); m.mark('exit', '階段下の扉を開ける → L0', 52.5, 50.5); } },
  { id: 'level04n', lv: 'level04n', seed: 9103, go: () => dev.level04n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['雨の屋敷', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '冷たい風の来る階段を上る → L0.1', 44.5, 34.5); m.mark('exit', '「晴れた心に、傘はもういらない」の扉を開ける → L135.1η', 52.5, 50.5); } },
  { id: 'level043n', lv: 'level043n', seed: 9104, go: () => dev.level043n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['落ちた日の景色', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黄色い扉に入る → L0.4η', 44.5, 34.5); m.mark('exit', 'ずっと遠くまで歩く → L0', 52.5, 50.5); } },
  { id: 'level066n', lv: 'level066n', seed: 9105, go: () => dev.level066n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['赤い図書館', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '赤みの薄いほうへ引き返す → L0', 44.5, 34.5); m.mark('exit', '赤い階段を上り続ける → L0.66', 52.5, 50.5); } },
  { id: 'level07n', lv: 'level07n', seed: 9106, go: () => dev.level07n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['和のマニラルーム', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '特徴の違う襖を開ける → The Manila Room', 44.5, 34.5); m.mark('exit', '緑の引き戸を開ける → L11', 52.5, 50.5); } },
  { id: 'level089n', lv: 'level089n', seed: 9107, go: () => dev.level089n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['壊れたロビー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '壊れた穴に入って目を閉じる → L0', 44.5, 34.5); m.mark('exit', '崩れた壁を抜ける → L0.1', 52.5, 50.5); } },
  { id: 'level091n', lv: 'level091n', seed: 9108, go: () => dev.level091n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['黒いロビー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '壁を抜ける → L0', 44.5, 34.5); m.mark('exit', '霧の濃いほうへ突き進む → The Frontrooms', 52.5, 50.5); } },
  { id: 'levelm0n', lv: 'levelm0n', seed: 9109, go: () => dev.levelm0n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['紫のロビー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '床の破れ目に踏み込む → The Void', 44.5, 34.5); m.mark('exit', '壁の薄い所を抜ける → L0', 52.5, 50.5); } },
  { id: 'levelm01n', lv: 'levelm01n', seed: 9110, go: () => dev.levelm01n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['閉店した喫茶店', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '席で眠る → L1', 44.5, 34.5); m.mark('exit', '食器を一枚割る → L0.1', 52.5, 50.5); } },
  { id: 'level001', lv: 'level001', seed: 9111, go: () => dev.level001(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['出口のような廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '天井裏の隙間に入る → L28', 44.5, 34.5); m.mark('exit', '蛍光灯のハム音に耳を澄ます → L0', 52.5, 50.5); m.mark('exit', '果てまで歩き続ける → L529', 36.5, 42.5); } },
  { id: 'level011', lv: 'level011', seed: 9112, go: () => dev.level011(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['水浸しの部屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'ベージュの壁を抜ける → L35', 44.5, 34.5); m.mark('exit', '青く光る通り道に入る → L7.5', 52.5, 50.5); } },
  { id: 'level041', lv: 'level041', seed: 9113, go: () => dev.level041(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['朽ちたロビー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '欠けた場所に踏み込む → The Void', 44.5, 34.5); m.mark('exit', '壁を抜けてみる → L0', 52.5, 50.5); } },
  { id: 'level066', lv: 'level066', seed: 9114, go: () => dev.level066(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['凍ったロビー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「COLD」の扉を開ける → L1.5', 44.5, 34.5); m.mark('exit', '「HOT」の扉を開ける → L0', 52.5, 50.5); } },
  { id: 'level07', lv: 'level07', seed: 9115, go: () => dev.level07(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['狭い通路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '放送を無視して右へ曲がる → L0', 44.5, 34.5); m.mark('exit', '周波数が合うのを待って扉を開ける → L1', 52.5, 50.5); } },
  { id: 'level08', lv: 'level08', seed: 9116, go: () => dev.level08(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['浸水したロビー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「立入禁止」の青い扉を開ける → L0.11', 44.5, 34.5); m.mark('exit', '深い所へ潜る → L7', 52.5, 50.5); m.mark('exit', '乾いた部屋のほうへ戻る → L0', 36.5, 42.5); } },
  { id: 'level098', lv: 'level098', seed: 9117, go: () => dev.level098(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['のっぺりした迷路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '明かりが揺らいだ瞬間に壁を抜ける → L0', 44.5, 34.5); } },
  { id: 'level01w', lv: 'level01w', seed: 9118, go: () => dev.level01w(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['星の見える基地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黄色い区画へ歩いていく → L0', 44.5, 34.5); } },
  { id: 'level02w', lv: 'level02w', seed: 9119, go: () => dev.level02w(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['改装されたロビー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '来たときと同じ扉を探して開ける → L0', 44.5, 34.5); } },
  { id: 'level05w', lv: 'level05w', seed: 9120, go: () => dev.level05w(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['水没した医務室', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '乾いた非常扉を開ける → L0', 44.5, 34.5); } },
  { id: 'level27', lv: 'level27', seed: 9121, go: () => dev.level27(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['洞窟の温泉', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '滝の横の階段を上る → L0', 44.5, 34.5); } },
  { id: 'level00f', lv: 'level00f', seed: 9122, go: () => dev.level00f(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['見覚えのあるアパート', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '玄関の扉を開ける → L0', 44.5, 34.5); } },
  { id: 'level0m1f', lv: 'level0m1f', seed: 9123, go: () => dev.level0m1f(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['赤い月の野原', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '石の塔の戸を開ける → L0.-1', 44.5, 34.5); } },
  { id: 'level0002f', lv: 'level0002f', seed: 9124, go: () => dev.level0002f(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['瞬く大廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '瞬きに合わせて目を閉じる → L0', 44.5, 34.5); } },
  { id: 'level46', lv: 'level46', seed: 9125, go: () => dev.level46(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['砂漠の遺跡', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'オアシスに飛び込む → Lα', 44.5, 34.5); m.mark('exit', '遺跡の中のオフィスの扉を開ける → L4', 52.5, 50.5); m.mark('exit', '砂の浮島に登る → L149', 36.5, 42.5); } },
  { id: 'level160n', lv: 'level160n', seed: 9126, go: () => dev.level160n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['蒸し暑い柱の階', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黄ばんだ扉に入る → L0', 44.5, 34.5); m.mark('exit', '鉄の扉に入る → L8η', 52.5, 50.5); m.mark('exit', '電車の扉の形をした扉に入る → L20η', 36.5, 42.5); } },
  { id: 'level860n', lv: 'level860n', seed: 9127, go: () => dev.level860n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['誰もいないパーティー', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「寝室」で眠る → L36.8η', 44.5, 34.5); m.mark('exit', '風船を逆にたどる → L0', 52.5, 50.5); } },
  { id: 'level825n', lv: 'level825n', seed: 9128, go: () => dev.level825n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['錆びた鉄塔の野', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '青白い水たまりに飛び込む → L0', 44.5, 34.5); m.mark('exit', '落とし穴に落ちる → The Void', 52.5, 50.5); m.mark('exit', '先の曇った鉄塔に登る → The End', 36.5, 42.5); } },
  { id: 'level320n', lv: 'level320n', seed: 9129, go: () => dev.level320n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['階段と廊下の迷宮', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黄色いドアを開ける → L0', 44.5, 34.5); m.mark('exit', '黄色い壁を抜ける → L1', 52.5, 50.5); } },
  { id: 'level25n', lv: 'level25n', seed: 9130, go: () => dev.level25n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['作りかけの階層', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '黄ばんだ壁紙を抜ける → L0', 44.5, 34.5); m.mark('exit', 'ときどき現れる階段を登る → L1', 52.5, 50.5); m.mark('exit', '青く変色した壁を抜ける → L34η', 36.5, 42.5); } },
  { id: 'level149n', lv: 'level149n', seed: 9200, go: () => dev.level149n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['不可能網路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'エレベーターの扉をこじ開ける → L110η', 44.5, 34.5); m.mark('exit', '防火ドアを開く → L150η', 52.5, 50.5); m.mark('exit', '名札のある扉を開く → L51η', 36.5, 42.5); } },
  { id: 'level221n', lv: 'level221n', seed: 9201, go: () => dev.level221n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['海の見える島', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '足元の草をじっと見下ろす → L222η', 44.5, 34.5); m.mark('exit', '振り向いてみる → L7', 52.5, 50.5); } },
  { id: 'level429n', lv: 'level429n', seed: 9202, go: () => dev.level429n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['要求過多の住宅地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'エントランスの扉を開ける → L-429η', 44.5, 34.5); m.mark('exit', '細い路地を通り抜ける → L310η', 52.5, 50.5); } },
  { id: 'level135p1n', lv: 'level135p1n', seed: 9203, go: () => dev.level135p1n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['雨音の唄', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '傘のいらない店に入る → L26η', 44.5, 34.5); m.mark('exit', 'ビニール傘に、そっと触れる → L80η', 52.5, 50.5); } },
  { id: 'level33n', lv: 'level33n', seed: 9204, go: () => dev.level33n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['夏は再び', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '工事の音がする部屋を調べる → L1', 44.5, 34.5); } },
  { id: 'level40n', lv: 'level40n', seed: 9205, go: () => dev.level40n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['刑務所', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '厳重な扉が開くのを待つ → L40.1η', 44.5, 34.5); } },
  { id: 'level55n', lv: 'level55n', seed: 9206, go: () => dev.level55n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['帰りたい森', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '古井戸に入る → The Void', 44.5, 34.5); m.mark('exit', '水路に流されてみる → L37', 52.5, 50.5); m.mark('exit', 'マンホールを開ける → L8η', 36.5, 42.5); } },
  { id: 'level158n', lv: 'level158n', seed: 9207, go: () => dev.level158n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['空っぽの商業施設', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '売り場の服にくるまる → L140η', 44.5, 34.5); m.mark('exit', '両開きのガラス扉を開ける → L475η', 52.5, 50.5); m.mark('exit', '店のバックヤードに入る → L-3η', 36.5, 42.5); } },
  { id: 'level167n', lv: 'level167n', seed: 9208, go: () => dev.level167n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['ホームメイロ', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '洋風の玄関を開ける → L420η', 44.5, 34.5); m.mark('exit', '和風の引き戸を開ける → L178η', 52.5, 50.5); m.mark('exit', '豪華な扉を開ける → L420.1η', 36.5, 42.5); } },
  { id: 'level195n', lv: 'level195n', seed: 9209, go: () => dev.level195n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['金属の森', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '坑道の入口へ戻る → L2', 44.5, 34.5); m.mark('exit', '金属の回廊を進む → L8', 52.5, 50.5); } },
  { id: 'level295n', lv: 'level295n', seed: 9210, go: () => dev.level295n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['これ以上ない廊下', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '緑色のドアを開ける → L15η', 44.5, 34.5); m.mark('exit', '寒いほうへ進み続ける → L24η', 52.5, 50.5); m.mark('exit', '黄色いマークの扉を開ける → L76η', 36.5, 42.5); } },
  { id: 'level386n', lv: 'level386n', seed: 9211, go: () => dev.level386n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['乗り換え通路', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '古い路線名の表示に従う → L3η', 44.5, 34.5); m.mark('exit', '知らない言葉の放送を追う → L202η', 52.5, 50.5); m.mark('exit', '休まず歩き続ける → L8η', 36.5, 42.5); } },
  { id: 'level522n', lv: 'level522n', seed: 9212, go: () => dev.level522n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['知識迷宮', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '本の間の道を抜ける → L1986η', 44.5, 34.5); m.mark('exit', '静かな通路を引き返す → L555η', 52.5, 50.5); } },
  { id: 'level545n', lv: 'level545n', seed: 9213, go: () => dev.level545n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['雨の夜光街', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'オフィスビルに入る → L139η', 44.5, 34.5); m.mark('exit', '車の中で眠る → L94.00007 N', 52.5, 50.5); m.mark('exit', 'ゴミの散る路地を進む → L490η', 36.5, 42.5); m.mark('exit', '明るい大通りへ出る → The Backrooms Expansion Cityη', 52.5, 50.5); } },
  { id: 'level555n', lv: 'level555n', seed: 9214, go: () => dev.level555n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['果てのない図書館', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '本のない棚に入る → The Void', 44.5, 34.5); m.mark('exit', '本棚をすり抜ける → L1986η', 52.5, 50.5); m.mark('exit', '「よわがいめ」という本を読む → L-22η', 36.5, 42.5); m.mark('exit', '本棚の迷路へさまよう → L522η', 36.5, 49.5); } },
  { id: 'level568n', lv: 'level568n', seed: 9215, go: () => dev.level568n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['おやすみの森', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '月へ向かって飛びこむ → L24', 44.5, 34.5); m.mark('exit', '光るキノコに顔を寄せる → L23', 52.5, 50.5); m.mark('exit', '廃墟の割れ窓をくぐる → L569η', 36.5, 42.5); } },
  { id: 'level570n', lv: 'level570n', seed: 9216, go: () => dev.level570n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['レモン街', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「Grandma」の店に入る → L107η', 44.5, 34.5); m.mark('exit', '「symmetry」の店に入る → L131η', 52.5, 50.5); m.mark('exit', '青い扉を通る → L571η', 36.5, 42.5); } },
  { id: 'level616n', lv: 'level616n', seed: 9217, go: () => dev.level616n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['裏道', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'トンネルに入る → L95η', 44.5, 34.5); m.mark('exit', '舗装のない横道へ入る → L13η', 52.5, 50.5); m.mark('exit', '停まったスポーツカーに乗る → L617η', 36.5, 42.5); } },
  { id: 'level685n', lv: 'level685n', seed: 9218, go: () => dev.level685n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['こわれたベランダ', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '反対側の端のドアを開ける → L966η', 44.5, 34.5); m.mark('exit', 'ガラス戸を割って部屋に入る → L6η', 52.5, 50.5); } },
  { id: 'level695n', lv: 'level695n', seed: 9219, go: () => dev.level695n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['川', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '表札のある民家に入る → L5η', 44.5, 34.5); m.mark('exit', '上流へさかのぼる → The Frontrooms', 52.5, 50.5); m.mark('exit', '下流へ戻る → The Backrooms Expansion Cityη', 36.5, 42.5); } },
  { id: 'level775n', lv: 'level775n', seed: 9220, go: () => dev.level775n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['楽園への道', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '道の先の光へ歩く → L399', 44.5, 34.5); m.mark('exit', '道を踏み外してみる → L55η', 52.5, 50.5); } },
  { id: 'level906n', lv: 'level906n', seed: 9221, go: () => dev.level906n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['水族館', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '出口の自動ドアを通る → L37', 44.5, 34.5); } },
  { id: 'level980n', lv: 'level980n', seed: 9222, go: () => dev.level980n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['沢山の部屋部屋', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「プール」に潜る → L-753η', 44.5, 34.5); m.mark('exit', '木目の扉を抜け落ちる → L488η', 52.5, 50.5); m.mark('exit', '白い扉を開ける → L6.1η', 36.5, 42.5); } },
  { id: 'levelpancake', lv: 'levelpancake', seed: 9223, go: () => dev.levelpancake(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['パンケーキの釜戸', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '食事を済ませて、行き先を頼む → L1', 44.5, 34.5); m.mark('exit', '入口の扉をすり抜ける → L399', 52.5, 50.5); } },
  { id: 'levelfog', lv: 'levelfog', seed: 9224, go: () => dev.levelfog(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['この道', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', 'ひたすら道を歩く → L???η', 44.5, 34.5); } },
  { id: 'levelerooms', lv: 'levelerooms', seed: 9225, go: () => dev.levelerooms(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['融合する中継地', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '白いドアを開ける → The Frontrooms', 44.5, 34.5); m.mark('exit', '原型の残る壁をすり抜ける → L4', 52.5, 50.5); m.mark('exit', '崩れかけた構造に触れる → The Void', 36.5, 42.5); } },
  { id: 'level1250n', lv: 'level1250n', seed: 9226, go: () => dev.level1250n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['民ノ道駅', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '切符を持って改札を通る → L1250.1η', 44.5, 34.5); m.mark('exit', '「出口」の扉をくぐる → L11', 52.5, 50.5); m.mark('exit', '地下通路への階段を降りる → L8η', 36.5, 42.5); } },
  { id: 'level4635n', lv: 'level4635n', seed: 9227, go: () => dev.level4635n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['衰退の遊戯室', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '「避難経路」の扉を開ける → L!', 44.5, 34.5); m.mark('exit', '深いボールプールに潜る → L421', 52.5, 50.5); m.mark('exit', '天井板を外して調べる → L100η', 36.5, 42.5); } },
  { id: 'level966p11n', lv: 'level966p11n', seed: 9228, go: () => dev.level966p11n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['コンピューター室', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '来た道の合板扉を開ける → L966η', 44.5, 34.5); } },
  { id: 'levelm100n', lv: 'levelm100n', seed: 9229, go: () => dev.levelm100n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['凍てついた山脈', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '泡立つ泉に飛びこむ → L8', 44.5, 34.5); m.mark('exit', 'アーモンドウォーターの泉に潜る → The Void', 52.5, 50.5); m.mark('exit', '雲の切れ間の月へ跳ぶ → L399', 36.5, 42.5); } },
  { id: 'levelm27n', lv: 'levelm27n', seed: 9230, go: () => dev.levelm27n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 88, 70]; return [[150, 142, 112]][w.floorVar[i]]; });
    for (const [t, x, y] of [['足元にご注意', 48, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '壁をすり抜ける → L0', 44.5, 34.5); m.mark('exit', '金属の扉をくぐる → L61η', 52.5, 50.5); m.mark('exit', '階段の吹き抜けをのぞきこむ → L64η', 36.5, 42.5); } },
  { id: 'levelm753n', lv: 'levelm753n', seed: 753, go: () => dev.levelm753n(), t: '1 区画（この形が、くり返し続く）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(32, 32, 65, 65, 900); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [96, 82, 64]; return [[168, 154, 130], [150, 176, 176], [190, 162, 120], [166, 110, 86]][w.floorVar[i]]; });
    for (const [t, x, y] of [['大浴場（円堂）', 40, 37], ['円形劇場', 56, 40], ['天幕の広場', 40, 56], ['食堂', 56, 52], ['工房・トイレ', 53, 60]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('exit', '潜る → Level 178η', 40, 44.3); m.mark('exit', '光の門 → Level 420η', 35.9, 59.1); m.mark('exit', '窓 → Level 420η', 53.4, 50.3); m.mark('exit', '細い廊下 → Level 8η', 61.4, 58.5); } },
  { id: 'level399', lv: 'level399', seed: 399, go: () => dev.level399(), t: '全体（左がホテル、右がプール、下がアーケード）', fix: '間取りはいつも同じ。', draw(w, m) {
    m.view(0, 2, 66, 44, 1100); m.paint((x, y) => { const i = (y | 0) * w.MW + (x | 0); if (w.map[i]) return [40, 24, 52]; if (w.sea[i]) return [198, 130, 190]; const f = w.floorVar[i]; return [[196, 96, 166], [140, 72, 170], [56, 70, 140], [70, 170, 230], [240, 180, 220], [46, 34, 66], [150, 104, 158], [30, 110, 52], [198, 130, 190]][f]; });
    for (const [t, x, y] of [['ロビー', 9, 19], ['紫の廊下', 31, 19], ['客室', 31.5, 13], ['雲の海', 9.5, 39], ['プール', 54, 15], ['アーケード', 33, 33]]) m.text(t, x, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('spawn', 'プールに着くことも（Level 37 から）', w.spawnPool.x, w.spawnPool.y); m.mark('spawn', 'アーケードに着くことも（Level 11 から）', w.spawnArcade.x, w.spawnArcade.y);
    m.mark('exit', '回転扉 → 来る前の階層', 2.3, 19); m.mark('exit', '青緑の水 → Level 37', 46.6, 21); m.mark('key', '受付の鍵', 12.6, 15.7); m.mark('key', '雲の木', 7, 30); } },
  { id: 'level178n', lv: 'level178n', seed: 178, go: () => dev.level178n(), t: '宿（玄関のまわり）', fix: '間取りと扉の場所は、いつも同じ。左の廊下は、この先もずっと続く。木と石の置き方だけ、少し変わる。', draw(w, m) {
    const O = R178.OX - 20, C = [[186, 178, 118], [150, 100, 64], [128, 122, 110], [84, 124, 56], [88, 140, 156], [150, 146, 136], [190, 208, 218]]; m.view(0, 0, 62, 30); m.paint((x, y) => { const i = (y | 0) * w.MW + (x + O | 0); return w.map[i] ? [52, 40, 34] : C[w.floorVar[i]]; });
    m.rect(w.yu.x - O - 1.7, w.yu.y - 1.7, w.yu.x - O + 1.7, w.yu.y + 1.7, '#9fd0cc'); for (const [t, x, y] of [['大広間', 22, 4.5], ['客室', 10.5, 12], ['客室', 10.5, 21], ['客室', 33.5, 12], ['客室', 33.5, 20.4], ['中庭', 17.6, 12.4], ['玄関', 17, 25], ['炊事場', 32, 25.6], ['氷室', 39.5, 25.6], ['温泉', 22, 14.2]]) m.text(t, x + 20, y, 15);
    m.mark('spawn', '着く場所', w.spawn.x - O, w.spawn.y); m.mark('spawn', '温泉に着くことも', w.yu.x - O, w.yu.y + 1.1); for (const s of w.sprites) if (s.use === 'r178') { const x = s.x - O, y = s.y, d = s.o === 'door' && r178Solid(s) && r178Doorway(s)[1]; if (d && l20Has(d.to)) m.mark('exit', `「${d.t}」→ ${d.to.replace(' η', 'η')}`, x, y); const e = { vent: '排気口 → Level 8η', sutra: '経本 → Level 420η', fusuma: '襖 → Level Fantasy' }[s.o]; if (e) m.mark('exit', e, x, y); const k = { desk: '宿帳', river: 'アーモンドウォーター' }[s.o]; if (k) m.mark('key', k, x, y); } m.mark('exit', '雨の中庭 → Level 17η', 27.5 + 20, 14); } },
  { id: 'level17n', lv: 'level17n', seed: 17, go: () => dev.level17n(), t: '静寂、あるいは喧騒の森（一周ぶん）', fix: '96 マスで一周し、端は反対側へつながる。石段・小屋・テント・桜・雪・岩肌・霧雨・樫・滝の場所は、いつもほぼ同じ。木と川の形は来るたびに変わる。', draw(w, m) {
    const P = 96, c = (x, y) => [WM.mod(x - N14.M, P), WM.mod(y - N14.M, P)], Z = w.zone; m.view(0, 0, P, P); m.paint((x, y) => { const i = n14I(x, y), k = w.kind[i]; return k === 5 ? [58, 96, 124] : [w.rgb[i * 3] * .9, w.rgb[i * 3 + 1] * .9, w.rgb[i * 3 + 2] * .9]; });
    m.rect(N17S.x - .84, N17S.y1, N17S.x + .84, N17S.y0, '#c8c6be'); for (const h of w.homes) m.rect(h.x - 1.4, h.y - 1.2, h.x + 1.4, h.y + 1.2, h.tent ? '#d8c890' : '#7a4c28'); m.text('石段', N17S.x + 3, 34, 15); m.text('雪', Z.snow.x, Z.snow.y, 15); m.text('岩肌', Z.rock.x, Z.rock.y, 15); m.text('霧雨', Z.rain.x, Z.rain.y, 15); m.text('満開の桜', Z.sakura.x, Z.sakura.y, 15); m.text('樫の木', Z.oak.x, Z.oak.y, 15); m.text('滝', Z.fall.x, Z.fall.y + 1, 15);
    m.mark('spawn', '着く場所', ...c(w.spawn.x, w.spawn.y)); for (const h of w.homes) m.mark('key', h.tent ? 'テント（新月はここへ）' : '丸太小屋（新月はここへ）', h.x, h.y); } },
  { id: 'leveltag', lv: 'leveltag', seed: 7, go: () => dev.leveltag(), t: 'The T4g G 4M3 η（着いた直後の例）', fix: '部屋の並びも中身も、来るたびに変わる。逃げるものが扉を開けるたびに、その先も作り替わる。区画が縦横 6 つずつなのは同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH, 1100); m.paint((x, y) => { const v = w.map[(y | 0) * w.MW + (x | 0)]; return v >= TG.D0 ? [196, 140, 70] : v ? [30, 32, 36] : w.ceilMask[(y | 0) * w.MW + (x | 0)] ? [150, 152, 150] : [120, 160, 190]; });
    m.mark('spawn', '着く場所（明るい廊下）', w.spawn.x, w.spawn.y); const seen = {}; for (const s of w.sprites) if (s.use === 'leveltag_hole') m.mark('exit', 'マンホール → The Void', s.x, s.y); else if (s.use === 'leveltag_item' && !['water', 'warm'].includes(s.item)) m.mark('key', '武器になる物', s.x, s.y); } },
  { id: 'levelm10000', lv: 'levelm10000', seed: 5, go: () => dev.levelm10000(), t: 'SINGULARITY（左から右へ、下っていく）', fix: '左端が着く場所、右へ行くほど深い。広い所が広間、細い所が急な落ち込み、右の黒い所が深部。曲がり方・穴・縄の場所は来るたびに変わるので、この地図は例。広間が 4 つなのは同じ。', draw(w, m) {
    m.view(0, 8, w.MW, 40, 1500); m.paint((x, y) => { if (x < 1.7 || x > w.xEnd || Math.abs(y - snAt(w.cy, x)) > snAt(w.R, x) * .93) return [38, 40, 44]; const l = snAt(w.lt, x), v = 40 + 170 * l * (.55 + .45 * snAt(w.R, x) / 4); return [v, v, v * 1.02]; });
    m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('key', '床に留められた手帳', w.note.x, w.note.y); for (const h of w.holes) m.mark('danger', '穴（次の広間へ落ちる）', h.x, h.y); for (const r of w.ropes) m.mark('danger', '缶をつるした縄', (r.a.x + r.b.x) / 2, (r.a.y + r.b.y) / 2); for (const e of w.eyes) m.mark('exit', '巨大な目に触れる → The Void', e.x, e.y); m.mark('exit', '深部に 70 秒ほどいる → Level 0', w.deep + 22, snAt(w.cy, w.deep + 22)); } },
  { id: 'gray0', lv: 'gray', seed: 77, go: () => dev.gray('zero'), t: '0Zero（くり返す地形の 1 回ぶん）', fix: '小屋の間取りはいつも同じ。川の形・木・枝・泥の場所は来るたびに変わるので、この地図は例。96 マスで一周する。', draw(w, m) {
    const S = w.shady; m.view(0, 0, 96, 96, 1100); m.paint((x, y) => { const d = Math.abs(y - gr0River(x)); return d < 1.5 ? [52, 60, 64] : d < 2.1 ? [84, 82, 76] : [128, 130, 124]; }); WM.gray(m, S); m.rect(46.8, 39.18, 49.2, 40.82, '#3a3834');
    m.mark('spawn', '着く場所（小屋。夜はここで待つ）', 48, 40); for (const o of S.muds) m.mark('exit', '泥。枝で星を描く → 1One', o.x, o.y); for (const o of S.sticks) m.mark('key', '枝', o.x, o.y); } },
  { id: 'gray1', lv: 'gray', seed: 77, go: () => dev.gray('one'), t: '1One', fix: '部屋の役目と、板の打ち付けられた扉の場所は来るたびに変わるので、この地図は例。暖炉はいつも広間にある。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH, 1000); WM.grid(m, w, { floor: [176, 176, 172], wall: [70, 70, 68], dark: 1 }); for (const o of w.parts) if (o.r > .3 && o.q) m.disc(o.x, o.y, Math.min(.5, o.r * .5), 'rgba(60,58,54,.5)'); m.mark('spawn', '着く場所', w.spawn.x, w.spawn.y); m.mark('key', '火かき棒', w.poker.x, w.poker.y); m.mark('danger', '主（あるじ）が最初にいる所', ...w.master); for (const d of w.doors1) m.mark('exit', '板の扉を壊す → 2Two', d.X, d.Y); } },
  { id: 'gray2', lv: 'gray', seed: 77, go: () => dev.gray('two'), t: '2Two（くり返す地形の 1 回ぶん）', fix: '天幕も木も、来るたびに場所が変わる。羽のある人は歩き回っている。96 マスで一周する。', draw(w, m) {
    const S = w.shady; m.view(0, 0, 96, 96, 1000); m.rect(0, 0, 96, 96, '#d6d6d2'); WM.gray(m, S); WM.spawn(m, { spawn: { x: w.spawn.x % 96, y: w.spawn.y % 96 } }, '着く場所'); for (const c of S.camps) m.mark('key', '天幕（日陰と水）', c.x, c.y); for (const a of S.angels) m.mark('key', '羽のある人（下へ運んでもらう → 3three）', a.x, a.y); } },
  { id: 'gray3', lv: 'gray', seed: 77, go: () => dev.gray('three'), t: '3three（くり返す海の 1 回ぶん）', fix: '時計の場所は来るたびに変わるので、この地図は例。96 マスで一周する。', draw(w, m) {
    const S = w.shady; m.view(0, 0, 96, 96, 1000); m.rect(0, 0, 96, 96, '#3c4246'); m.mark('spawn', '着く場所（ボート）', 48, 48); for (const c of S.clocks) if (c.kind === 'big') { m.disc(c.x, c.y, 1.2, '#e6e4dc'); m.mark('exit', c.rev ? '針が逆に回る時計 → 4Four' : 'ふつうに回る時計 → 2Two に戻る', c.x, c.y); } for (const c of S.grand) m.mark('danger', '振り子の大時計（近付かない）', c.x, c.y); for (const c of S.wrist) m.disc(c.x, c.y, .5, '#8c9094'); for (const c of S.supply) m.mark('key', '積み荷（水と電池）', c.x, c.y); } },
  { id: 'gray4', lv: 'gray', seed: 77, go: () => dev.gray('four'), t: '4Four（くり返す街の 1 回ぶん）', fix: '川と大通りの形はいつも同じ。乱れた舗装の場所は、来るたびに少し変わる。96 マスで一周する。', draw(w, m) {
    const S = w.shady; m.view(0, 28, 96, 68, 1300); m.rect(0, 28, 96, 68, '#a4a4a0'); m.rect(0, GR4.Y - GR4.HALF, 96, GR4.Y + GR4.HALF, '#4c565c'); for (const r of S.rects) m.rect(...r, '#5a5a56'); m.mark('spawn', '着く場所（川の中）', 48, 48); for (const h of S.holes) m.mark('exit', '乱れた舗装 → L0ST H0P3', h.x, h.y); for (const a of S.awn) m.mark('key', '石の軒（天気をやりすごす）', a.x, a.y); for (const a of S.men) m.mark('danger', '顔のない人', a.x, a.y); m.mark('danger', '背の高いものが歩く道', 24, S.giants[0].y); } },
  { id: 'level188', lv: 'level188', seed: 188, go: () => dev.level188('l0'), t: '中庭（1 階）', fix: '中庭の形・ゴンドラ・配管・通路の扉は、いつも同じ。別の階層へ出る窓の場所は来るたびに変わるので、この地図は例。数字は、窓のある階。', draw(w, m) {
    const X = C8.X0 - 1, Y = 0; m.view(0, 0, 12, 12.4, 1100); m.paint((x, y) => { const a = x + X, b = y + Y; if (a < C8.X0 || a > C8.X1 || b < C8.Y0 || b > C8.YB) return [58, 54, 66]; if (b > C8.Y1) return [150, 160, 182]; const dx = Math.abs(a - w.court.cx), dy = Math.abs(b - w.court.cy); return b > C8.Y1 - .92 ? [142, 104, 70] : Math.min(a - C8.X0, C8.X1 - a, b - C8.Y0) < .5 || Math.hypot(dx, dy) < 1.15 || dx < .42 || dy < .42 ? [186, 172, 168] : [58, 92, 58]; });
    for (const q of w.court.wins) if (!q.st) { const p = l188Pos(q), h = C8.WW / 2; m.rect(p.x - X - (p.ny ? h : .1) - p.nx * .12, p.y - Y - (p.nx ? h : .1) - p.ny * .12, p.x - X + (p.ny ? h : .1) - p.nx * .12, p.y - Y + (p.nx ? h : .1) - p.ny * .12, '#ffd98a'); }
    for (const q of w.court.wins) if (q.base === 'out' || q.base === 'back') { const p = l188Pos(q), n = w.court.th[q.th].to; m.mark('exit', q.base === 'back' ? '来た窓 → 前の階層' : `窓（${q.st + 1} 階）→ ${n}`, p.x - X + p.nx * .3, p.y - Y + p.ny * .3); }
    for (const o of w.objs188) if (o.kind === 'bench' || o.kind === 'tset') m.rect(o.x - X - .3, o.y - Y - .12, o.x - X + .3, o.y - Y + .12, '#a8693c'); m.mark('spawn', '着く場所', w.spawn.x - X, w.spawn.y - Y); m.mark('key', 'ゴンドラ', w.court.g.x - X, C8.Y0 + .75 - Y); for (const p of w.pipes) m.mark('key', '配管（飲めない水）', p.x - X, p.y - Y); for (const d of C8.DX) m.mark('key', '建物の中への扉', d + 1, C8.YB - .2 - Y); m.text('各階の通路', 6, C8.Y1 + .5 - Y, 15); } },
  { id: 'level188b', lv: 'level188', seed: 188, go: () => dev.level188('l0'), t: '建物の中（1 階）', fix: '6 つの階は、どれも似た造り。部屋の並び・階段・エレベーターの場所は来るたびに変わるので、この地図は例。', draw(w, m) {
    const F = w.floors[0], O = F.oy, C = [[186, 194, 210], [214, 206, 190], [168, 190, 222], [176, 206, 206], [150, 150, 164]]; m.view(0, 0, w.MW, C8.FH, 1400); m.paint((x, y) => { const i = ((y | 0) + O) * w.MW + (x | 0); return w.map[i] ? [54, 58, 72] : C[w.kindAt[i]] || C[0]; });
    for (const o of w.objs188) { const y = o.y - O; if (y < 0 || y > C8.FH || !['bed', 'sofa', 'desk', 'table', 'plant', 'stall', 'sinks'].includes(o.kind)) continue; m.rect(o.x - .3, y - .3, o.x + .3, y + .3, o.kind === 'bed' || o.bl ? '#3f6fb4' : 'rgba(60,52,48,.55)'); }
    for (const o of w.objs188) { const y = o.y - O; if (y < 0 || y > C8.FH) continue; if (o.kind === 'coffee') m.mark('key', 'コーヒーマシン', o.x, y); if (o.kind === 'vend') m.mark('key', '自動販売機', o.x, y); }
    for (const s of F.stairs) m.mark('key', '階段', s.x, s.y - O); for (const l of F.lifts) m.mark('key', 'エレベーター', l.x, l.y - O); m.mark('spawn', '中庭の通路への扉', F.gate.x, F.gate.y - O); m.text('青い家具＝毛布がある', w.MW / 2, C8.FH - .5, 14); } },
  { id: 'level245', lv: 'level245', seed: 245, go: () => dev.level245(), t: 'Soviet Languor（くり返しの一区画）', fix: '200 マスごとにくり返す。道・遊び場・小屋の集まり・穴のおおよその場所は同じ。車の中身と、建物の細かい位置は毎回変わる。', draw(w, m) {
    m.view(0, 0, 200, 200, 1100); const C = [[132, 122, 74], [150, 134, 104], [84, 84, 86], [138, 138, 134], [86, 124, 150], [124, 110, 86], [10, 10, 12], [16, 15, 16]]; m.paint((x, y) => C[l420Kind(w, x, y)] || C[0], 2);
    const T = { flat: '#d8d4c8', shop: '#4f9a78' }; for (const b of w.blds) for (const dx of [-200, 0, 200]) for (const dy of [-200, 0, 200]) m.box({ x: b.x + dx, y: b.y + dy, c: b.c, s: b.s }, T[b.type] || '#8d877a', b.L / 2, b.D / 2);
    for (const c of w.cars) m.disc(WM.mod(c.x, 200), WM.mod(c.y, 200), .9, '#c9583c'); const Z = w.zones, M = (k, t, q) => m.mark(k, t, WM.mod(q.x, 200), WM.mod(q.y, 200));
    M('spawn', '着く場所（錆びた遊び場）', w.spawn); for (const q of w.pits) M('exit', '底の見えない穴 → Level 6', q); for (const q of Z.flat) M('key', '入れる団地', q); for (const q of Z.shop) M('key', '薬局（電線に注意）', q); M('key', '古い小屋の集まり', Z.village); M('key', '岩の裂け目（落ちない）', w.fis); M('key', '眠っている人', w.sleeper); } },
  { id: 'level43n', lv: 'level43n', seed: 43, go: () => dev.level43n(), t: '裏裏路地（一周ぶん）', fix: '64×64 マスで一周し、端は反対側へつながる。路地の並びと、すべての場所は、来るたびに変わる。すき間 3 つ、大きな段ボール 2 つ、公園 1 つは、いつもある。背景の色は時間帯（灰＝朝、橙＝夕方、紺＝夜）。', draw(w, m) {
    const P = YD.P, G = [[186, 190, 194], [214, 160, 108], [74, 86, 118]]; m.view(0, 0, P, P, 1400); m.paint((x, y) => { const X = Math.floor(WM.mod(x, P)), Y = Math.floor(WM.mod(y, P)), k = Y * P + X, n = 5 * Math.sin(x * 9) * Math.sin(y * 9), c = G[w.zone[k]]; return w.op[k] ? c.map(v => v + n) : [44 + n, 41 + n, 40 + n]; }, 2);
    for (const a of w.acs) if (a.on) m.disc(a.x + a.n[0] * .3, a.y + a.n[1] * .3, .26, '#e0532e'); for (const p of w.puds) m.disc(p.x, p.y, p.r, p.kd === 'deep' ? '#0c0c12' : p.kd === 'acid' ? '#d2c43a' : p.kd === 'merc' ? '#eef2f6' : '#6f9fc0'); for (const g of w.graf) m.disc(g.x + g.n[0] * .12, g.y + g.n[1] * .12, .16, '#c01c1c');
    const park = w.uses.find(u => u.id === 'bench'); m.mark('spawn', '着く場所', w.spawn.x - YD.M, w.spawn.y - YD.M); for (const g of w.gaps) m.mark('exit', '明るいすき間 → The Backrooms Expansion City η', g.x, g.y); for (const g of w.bigs) m.mark('exit', '大きな段ボール → Level 📦η', g.x, g.y); m.mark('exit', '公園のベンチで眠る → Level 176η', park.x, park.y);
    for (const u of w.uses) { if (u.id === 'vend') m.mark('key', '自動販売機', u.x, u.y); if (u.id === 'dine') m.mark('exit', '食堂ののれん → Level 6.1η', u.x, u.y); } m.text('赤い点＝動いている室外機と落書き', P / 2, P - 1.2, 15); } },
  { id: 'level176', lv: 'level176', seed: 176, go: () => dev.level176(), t: 'Loot Box（一周ぶん）', fix: '64×64 マスで一周し、端は反対側へつながる。区画の並び・コンテナ・扉の中身・番号は、来るたびに変わる。印の扉 2 つ、暗い一帯 2 つ、前哨基地 2 つは、いつもある。', draw(w, m) {
    const P = YD.P, G = [[70, 72, 76], [128, 126, 118], [128, 76, 62]]; m.view(0, 0, P, P, 1400); m.paint((x, y) => { const X = WM.mod(x, P), Y = WM.mod(y, P), b = (Y >> 4) * 4 + (X >> 4), h = w.hAt(X, Y), l = Math.min(1, w.lampAt(X, Y)), n = 5 * Math.sin(x * 9) * Math.sin(y * 9), c = G[w.pave[b]], k = w.dark[b] ? .5 : .75 + l * .55; return h > .5 ? [150 + h * 28 + n, 158 + h * 28 + n, 168 + h * 28 + n] : c.map(v => v * k + n); }, 2);
    const B = y => { const s = y.s, a = -.8 + (y.k % 3) * .8; return [WM.mod(s.x - s.n[1] * a, P), WM.mod(s.y + s.n[0] * a, P)]; }; for (const y of w.bays) if (!y.up) { const [x, z] = B(y); m.disc(x, z, .2, '#d8902c'); } for (const l of w.lamps) m.disc(l.x, l.y, .22, '#fff3c8'); for (const s of w.props) if (s.kind === 'stairs') m.disc(s.x + s.n[0] * .3, s.y + s.n[1] * .3, .32, '#f4f6f8');
    m.mark('spawn', '着く場所', w.spawn.x - YD.M, w.spawn.y - YD.M); for (const y of w.posters) m.mark('exit', '印の扉（1111）の遺跡のポスター → Level 263η', ...B(y)); for (const b of w.spots.bases) m.mark('key', '前哨基地', b.x, b.y - 4); for (const y of w.ajar) m.mark('danger', 'はじめから開いている扉', ...B(y)); for (const y of w.noisy) m.mark('danger', '音のする扉', ...B(y)); for (const d of w.spots.darks) m.mark('danger', '街灯の消えた一帯（夜は獣が出る）', d.x, d.y); for (const h of w.spots.houses) m.mark('danger', '形の定まらない建物', h.x, h.y); } },
  { id: 'level263', lv: 'level263', seed: 263, go: () => dev.level263(), t: 'Flesh-Eating Stone Temple（一周ぶん）', fix: '64 マスで一周し、端は反対側へつながる。大きな囲い・塔・通路の並びは同じ。小さな壁・木・落ちている物の場所は、着くたびに変わる。', draw(w, m) {
    const { P, M } = L63; m.view(0, 0, P, P, 1400); m.paint((x, y) => { const X = WM.mod(x, P), Y = WM.mod(y, P), h = w.hAt(X, Y), n = 6 * Math.sin(x * 3.1) * Math.sin(y * 2.7); return h > .25 ? [96 + n + Math.min(3, h) * 14, 92 + n + Math.min(3, h) * 13, 84 + n + Math.min(3, h) * 12] : [196 + n, 172 + n, 132 + n]; }, 2);
    for (const t of w.trees) m.disc(WM.mod(t.x, P), WM.mod(t.y, P), .8, 'rgba(110,140,74,.8)'); const A = (k, t, o) => { for (const s of w.sprites) if (s.o === o) m.mark(k, t, WM.mod(s.x - M, P), WM.mod(s.y - M, P)); };
    m.mark('spawn', '着く場所（細い通路）', WM.mod(w.spawn.x - M, P), WM.mod(w.spawn.y - M, P)); A('exit', '古いベビーカー → Level 333η', 'pram'); A('key', '食べ物と飲み物', 'food'); A('key', '方位磁石', 'compass'); A('key', '白いソファ', 'sofa'); A('key', 'ワードローブ（隠れられる）', 'robe'); m.text('円錐形の塔', w.tower.x, w.tower.y - 2.2, 17); } },
  { id: 'level63', lv: 'level63', seed: 63, go: () => dev.level63(), t: '外（ゴミの山）', fix: '建物とその前の広場は、いつも同じ。山の形と、ゆがんだフェンスの場所は、来るたびに変わる（東西南北に 1 枚ずつあるのは同じ）。明るい所ほど高い山。点線の外の山は、崩れる。', draw(w, m) {
    const { M } = J63; m.view(-72, -72, 72, 72, 1400); m.paint((x, y) => { const h = pg63Ground(w, x + M, y + M), n = 9 * Math.sin(x * 5.1 + y) * Math.sin(y * 4.3), k = Math.min(1, Math.max(0, h) / 5); return h > .35 ? [92 + k * 104 + n, 84 + k * 100 + n, 74 + k * 98 + n] : [66 + n * .5, 62 + n * .5, 52 + n * .5]; }, 2);
    m.rect(-16, -30, 16, -10, '#5c6a6c'); m.rect(-9.2, 1.6, 9.6, 3, '#c9a22e'); m.rect(-9.2, -10, -7.6, 1.6, '#c9a22e'); m.rect(-8, 6, -3.4, 7.1, '#c9a22e'); m.text('建物', 0, -20, 20); m.frame(-28, -42, 28, 28, 'rgba(240,220,150,.7)', 2, [8, 8]);
    for (const f of w.fences) m.rect(f.x - M - 1.2, f.y - M - .2, f.x - M + 1.2, f.y - M + .2, f.bad ? '#ffd76a' : '#a4583a'); m.mark('spawn', '着く場所', w.spots.start.x - M, w.spots.start.y - M); for (const f of w.fences) if (f.bad) m.mark('exit', 'ゆがんだフェンス → Level 64η', f.x - M, f.y - M);
    m.mark('key', '歩廊の扉（オフィスへ）', -8.45, -9.9); m.mark('key', '半開きの戸（処理層へ）', 10.6, -9.85); } },
  { id: 'level63o', lv: 'level63', seed: 63, go: () => dev.level63('office'), t: 'オフィス（建物の上の階）', fix: '部屋の並びと扉は、いつも同じ。ひびの入った床（茶色）と、抜けた床（黒）の場所は、来るたびに変わる。', draw(w, m) {
    const { OX, OY } = J63; m.view(-.5, -.5, 20.5, 12.5, 1200); m.paint((x, y) => { const i = x | 0, j = y | 0; if (x < 0 || y < 0 || i > 19 || j > 11) return null; const k = w.cells.kind[j * 20 + i], n = 5 * Math.sin(x * 9) * Math.sin(y * 9); return k === 2 ? [12, 11, 10] : k === 1 ? [150 + n, 104 + n, 62 + n] : [188 + n, 180 + n, 156 + n]; });
    for (const s of w.Z.off.solid) m.rect(s.x0 - OX, s.y0 - OY, s.x1 - OX, s.y1 - OY, 'rgba(60,58,50,.8)'); const q = { offOut: ['key', '外の歩廊へ出る扉'], offPl: ['key', '処理層への階段'], water: ['key', '給水所（水の瓶）'], board: ['key', '白板'] }; for (const s of w.sprites) if (q[s.o]) m.mark(...q[s.o], s.x - OX, s.y - OY);
    for (let k = 0; k < 240; k++) if (w.cells.kind[k] === 2) { m.mark('danger', '抜けた床（処理層へ落ちる）', k % 20 + .5, (k / 20 | 0) + .5); } } },
  { id: 'level63p', lv: 'level63', seed: 63, go: () => dev.level63('plant'), t: '処理層（建物の下の階）', fix: '造りは、いつも同じ。コンベア（黒）は、どちらも右の焼却炉へ流れる。', draw(w, m) {
    const { PX, PY } = J63, { L, D, FIRE, OPEN } = J63P; m.view(-.5, -.5, L + .5, D + .5, 1400); m.rect(0, 0, L, D, '#8c867a'); for (const b of w.belts) { m.rect(0, b.y0, FIRE, b.y1, '#26262a'); for (let x = 2; x < FIRE - 1; x += 3) { const y = (b.y0 + b.y1) / 2; m.line([[x - .4, y - .5], [x + .2, y], [x - .4, y + .5]], '#8d8d94', .12); } }
    m.rect(FIRE, 0, L, D, '#b8482a'); m.text('焼却炉', (FIRE + L) / 2, D / 2, 17); const a = w.basin; m.rect(a.x0 - PX, a.y0 - PY, a.x1 - PX, a.y1 - PY, '#6d7a34'); for (const s of w.Z.pl.solid) m.rect(s.x0 - PX, s.y0 - PY, s.x1 - PX, s.y1 - PY, 'rgba(48,44,40,.7)');
    m.mark('key', 'オフィスへ戻る扉', .3, .85); m.mark('key', '外へ出る戸', 4, D - .3); m.mark('key', '木箱（水の瓶）', 32.5, 1.3); for (const x of OPEN) for (const b of w.belts) m.mark('key', '黄色い灯の降り口', x, (b.y0 + b.y1) / 2); m.mark('danger', '有害なガス（沈殿槽）', (a.x0 + a.x1) / 2 - PX - 3, (a.y0 + a.y1) / 2 - PY); for (const b of w.belts) m.mark('danger', '焼却炉の口', FIRE, (b.y0 + b.y1) / 2); } },
  { id: 'level64', lv: 'level64', seed: 64, go: () => dev.level64(), t: 'The Wandering Path（一周ぶん）', fix: '64×64 マスで一周し、端は反対側へつながる。通路・部屋・扉・家具の並びは、いつも同じ。着く場所・落とし物・目印の場所は、来るたびに変わる。', draw(w, m) {
    const { P, M } = L64, b = l64Base(), C = { 1: [196, 206, 212], 2: [150, 154, 156], 3: [214, 200, 164], 4: [176, 196, 176], 5: [60, 62, 66] }; m.view(-.5, -.5, P, P, 1400); m.paint((x, y) => { const n = 4 * Math.sin(x * 7) * Math.sin(y * 7), c = b.g[l64I(x, y)] ? [44, 48, 54] : C[b.rg[l64I(x, y)]]; return [c[0] + n, c[1] + n, c[2] + n]; });
    for (const s of w.solids) { const x = WM.mod(s.x0, P), y = WM.mod(s.y0, P); m.rect(x, y, x + s.x1 - s.x0, y + s.y1 - s.y0, 'rgba(58,66,76,.72)'); } for (const [x, y] of b.cols) m.disc(x, y, .34, '#f4fdff'); for (const d of b.doors) m.rect(d.x + (d.ax ? .1 : .3), d.y + (d.ax ? .3 : .1), d.x + (d.ax ? .9 : .7), d.y + (d.ax ? .7 : .9), '#e8a94a');
    m.text('駅のホーム', 51, 54.2, 15); m.text('線路', 51, 57.4, 13); m.mark('spawn', '着く場所', WM.mod(w.spawn.x - M, P), WM.mod(w.spawn.y - M, P)); for (const q of b.objs) { const p = [WM.mod(q.x, P), WM.mod(q.y, P)]; if (q.metro) m.mark('exit', 'ホームのベンチで眠る → Level 20η', ...p); if (q.kind === 'board') m.mark('key', '案内図', ...p); if (q.kind === 'vend') m.mark('key', '自動販売機', ...p); }
    for (const d of b.doors) if (d.id % 6 === 0) m.mark('exit', '扉（どれでも、まれに）→ Level 8η', d.x + .5, d.y + .5); } },
  ...[['levelm1', '地下 1 階（エレベーターホール）'], ['levelm1b', '地下 2 階（ホテルのロビーと廊下）'], ['levelm1c', '地下 3 階（ロッカールーム）']].map(([id, t], f) => ({ id, lv: 'levelm1', seed: 101, go: () => dev.levelm1(), t, fix: '階段が東西南北の端に 1 本ずつあることと、階ごとの部屋の種類は、いつも同じ。部屋の並び・扉・エレベーター・出口・落とし物の場所は、来るたびに変わるので、この地図は例。', draw(w, m) {
    const ox = M1.X + M1.GAP * f - 5, oy = M1.Y - 5, C = [[196, 192, 180], [150, 128, 96], [198, 190, 158], [166, 104, 92], [160, 176, 170], [128, 128, 120]], N = m1Floor; m.view(0, 0, M1.S + 10, M1.S + 10, 1400);
    m.paint((x, y) => { const i = (y + oy | 0) * w.MW + (x + ox | 0); return w.pit[i] ? [122, 82, 70] : w.map[i] ? [54, 54, 56] : C[w.kindAt[i]]; });
    for (const o of w.objsM1) if (N(o.x, o.y) === f && ['lockers', 'counter', 'sofa', 'low', 'bench', 'plant', 'clock', 'cart', 'sink', 'lbench'].includes(o.kind)) { const h = o.kind === 'counter' ? 1 : ['plant', 'clock'].includes(o.kind) ? .15 : .45, d = o.kind === 'counter' ? .8 : .22, a = o.two ? -d : 0, p = (e, q) => [o.x - o.n[1] * e + o.n[0] * q - ox, o.y + o.n[0] * e + o.n[1] * q - oy], A = p(-h, a), B = p(h, d); m.rect(Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[0], B[0]), Math.max(A[1], B[1]), 'rgba(40,44,44,.62)'); }
    for (const d of w.doors) if (N(d.x, d.y) === f) m.rect(d.x - ox + (d.ax ? .1 : .3), d.y - oy + (d.ax ? .3 : .1), d.x - ox + (d.ax ? .9 : .7), d.y - oy + (d.ax ? .7 : .9), '#e8a94a'); for (const l of w.lifts) if (N(l.x, l.y) === f) m.rect(l.x - ox - .42, l.y - oy - .42, l.x - ox + .42, l.y - oy + .42, '#3f9a68');
    for (const s of w.shafts) { const c = s.c[f * 2]; m.mark('key', '連絡階段', c.x + s.o[0] * 1.5 + s.p[0] * .5 - ox, c.y + s.o[1] * 1.5 + s.p[1] * .5 - oy); } if (!f) m.mark('danger', 'エレベーター（緑。どれも危険な階層へ）', w.lifts[0].x - ox, w.lifts[0].y - oy);
    for (const e of w.exits) if (N(e.x, e.y) === f) m.mark(e.lifts ? 'danger' : 'exit', e.lifts ? '突き当たりの扉（危険な階層へ）' : '「🛅🛅🛅」の扉 → Level -1.5η', e.x - ox, e.y - oy); if (f === 2) for (const o of w.objsM1) if (o.kind === 'scar') m.mark('key', '赤いロッカーの跡', o.x - ox, o.y - oy); } })),
  ...[['levelm15', '地下 1 階（オフィス）'], ['levelm15b', '地下 2 階（ホテル）'], ['levelm15c', '地下 3 階（集合住宅）']].map(([id, t], f) => ({ id, lv: 'levelm15', seed: 15, go: () => dev.levelm15(), t, fix: '廊下 2 本とまわりの部屋という造りは、いつも同じ。部屋の並び・階段・エレベーター・扉の場所は、区画ごとに変わる。階段とエレベーターは、3 つの階で同じ位置にある。左右の端は、隣の区画へ続く。', draw(w, m) {
    const o = f * M15.FH, C = [[196, 190, 178], [186, 148, 116], [206, 200, 180]][f]; m.view(0, 4, w.MW, 31, 1400); m.paint((x, y) => { if (y < 0 || y >= M15.FH) return [30, 32, 36]; const i = ((y | 0) + o) * w.MW + (x | 0), z = w.zone15[i]; return w.map[i] ? [64, 62, 66] : z === 1 ? [128, 122, 116] : z === 3 ? [146, 176, 150] : z === 4 ? [140, 158, 190] : z >= 5 ? [112, 152, 92] : C; });
    for (const d of w.doors) if (d.f === f) m.rect(d.x + .15, d.y + .3, d.x + .85, d.y + .7, '#e8a94a'); for (const q of w.objs15) { if (q.f !== f) continue; const x = q.x + q.n[0] * .15, y = q.y - o + q.n[1] * .15; if (q.kind === 'locker') m.rect(x - (q.n[1] ? .45 : .15), y - (q.n[1] ? .15 : .45), x + (q.n[1] ? .45 : .15), y + (q.n[1] ? .15 : .45), q.red ? '#c23028' : '#2f9a5c'); else if (q.kind === 'supply') m.rect(x - .2, y - .2, x + .2, y + .2, '#8a5a2c'); }
    for (const r of w.rooms) if (r.f === f) m.text({ office: '事務室', team: '事務室', meet: '会議室', file: '資料室', tea: '給湯室' }[r.kind] || M15_NAME[r.kind], (r.x0 + r.x1 + 1) / 2, (r.y0 + r.y1 + 1) / 2, 13);
    for (const s of w.stairs) if (s.f === f) m.mark('key', '階段', s.x, s.y - o + s.n[1]); for (const l of w.lifts) if (l.f === f) m.mark('key', 'エレベーター', l.x, l.cy - o); for (const g of w.gates) if (g.f === f) m.mark('key', '防火扉（隣の区画へ）', g.x ? w.MW - .5 : .5, g.y + .5);
    if (!f) { m.mark('spawn', '着く場所（電車）', w.at.train.x, w.at.train.y); const e = w.ex.find(q => q.id === 'lobby'); if (e) m.mark('exit', '『Basements Lobby』の扉 → Level -1η', e.x, e.y); } if (f === 1) { const e = w.ex.find(q => q.id === 'cheese'); m.mark('exit', '『Cheese Pudding』の扉 → Level -382η', e.x, e.y - o); m.mark('spawn', 'Level -382η から着く場所', e.x - 1, e.y - o); } } })),
  { id: 'level333', lv: 'level333', seed: 333, go: () => dev.level333(), t: 'Child Sky（一周ぶん）', fix: '32×32 マス・64 部屋で一周し、端は反対側へつながる。部屋の並びは同じ。出入口・玩具・動く雲の壁の場所は、着くたびに変わる。', draw(w, m) {
    const { P, M } = L33, C = { slide: '#2f6fb4', plush: '#b98a62', bigbear: '#8f6238', blocks: '#e2b13c', rings: '#e06a3a', shelf: '#f0eee6', table: '#e6cfa2', train: '#c64c3e', chest: '#d8a860', bag: '#b9bec6', pc: '#77736a', junk: '#8fbf9e' }; m.view(-.5, -.5, P, P, 1400);
    m.paint((x, y) => { const X = WM.mod(x, P), Y = WM.mod(y, P), t = w.map[(Y + M | 0) * w.MW + (X + M | 0)], n = 5 * Math.sin(x * 9) * Math.sin(y * 9); return t ? [104 + n, 164 + n, 214 + n] : [88 + n, 158 + n, 84 + n]; });
    for (const q of w.objs33) { if (q.kind === 'rug') m.disc(q.x, q.y, .5, 'rgba(244,222,150,.8)'); } for (const q of w.objs33) if (C[q.kind]) m.disc(q.x, q.y, .24, C[q.kind]);
    m.mark('spawn', '着く場所', w.spawn.x - M, w.spawn.y - M); for (const q of w.objs33) { if (q.kind === 'soft') m.mark('exit', '雲が動いている壁 → The Void', q.x, q.y); if (q.kind === 'merc') m.mark('danger', '天井から漏れる水銀', q.x, q.y); if (q.kind === 'slide') m.mark('key', '室内すべり台', q.x, q.y); }
    for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) if (w.map[(y + M) * w.MW + x + M] === T_L33HID) m.mark('exit', '壁紙に隠された扉 → Level 334η', x + .5, y + .5); } },
  { id: 'level334', lv: 'level334', seed: 334, go: () => dev.level334(), t: 'The Blue Room（一周ぶん）', fix: '35×35 マス・25 部屋で一周し、端は反対側へつながる。部屋のおおよその場所は同じ。部屋の種類・つながり方・扉の場所は、着くたびに変わる。通路の曲がり方は、見ていない間にも変わる。', draw(w, m) {
    const { P, M } = L34, C = { living: '居間', kitchen: '台所', study: '書斎', bed: '寝室', corner: '空き部屋' }; m.view(-.5, -.5, P, P, 1400); m.paint((x, y) => { const t = w.map[(WM.mod(y, P) + M | 0) * w.MW + (WM.mod(x, P) + M | 0)], n = 5 * Math.sin(x * 7) * Math.sin(y * 7); return t ? [44 + n, 42 + n, 112 + n] : [122 + n, 120 + n, 204 + n]; });
    for (const s of w.solids) if (s.k !== 'pillar') m.rect(s.x0, s.y0, s.x1, s.y1, 'rgba(40,36,120,.72)'); for (const r of w.rooms) m.text(C[r.kind] || '', r.cx, r.y + 2.55, 15);
    m.mark('spawn', '着く場所', w.spawn.x - M, w.spawn.y - M); for (const b of w.backs) m.mark('exit', '光のもれる継ぎ目 → Level 333η', WM.mod(b.x, P) + .5, WM.mod(b.y, P) + .5); const g = w.objs34[w.goodLamp]; if (g) m.mark('key', '本当につくランプ', WM.mod(g.x, P), WM.mod(g.y, P)); for (const q of w.objs34) { if (q.kind === 'altar') m.mark('exit', '祈る場所 → Level 63η', WM.mod(q.x, P), WM.mod(q.y, P)); if (q.kind === 'sofa') m.mark('key', '座れるソファ', WM.mod(q.x, P), WM.mod(q.y, P)); if (q.kind === 'fridge') m.mark('danger', '冷蔵庫（食べると具合が悪くなる）', WM.mod(q.x, P), WM.mod(q.y, P)); } } },
  { id: 'levelbox', lv: 'levelbox', seed: 700, go: () => dev.levelbox(), t: 'Handmade Dungeon（一周ぶん）', fix: '20×20 箱で一周し、端は反対側へつながる。赤い線は、破れかけた壁。箱のつながり方・開口・落ちている物の場所は、着くたびに変わる。段ボールが消えると、道も変わる。', draw(w, m) {
    const { P } = LB; m.view(-.5, -.5, P, P, 1400); m.paint((x, y) => { const n = 6 * Math.sin(x * 7) * Math.sin(y * 7); return [184 + n, 142 + n, 96 + n]; });
    for (const e of w.edges) { if (e.kind < 0) continue; const X = e.i * 2, Y = e.j * 2, R = (a, b, c) => e.d ? m.rect(X + 1 + a, Y - .07, X + 1 + b, Y + .07, c) : m.rect(X - .07, Y + 1 + a, X + .07, Y + 1 + b, c), D = '#4a2f1a'; if (e.kind === 1) { R(-1, e.c - e.w, D); R(e.c + e.w, 1, D); } else R(-1, 1, e.kind === 4 ? '#c8543a' : D); }
    m.mark('spawn', '着く場所', w.spawn.x - P, w.spawn.y - P); const T = { torch: '懐中電灯', snack: '菓子', drink: '清涼飲料水', game: '携帯ゲーム機' }; for (const g of w.items) if (T[g.o]) m.mark('key', T[g.o], g.i * 2 + 1 + g.a, g.j * 2 + 1 + g.b); } },
  { id: 'level393', lv: 'level393', seed: 393, go: () => dev.level393(), t: 'Cherry Blossom Avenue（一周ぶん）', fix: '東西 128 マスで一周し、端は反対側へつながる。道・川・田んぼの並びは同じ。自動販売機・長椅子・階段・渦の場所は、毎回少し変わる。', draw(w, m) {
    const C = { P: [150, 172, 96], D: [96, 122, 62], G: [112, 146, 70], T: [120, 146, 76], S: [116, 150, 72], R: [138, 166, 88], B: [186, 176, 150], W: [104, 146, 168] }, o = L93.M; m.view(0, -12, 128, 24, 1400); m.paint((x, y) => { let i = 0; while (i < L93.PR.length - 2 && y > L93.PR[i + 1][0]) i++; const n = 5 * Math.sin(x * 2.3 + y * 5), c = Math.abs(y) < 1 ? [128, 128, 130] : Math.abs(y - 5.95) < .4 ? [190, 168, 130] : C[L93_MAT[i]]; return [c[0] + n, c[1] + n, c[2] + n]; });
    for (const s of w.stairs) m.rect(s.x - .5, 2.3, s.x + .5, 5, '#c9c5b8'); for (const t of w.trees) m.disc(t.x, t.y, 1.05, 'rgba(246,206,220,.78)'); m.text('田んぼ（地面が無い）', 64, -9.5, 17); m.text('川', 64, 15, 17); m.text('田んぼ（地面が無い）', 64, 22.8, 15);
    const M = (k, t, a) => a.forEach(q => m.mark(k, t, WM.mod(q[0], 128), q[1])), S = a => a.map(s => [s.x - o, s.y - o]); m.mark('spawn', '着く場所', w.spawn.x - o, w.spawn.y - o); m.mark('spawn', '着く場所（Level 3645η から）', w.spawnR.x - o, w.spawnR.y - o); M('exit', '花びらの渦 → Level 3645η', w.whirl.map(q => [q.x, q.y])); M('exit', '田んぼ → Level 394η・Level 10（まれに The Void）', [[16, -7.4], [64, -7.4], [112, -7.4]]);
    M('key', '自動販売機（昭和・平成の硬貨）', S(w.vends)); M('key', '長椅子', S(w.benches)); M('key', '川へ下りる階段', w.stairs.map(s => [s.x, 3.6])); M('key', '三脚の写真機', S(w.cams)); } },
  { id: 'level394', lv: 'level394', seed: 271, go: () => dev.level394(), t: 'Red Tulip Fields（くり返しの一区画）', fix: '112 マスごとにくり返す。風車の小屋 7 つと池 6 つの場所は毎回変わる。', draw(w, m) {
    const { P, N } = L394; m.view(0, 0, P, P); m.paint((x, y) => { const k = (y * N | 0) * P * N + (x * N | 0), v = 14 * Math.sin(x * 9) * Math.sin(y * 9); return w.pond[k] > 0 && w.ponds.some(p => Math.hypot(l394D(x - p.x), l394D(y - p.y)) < p.r) ? [86, 130, 150] : w.bare[k] ? [120, 104, 66] : [178 + v, 40 + v, 44 + v]; }); for (const p of w.ponds) m.disc(p.x, p.y, p.r, '#5a8ca0');
    for (const s of w.sites) { m.disc(s.x, s.y, 2.6, '#5a6a3c'); m.disc(s.x, s.y, 1.6, s.kind === 'white' ? '#ffffff' : '#d8c8a4'); m.mark(...({ still: ['exit', '止まった風車の小屋の階段 → Level 232η'], white: ['exit', '真っ白な風車 → Level -111η'], turn: ['exit', '回る風車の小屋（長くいる）→ Level 420η'] }[s.kind]), s.x, s.y); } for (const p of w.ponds) m.mark('key', '池（水は飲まない）', p.x, p.y); const sp = [w.spawn.x - L394.M, w.spawn.y - L394.M]; m.mark('spawn', '着く場所', WM.mod(sp[0], P), WM.mod(sp[1], P)); } },
  { id: 'level420', lv: 'level420', seed: 281, go: () => dev.level420(), t: 'Ancient Grasslands（くり返しの一区画）', fix: '200 マスごとにくり返す。南の川と、川沿いの畑・橋は毎回同じあたり。北側の目印の並びは、来るたびに変わる。', draw(w, m) {
    const P = 200, c = (x, y) => [WM.mod(x - L420.M, P), WM.mod(y - L420.M, P)], C = { 0: [146, 152, 84], 1: [172, 144, 98], 2: [184, 170, 128], 3: [104, 122, 74], 4: [208, 178, 88], 5: [92, 120, 62], 6: [104, 158, 164], 7: [62, 112, 140] }; m.view(0, 0, P, P, 1100); m.paint((x, y) => { const q = C[l420Kind(w, x, y)], n = 3 * Math.sin(x * .37 + Math.sin(y * .23) * 2); return [q[0] + n, q[1] + n, q[2] + n]; });
    for (const t of w.trees) { const [x, y] = c(t.x, t.y); m.disc(x, y, .8, 'rgba(46,78,38,.85)'); } const Z = w.zones; for (const [k, t] of [['town', '市の立つ町'], ['camp', '羊飼いの野営地'], ['lake', '湖'], ['forest', '森'], ['forest2', '森'], ['marsh', '湿地'], ['farm', '川べりの畑'], ['wheat', '麦畑'], ['bridge', '橋']]) if (Z[k]) m.text(t, Z[k].x, Z[k].y + 7, 14);
    m.mark('spawn', '着く場所', ...c(w.spawn.x, w.spawn.y)); const T = { portal: ['exit', '光る枠 → Level 3008η'], torii: wmTry('Level 178η', '鳥居の場所（木材 4 本）', '鳥居の場所（木材 4 本で建つ）'), archery: wmTry('Level 519η', '弓道場の場所（木材 6 本）', '弓道場の場所（木材 6 本で建つ）'), white: wmTry('Level 46η', '白い板'), kofun: ['key', '塚'], kofun2: ['key', '塚'], spring: wmTry('Level 178η', '温泉で眠る', '温泉'), lakeIn: wmTry('The Frontrooms', '湖の丸太', '湖の丸太（ひと休み）'), wheat: wmTry('Level 995η', '麦畑', '麦畑'), boar: ['key', '石の台と旗'], town: ['key', '市（物々交換）'] }; for (const k in T) if (Z[k] && T[k]) m.mark(T[k][0], T[k][1], Z[k].x, Z[k].y); if (w.stn) m.mark('exit', 'まれに現れる駅 → Level 20η', WM.mod(w.stn.x, P), WM.mod(w.stn.y, P)); } },
  { id: 'level8n', lv: 'level8n', seed: 291, go: () => dev.level8n(), t: 'The Hub η（一周ぶん）', fix: '6×6 の交差点があり、端は反対側へつながる。通路の形と、出口の種類・場所は、来るたびに変わる。この図に無い出口もある。', draw(w, m) {
    const P = 72, M = (w.MW - P) / 2, c = (x, y) => [WM.mod(x - M, P), WM.mod(y - M, P)], K = { white: [214, 214, 206], tile: [176, 190, 186], conc: [138, 136, 128], cave: [112, 92, 70] }; m.view(0, 0, P, P, 1100); const at = (x, y) => { for (const e of w.edges) { const [a, b, d, f] = e.rect; for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) if (x + ox >= a && x + ox <= d && y + oy >= b && y + oy <= f) return K[e.kind] || K.white; } return [168, 164, 150]; }; WM.walk(m, w, at, [22, 22, 24], [M, M]);
    m.mark('spawn', '着く場所', ...c(w.spawn.x, w.spawn.y)); const nm = e => e.lb ? e.lb.replace(/を.*$|に、.*$/, '') : e.sign ? `「${e.sign}」の通路` : { small: '小さなトンネル', stair: '時刻表の貼られた階段', sweet: '甘い香りの通路', late: '急に開いた廊下' }[e.id] || (e.k === 'lift' ? 'エレベーター' : { 6: '大理石の通路', 7: '黄色いタイルの通路', 8: '木の床の通路', 9: 'ひび割れた通路', 10: '朽ちた床板の通路', 11: '石の通路', 12: '蔓の通路', 13: '紅葉の通路' }[e.mat] || '横道');
    for (const s of w.sprites) if (s.ex !== undefined && L8N_EXITS[s.ex]) { const e = L8N_EXITS[s.ex]; m.mark(wmKind(e.to), `${nm(e)} → ${wmTo(e.to)}`, ...c(s.x, s.y)); } for (const q of w.camps) m.mark('key', '集落（人・食べ物・道案内）', WM.mod(q.back.x, P), WM.mod(q.back.y, P)); } },
  { id: 'level111', lv: 'level111', seed: 301, go: () => dev.level111(), t: 'The Study', fix: '部屋の形はいつも同じ。', draw(w, m) {
    m.view(0, 0, 6, 6, 560); WM.grid(m, w, { floor: [186, 146, 104], wall: [92, 64, 44], gain: 1.4 }); WM.spawn(m, w, '着く場所'); WM.cells(m, w, { 64: ['key', 'A 面の本棚（小説・要旨集）'], 65: ['key', 'B 面の本棚（絵本・説話）'], 66: ['danger', 'C 面の本棚（羊皮紙の本）'], 67: ['exit', '扉 → 来る前の階層'], 68: ['exit', '扉の横の壁・窓（6 回叩く）→ Level 901η'] }); } },
  { id: 'level20n', lv: 'level20n', seed: 311, go: () => dev.level20n(), t: 'The Metro η（地上）', fix: '駅の造りはいつも同じ。まわりの山と木だけが変わる。', draw(w, m) {
    m.view(54, 16, 118, 48, 1100); WM.vale(m, w, .95, [150, 144, 128]); for (const y of L20N.TY) { m.line([[54, y], [118, y]], '#6a5f52', 1.3); m.line([[54, y - .3], [118, y - .3]], '#c8c8c4', .08); m.line([[54, y + .3], [118, y + .3]], '#c8c8c4', .08); } const S = L20N; m.rect(S.X0, S.AY0, S.X1, S.AY1, '#b4b0a4'); m.rect(S.X0, S.BY0, S.X1, S.BY1, '#b4b0a4'); m.rect(S.BX0, S.BY, S.BX1, S.AY0, '#c89a6a'); WM.furn(m, w.base, 'rgba(60,48,38,.75)'); m.text('1 番線', 98, S.TY[0], 14); m.text('2 番線', 98, S.TY[1], 14); m.text('駅舎', 84, 25, 14);
    WM.spawn(m, w, '着く場所（待合室）'); WM.uses(m, w, { u20under: ['exit', '地下ホームへの階段 → Level 20.1η'], u20vend: ['key', '自動販売機（2 回まで）'], u20map: ['key', '路線図・時刻表'], u20bench: ['key', 'ベンチ'], u20bed: ['key', '待合室の長椅子'], u20sink: ['key', '洗面所'] }); if (WM_MADE('Level 20.01η')) m.mark('exit', '優等列車の看板の通路 → Level 20.01η', w.at.exp.x, w.at.exp.y); m.mark('exit', '踏切（向かいのホームへ）', w.at.cross.x, w.at.cross.y + 2.8); } },
  { id: 'level201n', lv: 'level201n', seed: 321, go: () => dev.level201n(), t: 'The Metro η: Underground Platforms（地下ホーム）', fix: '造りはいつも同じ。', draw(w, m) {
    m.view(50, 0, 112, 73, 1000); WM.grid(m, w, { floor: [176, 172, 160], wall: [70, 70, 74], gain: 1.6, boxes: false }); const L = L21; for (const [a, b, k] of L.PL) m.rect(L.X0, a, L.X1, b, { mod: '#c4c6c8', ruin: '#6a6056', lux: '#d8c8a0', stone: '#a8a69c', gran: '#b8a8a0' }[k]); for (const [a, b] of L.PITS) m.rect(L.X0 - 2, a, 112, b, '#34322e'); for (const k in L.TR) { const y = L.TR[k][0], on = k > 11, no = k === '3' || k === '4'; m.line([[L.X0, y], [112, y]], on ? '#e8c46a' : '#77736a', .35); m.text(`${k} 番線${on ? '' : no ? '（封鎖）' : '（運休）'}`, 100, y, 14, on ? '#ffe48a' : '#c8c4b8'); } WM.furn(m, w.base, 'rgba(50,42,36,.45)');
    WM.spawn(m, w, '着く場所（階段の下）'); WM.uses(m, w, { u21up: ['exit', '上りの階段 → Level 20η'], u21kiosk: ['key', '売店'], u21map: ['key', '路線図'], u21block: ['danger', '封鎖されたホーム'], u21photo: ['key', '貼られた写真'] }); for (const [y, t] of [[L.TR[12][0], '12 番線：Train-Z'], [L.TR[13][0], '13 番線：Train-K'], [L.TR[14][0], '14 番線：6063']]) m.mark('exit', t, 82, y); } },
  { id: 'level53', lv: 'level53', seed: 331, go: () => dev.level53(), t: 'Regret', fix: '駅の造りはいつも同じ。地下への階段は、見ていない間に現れる。', draw(w, m) {
    const S = L53; m.view(32, 20, 96, 50, 1100); m.rect(32, 20, 96, 50, '#141c16'); m.rect(32, S.AY1, 96, S.BY0, '#3a3530'); for (const y of [35, 37]) m.line([[32, y], [96, y]], '#a8a8a4', .14); m.rect(S.X0, S.AY0, S.X1, S.AY1, '#8f8d84'); m.rect(S.X0, S.BY0, S.X1, S.BY1, '#8f8d84'); WM.furn(m, w.boxes, 'rgba(40,36,32,.7)'); for (const t of w.trees) m.disc(t.x, t.y, t.r + .5, '#2c4a30'); m.text('こちらのホーム', 80, 32, 14); m.text('向かいのホーム', 80, 39.5, 14); m.text('森', 60, 24, 15); WM.spawn(m, w, '着く場所（ベンチ）'); WM.uses(m, w, { l53bench: ['key', 'ベンチ（心が落ち着く）'], l53water: ['key', 'アーモンドウォーター'], l53bag: ['key', '置き忘れた荷物'] }); m.mark('exit', '電車の止まる所', S.STOP, 36); m.mark('exit', '現れる地下への階段 → Level 8η（場所は変わる）', w.stairs.x, w.stairs.y); if (WM_MADE('Level 17η')) m.mark('exit', '森の奥（止まらず走る）→ Level 17η', 52, 22); if (WM_MADE('Level → η')) m.mark('exit', '線路を右へ（走り続ける）→ Level → η', 94, 36); } },
  { id: 'level110', lv: 'level110', seed: 341, go: () => dev.level110(), t: 'The Elevator', fix: '形はいつも同じ。かごの中がすべて。', draw(w, m) {
    m.view(3.2, 2.8, 4.8, 4.8, 480); WM.walk(m, w, [206, 204, 194], [70, 72, 76]); const f = q => q && [q.x ?? q[0], q.y ?? q[1]]; WM.spawn(m, w, '乗った所'); const C = w.cabin, b = C.toLocal ? null : null; const pt = (lx, ly) => { let best = [9, 0, 0]; for (let y = 2.4; y < 5.6; y += .02) for (let x = 2.4; x < 5.6; x += .02) { const q = C.toLocal(x, y), d = Math.hypot(q[0] - lx, q[1] - ly); if (d < best[0]) best = [d, x, y]; } return [best[1], best[2]]; }; m.mark('key', '扉', ...pt(0, 0)); for (const s of w.sprites) m.mark('key', '鏡', s.x, s.y); } },
  { id: 'level254', lv: 'level254', seed: 254, go: () => dev.level254(), t: 'The Void Corridor（全体。上下左右の端は、反対側とつながっている）', fix: '廊下の並びは毎回変わる。明るい床ほど高い階、暗い床ほど低い階。細い縞は階段とスロープ。点線の所は、見ていない間にふさがったり開いたりする。空の見える扉は、いつもいちばん高い階に 2 つある。', draw(w, m) {
    const M = w.M, N = w.N; m.view(M, M, M + N, M + N); m.paint((x, y) => { const X = Math.floor(x), Y = Math.floor(y), i = Y * w.MW + X; if (w.map[i]) return [30, 31, 32]; const a = w.AX[i], z = l254Z(w, x, y), k = .62 + z / L254.RISE * .13, q = a && ((a & 1 ? x - X : y - Y) * (a > 2 ? 5 : 2) % 1) < .3 ? .72 : 1, c = w.zone[i] === 3 ? [170, 150, 118] : [172, 178, 184]; return c.map(v => v * k * q); });
    const g = m.g; g.setLineDash([3, 3]); for (const e of w.edges) if (!e.tree) for (const c of e.ends) m.frame(c % N + M + .1, (c / N | 0) + M + .1, c % N + M + .9, (c / N | 0) + M + .9, '#c99a4a', 1.5, [3, 3]); g.setLineDash([]);
    WM.spawn(m, w, '着く場所（例）'); for (const d of w.doors) if (d.t === F254.sky) m.mark('exit', '空の見える自動扉 → Level 256η', d.x + M, d.y + M); for (const r of w.rooms) m.mark('key', 'ロッカー室（食べ物・スーツ・書き置き）', (r.x0 + r.x1) / 2 + M, (r.y0 + r.y1) / 2 + M); } },
  { id: 'level256', lv: 'level256', seed: 351, go: () => dev.level256(), t: 'Infinite Sky Islands（着いた島のまわり・上から）', fix: '島は上下左右に果てなく続く。ひときわ大きな島に着くのは同じで、島の形と並びは毎回変わる。色の明るい島ほど高い。', draw(w, m) {
    const h = w.home, R = 260; m.view(h.x - R, h.y - R, h.x + R, h.y + R); m.paint((x, y) => { const n = 8 * Math.sin(x * .03 + Math.sin(y * .02) * 2); return [92 + n, 134 + n, 186 + n]; }); const Q = [...w.isl.values()].filter(o => o && o.R && Math.abs(o.x - h.x) < R + o.R && Math.abs(o.y - h.y) < R + o.R && o.z < h.z + 60).sort((a, b) => a.z - b.z);
    for (const o of Q) { const k = Math.max(.35, Math.min(1.15, .8 + (o.z - h.z) / 260)); if (o !== h && Math.hypot(o.x - h.x, o.y - h.y) < h.R * .7 && o.z > h.z) continue; if (!o.m) u256Bake(w, o); const E = o.E; m.g.save(); const c = document.createElement('canvas'), n = Math.max(4, Math.round(E * 2 * m.s)); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i / n * 2 - 1) * E, Y = (j / n * 2 - 1) * E, q = u256At(o, X, Y, 0); if (q > 1) continue; const l = (j * n + i) * 4; im.data[l] = 110 * k; im.data[l + 1] = 158 * k; im.data[l + 2] = 82 * k; im.data[l + 3] = 255; } g.putImageData(im, 0, 0); m.g.drawImage(c, m.X(o.x - E), m.Y(o.y - E)); m.g.restore(); }
    for (const t of h.trees) m.disc(t.x > 1e3 ? t.x : h.x + t.x, t.y > 1e3 ? t.y : h.y + t.y, 1.6, 'rgba(48,88,44,.9)'); WM.spawn(m, w, '着く場所'); WM.uses(m, w, { u256hatch: ['exit', 'ハッチ → The Backrooms Expansion City η'], u256soft: wmTry('Level 9η', '透けた地面'), u256box: ['key', '拠点の木箱（水・食べ物）'], u256bed: ['key', '拠点の寝床（朝まで休む）'] }); for (const o of Q) if (o.base && o !== h) m.mark('key', '別の島の拠点（灯台）', o.base.x, o.base.y); } },
  { id: 'level901n', lv: 'level901n', seed: 361, go: () => dev.level901n(1), t: 'The Books（フェーズ 1 の書庫）', fix: '部屋の並びはフェーズごとに作り直される。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [180, 146, 100], wall: [82, 60, 42], gain: 1.8 }); WM.spawn(m, w); WM.uses(m, w, { u901book: ['key', '本棚（1 冊選んで読む）'] }); if (w.posterAt) m.mark('key', 'ポスター（文字が読めるようになる）', w.posterAt.x + .5, w.posterAt.y + .5); } },
  { id: 'level901n5', lv: 'level901n', seed: 362, go: () => dev.level901n(5), t: 'The Books（フェーズ 5 の赤い部屋）', fix: '壁の裂け目がある部屋は毎回変わる。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [172, 70, 58], wall: [74, 30, 28], gain: 1.8 }); WM.spawn(m, w); const s = w.sprites.find(q => q.use === 'u901crack'); if (s) m.mark('exit', '壁の裂け目 → 読んだ本ごとの階層', s.x, s.y); } },
  { id: 'level1005', lv: 'level1005', seed: 371, go: () => dev.level1005(), t: 'Foxrooms', fix: '壁の並びとおもちゃ・絵本・黒い壁の場所は毎回変わる。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [104, 146, 206], wall: [48, 66, 112], boxes: false, cells: { 63: [8, 8, 12] } }); for (const k of w.toys) { const v = typeof k === 'number' ? [k % w.MW, k / w.MW | 0] : String(k).split(',').map(Number); m.rect(v[0] + .25, v[1] + .25, v[0] + .75, v[1] + .75, '#e0a848'); } WM.spawn(m, w); for (const b of w.blacks) m.mark('exit', '黒い壁 → The Void', b.x + .5, b.y + .5); for (const b of w.books) m.mark(b.s.portal ? 'exit' : 'key', b.s.portal ? '吸い込まれる絵本 → Level 11.111η' : '絵本', b.s.x, b.s.y); } },
  { id: 'level382', lv: 'level382', seed: 381, go: () => dev.level382(), t: 'Cheese Pudding（最初の一棟）', fix: '一棟（52×52 マス）が、扉を抜けるたびに別の棟へつながる。中庭・広間・休憩室・書庫・倉庫の場所は棟によって変わる。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); const Z = w.zones, COL = { garden: [122, 160, 96], hall: [214, 182, 120], rest: [206, 164, 140], lib: [172, 138, 100], store: [150, 144, 134] }, N = { garden: '中庭', hall: '広間', rest: '休憩室', lib: '書庫', store: '倉庫' }; WM.grid(m, w, { floor: [226, 208, 158], wall: [134, 104, 66], gain: 1.6, tint: (x, y) => { for (const k in Z) { const q = Z[k]; if (x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h) return COL[k]; } return null; } }); for (const k in Z) m.text(N[k] || k, Z[k].x + Z[k].w / 2, Z[k].y + Z[k].h / 2, 16); WM.spawn(m, w); WM.cells(m, w, { 85: ['key', '廊下の突き当たりの扉（別の棟へ）'], 195: ['exit', '大広間の西の壁の扉 → Level -1.5η'], 84: ['key', '客室（プリン・お茶・鞄）'] }); WM.uses(m, w, { cpcomp: ['key', '方位磁石'] }); } },
  { id: 'level3645', lv: 'level3645', seed: 451, go: () => dev.level3645(), t: 'Forest of Tranquility（一周ぶん）', fix: '96 マスで一周し、端は反対側へつながる。空き地・家・キャンプ・人工物の場所は同じで、小川の曲がり方と木の並びが変わる。', draw(w, m) {
    const P = N36.P, c = (x, y) => [WM.mod(x - N36.M, P), WM.mod(y - N36.M, P)]; m.view(0, 0, P, P); m.paint((x, y) => { const i = n36I(x, y), k = w.kind[i]; if (k === 4) return [74, 136, 158]; const s = k ? 1.05 : .74; return [w.rgb[i * 3] * s, w.rgb[i * 3 + 1] * s, w.rgb[i * 3 + 2] * s]; });
    for (const l of w.buck.values()) for (const [x, y, r] of l) m.disc(WM.mod(x, P), WM.mod(y, P), Math.max(.3, r * 2.2), 'rgba(34,54,28,.75)'); for (const b of w.all) { if (!b.solid || b.hidden || b.z0 > .9) continue; const [x, y] = c(b.x0, b.y0); m.rect(x, y, x + b.x1 - b.x0, y + b.y1 - b.y0, 'rgba(76,52,34,.95)'); }
    m.text('入植者の家', w.town.x, w.town.y - 8, 15); m.text('休暇のキャンプ', w.camp.x, w.camp.y - 5, 15); m.mark('spawn', '着く空き地', ...c(w.spawn.x, w.spawn.y)); for (const o of w.odd) m.mark('exit', '場ちがいな人工物 → The Backrooms Expansion City η', o.x, o.y); for (const q of w.petal) m.mark('exit', '花びらの浮く小川 → Level 393η', q.x, WM.mod(q.y, P));
    const T = { bed: 'ベッド（眠る）', tent: 'テント（眠る）', lie: '寝転べる所（月が見える）', well: '井戸', tripod: '三脚' }; for (const s of w.sprites) if (T[s.o]) m.mark('key', T[s.o], ...c(s.x, s.y)); } },
  // 拡張都市 η：地上と裏都市は区画の種類で塗り、屋内はマス目で描く
  { id: 'expcity', lv: 'expcity', seed: 461, go: () => dev.expcity('top'), t: 'The Backrooms Expansion City η（地上・中央の交差点のまわり）', fix: '交差点の角の店と入口の場所は、いつも同じ。ほかの建物の並びは毎回変わる。', draw(w, m) {
    m.view(900, 836, 1160, 1146, 900); WM.town(m, w, [58, 60, 70]); m.line(CN_PATH, 'rgba(236,150,64,.8)', 11); m.text('高架の道', 1040, 1117, 17); m.text('川', 1100, w.cn.riv(1100), 17); m.text('中央の交差点', 1024, 1024, 15); m.mark('spawn', '地下街から上がった所', 1035, 1020.4); m.mark('key', '展望台のある高い建物', w.cn.tower.x, w.cn.tower.y); m.mark('key', '川沿いの停留所', w.spawns.river.x, w.spawns.river.y); } },
  { id: 'expcity-cross', lv: 'expcity', seed: 461, go: () => dev.expcity('top'), t: 'The Backrooms Expansion City η（中央の交差点の拡大）', fix: '店と入口の場所は、いつも同じ。', draw(w, m) {
    m.view(985, 1004, 1067, 1044, 1100); WM.town(m, w, [58, 60, 70]);
    const N = { deck: ['key', '展望台への昇降機'], mall: ['key', '地下街への階段'], net: ['key', '文書の端末'], koban: ['key', '交番'], shop: ['key', 'よろず屋（水・食べ物）'], mansion: wmTry('Level 375η', 'みどり荘（まれ）', 'みどり荘（休憩）'), metro: ['key', '地下鉄への階段'], tokyo: wmTry('Level 386η', '「東京メトロ・都営地下鉄」'), cafe: ['key', '喫茶（休憩）'], civic: ['key', '市役所（第三層へ）'], sushi: wmTry('Level 696η', '「鮨」'), bath: ['key', '銭湯（休憩）'] }; for (const s of w.spots) if (N[s.k]) m.mark(N[s.k][0], N[s.k][1], s.x, s.y); const b = w.sprites.find(s => s.use === 'cnbus'); if (b) m.mark('key', 'バス停', b.x, b.y); } },
  { id: 'expcity-mall', lv: 'expcity', seed: 462, go: () => dev.expcity('mall'), t: 'The Backrooms Expansion City η（地下街 第一層）', fix: '形はいつも同じ。', draw(w, m) {
    WM.cnRoom(m, w, { up: ['key', '地上への階段'], l11: ['exit', '東の通路 → Level 11'], lift: ['key', '昇降機'], hatch: ['spawn', '地下シェルターのはしご（Level 256η から着く所）'], food: ['key', '第二層への階段'], fountain: ['key', '噴水'], coffee: ['key', '喫茶（休憩）'], bento: ['key', '弁当（食べ物）'], net: ['key', '文書の端末'], lost: ['key', '迷子の子'] }); } },
  { id: 'expcity-food', lv: 'expcity', seed: 463, go: () => dev.expcity('food'), t: 'The Backrooms Expansion City η（地下街 第二層・食料品売り場）', fix: '形はいつも同じ。三つの階を、上から順に並べて描いた。', draw(w, m) {
    WM.cnRoom(m, w, { mall: ['key', '第一層への階段'], civic: ['key', '第三層への階段'], warp: ['key', '上下の階への階段'], taste: ['key', '試食'], lift: ['key', '昇降機'] }); } },
  { id: 'expcity-civic', lv: 'expcity', seed: 464, go: () => dev.expcity('civic'), t: 'The Backrooms Expansion City η（地下街 第三層）', fix: '形はいつも同じ。', draw(w, m) {
    WM.cnRoom(m, w, { food2: ['key', '第二層への階段'], lift: ['key', '昇降機'], balls: ['key', '遊び場（迷子の子の親がいる）'], office: ['key', '市役所の窓口'], net: ['key', '文書の端末'], bed: ['key', '病院のベッド（休憩）'], car: wmTry('Level 545η', '駐車場の車（まれ）', '駐車場の車（休憩）'), train: ['exit', '地下鉄 → Level 3645η'], route: ['key', '路線図'] }); } },
  { id: 'expcity-ura', lv: 'expcity', seed: 465, go: () => dev.expcity('ura'), t: 'The Backrooms Expansion City η（裏都市）', fix: '中央の入口の場所はいつも同じ。', draw(w, m) {
    m.view(196, 196, 326, 326, 900); WM.town(m, w, [150, 146, 134]); const N = { uralift: ['spawn', '昇降機（着く所）'], urahosp: ['key', '診療所（第三層の病院へ）'], urafood: ['key', '食品生成工場（食べ物）'], urahome: ['key', '集会所'] }; for (const s of w.spots) if (N[s.k]) m.mark(N[s.k][0], N[s.k][1], s.x, s.y); } },
  { id: 'expcity-lab', lv: 'expcity', seed: 466, go: () => dev.expcity('lab'), t: 'The Backrooms Expansion City η（亜階層 1・白い研究施設）', fix: '白い廊下は、端まで歩くと反対側へつながる。', draw(w, m) {
    WM.cnRoom(m, w, { lift: ['key', '昇降機'], net: ['key', '文書の端末'], wc: ['key', '化粧室'], bed: ['key', '診療所のベッド（休憩）'], collider: ['key', '加速器の窓'], reactor: ['key', '原子炉の窓'] }); } },
  { id: 'expcity-airport', lv: 'expcity', seed: 467, go: () => dev.expcity('airport'), t: 'The Backrooms Expansion City η（空港）', fix: '形はいつも同じ。', draw(w, m) {
    WM.cnRoom(m, w, { bus: ['key', '街行きのバス'], lift: ['key', '昇降機'], flights: ['exit', '出発の案内板 → The Frontrooms'], tour: ['key', '遊覧飛行'], planes: ['key', '飛行機の見える窓'] }); } },
  { id: 'level22n', lv: 'level22n', seed: 391, go: () => dev.level22n(), t: 'The Familiar Amusement Park（一周ぶん）', fix: '乗り物・広場・水たまりの場所はほぼ決まっている。端は反対側へつながる。', draw(w, m) {
    const P = PK.P, K = PK.K; m.view(P, P, P * 2, P * 2, 1100); m.paint((x, y) => { const k = ((y * K) & 1023) << 10 | ((x * K) & 1023), t = w.pav[k] / 255, n = 7 * Math.sin(x * .8) * Math.cos(y * .7), s = 1 - (w.shd[k] || 0) / 700; return [(86 + n + 96 * t) * s, (116 + n + 62 * t) * s, (74 + n + 92 * t) * s]; }); for (const t of w.trees) m.disc(t.x, t.y, 1.1, 'rgba(50,82,48,.85)'); m.line(w.trk.p.map(p => [p[0], p[1]]).filter((_, i) => i % 4 === 0), '#e8e2d4', .5);
    const C = { plain: '#f0ead8', blue: '#5a90e0', green: '#5ab46a', yellow: '#ecc840', red: '#d84a44', purple: '#a468d8' }, T = { plain: ['key', '大きな観覧車'], blue: ['danger', '青い観覧車（数字が読めなくなる）'], green: ['danger', '緑の観覧車（120 秒以内に時計を見る）'], yellow: wmTry('Level Fun', '黄色い観覧車', '黄色い観覧車'), red: ['danger', '赤い観覧車（視界に血がにじむ）'], purple: wmTry('Level 512063η', '紫の観覧車（花を摘む）', '紫の観覧車') }; for (const q of w.wheels) { m.ring(q.x, q.y, q.R * .55, C[q.kind], 5); m.mark(T[q.kind][0], T[q.kind][1], q.x, q.y); } for (const q of w.puds) { m.disc(q.x, q.y, q.r, '#a8201c'); m.mark('exit', '赤い水たまり → Level 37', q.x, q.y); } WM.spawn(m, w, '着く場所'); WM.uses(m, w, { pkclock: ['key', '広場の時計'], pkcoaster: wmTry('Level 200η', 'コースター乗り場（乗り続ける）', 'コースター乗り場') }); m.text('メリーゴーラウンド', w.horse.x, w.horse.y, 14); } },
  { id: 'level3008n', lv: 'level3008n', seed: 401, go: () => dev.level3008n(), t: 'The Home Center（くり返しの一区画）', fix: '80×80 マスごとにくり返す。北に倉庫、南に売場があるのは同じ。売場の並び・基地・出口の場所は毎回変わる。', draw(w, m) {
    const P = 80, M = L3N.M, c = (x, y) => [WM.mod(x - M, P), WM.mod(y - M, P)]; m.view(0, 0, P, P, 1100); m.rect(0, 0, P, L3N.WY, '#8c8a82'); m.rect(0, L3N.WY, P, P, '#c8bea6'); const Z = { food: ['フードコート', '#d8b070'], rest: ['レストラン', '#d09a78'], core: ['案内所', '#a8bcc8'], core2: ['案内所', '#a8bcc8'], portal: ['かがみ売場', '#b8a8d8'], goods: ['小物売場', '#bcc8a0'], elec: ['家電売場', '#a0b4c4'], base: ['人の基地', '#e0c050'] }; for (const z of w.zones) if (Z[z.kind]) m.rect(z.x - 4.4, z.y - 4.4, z.x + 4.4, z.y + 4.4, Z[z.kind][1]);
    for (const b of w.all) { if (!b.solid || b.z0 > .9 || b.x1 - b.x0 > 60) continue; const [x, y] = c(b.x0, b.y0); m.rect(x, y, x + b.x1 - b.x0, y + b.y1 - b.y0, 'rgba(64,50,38,.75)'); } for (const z of w.zones) if (Z[z.kind] && !/core/.test(z.kind)) m.text(Z[z.kind][0], z.x, z.y + 3.6, 13); m.text('倉庫', 40, 2, 16);
    m.mark('spawn', '着く場所', ...c(w.spawn.x, w.spawn.y)); const N = { front: '「出口」の自動ドア', marble: '大理石の通路', back: '裏口', wood: '木の扉', yellow: '黄色い壁紙の通路', conc: 'コンクリートの通路', portal: '光る枠', white: '白いドア', box: '段ボールの空洞', train: '「電車はこちら」の扉' }; const seen = new Set(); for (const s of w.sprites) if (s.ex && N[s.ex]) { const e = L3N_EXITS[s.ex]; m.mark(wmKind(e.to), `${N[s.ex]} → ${wmTo(e.to)}`, ...c(s.x, s.y)); } for (const s of w.sprites) if (s.use === 'l3tel') m.mark('exit', 'クッキーの包みと電話 → Level 107η', ...c(s.x, s.y)); for (const b of w.bases) m.mark('key', '人の基地（夜も安全）', ...c(b.x, b.y)); } },
  { id: 'void', lv: 'void', seed: 411, wait: 1200, go: () => dev.thevoid(), t: 'The Void', fix: '壁も床も、目印になる物も無い。どこまで行っても同じなので、描ける物が無いことを、そのまま図にした。', draw(w, m) {
    m.view(1990, 1994, 2010, 2006, 900); m.g.fillStyle = '#000'; m.g.fillRect(0, 0, m.w, m.h); for (let r = 1; r < 14; r += 1.5) m.ring(2000, 2000, r, `rgba(120,120,130,${.22 / r})`, 1); m.mark('spawn', '落ちてきた所', 2000, 2000); } },
  { id: 'level336', lv: 'level336', seed: 421, go: () => dev.level336('park'), t: '夜の公園と町', fix: '道と公園の並びはいつも同じ。家の種類と、落ちている物の場所が変わる。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH, 1100); WM.grid(m, w, { floor: [92, 94, 100], wall: [40, 42, 48], dark: true, boxes: false, tint: (x, y) => Z6.PARK.some(([i, j]) => x >= Z6.COL[i][0] && x <= Z6.COL[i][1] && y >= Z6.ROW[j][0] && y <= Z6.ROW[j][1]) ? [66, 92, 64] : null }); WM.furn(m, w.base || w.boxes, 'rgba(158,146,124,.8)'); for (const l of w.lamps) m.disc(l[0], l[1], 1.8, 'rgba(255,220,140,.28)');
    WM.spawn(m, w, '着く公園'); WM.uses(m, w, { z6door: ['exit', '「258258」の扉 → Level ZH 338 か Level 13'], z6kiosk: ['exit', '閉まった売店 → Level ZH 338'], z6farm: ['key', '農地への道'], z6mount: ['key', '3 号山への道'], z6out: wmTry('Level ZH 336.1', '町の出口'), z6vend: ['key', '自動販売機（3 回まで）'], z6clock: ['key', '時計'], z6fount: ['key', '噴水'] }); } },
  { id: 'level336f', lv: 'level336', seed: 421, go: () => dev.level336('farm'), t: '農地', fix: '道と小屋の場所はいつも同じ。', draw(w, m) {
    m.view(0, 0, Math.min(w.MW, 170), w.MH, 1100); WM.grid(m, w, { floor: [96, 92, 64], wall: [44, 46, 40], dark: true, boxes: false }); WM.furn(m, w.base || w.boxes, 'rgba(160,140,104,.85)'); WM.spawn(m, w, '町から来た所'); WM.auto336(m, w); } },
  { id: 'level336m', lv: 'level336', seed: 421, go: () => dev.level336('mount'), t: '3 号山', fix: '山道の形はいつも同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH, 700); WM.vale(m, w, 1.6); const q = []; for (let y = 110; y >= 16; y -= 1) q.push([z6Px(y), y]); m.line(q, 'rgba(230,214,170,.5)', .8); WM.furn(m, w.base || w.boxes, 'rgba(180,170,150,.8)'); WM.spawn(m, w, 'ふもと（町から来た所）'); WM.auto336(m, w); } },
  { id: 'level338', lv: 'level338', seed: 431, go: () => dev.level338('mall'), t: '売場（着いた階）', fix: '円形の売場と、東西南北の区の並びは、どの階も同じ。商品と傷み方が、階ごとに変わる。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w, { floor: [186, 190, 186], wall: [78, 84, 88], gain: 1.6 }); for (const q of w.items) m.disc(q.x, q.y, Math.min(.5, q.r * .3), 'rgba(80,70,60,.5)'); for (const [t, x, y] of [['食品区', 30.5, 47], ['日用品区', 30.5, 10], ['歴史区', 51, 23], ['化学区（封鎖）', 9.5, 34], ['エスカレーター', 30.5, 35.5]]) m.text(t, x, y, 15); WM.spawn(m, w); WM.cells(m, w, { 75: ['exit', '通気口 → Level 28'], 76: wmTry('Level 17', '水につかった通気口'), 77: ['danger', '入口の自動ドア（開かない）'], 82: ['key', '壁に埋まったカート → 壊れた部屋'], 87: ['exit', '「11111」の扉 → Level ZH 336'], 78: ['key', '白い扉 → 白い駅'] }); WM.uses(m, w, { zhcoat: ['key', '防寒着'], zhrest: ['key', '長椅子（暖まる）'], zhtry: ['danger', '試食（食べない）'], zhup: ['key', '上りのエスカレーター'], zhdown: ['key', '下りのエスカレーター'], zhfood: ['key', '食べ物の棚'], zhwater: ['key', '飲み物の棚'], zhdaily: ['key', 'カイロ・日用品の棚'] }); } },
  { id: 'level338s', lv: 'level338', seed: 431, go: () => dev.level338('station'), t: '白い駅（上：左半分、下：右半分）', fix: '長い一本のホーム。左の端は真っ暗、右の端に階段が並ぶ。', draw(w, m) {
    const H = w.MW / 2; m.view(0, 0, H, w.MH * 2 + 2, 1100); [0, H].forEach((a, i) => { const oy = i * (w.MH + 2), s = new WM.Sheet().view(a, 0, a + H, w.MH, m.w); WM.grid(s, w, { floor: [214, 218, 218], wall: [98, 104, 108], gain: 1.4 }); m.g.drawImage(s.c, 0, m.Y(oy)); const at = (k, t, x, y) => { if (x >= a && x < a + H) m.mark(k, t, x - a, y + oy); }; at('spawn', '着く場所（例）', w.spawn.x, w.spawn.y); at('exit', '暗いほうへ歩き続ける → Level ZH 336', Math.max(3, w.spawn.x - ZH.END), w.spawn.y); w.map.forEach((v, j) => { const q = { 80: '下りの階段 → 緑のベッドの部屋', 81: '上りの階段', 78: '白い扉' }[v]; if (q) at('key', q, j % w.MW + .5, (j / w.MW | 0) + .5); }); }); } },
];

// Level 17：1 枚の地図に 5 つの場所が並んでいるので、範囲を決めて切り出す
WM.ship = (m, w, r) => {
  m.view(...r); const F = [[150, 176, 200], [120, 158, 140], [166, 168, 166], [150, 146, 140], [158, 150, 128]][{ 0: r[1] ? 1 : 0, 61: 2, 59: r[1] ? 4 : 3 }[r[0]]]; WM.grid(m, w, { floor: F, wall: [88, 92, 92], gain: 1.6 }); if (r[1] === 0 && r[0] === 0) m.rect(42, 18, 58, 19, 'rgba(40,96,130,.5)');
  // 置いてある物は、上を向いた面だけを真上から塗る（天井近くの管と、床の模様は除く）
  for (const p of w.parts) for (const q of p.q) { const P = q.P, z = P[2]; if (z < .1 || (z > .85 && r[0] !== 59) || [5, 8, 11].some(i => Math.abs(P[i] - z) > .01)) continue; m.g.fillStyle = 'rgba(58,56,50,.5)'; m.g.beginPath(); for (let i = 0; i < 12; i += 3) m.g[i ? 'lineTo' : 'moveTo'](m.X(P[i]), m.Y(P[i + 1])); m.g.fill(); }
  WM.spawn(m, w); const S = { upper: '階段 → 上階', main: '階段 → 客室の廊下', hold: '階段 → 船倉', mainB: '階段 → 客室の廊下', bridge: '階段 → 船橋', upperB: '階段 → 上階', engine: '階段 → 機関室', holdB: '階段 → 船倉' };
  for (const s of w.sprites) if (s.use === 'l17stair') m.mark('key', S[s.to], s.x, s.y); const E = { russ: 'ロシア語の扉 → Level 245', sea: '外への扉 → Level 7' }; for (const [i, k] of w.ex) if (E[k]) m.mark('exit', E[k], i % w.MW + .5, (i / w.MW | 0) + .5);
  m.mark('exit', '水につかった廊下（30 秒ほど）→ Level 7', 50, 18.5); for (const q of w.rooms) m.mark('key', '開く客室（水・モスゼリー・ベッド）', q.r.dx + .5, q.r.dy + .5); for (const l of w.lights) m.mark('danger', '白い光（浴び続けない）', l.x, l.y);
  WM.uses(m, w, { l17pipe: ['exit', '揺らいで見える管 → Level 2'], l17win: ['key', '窓に似たもの（害はない）'], l17wheel: ['key', '舵'], l17ecdis: ['key', '電子海図'], l17chair: ['key', '船長の椅子'], l17radio: ['key', '無線機'], l17bottle: ['key', 'アーモンドウォーター'], l17srv: ['key', '黒い箱'], l17map: ['key', '壁の地図'], l17cargo: ['key', '積み荷'], l17water: ['key', '浄水器（飲める）'], l17mach: ['danger', '機械（さわらない）'] });
};
// Level ZH 336 の農地と山：調べられる物に名前を付ける
WM.auto336 = (m, w) => { const T = { z6back: ['key', '町へ戻る道'], z6down: ['key', '山を下りる道'], z6item: ['key', '落ちている物'], z6vend: ['key', '自動販売機'], z6shack: ['key', '鉄板の小屋（缶詰）'], z6tractor: ['key', 'トラクター'], z6scare: ['key', 'かかし'], z6snow: ['danger', '雪（おなかを壊す）'], z6sun: ['exit', '後日星（歩いていく）→ The Void'], z6fall: ['exit', '透けて見える岩 → Level 0'], z6bed: wmTry('Level ZH 337', '床星') }; WM.left = [...new Set(w.sprites.filter(s => s.use && !T[s.use]).map(s => s.use))]; WM.uses(m, w, T); };

// ============================================================
//  書き出し
// ============================================================
const WMRUN = {
  wait: ms => new Promise(r => setTimeout(r, ms)),
  // 1 枚描く。乱数を種で固定するので、同じ版のゲームなら、いつも同じ図になる
  async one(M) {
    const rand = Math.random; let w; const R = mulberry32(M.seed);
    try { Math.random = R; if (scene !== 'level12') { dev.level12(); } forcedSeed = M.seed; M.go(); if (M.enter) M.enter(); } finally { Math.random = rand; }
    await this.wait(M.wait || 350); w = world; const m = new WM.Sheet(); M.draw(w, m); m.scene = scene; return m;
  },
  async all(ids) {
    const out = {}, log = []; let old = {}; try { old = JSON.parse((await (await fetch('/wiki/maps/maps.js')).text()).replace(/^[^{]*/, '').replace(/;\s*$/, '')); } catch (e) { /* はじめて */ }
    for (const M of MAPS) {
      if (ids && !ids.includes(M.id)) { if (old[M.id]) out[M.id] = old[M.id]; continue; }
      try {
        const m = await this.one(M), b = await new Promise(r => m.c.toBlob(r, 'image/webp', .82)); await fetch('/__save/' + M.id + '.webp', { method: 'POST', body: b });
        const ord = { spawn: 0, exit: 1, none: 2, key: 3, danger: 4 }; m.items.sort((a, c) => ord[a.k] - ord[c.k]);
        out[M.id] = { lv: M.lv, t: M.t, w: m.w, h: m.h, fix: M.fix, items: m.items.map(q => ({ k: q.k, t: q.t, p: q.p.map(p => [p[0], p[1]]) })) }; log.push(`${M.id} ${m.w}x${m.h} ${(b.size / 1024).toFixed(0)}KB 目印${m.items.length}`);
      } catch (e) { log.push(`${M.id} 失敗：${e.message}`); if (old[M.id]) out[M.id] = old[M.id]; }
      const el = document.getElementById('wmlog'); if (el) el.textContent = log.join('\n');
    }
    const js = '// 地図の一覧。tools/wiki-maps.mjs が書き出したもの（手で直さない）\nwindow.WIKI_MAPS = {\n' + Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n};\n';
    await fetch('/__save/maps.js', { method: 'POST', body: js }); return log;
  },
};
addEventListener('load', () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9999;background:#000c;color:#fff;font:12px monospace;padding:8px;max-height:90vh;overflow:auto;white-space:pre'; d.innerHTML = '<button id="wmgo">全部書き出す</button><div id="wmlog"></div>'; document.body.append(d); d.querySelector('#wmgo').onclick = () => WMRUN.all(); });
