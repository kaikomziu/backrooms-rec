// ---------- The Hub のマップ ----------
// ・x 方向にどこまでも続く、分厚いコンクリートのトンネル（幅 3 マス）
// ・北の壁（y=0）に番号つきの茶色い扉。0 が中心、±1 は 2 マス先、以降 3 倍ずつ遠くなる（±6 まで）
// ・両側の壁に、こちらからは開けられない黒い扉がランダムに並ぶ
// ・南側には 40 マスごとに避難所（物資が置かれた小部屋）がある
// ・中心から 500 マスより外は 40 マス周期の繰り返し。600 マスを越えたら 40 マス戻す（hub.js）ことで、
//   トンネルが終わりなく続いているように見せる
// トップレベルの名前はほかの作業者と衝突しないよう、すべて hub / HUB で始める

const HUB_P = 40;          // 繰り返しの周期（マス）
const HUB_NEAR = 500;      // これより中心に近い所は一点もの（番号の扉・ランダムな黒い扉）
const HUB_WRAP = 600;      // これより外へ出たら HUB_P だけ戻す
const HUB_HALF = 690;      // 中心から端の壁まで
const HUB_DOOR_OFFS = [0, 2, 6, 18, 54, 162, 486];   // 番号 0〜6 の扉の、中心からの距離

// ---------- テクスチャ ----------
const HUB_TEX = (() => {
  // 0〜1 の決まった乱数（座標から）
  const hash = (a, b) => {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // canvas に描いたものを、左右反転した RGBA 配列にする
  // （このレイキャスターは壁の絵を左右反転して貼るので、文字は先に反転しておく）
  function canvasRGBA(draw) {
    const c = document.createElement('canvas'); c.width = c.height = TS;
    const g = c.getContext('2d');
    g.translate(TS, 0); g.scale(-1, 1);
    draw(g);
    return g.getImageData(0, 0, TS, TS).data;
  }

  // 重厚なコンクリート壁（0:普通 1:水の筋 2:ひびと補修跡）
  function wall(kind) {
    const fb = makeFbm(6), fb2 = makeFbm(4), fb3 = makeFbm(5);
    return makeTex((x, y) => {
      let v = fb(x, y) * 5 + (rnd() - .5) * 9;
      if (x < 2) v -= 16 - x * 5;                                   // 打ち継ぎ（縦）
      if (y === 62 || y === 63) v -= 10;                            // 打ち継ぎ（横）
      if (Math.hypot((x % 64) - 32, (y % 62) - 40) < 1.8) v -= 30;  // セパ穴
      let r = 146 + v, g = 143 + v, b = 135 + v;
      if (kind === 1) {
        const s = Math.max(0, fb2(x, 0) * .9 - .3) * Math.max(0, 1 - y / (100 + fb2(x, y) * 20));
        r -= s * 50; g -= s * 44; b -= s * 40;
      }
      if (kind === 2) {
        const n = fb2(x, y);
        if (Math.abs(n - .2) < .018 && y > 30) v -= 40, r -= 40, g -= 40, b -= 40;   // ひび
        if (x > 70 && x < 104 && y > 34 && y < 58) { r += 10; g += 9; b += 4; }        // モルタルの補修跡
      }
      // 電線管（壁沿いに途切れず続く）と、その金具
      if (y >= 16 && y <= 21) {
        const s = [.55, .82, 1, .95, .72, .5][y - 16];
        if (x % 64 >= 30 && x % 64 <= 33) return [70 * s + 20, 70 * s + 20, 68 * s + 20];
        return [118 * s + v * .2, 116 * s + v * .2, 110 * s + v * .2];
      }
      if (y === 22) { r *= .75; g *= .75; b *= .75; }               // 管の影
      // 下半分：はげかけた灰緑の塗装と、黄色い線
      if (y >= 84) {
        const worn = fb3(x, y) > .55;
        if (y <= 86) { if (!worn) return [176 + v * .4, 158 + v * .4, 84 + v * .3]; }
        else if (!worn) { r = 86 + v * .5; g = 96 + v * .5; b = 88 + v * .5; }
      }
      if (y >= 122) { const k = .7 + (127 - y) * .05; r *= k; g *= k; b *= k; }      // 床際の黒ずみ
      return [r, g, b];
    });
  }
  const wallRaw = [wall(0), wall(1), wall(2)];
  const walls = wallRaw.map(withMip);

  // 床：打ちっぱなしのコンクリート（0:普通 1:油染み 2:避難所のリノリウム）
  function floor(kind) {
    const fb = makeFbm(6), fb2 = makeFbm(3);
    return blurTex(makeTex((x, y) => {
      if (kind === 2) {
        if (x % 32 === 0 || y % 32 === 0) return [96, 102, 96];
        const chk = ((x >> 5) + (y >> 5)) & 1, v = (rnd() - .5) * 8 + fb(x, y) * 3;
        return chk ? [150 + v, 156 + v, 146 + v] : [128 + v, 136 + v, 128 + v];
      }
      const n = fb(x, y);
      let v = n * 6 + (rnd() - .5) * 13;
      if (x < 2 || y < 2) v -= 18;                                   // 目地（1マスごと）
      if (Math.abs(n) < .02) v -= 20;                                // ひび
      let r = 104 + v, g = 102 + v, b = 97 + v;
      if (kind === 1) {
        const p = fb2(x, y);
        if (p > .3) { const k = Math.min(1, (p - .3) * 3) * .45; r *= 1 - k; g *= 1 - k; b *= 1 - k * .9; }
      }
      return [r, g, b];
    }), 1);
  }
  const floors = [withMip(floor(0)), withMip(floor(1)), withMip(floor(2))];

  // 天井（0:トンネル 1:避難所）
  const ceilRaw = makeTex((x, y) => {
    let v = (rnd() - .5) * 8 + (y % 16 === 0 ? -6 : 0);             // 型枠の板の跡
    if (x < 3) v -= 14;
    return [84 + v, 83 + v, 79 + v];
  });
  const shelterCeil = makeTex((x, y) => {
    const v = (rnd() - .5) * 6 - (x < 2 || y < 2 ? 12 : 0);
    return [176 + v, 174 + v, 166 + v];
  });
  const ceils = [withMip(ceilRaw), withMip(shelterCeil)];

  // 天井の照明（金網つきの防水灯）
  function lamp(on) {
    return withMip(paintOver(ceilRaw, (x, y) => {
      if (x < 22 || x > 105 || y < 50 || y > 77) return null;
      if (x < 26 || x > 101 || y < 54 || y > 73) return [58, 58, 56];          // 本体
      if ((x - 26) % 12 === 0) return on ? [150, 148, 140] : [60, 60, 58];   // 金網
      return on ? [255, 252, 238] : [112, 112, 106];
    }));
  }

  // 扉の枠と影（茶・黒で共通）
  const FX0 = 42, FX1 = 85, FY = 42;
  const frame = (x, y, base) => {
    if (x < FX0 - 2 || x > FX1 + 2 || y < FY - 2) return null;
    if (x < FX0 || x > FX1 || y < FY) return [base[0] * .6, base[1] * .6, base[2] * .6];   // 枠まわりの影
    if (x < FX0 + 3 || x > FX1 - 3 || y < FY + 3) {
      const v = (x === FX0 || y === FY) ? 22 : 0;
      return [74 + v, 72 + v, 68 + v];                                            // 鋼製の枠
    }
    return 'leaf';
  };

  // 番号を塗料で描いたマスク（にじみ・垂れつき）
  function numberMask(n) {
    const d = canvasRGBA(g => {
      g.fillStyle = '#fff';
      g.font = 'bold 25px "Arial Black", Arial, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(n), 63.5, 66);
    });
    const m = new Uint8Array(TS * TS), fb = makeFbm(5);
    for (let i = 0; i < TS * TS; i++) {
      const x = i % TS, y = (i / TS) | 0;
      if (d[i * 4 + 3] + fb(x, y) * 60 > 140) m[i] = 1;
    }
    // 塗料の垂れ
    for (let x = 0; x < TS; x++) {
      let low = -1;
      for (let y = 0; y < TS; y++) if (m[y * TS + x]) low = y;
      if (low < 0 || rnd() > .12) continue;
      const len = 2 + (rnd() * 9 | 0);
      for (let k = 1; k <= len; k++) m[(low + k) * TS + x] = 1;
    }
    return m;
  }

  // 茶色い扉（n が null なら番号なし）
  const wallBase = wallRaw[0];
  function brownDoor(n) {
    const mask = n === null ? null : numberMask(n), fb = makeFbm(5);
    return withMip(paintOver(wallBase, (x, y, base) => {
      const f = frame(x, y, base);
      if (f !== 'leaf') return f;
      const i = y * TS + x;
      let v = fb(x, y) * 5 + (rnd() - .5) * 10;
      if (rnd() < .01) v -= 30;                                       // 細かな傷
      // 2 枚のくぼんだパネル
      const inPanel = (y0, y1) => x >= 51 && x <= 76 && y >= y0 && y <= y1;
      if ((inPanel(52, 80) || inPanel(90, 118)) && (x === 51 || x === 76 || y === 52 || y === 90)) v -= 22;
      if ((inPanel(52, 80) || inPanel(90, 118)) && (x === 52 || y === 53 || y === 91)) v += 10;
      let r = 112 + v, g = 72 + v * .8, b = 44 + v * .6;
      if (y > 116 && fb(x * 3, y) > .3) { r = 92 + v; g = 88 + v; b = 82 + v; }   // 下の塗装がはげて地金が出ている
      // ノブ（取っ手）は左側。描くときに左右反転しているので、ここでは右寄りに置く
      if (x >= 76 && x <= 79 && y >= 82 && y <= 94) return [60, 58, 54];
      if (x >= 70 && x <= 79 && y >= 86 && y <= 88) return y === 86 ? [190, 186, 176] : [140, 136, 128];
      if (mask && mask[i]) {
        const s = fb(x * 2, y * 2) > .6 ? .75 : 1;                    // かすれ
        return [226 * s + v * .3, 220 * s + v * .3, 198 * s + v * .3];
      }
      return [r, g, b];
    }));
  }

  // 黒い扉：何も描かれておらず、こちら側には取っ手もない
  const blackDoor = withMip((() => {
    const fb = makeFbm(5);
    return paintOver(wallBase, (x, y, base) => {
      const f = frame(x, y, base);
      if (f !== 'leaf') return f;
      let v = fb(x, y) * 4 + (rnd() - .5) * 6 + Math.max(0, 6 - Math.abs(x - 56)) * 1.2;   // 鈍いつや
      const edge = Math.min(x - FX0 - 3, FX1 - 3 - x, y - FY - 3);
      if (edge < 3 && fb(x * 2, y * 2) > .4) v += 26;                // 角の塗装がすれている
      if ((x === 46) && ((y > 52 && y < 60) || (y > 104 && y < 112))) return [44, 44, 46];   // 蝶番
      return [24 + v, 24 + v, 27 + v];
    });
  })());

  // 番号ごとの扉
  const numbered = new Map();
  for (let n = -6; n <= 6; n++) numbered.set(n, brownDoor(n));

  // 避難所の壁（クリーム色と灰緑の塗装）
  const shelterWallRaw = makeTex((x, y) => {
    const v = (rnd() - .5) * 6 + (x < 2 ? -12 : 0);
    if (y >= 120) return [70 + v, 76 + v, 70 + v];
    if (y >= 78) return y <= 80 ? [150 + v, 150 + v, 140 + v] : [100 + v, 118 + v, 104 + v];
    return [206 + v, 199 + v, 176 + v];
  });
  const shelterWall = withMip(shelterWallRaw);

  // 避難所の案内板（緑の板に、水と寝台の絵。矢印で入口を指す）
  function shelterSign(dir) {
    const d = canvasRGBA(g => {
      g.fillStyle = '#2f7a52'; g.fillRect(34, 36, 60, 34);
      g.strokeStyle = '#e8ece4'; g.lineWidth = 2; g.strokeRect(36, 38, 56, 30);
      g.fillStyle = '#e8ece4';
      g.fillRect(44, 46, 6, 14); g.fillRect(45.5, 42, 3, 4);       // 瓶
      g.fillRect(56, 54, 18, 4); g.fillRect(56, 50, 5, 4);        // 寝台
      g.fillRect(56, 58, 2, 4); g.fillRect(72, 58, 2, 4);
      g.beginPath();                                              // 矢印
      if (dir > 0) { g.moveTo(78, 46); g.lineTo(88, 53); g.lineTo(78, 60); }
      else { g.moveTo(88, 46); g.lineTo(78, 53); g.lineTo(88, 60); }
      g.fill();
    });
    return withMip(paintOver(wallBase, (x, y, base) => {
      const i = (y * TS + x) * 4;
      if (!d[i + 3]) return null;
      const s = .9 + (rnd() - .5) * .08;
      return [d[i] * s, d[i + 1] * s, d[i + 2] * s];
    }));
  }

  // ---------- 置物 ----------
  // アーモンドウォーターの瓶が詰まったケース（2 段）
  const waterCrate = makeSprite((x, y) => {
    if (x < 6 || x > 57 || y < 20) return null;
    if (y < 34) {
      const bx = (x - 6) % 10;
      if (bx < 2 || bx > 7) return null;
      if (y < 23) return bx >= 3 && bx <= 6 ? [220, 220, 210] : null;            // キャップ
      return bx === 3 ? [236, 230, 200] : [204, 192, 150];                       // 淡い色の中身
    }
    const slot = (y - 34) % 15;
    if (slot < 2) return [40, 72, 140];
    if ((x - 6) % 8 < 2) return [52, 90, 170];
    return [64, 106, 190];
  });
  // 缶詰の並んだ金属棚
  const foodShelf = makeSprite((x, y) => {
    if (x < 4 || x > 59) return null;
    if (x <= 6 || x >= 57) return [120, 122, 124];                               // 支柱
    for (const sy of [10, 30, 50]) if (y >= sy && y <= sy + 2) return [150, 152, 154];
    if (y >= 61) return [110, 112, 114];
    const shelfTop = y < 10 ? -1 : y < 30 ? 10 : y < 50 ? 30 : 50;
    if (shelfTop < 0) return null;
    const h = y - (shelfTop + 3);  // 段の上からの距離（下が大きい）
    const cx = ((x - 8) / 7) | 0, cw = (x - 8) % 7;
    if (cw > 5) return null;
    const tall = 8 + ((cx * 7 + shelfTop) % 3) * 2;
    if (h < 17 - tall) return null;
    const lab = [[170, 50, 40], [60, 120, 60], [200, 170, 60], [180, 180, 176]][(cx + shelfTop) % 4];
    const rim = h === 17 - tall;
    const s = cw === 0 ? .7 : cw === 1 ? 1.1 : 1;
    return rim ? [190, 190, 186] : [lab[0] * s, lab[1] * s, lab[2] * s];
  });
  // 折りたたみの簡易ベッド
  const cot = makeSprite((x, y) => {
    if (y >= 40 && y <= 45 && x >= 3 && x <= 60) return y === 40 ? [104, 118, 80] : [82, 96, 62];
    if (y >= 36 && y <= 41 && x >= 4 && x <= 14) return [190, 186, 170];        // 毛布の端
    if (y > 45 && y <= 63) {
      const t = (y - 45) / 18;
      for (const [a, b] of [[6, 18], [44, 57]]) {
        if (Math.abs(x - (a + (b - a) * t)) < 1.2 || Math.abs(x - (b - (b - a) * t)) < 1.2) return [70, 70, 68];
      }
    }
    return null;
  });
  // 記録帳の置かれた小机
  const logTable = makeSprite((x, y) => {
    if (y >= 24 && y <= 27 && x >= 18 && x <= 44) return y === 24 ? [240, 236, 224] : [210, 204, 190];   // 開いた帳面
    if (y >= 25 && y <= 26 && x >= 30 && x <= 31) return [120, 110, 96];
    if (y >= 23 && y <= 24 && x >= 46 && x <= 54) return [30, 40, 120];        // ペン
    if (y >= 28 && y <= 31 && x >= 6 && x <= 57) return y === 28 ? [140, 142, 144] : [110, 112, 114];
    if (y > 31 && (x === 9 || x === 10 || x === 53 || x === 54)) return [90, 92, 94];
    return null;
  });

  return { walls, floors, ceils, light: lamp(true), deadLight: lamp(false), numbered, brownDoor: brownDoor(null),
    blackDoor, shelterWall, signL: shelterSign(1), signR: shelterSign(-1), waterCrate, foodShelf, cot, logTable, hash };
})();

// ---------- マップ生成 ----------
function buildHub(seed) {
  const t0 = performance.now();
  const R = mulberry32(seed);
  const hash = HUB_TEX.hash;
  const MW = HUB_HALF * 2 + 1, MH = 9, n = MW * MH, x0 = HUB_HALF;
  // 行：y=0 北の壁 / 1〜3 トンネル / 4 南の壁 / 5〜7 避難所 / 8 奥の壁
  const map = new Uint8Array(n).fill(T_WALL);
  const mod = (a, m) => ((a % m) + m) % m;
  const far = x => Math.abs(x - x0) > HUB_NEAR;
  const key = x => far(x) ? 100000 + mod(x - x0, HUB_P) : x;     // 遠い所は周期的に同じ値
  const isShelter = x => mod(x - x0, HUB_P) === HUB_P / 2;

  for (let y = 1; y <= 3; y++) for (let x = 1; x < MW - 1; x++) map[y * MW + x] = 0;

  const cellTex = new Map();
  const doorNum = new Map();
  const shelters = [];
  // 避難所
  for (let x = 3; x < MW - 3; x++) {
    if (!isShelter(x)) continue;
    shelters.push(x);
    for (let y = 5; y <= 7; y++) for (let xx = x - 1; xx <= x + 1; xx++) map[y * MW + xx] = 0;
    map[4 * MW + x] = 0;
    // 部屋の壁は塗装、入口の両脇に案内板
    for (let y = 5; y <= 8; y++) for (let xx = x - 2; xx <= x + 2; xx++)
      if (map[y * MW + xx]) cellTex.set(y * MW + xx, HUB_TEX.shelterWall);
    cellTex.set(4 * MW + x - 1, HUB_TEX.signL);
    cellTex.set(4 * MW + x + 1, HUB_TEX.signR);
  }
  // 茶色い扉（番号つき）
  const brownX = new Set();
  HUB_DOOR_OFFS.forEach((off, num) => {
    for (const s of num ? [1, -1] : [1]) {
      const x = x0 + off * s, i = x;     // y=0 の行
      map[i] = T_HUBDOOR;
      doorNum.set(i, num * s);
      cellTex.set(i, HUB_TEX.numbered.get(num * s));
      brownX.add(x);
    }
  });
  // 黒い扉：近い所はランダム、遠い所は周期パターン
  const farN = [], farS = [];
  for (let k = 0; k < HUB_P; k++) {
    farN[k] = R() < .13 && !farN[k - 1];
    farS[k] = R() < .13 && !farS[k - 1] && Math.abs(k - HUB_P / 2) > 2;
  }
  const blackDoors = [];
  for (let x = 2; x < MW - 2; x++) {
    const nearBrown = [-2, -1, 0, 1, 2].some(d => brownX.has(x + d));
    const nearShelter = [-2, -1, 0, 1, 2].some(d => isShelter(x + d));
    let north, south;
    if (far(x)) { north = farN[mod(x - x0, HUB_P)]; south = farS[mod(x - x0, HUB_P)]; }
    else {
      north = R() < .13 && map[x - 1] !== T_BLACKDOOR;
      south = R() < .13 && map[4 * MW + x - 1] !== T_BLACKDOOR;
    }
    if (north && !nearBrown) { map[x] = T_BLACKDOOR; if (!far(x)) blackDoors.push({ x, y: 0 }); }
    if (south && !nearShelter) { map[4 * MW + x] = T_BLACKDOOR; if (!far(x)) blackDoors.push({ x, y: 4 }); }
  }

  // 置物（避難所ごと）
  const sprites = [];
  for (const sx of shelters) {
    sprites.push(
      { x: sx - .55, y: 7.62, w: .3, h: .2, tex: HUB_TEX.waterCrate, r: .22, use: 'hubwater' },
      { x: sx + .95, y: 7.62, w: .38, h: .48, tex: HUB_TEX.foodShelf, r: .24, use: 'hubfood' },
      { x: sx + 1.6, y: 5.75, w: .5, h: .13, tex: HUB_TEX.cot, r: .28, use: 'hubcot' },
      { x: sx - 1.55, y: 5.75, w: .3, h: .19, tex: HUB_TEX.logTable, r: .2, use: 'hublog' },
    );
  }

  const w = createWorld({
    name: 'hub', MW, MH, map, rand: R, LR: 2, fogK: .07, eye: .44, fog: [20, 20, 19], ambient: .42, lightPower: 1.25, damp: 0,
    ceilStainRate: 0, lightRadius: 5,
    tex: { walls: HUB_TEX.walls, floor: HUB_TEX.floors[0], floors: HUB_TEX.floors, ceil: HUB_TEX.ceils,
      light: HUB_TEX.light, deadLight: HUB_TEX.deadLight, doors: { [T_HUBDOOR]: HUB_TEX.brownDoor, [T_BLACKDOOR]: HUB_TEX.blackDoor } },
    floorVarFn: (cx, cy) => cy >= 4 ? 2 : hash(key(cx), cy) < .2 ? 1 : 0,
    // トンネルの中央に 4 マスおき、避難所の真ん中に 1 つ。すべて点いている
    panelFn: (cx, cy) => (cy === 2 && mod(cx - x0, 4) === 0) || (cy === 6 && isShelter(cx)) ? 2 : 0,
  });
  // 壁の汚れ・天井の種類も、遠い所は周期的にそろえる（戻されたときに気づかれないように）
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x, r = hash(key(x) + 7777, y);
    w.wallVar[i] = r < .6 ? 0 : r < .85 ? 1 : 2;
    w.ceilVar[i] = y >= 4 ? 1 : 0;
  }
  w.sprites = sprites;
  w.cellTex = cellTex;
  w.doorNum = doorNum;          // マス番号 → 扉の番号
  w.blackDoors = blackDoors;    // 出てくる候補（中心から HUB_NEAR 以内）
  w.x0 = x0;
  w.buildMs = performance.now() - t0;
  return w;
}
