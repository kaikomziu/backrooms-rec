// ---------- __NAME__（__JA__）の地形 ----------
// tools/new-level.mjs が作ったひな形。まず「地図」の文字を描き変え、次に家具（BOX）を足していく
// 地図の文字：# 壁 / . 床 / * 天井の明かりが点いている床 / x 明かりが切れている床 / S 着く場所 / E 出口の扉がある床（すぐ隣に壁が要る） / N 書き置きのある机
const __UP___MAP = [
  '#############',
  '#..*..#..*..#',
  '#.....#.....#',
  '#.....#..N..#',
  '#..*..#..*..#',
  '#...........#',
  '####.####.###',
  '#..*....x...#',
  '#.S.........#',
  '#..*....*..E#',
  '#############',
];

// 絵を 1 枚作る（128×128）。draw には canvas の 2D コンテキストが渡る。左右は見たまま
function __PRE__Pic(draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = TS;
  const g = cv.getContext('2d', { willReadFrequently: true }); draw(g);
  const d = g.getImageData(0, 0, TS, TS).data, n = TS * TS, t = { r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n) };
  for (let i = 0; i < n; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; }
  return t;
}
// この階層の絵。はじめて入ったときに 1 回だけ作る
let __PRE__TexMemo = null;
function __PRE__Tex() {
  if (__PRE__TexMemo) return __PRE__TexMemo;
  const n1 = makeFbm(6), n2 = makeFbm(6), rough = () => (rnd() - .5) * 8;
  // makeTex((x, y) => [赤, 緑, 青])。x・y は 0〜127、色は 0〜255。y = 127 が床の側
  const wall = withMip(makeTex((x, y) => { const v = n1(x, y) * 5 + rough() - (x % 32 === 0 ? 14 : 0); return y > 114 ? [84 + v, 78 + v, 70 + v] : [168 + v, 172 + v, 160 + v]; }));
  const floor = withMip(makeTex((x, y) => { const v = n2(x, y) * 6 + rough() - (x % 64 === 0 || y % 64 === 0 ? 26 : 0); return [120 + v, 116 + v, 108 + v]; }));
  const ceil = withMip(makeTex((x, y) => { const v = rough() - (x % 64 === 0 || y % 64 === 0 ? 30 : 0); return [186 + v, 186 + v, 178 + v]; }));
  const lamp = on => withMip(makeTex((x, y) => { const e = x > 20 && x < 108 && y > 44 && y < 84; return e ? (on ? [255, 252, 236] : [92, 92, 88]) : [186, 186, 178]; }));
  const door = __PRE__Pic(g => {
    g.fillStyle = '#93a89a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#56665c'; g.lineWidth = 5; g.strokeRect(3, 3, 122, 122); g.strokeRect(24, 40, 80, 74);
    g.fillStyle = '#e8e4d2'; g.fillRect(34, 12, 60, 20); g.fillStyle = '#23302a'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.fillText('EXIT', 64, 28);
    g.fillStyle = '#d8c070'; g.fillRect(108, 66, 8, 12);
  });
  return __PRE__TexMemo = { wall, floor, ceil, on: lamp(true), off: lamp(false), door };
}

function build__CAP__(seed) {
  const R = mulberry32(seed), T = __PRE__Tex();            // R()：0〜1 の乱数。地形には Math.random() を使わない（仲間と形がずれる）
  const rows = __UP___MAP, MW = rows[0].length, MH = rows.length, at = (x, y) => (rows[y] || '')[x] || '#';
  const map = new Uint8Array(MW * MH), find = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = at(x, y); map[y * MW + x] = c === '#' ? T_WALL : 0; if (/[A-Z]/.test(c)) find.push({ c, x, y }); }
  const w = createWorld({
    name: '__ID__', MW, MH, map, rand: R, LR: 6, eye: .5,
    fogK: .05, fog: [16, 18, 16],                           // 遠くの沈み方（大きいほど近くで見えなくなる）と、その色
    ambient: .42, lightRadius: 5, lightPower: 1,            // 明かりの無い所の明るさ / 明かりの届くマス数 / 明かりの強さ
    tex: { walls: [T.wall, T.wall, T.wall], floor: T.floor, floors: [T.floor], ceil: [T.ceil, T.ceil], light: T.on, deadLight: T.off, doors: {} },
    panelFn: (x, y) => at(x, y) === '*' ? 2 : at(x, y) === 'x' ? 1 : 0,
  });
  w.boxes = []; w.sprites = []; w.exits = []; w.spawn = { x: 1.5, y: 1.5, a: 0 };

  // 立体の箱。x・y はマス（1 マス = 3 m）、z は高さ（床 0・天井 1）、col は [赤, 緑, 青]
  const BOX = (x0, y0, x1, y1, z0, z1, col, o) => w.boxes.push({ x0, y0, x1, y1, z0, z1, col, ...o });
  // Three.js の BoxGeometry と同じ書き方の箱。長さはメートル、x・y・z は箱の中心（y が高さ）。ox・oy は、原点にするマスの場所
  const BOX3 = (ox, oy) => (w, h, d, x, y, z, col, o) => BOX(ox + (x - w / 2) / 3, oy + (z - d / 2) / 3, ox + (x + w / 2) / 3, oy + (z + d / 2) / 3, (y - h / 2) / 3, (y + h / 2) / 3, col, o);
  // 触れる所。目に見える物は BOX などで別に置く。use は SPRITE_LABEL・SPRITE_USE の名前
  const USE = (x, y, use, o) => w.sprites.push({ x, y, w: .3, h: .3, r: 0, hidden: true, tex: l61Smoke[0], use, ...o });

  // 机（天板と脚 4 本）
  const desk = (x, y) => {
    BOX(x - .3, y - .15, x + .3, y + .15, .23, .25, [128, 92, 60], { solid: true });
    for (const [a, b] of [[-.28, -.13], [.25, -.13], [-.28, .1], [.25, .1]]) BOX(x + a, y + b, x + a + .03, y + b + .03, 0, .23, [84, 60, 40]);
  };

  for (const { c, x, y } of find) {
    const X = x + .5, Y = y + .5;
    if (c === 'S') w.spawn = { x: X, y: Y, a: 0 };          // a：向き。0 = 右（東）・Math.PI/2 = 下（南）・Math.PI = 左（西）・-Math.PI/2 = 上（北）
    if (c === 'N') { desk(X, Y); BOX(X - .06, Y - .05, X + .06, Y + .05, .25, .255, [226, 220, 200]); USE(X, Y, '__ID___note'); }
    if (c === 'E') {                                        // 隣の壁に、厚みのある扉を付ける
      const d = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => at(x + a, y + b) === '#'); if (!d) continue;
      const [a, b] = d, px = X + a * .48, py = Y + b * .48, hx = a ? .02 : .17, hy = b ? .02 : .17;
      BOX(px - hx, py - hy, px + hx, py + hy, 0, .72, null, { tex: T.door, fit: true });
      USE(X + a * .4, Y + b * .4, '__ID___exit'); w.exits.push({ x: X + a * .4, y: Y + b * .4 });
    }
  }

  // ---- ここから下に、家具や小物を足す ----
  // 例：北の壁ぎわの書類棚（幅 0.9 m・高さ 1.8 m・奥行き 0.45 m）
  {
    const b = BOX3(2.5, 1.1);
    b(.9, 1.8, .45, 0, .9, 0, [112, 120, 118], { solid: true });
    for (let k = 0; k < 4; k++) { b(.8, .38, .02, 0, .27 + k * .42, .235, [140, 148, 144]); b(.18, .03, .03, 0, .34 + k * .42, .25, [60, 62, 60]); }
  }
  // 例：Three.js で作って書き出したモデルを置く → objPut(w, 'models/__ID__/chair.obj', { x: 4.5, y: 8.5, a: 90, solid: true });

  return w;
}
