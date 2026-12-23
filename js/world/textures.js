// ---------- テクスチャ生成（128x128、タイル可能） ----------
const TS = 128, TM = TS - 1;
function makeTex(fn) {
  const r = new Uint8Array(TS * TS), g = new Uint8Array(TS * TS), b = new Uint8Array(TS * TS);
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const c = fn(x, y), i = y * TS + x;
    r[i] = Math.max(0, Math.min(255, c[0]));
    g[i] = Math.max(0, Math.min(255, c[1]));
    b[i] = Math.max(0, Math.min(255, c[2]));
  }
  return { r, g, b };
}
// ボックスぼかし（遠景用の縮小版＝簡易ミップマップに使う）
function blurTex(t, rad) {
  const out = { r: new Uint8Array(TS * TS), g: new Uint8Array(TS * TS), b: new Uint8Array(TS * TS) };
  const n = (rad * 2 + 1) ** 2;
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    let r = 0, g = 0, b = 0;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      const i = ((y + dy) & TM) * TS + ((x + dx) & TM);
      r += t.r[i]; g += t.g[i]; b += t.b[i];
    }
    const i = y * TS + x;
    out.r[i] = r / n; out.g[i] = g / n; out.b[i] = b / n;
  }
  return out;
}
// タイル可能なゆらぎノイズ
function makeFbm(n) {
  const c = [], w = 2 * Math.PI / TS;
  for (let i = 0; i < n; i++) {
    const k = 1 << (i >> 1);
    c.push([(1 + (rnd() * 3 | 0)) * k, (1 + (rnd() * 3 | 0)) * k, rnd() * 6.28, rnd() * 6.28, 1 / (1 + i)]);
  }
  return (x, y) => { let v = 0; for (const [kx, ky, p, q, a] of c) v += Math.sin(x * kx * w + p) * Math.sin(y * ky * w + q) * a; return v; };
}
const withMip = t => ({ near: t, far: blurTex(t, 2) });
// 既存テクスチャの上に描き足す
function paintOver(base, fn) {
  return makeTex((x, y) => { const i = y * TS + x; return fn(x, y, [base.r[i], base.g[i], base.b[i]]) || [base.r[i], base.g[i], base.b[i]]; });
}

// ============ Level 0 ============
// 黄色い壁紙（0:きれい 1:雨漏りの筋 2:シミ）
function wallVariant(kind) {
  const fb = makeFbm(6), fb2 = makeFbm(5);
  return makeTex((x, y) => {
    const xm = x % 16;
    let v = fb(x, y) * 4 + (rnd() - .5) * 7;
    if (xm === 0) v -= 8;                                 // 縦の細いストライプ
    if ((y + Math.abs(xm - 8)) % 16 < 2) v += 5;          // 山形の地模様
    if (x < 1) v -= 16;                                   // 壁紙の継ぎ目
    let r = 216 + v, g = 190 + v, b = 98 + v * .6;
    if (kind === 1) {
      const s = Math.max(0, fb2(x, 0) * .9 - .35) * Math.max(0, 1 - y / (70 + fb2(x, y) * 25));
      r -= s * 75; g -= s * 80; b -= s * 50;
    }
    if (kind === 2) {
      const s = fb2(x, y);
      if (s > .7) { const k = Math.min(1, (s - .7) * 3); r -= k * 55; g -= k * 62; b -= k * 30; }
      if (Math.abs(s - .7) < .03) { r -= 25; g -= 30; b -= 18; }   // シミの輪郭
    }
    if (y >= 114) {                                       // 巾木
      const e = y === 114 ? -22 : y === 115 ? 16 : 0;
      return [110 + e + v * .3, 90 + e + v * .3, 52 + e * .5];
    }
    return [r, g, b];
  });
}
const yellowWalls = [wallVariant(0), wallVariant(1), wallVariant(2)];
const wallTex = yellowWalls.map(withMip);

// 湿ったカーペット
const fbC = makeFbm(6);
const floorTex = withMip(blurTex(makeTex((x, y) => {
  const v = (rnd() - .5) * 38 + fbC(x, y) * 5;
  return [150 + v, 124 + v, 62 + v * .5];
}), 1));

// 天井タイル（2x2 枚、穴あき）
function ceilVariant(stain) {
  return makeTex((x, y) => {
    if (x % 64 < 2 || y % 64 < 2) return [150, 144, 120];
    let v = (rnd() - .5) * 6;
    if (x % 6 === 3 && y % 6 === 3) v -= 20 + rnd() * 10;
    let r = 214 + v, g = 207 + v, b = 176 + v;
    if (stain) {
      const d = Math.hypot(x - 40, y - 84);
      if (d < 20) { const k = 1 - d / 20; r -= 25 * k + 8; g -= 32 * k + 10; b -= 40 * k + 12; }
      if (Math.abs(d - 20) < 1.5) { r -= 45; g -= 55; b -= 60; }
    }
    return [r, g, b];
  });
}
const ceilTex = [withMip(ceilVariant(false)), withMip(ceilVariant(true))];
// 蛍光灯パネル（乳白カバーの格子つき）
const lightTex = withMip(makeTex((x, y) => {
  const inPanel = x >= 10 && x <= 117 && y >= 34 && y <= 93;
  if (!inPanel) {
    if (x % 64 < 2 || y % 64 < 2) return [150, 144, 120];
    return [214, 207, 176];
  }
  if (x < 13 || x > 114 || y < 37 || y > 90) return [196, 192, 172];
  if ((x - 13) % 9 === 0 || (y - 37) % 9 === 0) return [238, 234, 214];
  return [255, 253, 238];
}));
// 消えている蛍光灯
const deadLightTex = withMip(makeTex((x, y) => {
  const inPanel = x >= 10 && x <= 117 && y >= 34 && y <= 93;
  if (!inPanel) {
    if (x % 64 < 2 || y % 64 < 2) return [150, 144, 120];
    return [214, 207, 176];
  }
  if (x < 13 || x > 114 || y < 37 || y > 90) return [170, 166, 150];
  if ((x - 13) % 9 === 0 || (y - 37) % 9 === 0) return [150, 148, 136];
  return [176, 174, 160];
}));

// 下へ続く階段（壁にぽっかり開いた入口）
const stairDoorTex = withMip(paintOver(yellowWalls[1], (x, y) => {
  if (x < 24 || x > 103 || y < 12) return null;
  if (x < 28 || x > 99 || y < 16) return [118, 114, 104];             // コンクリートの枠
  if (y > 64) {
    const k = Math.floor((127 - y) / 7), edge = (127 - y) % 7 < 2;
    const b = Math.max(0, 1 - k * .11) * (edge ? 1.2 : .82);
    const side = Math.min(1, Math.min(x - 28, 99 - x) / 10);        // 両脇は暗い
    const s = b * (.55 + side * .45);
    return [150 * s, 144 * s, 132 * s];
  }
  // 奥は闇。手すりだけかすかに見える
  const rail = Math.abs((x - 30) * .55 + (y - 64)) < 1.2 && x < 96;
  return rail ? [70, 68, 62] : [6, 6, 5];
}));

// Manila Room へ続く入口（Level 0 の壁に現れる）
const manilaDoorTex = withMip(paintOver(yellowWalls[0], (x, y) => {
  if (x < 30 || x > 97 || y < 18) return null;
  if (x < 32 || x > 95 || y < 20) return [60, 50, 34];                // 縁の影
  const depth = Math.min(x - 32, 95 - x);
  if (depth < 7) { const s = .62 + depth * .03; return [222 * s, 200 * s, 152 * s]; } // 内側の側壁
  if (y > 96) {                                                       // 奥のフローリング
    const plank = ((y - 96) / 5 | 0) % 2;
    const s = .8 + (y - 96) / 31 * .25;
    return [(150 + plank * 10) * s, (106 + plank * 6) * s, 66 * s];
  }
  const s = 1.02 + (rnd() - .5) * .03;
  return [230 * s, 210 * s, 162 * s];                                  // 奥のマニラ色の壁
}));

// ============ The Manila Room ============
const fbM = makeFbm(5);
const manilaWall = makeTex((x, y) => {
  if (y >= 116) {                                                     // 木の巾木
    const e = y === 116 ? 18 : 0;
    return [118 + e, 82 + e, 48 + e * .5];
  }
  const v = fbM(x, y) * 3 + (rnd() - .5) * 5 + Math.sin(x * 1.7) * 1.5;
  return [230 + v, 210 + v, 162 + v * .7];
});
const manilaWallTex = withMip(manilaWall);
// フローリング
const fbW = makeFbm(4);
const woodFloorTex = withMip(makeTex((x, y) => {
  const row = y >> 4, off = (row * 37) % 64;
  const plankId = row * 7 + (((x + off) / 64) | 0);
  const tone = ((Math.sin(plankId * 12.9898) * 43758.5453) % 1 + 1) % 1;
  if (y % 16 === 0 || (x + off) % 64 === 0) return [70, 48, 28];      // 板の継ぎ目
  const grain = Math.sin(x * .2 + fbW(x, y) * 4 + plankId) * 7;
  const v = grain + (rnd() - .5) * 6;
  return [148 + tone * 30 + v, 102 + tone * 20 + v, 60 + tone * 12 + v * .6];
}));
const manilaCeilTex = withMip(makeTex((x, y) => {
  if (x % 64 === 0 || y % 64 === 0) return [200, 198, 190];
  const v = (rnd() - .5) * 6;
  return [232 + v, 230 + v, 222 + v];
}));
// 大きな蛍光灯
const bigLightTex = withMip(makeTex((x, y) => {
  if (x < 8 || x > 119 || y < 8 || y > 119) return [232, 230, 222];
  if (x < 13 || x > 114 || y < 13 || y > 114) return [205, 203, 195];
  if ((x - 13) % 12 === 0 || (y - 13) % 12 === 0) return [240, 238, 226];
  return [255, 252, 240];
}));
// Level 0 へ戻る出入口
const manilaExitTex = withMip(paintOver(manilaWall, (x, y) => {
  if (x < 30 || x > 97 || y < 18) return null;
  if (x < 32 || x > 95 || y < 20) return [70, 50, 30];
  const depth = Math.min(x - 32, 95 - x);
  if (depth < 7) { const s = .6 + depth * .03; return [230 * s, 210 * s, 162 * s]; }
  if (y > 98) { const v = (rnd() - .5) * 20, s = .65 + (y - 98) / 29 * .25; return [(150 + v) * s, (124 + v) * s, 62 * s]; }
  const s = .78 + (rnd() - .5) * .04;
  return [216 * s, 190 * s, 98 * s];                                   // 奥に黄色い壁紙
}));

// ---------- 置物（ビルボード、64x64、透過あり） ----------
const SS = 64;
function makeSprite(fn) {
  const t = { r: new Uint8Array(SS * SS), g: new Uint8Array(SS * SS), b: new Uint8Array(SS * SS), a: new Uint8Array(SS * SS) };
  for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) {
    const c = fn(x, y);
    if (!c) continue;
    const i = y * SS + x;
    t.r[i] = c[0]; t.g[i] = c[1]; t.b[i] = c[2]; t.a[i] = 255;
  }
  return t;
}
const tableSprite = makeSprite((x, y) => {
  if (y >= 20 && y <= 23 && x >= 16 && x <= 28) return y === 21 ? [70, 100, 170] : [236, 233, 222];  // パンフレット
  if (y >= 21 && y <= 23 && x >= 33 && x <= 43) return y === 22 ? [170, 60, 50] : [230, 222, 196];
  if (y === 24 && x >= 2 && x <= 61) return [172, 124, 80];
  if (y >= 25 && y <= 30 && x >= 2 && x <= 61) return [140 + (x * 7 % 5), 96, 58];
  if (y >= 31 && y <= 34 && x >= 6 && x <= 57) return [108, 72, 42];
  if (y >= 31 && ((x >= 7 && x <= 10) || (x >= 53 && x <= 56))) return [98, 66, 38];
  return null;
});
const chairSprite = makeSprite((x, y) => {
  const post = (x >= 16 && x <= 18) || (x >= 44 && x <= 46);
  if (y >= 6 && y <= 36 && post) return [112, 76, 44];
  if (((y >= 8 && y <= 12) || (y >= 18 && y <= 21)) && x >= 16 && x <= 46) return [126, 86, 50];
  if (y >= 36 && y <= 40 && x >= 14 && x <= 48) return y === 36 ? [150, 106, 66] : [130, 90, 55];
  if (y > 40 && post) return [100, 68, 40];
  return null;
});
const coolerSprite = makeSprite((x, y) => {
  if (y <= 22 && x >= 20 && x <= 43) {
    if ((y < 3 || y > 19) && (x < 23 || x > 40)) return null;          // ボトルの角を丸く
    return x >= 24 && x <= 26 ? [190, 220, 245] : [120, 170, 215];
  }
  if (y > 22 && y <= 25 && x >= 28 && x <= 36) return [90, 130, 170];
  if (y > 25 && x >= 16 && x <= 47) {
    if (y >= 34 && y <= 38 && x >= 22 && x <= 26) return [200, 40, 40];
    if (y >= 34 && y <= 38 && x >= 37 && x <= 41) return [40, 80, 200];
    if (y >= 44 && y <= 47 && x >= 20 && x <= 43) return [90, 90, 95];
    const edge = Math.min(x - 16, 47 - x);
    const s = edge < 3 ? .8 : 1;
    return [225 * s, 225 * s, 220 * s];
  }
  return null;
});

// ============ Level 1（コンクリートの巨大な倉庫） ============
// 打ちっぱなしのコンクリート壁（0:普通 1:水の筋 2:下に黄黒の警告帯）
function concreteVariant(kind) {
  const fb = makeFbm(6), fb2 = makeFbm(4);
  return makeTex((x, y) => {
    let v = fb(x, y) * 7 + (rnd() - .5) * 10;
    if (y % 32 === 0) v -= 12;                                       // 型枠の継ぎ目
    if (Math.hypot((x % 32) - 16, (y % 32) - 16) < 2.2) v -= 35;     // セパ穴
    let r = 128 + v, g = 127 + v, b = 121 + v;
    if (kind === 1) {
      const s = Math.max(0, fb2(x, 0) * .9 - .3) * Math.max(0, 1 - y / (90 + fb2(x, y) * 20));
      r -= s * 45; g -= s * 38; b -= s * 40;
    }
    if (kind === 2 && y >= 96 && y < 112) {
      const stripe = ((x + y) >> 3) % 2;
      return stripe ? [190 + v * .5, 150 + v * .5, 30] : [30 + v * .3, 30 + v * .3, 28];
    }
    if (y >= 120) { r *= .7; g *= .7; b *= .72; }                     // 床際は湿って黒ずむ
    return [r, g, b];
  });
}
const level1WallTex = [withMip(concreteVariant(0)), withMip(concreteVariant(1)), withMip(concreteVariant(2))];

// コンクリートの床（0:普通 1:水たまり 2:黄色い通路線）
// 水たまりの濡れ具合（0〜255）。床の映り込みに使う
const puddleMask = new Uint8Array(TS * TS);
function concreteFloor(kind) {
  const fb = makeFbm(6), fb2 = makeFbm(3);
  return blurTex(makeTex((x, y) => {
    const n = fb(x, y);
    let v = n * 6 + (rnd() - .5) * 14;
    if (Math.abs(n) < .025) v -= 25;                                 // ひび割れ
    let r = 112 + v, g = 110 + v, b = 104 + v;
    if (kind === 1) {
      const p = fb2(x, y);
      if (p > .25) {                                                  // 水たまり：暗く、天井の光をぼんやり映す
        const k = Math.min(1, (p - .25) * 4);
        puddleMask[(y & TM) * TS + (x & TM)] = k * 255;
        const glint = Math.sin(x * .09 + y * .02) > .92 ? 60 : 0;
        r = r * (1 - k) + (62 + glint) * k; g = g * (1 - k) + (66 + glint) * k; b = b * (1 - k) + (70 + glint) * k;
      }
    }
    if (kind === 2 && x >= 56 && x <= 71) { r = 178 + v * .5; g = 150 + v * .5; b = 52; }
    return [r, g, b];
  }), 1);
}
const level1FloorTex = [withMip(concreteFloor(0)), withMip(concreteFloor(1)), withMip(concreteFloor(2))];

// 暗い天井（梁が走る）
const level1CeilTex = withMip(makeTex((x, y) => {
  if (x % 64 < 5) return [44, 44, 43];
  const v = (rnd() - .5) * 8;
  return [72 + v, 71 + v, 68 + v];
}));
// 吊り下げ式の蛍光灯
function tubeLight(on) {
  return withMip(makeTex((x, y) => {
    if (x % 64 < 5) return [44, 44, 43];
    if (x >= 16 && x <= 111 && y >= 52 && y <= 75) {
      if (y < 56 || y > 71 || x < 20 || x > 107) return [150, 150, 146];
      return on ? [255, 254, 246] : [120, 120, 116];
    }
    return [72, 71, 68];
  }));
}
const level1LightTex = tubeLight(true), level1DeadLightTex = tubeLight(false);

// 倉庫の棚（青い支柱・橙の梁・段ボール）
const shelfTex = withMip(makeTex((x, y) => {
  if (x < 6 || x > 121) return [52, 72, 130];
  const beam = [30, 70, 110].find(b => y >= b && y < b + 5);
  if (beam !== undefined) return [196, 106, 38];
  if (y >= 115) return [28, 28, 27];
  const shelf = y < 30 ? 0 : y < 70 ? 1 : 2, slot = (x / 29) | 0;
  const h = (Math.sin((shelf * 7 + slot) * 91.7) * 4375.5) % 1;
  if (Math.abs(h) < .25) return [24, 24, 23];                        // 空いている段
  const top = shelf === 0 ? 4 : shelf === 1 ? 37 : 77;
  if (y < top + Math.abs(h) * 12) return [24, 24, 23];
  const v = (rnd() - .5) * 10 - ((x % 29) < 2 ? 25 : 0);
  return [150 + v + h * 20, 114 + v + h * 14, 70 + v];
}));

// Level 2 へ続く金属の扉（上に赤いランプ）
const metalDoorTex = withMip(paintOver(concreteVariant(0), (x, y) => {
  if (y >= 8 && y <= 15 && x >= 56 && x <= 71) return [230, 40, 30];
  if (x < 34 || x > 93 || y < 22) return null;
  if (x < 37 || x > 90 || y < 25) return [70, 72, 74];
  if (x >= 82 && x <= 86 && y >= 74 && y <= 80) return [190, 190, 185];
  const v = (rnd() - .5) * 8 + (y % 40 === 0 ? -15 : 0);
  return [108 + v, 113 + v, 116 + v];
}));

// 物資の入った木箱
function crateSprite(opened) {
  return makeSprite((x, y) => {
    if (x < 5 || x > 58 || y < 16) return null;
    if (opened && y < 24) return x < 8 || x > 55 ? [96, 70, 40] : [26, 20, 14];
    const edge = x < 9 || x > 54 || y < 20 || y > 59;
    const brace = Math.abs((x - 5) - (y - 16) * 53 / 47) < 3 || Math.abs((58 - x) - (y - 16) * 53 / 47) < 3;
    const v = (x * 13 + y * 7) % 9 - 4;
    if (edge) return [120 + v, 86 + v, 50];
    if (brace) return [132 + v, 96 + v, 56];
    return [156 + v, 118 + v, 70 + v * .5];
  });
}
const crateClosed = crateSprite(false), crateOpened = crateSprite(true);

// ============ Level 1（リメイクで追加） ============
// canvas に描いた絵をテクスチャにする（base の上に draw(ctx) で描き足す）
function canvasTex(base, draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = TS;
  const ctx = cv.getContext('2d'), im = ctx.createImageData(TS, TS);
  for (let i = 0; i < TS * TS; i++) { im.data[i * 4] = base.r[i]; im.data[i * 4 + 1] = base.g[i]; im.data[i * 4 + 2] = base.b[i]; im.data[i * 4 + 3] = 255; }
  ctx.putImageData(im, 0, 0);
  // 壁の絵は左右反転して貼られるので、文字が正しく読めるように鏡写しで描く
  ctx.save(); ctx.translate(TS, 0); ctx.scale(-1, 1);
  draw(ctx);
  ctx.restore();
  const d = ctx.getImageData(0, 0, TS, TS).data;
  const t = { r: new Uint8Array(TS * TS), g: new Uint8Array(TS * TS), b: new Uint8Array(TS * TS) };
  for (let i = 0; i < TS * TS; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; }
  return t;
}

// 鉄筋がむき出しになった壁（コンクリートが欠け、錆びた棒が見える）
const rebarWall = (() => {
  const base = concreteVariant(0), fb = makeFbm(5);
  return makeTex((x, y) => {
    const i = y * TS + x;
    let r = base.r[i], g = base.g[i], b = base.b[i];
    const chip = fb(x, y) + Math.sin(x * .05 + 1) * .3 - .25;           // 欠けた部分
    if (chip > 0 && y > 18 && y < 108) {
      const k = Math.min(1, chip * 5);
      r -= 38 * k; g -= 40 * k; b -= 40 * k;                             // 奥のざらついた面
      const bar = (y % 26 < 4) || (x % 30 < 4);                          // 格子状の鉄筋
      if (bar && chip > .08) {
        const edge = (y % 26 === 0 || x % 30 === 0) ? 1.25 : 1;
        return [(118 + (rnd() - .5) * 20) * edge, (66 + (rnd() - .5) * 12) * edge, 40 * edge];
      }
      if (Math.abs(chip - .02) < .03) { r += 22; g += 22; b += 20; }     // 欠けの縁は白っぽい
    }
    return [r, g, b];
  });
})();
const level1WallTexR = [...level1WallTex, withMip(rebarWall)];   // 3 番が鉄筋

// 壁の落書き（何を表すのか分からない粗い絵・図）。mask は塗料の濃さ 0〜255
const GRAFFITI = (() => {
  const R = mulberry32(4123);
  const jit = (v, a = 2.5) => v + (R() - .5) * a;
  const drawers = [
    c => { c.beginPath(); c.arc(64, 40, 12, 0, 7); c.moveTo(64, 52); c.lineTo(64, 86); c.moveTo(44, 64); c.lineTo(84, 60); c.moveTo(64, 86); c.lineTo(48, 112); c.moveTo(64, 86); c.lineTo(82, 110); c.stroke(); },  // 人の形
    c => { c.beginPath(); c.ellipse(64, 62, 38, 20, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(64, 62, 9, 0, 7); c.fill(); },              // 目
    c => { c.strokeRect(40, 30, 48, 80); c.beginPath(); c.moveTo(20, 70); c.lineTo(36, 70); c.lineTo(30, 62); c.moveTo(36, 70); c.lineTo(30, 78); c.stroke(); },  // 扉と矢印
    c => { for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(jit(28), 30 + k * 18); c.lineTo(jit(100), 30 + k * 18); c.stroke(); } for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(30 + k * 22, jit(26)); c.lineTo(30 + k * 22, jit(90)); c.stroke(); } c.beginPath(); c.arc(74, 58, 5, 0, 7); c.fill(); },  // 図面のような格子
    c => { c.beginPath(); for (let a = 0; a < 18; a += .2) { const r = a * 2.4; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.stroke(); },                    // 渦
    c => { c.beginPath(); c.moveTo(30, 100); c.lineTo(64, 24); c.lineTo(98, 100); c.closePath(); c.stroke(); c.beginPath(); c.arc(64, 74, 10, 0, 7); c.stroke(); },        // 三角と円
    c => { for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(26, 30 + k * 13); for (let x = 26; x < 104; x += 6) c.lineTo(x, 30 + k * 13 + (R() - .5) * 9); c.stroke(); } },  // 読めない文字の列
    c => { c.beginPath(); c.arc(64, 64, 34, 0, 7); c.stroke(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; c.beginPath(); c.moveTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34); c.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); c.stroke(); } },  // 太陽のような円
    c => { c.beginPath(); c.moveTo(30, 96); c.lineTo(30, 50); c.lineTo(64, 28); c.lineTo(98, 50); c.lineTo(98, 96); c.closePath(); c.stroke(); c.fillRect(54, 70, 20, 26); },  // 家
    c => { for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(40 + k * 12, 34); c.lineTo(40 + k * 12, 96); c.stroke(); } c.beginPath(); c.moveTo(32, 70); c.lineTo(100, 58); c.stroke(); },  // 数を数える線
    c => { c.beginPath(); c.moveTo(24, 40); c.lineTo(104, 40); c.lineTo(104, 96); c.lineTo(60, 96); c.lineTo(60, 68); c.lineTo(24, 68); c.closePath(); c.stroke(); c.font = 'bold 22px monospace'; c.fillText('X', 76, 78); },  // 間取り図と印
    c => { c.beginPath(); c.moveTo(20, 64); for (let x = 20; x < 108; x += 4) c.lineTo(x, 64 + Math.sin(x * .2) * 22 * Math.sin(x * .03)); c.stroke(); },  // 波形
  ];
  return drawers.map((d, k) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = TS;
    const c = cv.getContext('2d');
    c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 3 + R() * 3; c.lineCap = c.lineJoin = 'round';
    c.translate(64, 64); c.rotate((R() - .5) * .3); c.translate(-64, -64);
    d(c);
    const src = c.getImageData(0, 0, TS, TS).data, m = new Uint8Array(TS * TS);
    // かすれ：ところどころ塗料が乗っていない
    for (let i = 0; i < TS * TS; i++) m[i] = src[i * 4 + 3] * (R() < .12 ? .35 : .9);
    const cols = [[30, 28, 26], [120, 30, 26], [26, 34, 60], [235, 232, 220]];
    return { m, col: cols[k % cols.length] };
  });
})();

// 開けられる鉄の扉（灰色・重い蝶番・取っ手）
const steelDoorTex = withMip(paintOver(concreteVariant(0), (x, y) => {
  if (x < 30 || x > 97 || y < 14) return null;
  if (x < 33 || x > 94 || y < 17) return [58, 60, 62];
  if (x >= 36 && x <= 40 && (Math.abs(y - 34) < 5 || Math.abs(y - 100) < 5)) return [40, 40, 42];   // 蝶番
  if (x >= 82 && x <= 89 && y >= 64 && y <= 69) return [175, 172, 165];                            // 取っ手
  const v = (rnd() - .5) * 7 + ((y - 17) % 36 < 2 ? -14 : 0) + Math.sin(x * .3) * 2;
  const rust = Math.max(0, Math.sin(x * .11 + y * .07) * Math.sin(y * .05) - .7) * 120;
  return [96 + v + rust * .5, 99 + v - rust * .1, 102 + v - rust * .3];
}));

// 紺色に塗られた鉄の扉に、白い塗料で「A」「B」
function letterDoor(ch) {
  const base = paintOver(concreteVariant(0), (x, y) => {
    if (x < 30 || x > 97 || y < 14) return null;
    if (x < 33 || x > 94 || y < 17) return [24, 28, 44];
    if (x >= 82 && x <= 88 && y >= 64 && y <= 69) return [170, 168, 160];
    const v = (rnd() - .5) * 6 - (Math.sin(x * .7) > .97 ? 18 : 0);
    return [30 + v, 42 + v, 82 + v];
  });
  return withMip(canvasTex(base, c => {
    c.fillStyle = 'rgba(236,234,226,.92)'; c.font = 'bold 40px "Arial Black", sans-serif'; c.textAlign = 'center';
    c.save(); c.translate(64, 52); c.rotate(-.05); c.fillText(ch, 0, 0); c.restore();
    c.fillStyle = 'rgba(236,234,226,.6)'; c.fillRect(57, 56, 2, 10); c.fillRect(70, 55, 2, 7);   // 塗料の垂れ
  }));
}
const doorATex = letterDoor('A'), doorBTex = letterDoor('B');

// 使われていないエレベーター（扉 2 枚・階数表示・呼びボタン）
const elevatorTex = withMip(paintOver(concreteVariant(0), (x, y) => {
  if (y >= 8 && y <= 14 && x >= 50 && x <= 77) return x % 7 < 5 ? [60, 30, 26] : [30, 30, 30];          // 消えた階数表示
  if (x >= 104 && x <= 110 && y >= 58 && y <= 72) return y === 64 || y === 65 ? [40, 40, 40] : [150, 150, 145];   // 呼びボタン
  if (x < 24 || x > 103 || y < 18) return null;
  if (x < 27 || x > 100 || y < 21) return [82, 84, 86];
  if (x === 63 || x === 64) return [30, 30, 32];                                                    // 扉の合わせ目
  const v = (rnd() - .5) * 5 + Math.sin(y * 1.7) * 2;
  return [138 + v, 141 + v, 143 + v];
}));

// 上へ続く階段の入口（壁の開口から、コンクリートの段が見える）
const stairwellTex = withMip(paintOver(concreteVariant(0), (x, y) => {
  if (x < 20 || x > 107 || y < 10) return null;
  if (x < 23 || x > 104) return [70, 70, 68];
  // 段：下ほど手前（明るく大きい）、上ほど奥（暗い）
  const step = Math.floor((127 - y) / 12), k = (127 - y) % 12;
  const dark = Math.max(.25, 1 - step * .1);
  const nose = k < 2 ? 1.25 : 1;
  const v = (rnd() - .5) * 8;
  if (x > 90 && x < 94 && y > 20) return [60, 60, 58];                                              // 手すりの柱
  if (y > 20 && y < 24 && x > 30) return [70, 70, 68];                                              // 手すり
  return [(112 + v) * dark * nose, (110 + v) * dark * nose, (104 + v) * dark * nose];
}));

// 影のようなもの（人の形をした暗がり。輪郭はぼやけている）
const shadowSprite = (() => {
  const t = { r: new Uint8Array(SS * SS), g: new Uint8Array(SS * SS), b: new Uint8Array(SS * SS), a: new Uint8Array(SS * SS) };
  for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) {
    const dx = x - 32;
    const head = Math.hypot(dx, y - 10) / 6.5;
    const body = y > 14 ? Math.abs(dx) / (11 - Math.max(0, y - 40) * .12 + Math.sin(y * .4) * 1.2) : 9;
    const d = Math.min(head, body);
    const a = Math.max(0, Math.min(1, (1.25 - d) * 1.6)) * (y > 58 ? (64 - y) / 6 : 1);
    const i = y * SS + x;
    t.r[i] = 6; t.g[i] = 6; t.b[i] = 8; t.a[i] = a * 255;
  }
  return t;
})();

// ============ Level 2（Pipe Dreams：パイプが這う、薄暗いコンクリートの通路） ============
// 汚れた古いコンクリート（黒ずみ・剥がれ・錆の垂れ）
function l2Concrete() {
  const fb = makeFbm(7), fb2 = makeFbm(5);
  return makeTex((x, y) => {
    const n = fb(x, y), m = fb2(x, y);
    let v = n * 14 + (rnd() - .5) * 12;
    let r = 150 + v, g = 144 + v, b = 128 + v;
    if (m > .35) { const k = Math.min(1, (m - .35) * 3); r -= 70 * k; g -= 72 * k; b -= 66 * k; }    // 黒カビ
    if (m < -.5) { r += 18; g += 16; b += 12; }                                                     // 塗装の剥がれ
    const rust = Math.max(0, Math.sin(x * .21 + 2) - .86) * Math.max(0, 1 - y / 128) * 6;            // 錆の垂れ
    r += rust * 30; g += rust * 8; b -= rust * 10;
    if (y >= 122) { r *= .6; g *= .6; b *= .6; }
    return [r, g, b];
  });
}
// 壁を水平に走るパイプを描き足す。pipes: [中心 y, 半径, 色の明るさ, 留め具の色]
function l2PipeWall(pipes, seedShift = 0) {
  const base = l2Concrete();
  return makeTex((x, y) => {
    const i = y * TS + x;
    let c = [base.r[i], base.g[i], base.b[i]];
    for (const [cy, rad, br, clamp] of pipes) {
      const d = (y - cy) / rad;
      // 支え金具（ブラケット）の影
      if (Math.abs(d) < 1.6 && (x + seedShift) % 64 < 5 && y > cy) c = [c[0] * .55, c[1] * .55, c[2] * .55];
      if (Math.abs(d) >= 1) continue;
      const s = Math.sqrt(1 - d * d), lit = .35 + .65 * s * (d < 0 ? 1 : .8) + (d > -.55 && d < -.35 ? .35 : 0);   // 円筒の陰影と照り
      const v = (rnd() - .5) * 8;
      const onClamp = clamp && (x + seedShift + cy * 3) % 48 < 4;
      if (onClamp) c = [(170 + v) * lit, (30 + v) * lit, (30 + v) * lit];                      // 赤い留め具
      else c = [(br + v) * lit, (br + v + 2) * lit, (br + v + 6) * lit];
    }
    return c;
  });
}
// 密度ごとの壁（0:少ない 〜 3:壁一面がパイプ）
const l2WallTex = [
  l2PipeWall([[30, 8, 168, true], [52, 6, 140, false]], 0),
  l2PipeWall([[22, 7, 165, true], [40, 9, 176, true], [60, 5, 130, false], [100, 6, 120, false]], 17),
  l2PipeWall([[12, 6, 150, false], [27, 8, 172, true], [45, 9, 178, true], [63, 7, 150, true], [80, 6, 135, false], [100, 8, 120, true]], 33),
  l2PipeWall([[8, 7, 150, true], [24, 8, 170, false], [41, 9, 178, true], [59, 8, 160, true], [76, 8, 150, false], [93, 8, 140, true], [110, 8, 125, false]], 49),
].map(withMip);

// 天井：暗いコンクリートを、通路の向きに沿ってパイプが走る（0: x 方向 / 1: y 方向）
function l2Ceil(alongX) {
  const fb = makeFbm(5);
  const pipes = [[22, 9], [44, 6], [62, 11], [88, 7], [108, 9]];
  return makeTex((x, y) => {
    const along = alongX ? y : x, across = alongX ? x : y;
    for (const [c, r] of pipes) {
      const d = (along - c) / r;
      if (Math.abs(d) < 1) {
        const s = Math.sqrt(1 - d * d), v = (rnd() - .5) * 8;
        const clamp = (across + c * 5) % 40 < 3;
        const br = clamp ? 60 : 120 + c % 3 * 15;
        return [(br + v) * (.35 + .65 * s), (br + v) * (.35 + .65 * s), (br + v + 4) * (.35 + .65 * s)];
      }
    }
    const v = fb(x, y) * 10 + (rnd() - .5) * 8;
    return [34 + v, 31 + v, 28 + v];
  });
}
const l2CeilTex = [withMip(l2Ceil(true)), withMip(l2Ceil(false))];
// 天井の照明：かごに入った裸電球（周りはパイプの天井）
function l2Bulb(on) {
  const base = l2Ceil(true);
  return withMip(makeTex((x, y) => {
    const d = Math.hypot(x - 64, y - 64);
    if (d < 9) return on ? [255, 236, 190] : [70, 64, 52];
    if (d < 15 && ((x + y) % 6 < 2 || Math.abs(x - 64) < 1 || Math.abs(y - 64) < 1)) return [40, 38, 34];   // かご
    if (d < 20) return [28, 26, 24];
    const i = y * TS + x; return [base.r[i], base.g[i], base.b[i]];
  }));
}
const l2LightTex = l2Bulb(true), l2DeadLightTex = l2Bulb(false);

// 床：すり減ったレンガ敷き / コンクリートの通路
const l2FloorTex = [
  withMip(blurTex(makeTex((x, y) => {
    const row = y >> 3, off = row % 2 ? 8 : 0, bx = (x + off) & 15;
    const joint = (y & 7) === 0 || bx === 0;
    const h = Math.sin((((x + off) >> 4) * 13 + row * 7) * 12.9898) * 43758.5 % 1;
    const v = (rnd() - .5) * 14 + h * 18;
    if (joint) return [40 + v * .3, 36 + v * .3, 32];
    return [108 + v, 92 + v, 84 + v];
  }), 1)),
  withMip(blurTex(makeTex((x, y) => {
    const v = (rnd() - .5) * 16;
    const wet = Math.sin(x * .05) * Math.sin(y * .07) > .55 ? -18 : 0;
    return [96 + v + wet, 92 + v + wet, 86 + v + wet];
  }), 1)),
];

// 鍵のかかった鉄の扉（錆だらけ）
const l2DoorTex = withMip(paintOver(l2Concrete(), (x, y) => {
  if (x < 32 || x > 95 || y < 16) return null;
  if (x < 35 || x > 92 || y < 19) return [50, 44, 38];
  if (x >= 82 && x <= 88 && y >= 66 && y <= 70) return [120, 110, 96];
  const rust = Math.max(0, Math.sin(x * .17) * Math.sin(y * .09 + 1) + .2) * 60;
  const v = (rnd() - .5) * 10;
  return [88 + v + rust * .8, 80 + v + rust * .3, 72 + v - rust * .2];
}));
// 換気ダクトの格子
const l2VentTex = withMip(paintOver(l2PipeWall([[30, 8, 168, true]], 5), (x, y) => {
  if (x < 28 || x > 99 || y < 56 || y > 112) return null;
  if (x < 31 || x > 96 || y < 59 || y > 109) return [90, 92, 94];
  return (y - 59) % 7 < 3 ? [30, 30, 32] : [112, 114, 116];
}));
// 金属の棚（工具や配管の部品が雑に置かれている）
const l2ShelfTex = withMip(paintOver(l2Concrete(), (x, y) => {
  if (x < 8 || x > 119 || y < 14) return null;
  if (x < 12 || x > 115) return [70, 74, 78];
  if ([30, 64, 98].some(b => y >= b && y < b + 4)) return [92, 96, 100];
  const slot = (x / 21) | 0, shelf = y < 30 ? 0 : y < 64 ? 1 : 2;
  const h = Math.abs(Math.sin((slot * 7 + shelf) * 37.7) * 999 % 1);
  const top = shelf === 0 ? 14 : shelf === 1 ? 34 : 68;
  if (y > top + 10 + h * 14 && h > .3) { const v = (rnd() - .5) * 10; return h > .7 ? [120 + v, 70 + v, 40] : [96 + v, 98 + v, 96 + v]; }
  return [20, 19, 18];
}));

// 円形の部屋の機械：柱時計のような、蒸気で回り続ける機械（コマ送りで回る）
const l2ClockFrames = (() => {
  const frames = [];
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2, sw = Math.sin(k / 12 * Math.PI * 2) * 6;
    frames.push(makeSprite((x, y) => {
      const dx = x - 32;
      // 台座と胴（真鍮）
      if (y >= 56) return Math.abs(dx) < 16 ? [96, 72, 36] : null;
      if (y >= 8 && Math.abs(dx) < 12) {
        // 文字盤
        const fx = x - 32, fy = y - 20, d = Math.hypot(fx, fy);
        if (d < 10) {
          // 回る針
          const t = fx * Math.cos(a) + fy * Math.sin(a), n = Math.abs(-fx * Math.sin(a) + fy * Math.cos(a));
          if (n < 1.2 && t > 0 && t < 8) return [30, 24, 18];
          if (d > 8.6) return [150, 116, 56];
          return [214, 204, 172];
        }
        // 振り子
        const px = 32 + sw * (y - 32) / 20;
        if (y > 32 && y < 52 && Math.abs(x - px) < 1.2) return [180, 150, 80];
        if (y > 48 && y < 54 && Math.abs(x - (32 + sw)) < 3.5) return [200, 168, 90];
        // 胴の板と縁
        if (Math.abs(dx) > 10) return [120, 88, 44];
        return [62, 46, 26];
      }
      // 頭の飾りと蒸気の管
      if (y >= 2 && y < 8 && Math.abs(dx) < 14 - (8 - y)) return [130, 98, 48];
      if (y < 56 && y > 12 && (Math.abs(dx - 18) < 2 || Math.abs(dx + 18) < 2)) return [110, 110, 112];
      return null;
    }));
  }
  return frames;
})();

// ============ Level 2 → Level 3：下りの階段 ============
const l2DownStairsTex = withMip(paintOver(l2Concrete(), (x, y) => {
  if (x < 20 || x > 107 || y < 12) return null;
  if (x < 23 || x > 104 || y < 15) return [64, 58, 50];
  if (y < 22 && ((x + y) >> 3) % 2) return [190, 160, 40];                       // 黄色と黒の縞（頭上注意）
  if (y < 22) return [30, 28, 24];
  // 段：上ほど奥（下へ降りていくので、奥は真っ暗）
  const step = Math.floor((127 - y) / 11), k = (127 - y) % 11;
  const dark = Math.max(.06, 1 - step * .17), nose = k < 2 ? 1.3 : 1, v = (rnd() - .5) * 8;
  if (x > 92 && x < 96 && y > 26) return [58 * dark + 10, 52 * dark + 10, 44 * dark + 10];     // 手すり
  return [(118 + v) * dark * nose, (110 + v) * dark * nose, (98 + v) * dark * nose];
}));

// ============ Level 3（Electrical Station：艶のあるレンガの壁、パイプと機械） ============
// 艶のあるレンガ（濃い赤茶。上の縁に照りが入る）
function l3Brick(tint = 0) {
  const fb = makeFbm(5);
  return makeTex((x, y) => {
    const row = y >> 3, off = row % 2 ? 16 : 0, bx = (x + off) & 31, by = y & 7;
    const id = ((x + off) >> 5) * 7 + row * 13 + tint;
    const h = Math.abs(Math.sin(id * 12.9898) * 43758.5) % 1;
    const v = fb(x, y) * 8 + (rnd() - .5) * 7;
    if (by === 0 || bx === 0) return [30 + v * .4, 26 + v * .4, 24 + v * .4];          // 目地
    let r = 104 + h * 38 + v, g = 38 + h * 14 + v * .6, b = 28 + h * 10 + v * .5;
    const gloss = by < 3 ? (3 - by) * 18 : 0;                                          // 上の縁の照り
    const spec = Math.max(0, Math.sin((bx + h * 20) * .2) - .9) * 300 * (by < 5 ? 1 : .3);  // 釉薬の小さな照り返し
    if (by === 7 || bx === 31) { r *= .62; g *= .62; b *= .62; }                      // 下・右の縁の影
    if (y > 116) { r *= .7; g *= .7; b *= .7; }                                        // 足元の汚れ
    return [r + gloss + spec, g + gloss * .8 + spec * .85, b + gloss * .7 + spec * .8];
  });
}
// レンガの上にパイプを描き足す。pipes: [中心 y, 半径, [r,g,b], 留め具あり]
function l3Pipes(base, pipes, shift = 0) {
  return makeTex((x, y) => {
    const i = y * TS + x;
    let c = [base.r[i], base.g[i], base.b[i]];
    for (const [cy, rad, col, clamp] of pipes) {
      const d = (y - cy) / rad;
      if (Math.abs(d) < 1.7 && (x + shift) % 48 < 4 && y > cy) c = [c[0] * .5, c[1] * .5, c[2] * .5];
      if (Math.abs(d) >= 1) continue;
      const s = Math.sqrt(1 - d * d), lit = .3 + .7 * s + (d > -.6 && d < -.35 ? .4 : 0), v = (rnd() - .5) * 8;
      c = clamp && (x + shift) % 48 < 4 ? [70 * lit, 70 * lit, 72 * lit] : [(col[0] + v) * lit, (col[1] + v) * lit, (col[2] + v) * lit];
    }
    return c;
  });
}
const L3_COPPER = [178, 104, 58], L3_STEEL = [128, 130, 134], L3_BLACK = [46, 44, 42];
const l3WallTex = [
  l3Brick(0),
  l3Pipes(l3Brick(3), [[26, 7, L3_COPPER, true], [44, 5, L3_STEEL, false], [98, 6, L3_BLACK, false]], 7),
  paintOver(l3Pipes(l3Brick(5), [[14, 5, L3_STEEL, true], [28, 8, L3_COPPER, true]], 21), (x, y) => {
    // 配電の箱（黄色い警告ラベル付き）と、そこから下りる電線管
    if (x >= 40 && x <= 88 && y >= 48 && y <= 92) {
      if (x < 43 || x > 85 || y < 51 || y > 89) return [60, 62, 60];
      if (y >= 56 && y <= 66 && x >= 52 && x <= 76) return ((x + y) >> 2) % 2 ? [200, 170, 30] : [26, 24, 20];
      const v = (rnd() - .5) * 8; return [104 + v, 108 + v, 102 + v];
    }
    if (y > 92 && (Math.abs(x - 54) < 2 || Math.abs(x - 74) < 2)) return [70, 72, 70];
    return null;
  }),
].map(withMip);

// 天井：鉄骨の梁と、通路に沿って走るケーブルラック（0: x 方向 / 1: y 方向）
function l3Ceil(alongX) {
  const fb = makeFbm(5);
  return makeTex((x, y) => {
    const along = alongX ? y : x, across = alongX ? x : y, v = fb(x, y) * 8 + (rnd() - .5) * 8;
    if (across % 64 < 8) return [52 + v, 34 + v, 28 + v];                     // 横切る梁（錆止めの赤）
    for (const [c, r] of [[30, 8], [52, 5], [98, 9]]) {
      const d = (along - c) / r;
      if (Math.abs(d) < 1) { const s = .35 + .65 * Math.sqrt(1 - d * d); return [(118 + v) * s, (96 + v) * s, (70 + v) * s]; }
    }
    if (along > 66 && along < 86) return (across % 10 < 2) ? [70 + v, 70 + v, 72 + v] : [22 + v * .5, 21 + v * .5, 20 + v * .5];   // ケーブルラック
    return [28 + v, 24 + v, 22 + v];
  });
}
const l3CeilTex = [withMip(l3Ceil(true)), withMip(l3Ceil(false))];
// 天井の照明：金網に入った四角い作業灯
function l3Lamp(on) {
  const base = l3Ceil(true);
  return withMip(makeTex((x, y) => {
    const ax = Math.abs(x - 64), ay = Math.abs(y - 64);
    if (ax < 18 && ay < 9) {
      if ((x % 6 < 1 || y % 6 < 1) && ax < 17) return [44, 42, 40];           // 金網
      return on ? [255, 222, 168] : [64, 58, 50];
    }
    if (ax < 21 && ay < 12) return [36, 34, 32];
    const i = y * TS + x; return [base.r[i], base.g[i], base.b[i]];
  }));
}
const l3LampTex = l3Lamp(true), l3DeadLampTex = l3Lamp(false);

// 床：縞鋼板 / 排水溝の格子があるコンクリート
const l3FloorTex = [
  withMip(makeTex((x, y) => {
    const v = (rnd() - .5) * 10, u = (x + y * (((x >> 4) + (y >> 4)) % 2 ? 1 : -1)) & 15;
    const bump = ((x & 15) > 3 && (x & 15) < 12 && (y & 15) > 6 && (y & 15) < 9 && (((x >> 4) + (y >> 4)) % 2)) ||
      ((y & 15) > 3 && (y & 15) < 12 && (x & 15) > 6 && (x & 15) < 9 && !(((x >> 4) + (y >> 4)) % 2));
    const grime = Math.sin(x * .07) * Math.sin(y * .05) > .5 ? -16 : 0;
    return bump ? [98 + v + grime, 96 + v + grime, 92 + v + grime] : [70 + v + grime + (u < 1 ? 4 : 0), 68 + v + grime, 66 + v + grime];
  })),
  withMip(blurTex(makeTex((x, y) => {
    const v = (rnd() - .5) * 14;
    if (Math.abs(x - 64) < 10 && y % 6 < 3) return [20, 19, 18];               // 排水溝の格子
    if (Math.abs(x - 64) < 12) return [60, 60, 58];
    return [84 + v, 78 + v, 72 + v];
  }), 1)),
];

// ブレーカー（down=切 / up=入）
function l3Breaker(up) {
  return withMip(paintOver(l3Brick(9), (x, y) => {
    if (x < 26 || x > 101 || y < 16 || y > 112) return null;
    if (x < 29 || x > 98 || y < 19 || y > 109) return [54, 56, 54];
    if (y < 28) return ((x + y) >> 2) % 2 ? [196, 166, 30] : [24, 22, 18];      // 警告の縞
    if (Math.hypot(x - 64, y - 100) < 4) return up ? [80, 255, 120] : [150, 30, 24];   // 表示灯
    if (x >= 58 && x <= 69 && y >= 38 && y <= 90) {
      const hy = up ? 40 : 74;
      if (y >= hy && y <= hy + 14) return y < hy + 5 ? [190, 40, 30] : [30, 30, 32];  // 取っ手（赤い握り）
      return [16, 16, 16];                                                        // 取っ手が動く溝
    }
    if (y >= 32 && y <= 35 && x > 38 && x < 90) return [140, 140, 130];          // 銘板
    const v = (rnd() - .5) * 8; return [100 + v, 104 + v, 98 + v];
  }));
}
const l3BrkOffTex = l3Breaker(false), l3BrkOnTex = l3Breaker(true);
// 1960 年代のコンピューター（テープのリール・ランプの列・垂れた印字の紙）
const l3PcTex = withMip(paintOver(l3Brick(11), (x, y) => {
  if (x < 8 || x > 119 || y < 6) return null;
  if (x < 11 || x > 116 || y < 9) return [96, 92, 82];
  for (const cx of [40, 88]) {
    const d = Math.hypot(x - cx, y - 38);
    if (d < 18) {
      if (d < 4) return [40, 38, 36];
      if (d > 16) return [70, 66, 60];
      const a = Math.atan2(y - 38, x - cx);
      return Math.cos(a * 3) > .8 ? [150, 146, 136] : [36, 32, 28];            // リールとテープ
    }
  }
  if (y >= 16 && y <= 60 && x >= 18 && x <= 110) return [54, 56, 58];         // リールの窓
  if (y >= 68 && y <= 84 && x >= 18 && x <= 110 && (x - 18) % 8 < 5 && (y - 68) % 8 < 5) {
    const h = Math.sin(x * 3.1 + y * 7.7) * 999 % 1;
    return h > .4 ? [230, 190, 80] : h > 0 ? [200, 60, 40] : [60, 50, 40];     // ランプの列
  }
  if (y >= 92 && x >= 40 && x <= 88) return (y % 5 === 0 && x > 44 && x < 84) ? [120, 120, 116] : [214, 210, 196];   // 印字された紙
  const v = (rnd() - .5) * 8; return [158 + v, 152 + v, 136 + v];
}));
// 監視カメラのモニター（2×2 のブラウン管）
const l3MonTex = withMip(paintOver(l3Brick(13), (x, y) => {
  if (x < 12 || x > 115 || y < 18 || y > 112) return null;
  const sx = x < 64 ? 14 : 66, sy = y < 66 ? 20 : 68;
  const lx = x - sx, ly = y - sy;
  if (lx >= 4 && lx <= 42 && ly >= 4 && ly <= 38) {
    // 映っているのは、どこかの通路（奥に向かってすぼまる）
    const cx = lx - 23, d = Math.abs(cx) / (6 + ly * .4), v = (rnd() - .5) * 40;
    const g = d < 1 ? 70 + ly * 1.4 : 30 + ly * .5;
    return [g * .7 + v, g + v, g * .8 + v];
  }
  const v = (rnd() - .5) * 6; return [36 + v, 36 + v, 38 + v];
}));
// 牢屋の鉄格子（奥は暗い独房）
const l3BarsTex = withMip(paintOver(l3Brick(17), (x, y) => {
  if (x < 14 || x > 113 || y < 12) return null;
  if (x < 17 || x > 110 || y < 15) return [62, 60, 58];
  const bx = (x - 17) % 12;
  if (bx < 4 || (Math.abs(y - 44) < 2) || (Math.abs(y - 104) < 2)) {
    const s = bx < 4 ? .45 + .55 * Math.sin((bx + .5) / 4 * Math.PI) : .8;
    return [96 * s, 94 * s, 92 * s];
  }
  if (y > 96 && x > 24 && x < 80) return [26, 22, 20];                            // 簡易ベッドの影
  const v = (rnd() - .5) * 5; return [10 + v, 9 + v, 9 + v];
}));
// 赤いハンドルのバルブ（縦に下りるパイプの途中）
const l3ValveTex = withMip(paintOver(l3Brick(19), (x, y) => {
  const d = Math.hypot(x - 64, y - 60);
  if (d < 20 && (d > 16 || Math.abs(x - 64) < 2 || Math.abs(y - 60) < 2 || d < 4)) return [180, 30, 26];
  if (Math.abs(x - 64) < 7) { const s = .35 + .65 * Math.cos((x - 64) / 7 * 1.5); return [178 * s, 104 * s, 58 * s]; }
  return null;
}));
// 標示板（canvas で文字を描く）
const l3SignCache = new Map();     // 同じ札は一度だけ作る（階層を作り直すたびに描かない）
function l3Sign(kind, text, sub = '') {
  const key = kind + text + sub;
  if (!l3SignCache.has(key)) l3SignCache.set(key, l3SignDraw(kind, text, sub));
  return l3SignCache.get(key);
}
function l3SignDraw(kind, text, sub) {
  const base = l3Brick(23);
  return withMip(canvasTex(base, c => {
    const col = { room: ['#e8e4d6', '#1d3e8a', '#1d3e8a'], danger: ['#d8b320', '#111', '#111'], exit: ['#1c8a3e', '#f2f2ea', '#f2f2ea'], stop: ['#e8e4d6', '#b0201a', '#b0201a'] }[kind];
    c.fillStyle = '#2a2826'; c.fillRect(14, 30, 100, 52);
    c.fillStyle = col[0]; c.fillRect(16, 32, 96, 48);
    c.strokeStyle = col[1]; c.lineWidth = 3; c.strokeRect(20, 36, 88, 40);
    c.fillStyle = col[2]; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 22px sans-serif'; c.fillText(text, 64, sub ? 52 : 57);
    if (sub) { c.font = 'bold 11px sans-serif'; c.fillText(sub, 64, 70); }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(16, 76, 96, 4);
  }));
}
// 非常口の扉（locked：表示灯が赤・上の非常口灯は消えている / open：緑に点く）
function l3ExitDoor(open) {
  const base = paintOver(l3Brick(29), (x, y) => {
    if (x < 22 || x > 105 || y < 30) return null;
    if (x < 25 || x > 102 || y < 33) return [46, 50, 48];
    if (Math.abs(x - 64) < 1) return [30, 32, 30];
    if (y >= 74 && y <= 78 && x > 30 && x < 98) return [150, 150, 146];          // 押し棒
    const v = (rnd() - .5) * 8; return [70 + v, 88 + v, 78 + v];
  });
  return withMip(canvasTex(base, c => {
    c.fillStyle = open ? '#29d65a' : '#1a2a1e'; c.fillRect(34, 6, 60, 20);
    c.fillStyle = open ? '#f4fff4' : '#3a4a3e'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('非常口', 64, 17);
    c.fillStyle = open ? '#4dff7a' : '#c0261c'; c.beginPath(); c.arc(112, 60, 4, 0, 7); c.fill();
  }));
}
const l3ExitLockedTex = l3ExitDoor(false), l3ExitOpenTex = l3ExitDoor(true);

// 置物：永久に動き続ける発電機（はずみ車が回る 4 コマ）
const l3GenFrames = [0, 1, 2, 3].map(k => makeSprite((x, y) => {
  const dx = x - 32;
  if (y < 18 || Math.abs(dx) > 28) return (y >= 4 && y < 18 && Math.abs(dx - 18) < 3) ? [60, 58, 54] : null;   // 排気管
  const fx = x - 14, fy = y - 40, d = Math.hypot(fx, fy);
  if (d < 11) {
    const a = Math.atan2(fy, fx) + k * Math.PI / 8;
    if (d < 3) return [40, 40, 40];
    return Math.cos(a * 3) > .7 ? [150, 150, 140] : [70, 70, 66];               // はずみ車
  }
  if (y > 58) return [34, 34, 32];                                                // 台座
  if (x > 34 && x < 54 && y > 26 && y < 40) {
    const g = Math.hypot(x - 44, y - 33);
    if (g < 5) return g < 4 ? [150, 146, 130] : [40, 40, 40];                      // 圧力計
  }
  const v = ((x * 7 + y * 3) % 5) * 2; return [74 + v, 88 + v, 70 + v];          // 緑灰色の胴
}));
// 置物：電源につながっていないのに動く機械（a/b：ランプが点滅 / hot：熱を持って赤い / wreck：破裂した跡）
function l3MachineSprite(mode, lamp) {
  return makeSprite((x, y) => {
    const dx = x - 32;
    if (Math.abs(dx) > 20 || y < 10) return null;
    if (mode === 'wreck') {
      if (y < 30 + Math.abs(Math.sin(x * .9)) * 14) return null;                  // 上半分が吹き飛んでいる
      return ((x + y) % 3) ? [26, 22, 20] : [70, 40, 24];
    }
    if (Math.abs(dx) > 18 || y < 12) return [40, 40, 40];
    if (y > 14 && y < 20 && Math.abs(dx - 10) < 3) return lamp;                    // 表示灯
    for (const gx of [-8, 6]) { const g = Math.hypot(dx - gx, y - 30); if (g < 6) return g < 5 ? [200, 196, 180] : [30, 30, 30]; }   // 計器
    if (y > 42 && y < 56 && (y % 4) < 2) return mode === 'hot' ? [255, 90 + (x % 3) * 20, 30] : [30, 30, 30];   // 排熱の格子
    const v = (x * 5 + y) % 4; return mode === 'hot' ? [140 + v * 4, 70, 52] : [96 + v * 3, 98 + v * 3, 92 + v * 3];
  });
}
const l3Machine = {
  a: l3MachineSprite('a', [60, 220, 90]), b: l3MachineSprite('a', [20, 60, 30]),
  ha: l3MachineSprite('a', [255, 60, 40]), hb: l3MachineSprite('a', [70, 20, 16]),
  hot: l3MachineSprite('hot', [255, 40, 30]), wreck: l3MachineSprite('wreck'),
};

// ============ Level 4（The Abandoned Office：白い光が差し込む、がらんとしたオフィス） ============
// 白い塗り壁（下に幅木）
function l4Wall(kind) {
  const fb = makeFbm(5);
  return makeTex((x, y) => {
    const v = fb(x, y) * 4 + (rnd() - .5) * 5;
    let c = [200 + v, 201 + v, 198 + v];
    if (y > 118) c = [58 + v, 58 + v, 60 + v];                                    // 幅木
    if (kind === 1 && Math.abs(x - 64) < 3 && y > 6) c = [176 + v, 178 + v, 176 + v];   // 柱の継ぎ目
    if (kind === 2 && y > 100 && y < 112 && x > 20 && x < 108) {                  // パネルヒーター
      c = (x % 6 < 2) ? [160 + v, 160 + v, 156 + v] : [214 + v, 214 + v, 210 + v];
    }
    return c;
  });
}
const l4WallTex = [l4Wall(0), l4Wall(1), l4Wall(2)].map(withMip);
// 窓：外は異様に強い白い光で、何も見えない（shadow：人魚のような黒い影が横切る）
function l4Window(shadow) {
  return withMip(makeTex((x, y) => {
    if (y < 14 || y > 104 || x < 6 || x > 121) {
      const v = (rnd() - .5) * 4;
      if (y > 104 && y < 112) return [150 + v, 112 + v, 70 + v];                  // 木の窓台
      if (y > 118) return [58, 58, 60];
      return [196 + v, 198 + v, 196 + v];
    }
    if (x < 10 || x > 117 || y < 18 || y > 100 || Math.abs(x - 64) < 3) return [120, 122, 124];   // 窓枠
    if (shadow) {
      // 尾びれのある、人の上半身のような影
      const dx = x - 70, dy = y - 56;
      const body = (dx / 26) ** 2 + (dy / 9) ** 2 < 1, head = Math.hypot(x - 98, y - 52) < 7;
      const tail = x < 46 && x > 22 && Math.abs(dy + (x - 46) * .35) < (46 - x) * .45;
      if (body || head || tail) return [44, 48, 56];
    }
    return [252, 254, 255];
  }));
}
const l4WinTex = l4Window(false), l4WinShadowTex = l4Window(true);
// 天井：吸音板（格子）。灯具は管が抜かれて空っぽ
function l4CeilBase() {
  return makeTex((x, y) => {
    const v = (rnd() - .5) * 7;
    if (x % 64 < 2 || y % 64 < 2) return [150, 150, 148];
    return (x * 7 + y * 13) % 23 < 2 ? [176 + v, 176 + v, 172 + v] : [208 + v, 208 + v, 204 + v];   // 小さな穴
  });
}
const l4CeilTex = [withMip(l4CeilBase())];
const l4LightTex = l4CeilTex[0];               // 窓の光が当たるマスも、天井は同じ吸音板
const l4EmptyFixtureTex = withMip(paintOver(l4CeilBase(), (x, y) => {
  if (x < 18 || x > 109 || y < 30 || y > 97) return null;
  if (x < 21 || x > 106 || y < 33 || y > 94) return [170, 170, 168];
  if ((x - 21) % 14 < 2 || (y - 33) % 12 < 2) return [196, 198, 200];            // ルーバーの格子
  return [92, 92, 94];                                                            // 管が抜かれた空洞
}));
// 床：灰色がかった青のタイルカーペット（ところどころ剥がれと配線の跡）
const l4FloorTex = [
  withMip(blurTex(makeTex((x, y) => {
    const v = (rnd() - .5) * 22, tile = ((x >> 5) + (y >> 5)) % 2 ? 4 : -3;
    if (x % 32 === 0 || y % 32 === 0) return [70, 74, 82];
    return [92 + v + tile, 98 + v + tile, 108 + v + tile];
  }), 1)),
  withMip(blurTex(makeTex((x, y) => {
    const v = (rnd() - .5) * 22;
    if (Math.hypot(x - 70, y - 60) < 22 + Math.sin(x * .4) * 3) return [120 + v * .5, 116 + v * .5, 108 + v * .5];   // 剥がれた所（下地）
    return [92 + v, 98 + v, 108 + v];
  }), 1)),
];
// 木の扉（細長い縦のガラス窓つき）
function l4DoorDraw(label) {
  const base = paintOver(l4Wall(0), (x, y) => {
    if (x < 30 || x > 97 || y < 10) return null;
    if (x < 33 || x > 94 || y < 13) return [210, 210, 206];
    if (x > 44 && x < 52 && y > 24 && y < 70) return [40, 46, 52];                  // 縦長のガラス
    if (x >= 82 && x <= 89 && y >= 64 && y <= 68) return [190, 190, 186];           // 取っ手
    const v = (rnd() - .5) * 8 + Math.sin(y * .7 + x * .05) * 6;                    // 木目
    return [178 + v, 136 + v, 84 + v];
  });
  return withMip(label ? canvasTex(base, c => {
    c.fillStyle = '#e8e8e2'; c.fillRect(58, 26, 28, 14);
    c.fillStyle = '#333'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 72, 33);
  }) : base);
}
const l4DoorTex = l4DoorDraw(''), l4DoorWcTex = l4DoorDraw('WC'), l4DoorLockerTex = l4DoorDraw('更衣室');
// 自動販売機
const l4VendTex = withMip(paintOver(l4Wall(0), (x, y) => {
  if (x < 20 || x > 107 || y < 6) return null;
  if (x < 23 || x > 104 || y < 9) return [60, 64, 70];
  if (y > 14 && y < 70 && x > 28 && x < 82) {                                     // 商品の窓
    const row = ((y - 14) / 14) | 0, slot = ((x - 28) / 9) | 0;
    if ((y - 14) % 14 < 2) return [180, 184, 190];
    const h = Math.abs(Math.sin(row * 17 + slot * 5)) * 3 | 0;
    return (x - 28) % 9 < 6 ? [[90, 180, 220], [230, 220, 200], [200, 80, 60]][h] : [30, 34, 40];
  }
  if (x > 86 && x < 100 && y > 20 && y < 60) return (y % 6 < 3) ? [40, 40, 44] : [200, 60, 50];   // ボタン
  if (y > 84 && y < 100 && x > 32 && x < 96) return [24, 24, 26];                // 取り出し口
  const v = (rnd() - .5) * 6; return [200 + v, 46 + v, 40 + v];
}));
// ロッカー
const l4LockerTex = withMip(paintOver(l4Wall(0), (x, y) => {
  if (x < 4 || x > 123 || y < 8) return null;
  const lx = (x - 4) % 40;
  if (lx < 2) return [70, 78, 84];
  if (lx > 14 && lx < 26 && ((y > 20 && y < 24) || (y > 28 && y < 32) || (y > 36 && y < 40))) return [50, 56, 60];   // 通気の切れ目
  if (lx > 30 && lx < 34 && y > 60 && y < 72) return [170, 172, 170];            // 取っ手
  const v = (rnd() - .5) * 6; return [112 + v, 132 + v, 140 + v];
}));
// トイレの個室の扉
const l4WcTex = withMip(paintOver(l4Wall(0), (x, y) => {
  if (x < 16 || x > 111 || y < 12) return null;
  if (x < 19 || x > 108) return [160, 162, 166];
  if (x > 92 && x < 100 && y > 60 && y < 66) return [60, 200, 90];                // 空き（緑）
  const v = (rnd() - .5) * 5; return [214 + v, 218 + v, 222 + v];
}));
// 壁の上の Wi-Fi ルーター（ランプが光っている）と、下のコンセント
const l4WifiTex = withMip(paintOver(l4Wall(0), (x, y) => {
  if (y > 12 && y < 26 && x > 40 && x < 88) {
    if (y < 15) return [236, 236, 236];
    if (y > 20 && y < 23 && x > 48 && x < 80 && x % 6 < 2) return [60, 220, 120];
    return [232, 232, 230];
  }
  if (y >= 2 && y <= 12 && (Math.abs(x - 46) < 2 || Math.abs(x - 82) < 2)) return [40, 40, 40];   // アンテナ
  return null;
}));
const l4OutletTex = withMip(paintOver(l4Wall(0), (x, y) => {
  if (x > 54 && x < 74 && y > 96 && y < 114) {
    if (((Math.abs(x - 60) < 1 || Math.abs(x - 68) < 1) && (Math.abs(y - 101) < 3 || Math.abs(y - 109) < 3))) return [40, 40, 40];
    return [236, 234, 228];
  }
  return null;
}));
// 置物：ウォータークーラー
const l4CoolerSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y >= 6 && y < 24 && Math.abs(dx) < 9 - (y < 9 ? 3 : 0)) return [120, 180, 230];   // 水のボトル
  if (y >= 24 && y < 62 && Math.abs(dx) < 11) {
    if (y > 30 && y < 34 && Math.abs(dx) < 6) return dx < 0 ? [40, 90, 220] : [220, 50, 40];   // 冷水・温水の栓
    if (y > 38 && y < 42 && Math.abs(dx) < 8) return [70, 70, 72];
    return [228, 228, 224];
  }
  return null;
});
// 置物：壁際の机（手回し計算機・トランシーバー・電圧計・充電コード）
const l4DeskSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y >= 38 && y < 42 && Math.abs(dx) < 30) return [150, 120, 84];             // 天板
  if (y >= 42 && y < 64 && (Math.abs(dx + 27) < 2 || Math.abs(dx - 27) < 2)) return [80, 80, 82];   // 脚
  if (y >= 28 && y < 38 && dx > -24 && dx < -10) return y < 31 ? [60, 60, 60] : [96, 90, 80];        // 手回し計算機
  if (y >= 20 && y < 38 && Math.abs(dx + 2) < 3) return y < 24 ? [30, 30, 30] : [50, 54, 50];         // トランシーバー
  if (y >= 30 && y < 38 && dx > 8 && dx < 20) return (y > 31 && y < 35 && dx > 10 && dx < 18) ? [220, 214, 190] : [40, 40, 40];   // 電圧計
  if (y >= 37 && y < 38 && dx > 20 && dx < 28) return [20, 20, 20];              // 充電コード
  if (y > 41 && y < 52 && dx > 22 && Math.abs(dx - 24 - (y - 42) * .3) < 1) return [20, 20, 20];
  return null;
});

// ============ Level 5（The Hotel：鮮やかな装飾の、果てしないホテル） ============
// クリーム色のダマスク柄の壁紙と、下半分は黒クルミ材の腰板（kind 1：真鍮の壁掛け灯 2：小さな額）
function l5Wall(kind) {
  const fb = makeFbm(4);
  return makeTex((x, y) => {
    const v = fb(x, y) * 4 + (rnd() - .5) * 6;
    if (y > 121) return [40 + v, 26 + v, 18 + v];                                  // 幅木
    if (y > 84) {                                                                  // 腰板
      const px = x % 64, py = y - 84;
      const frame = px < 6 || px > 57 || py < 5 || py > 32;
      const g = Math.sin(y * .9 + x * .06) * 5;
      return frame ? [92 + v + g, 58 + v + g, 34 + v] : [74 + v + g, 44 + v + g, 26 + v];
    }
    if (y > 78) return [178 + v, 138 + v, 70 + v];                                 // 金色の見切り
    // ダマスク柄（ひし形の連なり）
    const dx = Math.abs(((x + 16) % 32) - 16), dy = Math.abs(((y + 20) % 40) - 20);
    const motif = Math.abs(dx * 1.25 + dy - 14) < 1.6 || (dx < 2 && dy < 6);
    let c = motif ? [206 + v, 176 + v, 112 + v] : [226 + v, 208 + v, 166 + v];
    if (kind === 1) {                                                              // 壁掛け灯
      const lx = x - 64, ly = y - 40;
      if (Math.abs(lx) < 3 && ly > 4 && ly < 20) c = [150, 110, 50];
      if (Math.hypot(lx, ly + 2) < 9 && ly < 4) c = [255, 236, 190];
      else if (Math.hypot(lx, ly) < 26) c = c.map((q, k) => q + (26 - Math.hypot(lx, ly)) * [1.6, 1.2, .5][k]);
    }
    if (kind === 2 && x > 46 && x < 82 && y > 24 && y < 62) {                      // 小さな額（風景画）
      if (x < 50 || x > 78 || y < 28 || y > 58) c = [170, 128, 56];
      else c = y < 44 ? [120 + v, 150 + v, 170 + v] : [80 + v, 110 + v, 60 + v];
    }
    return c;
  });
}
const l5WallTex = [l5Wall(0), l5Wall(1), l5Wall(2)].map(withMip);
// 肖像画（目がこちらを追う：look -1=左 0=正面 1=右）
function l5Portrait(look) {
  return withMip(paintOver(l5Wall(0), (x, y) => {
    if (x < 34 || x > 93 || y < 10 || y > 76) return null;
    if (x < 40 || x > 87 || y < 16 || y > 70) return ((x + y) % 5 < 2) ? [210, 170, 80] : [160, 118, 46];   // 金の額縁
    const cx = 64, v = (rnd() - .5) * 6;
    const face = ((x - cx) / 12) ** 2 + ((y - 36) / 15) ** 2 < 1;
    const body = y > 50 && Math.abs(x - cx) < (y - 44) * 1.1;
    const hair = ((x - cx) / 14) ** 2 + ((y - 30) / 14) ** 2 < 1 && y < 32;
    for (const ex of [cx - 5, cx + 5]) {
      if (Math.abs(x - ex) < 3 && Math.abs(y - 35) < 1.6) return Math.abs(x - ex - look * 1.5) < 1 ? [10, 8, 6] : [226, 220, 204];
    }
    if (hair) return [40 + v, 28 + v, 20 + v];
    if (face) return [196 + v, 156 + v, 126 + v];
    if (body) return [50 + v, 30 + v, 40 + v];
    return [52 + v, 46 + v, 34 + v];                                               // 暗い背景
  }));
}
const l5PortraitTex = [l5Portrait(-1), l5Portrait(0), l5Portrait(1)];
// 壁紙に浮き出た人の顔
const l5FaceTex = withMip(paintOver(l5Wall(0), (x, y, c) => {
  const dx = x - 64, dy = y - 40;
  const r = (dx / 18) ** 2 + (dy / 24) ** 2;
  if (r > 1) return null;
  let k = 1.12 - r * .45;                                                          // 壁紙が盛り上がった、青白い顔
  if ((Math.abs(dx + 7) < 4 || Math.abs(dx - 7) < 4) && Math.abs(dy + 4) < 2.5) k = .12;   // 目のくぼみ
  if (Math.abs(dx) < 6 && Math.abs(dy - 11) < 1.5) k = .25;                                // 口
  if (Math.abs(dx) < 1.5 && dy > -2 && dy < 6) k = .7;
  return c.map(q => q * k);
}));
// 客室の扉（真鍮の部屋番号）
const l5RoomDoorBase = paintOver(l5Wall(0), (x, y) => {
  if (x < 30 || x > 97 || y < 8) return null;
  if (x < 34 || x > 93 || y < 12) return [230, 214, 176];
  const pan = ((x > 40 && x < 87) && ((y > 20 && y < 60) || (y > 68 && y < 116)));
  if (x >= 82 && x <= 88 && y >= 64 && y <= 70) return [210, 170, 70];              // 取っ手
  const g = Math.sin(y * .8 + x * .1) * 5, v = (rnd() - .5) * 6;
  return pan ? [96 + g + v, 54 + g + v, 32 + v] : [78 + g + v, 42 + g + v, 24 + v];
});
const l5RoomDoorCache = new Map();
// 扉は数が多いので、実際に画面に映ったときに初めて描く
function l5RoomDoorTex(no) {
  if (!l5RoomDoorCache.has(no)) {
    let real = null;
    const get = () => real || (real = withMip(canvasTex(l5RoomDoorBase, c => {
      c.fillStyle = '#c9a24a'; c.fillRect(52, 26, 24, 11);
      c.fillStyle = '#2a1a08'; c.font = 'bold 9px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(no), 64, 32);
    })));
    l5RoomDoorCache.set(no, { get near() { return get().near; }, get far() { return get().far; } });
  }
  return l5RoomDoorCache.get(no);
}
// エレベーター（真鍮の扉と階数表示）
const l5ElevTex = withMip(paintOver(l5Wall(0), (x, y) => {
  if (x < 18 || x > 109 || y < 4) return null;
  if (y < 16) return (x > 50 && x < 78 && y > 6 && y < 14) ? ((x - 52) % 6 < 3 && y > 8 && y < 12 ? [255, 150, 60] : [30, 20, 10]) : [150, 110, 50];   // 階数表示
  if (x < 24 || x > 103) return [170, 130, 60];
  if (Math.abs(x - 64) < 1) return [60, 40, 20];
  const v = Math.sin(x * .3) * 8 + (rnd() - .5) * 6;
  return [196 + v, 160 + v, 92 + v];
}));
// 壁掛けの電話
const l5PhoneTex = withMip(paintOver(l5Wall(0), (x, y) => {
  if (x > 52 && x < 76 && y > 34 && y < 70) {
    if (y < 42 && (x < 56 || x > 72)) return [20, 16, 14];                          // 受話器の両端
    if (y < 40) return [28, 22, 18];
    if (Math.hypot(x - 64, y - 54) < 7) return Math.hypot(x - 64, y - 54) < 3 ? [200, 190, 170] : [60, 50, 40];   // ダイヤル
    return [36, 28, 22];
  }
  if (x > 70 && x < 74 && y >= 70 && y < 90) return [20, 16, 14];                   // コード
  return null;
}));
// 「LOBBY」の扉と案内板
const l5LobbyTex = withMip(canvasTex(paintOver(l5Wall(0), (x, y) => {
  if (x < 14 || x > 113 || y < 22) return null;
  if (x < 18 || x > 109 || y < 26) return [214, 176, 80];
  if (Math.abs(x - 64) < 2) return [120, 90, 30];
  if (y > 36 && y < 76 && (x - 26) % 44 < 30 && (x - 26) % 44 > 4 && (x - 26) % 44 > 0) return [255, 236, 190];   // すりガラスの向こうが明るい
  return [150, 30, 30];
}), c => {
  c.fillStyle = '#d6b050'; c.fillRect(36, 4, 56, 14);
  c.fillStyle = '#3a0c0c'; c.font = 'bold 11px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOBBY', 64, 11);
}));
const l5LobbySignCache = new Map();
function l5LobbySign(arrow) {
  if (!l5LobbySignCache.has(arrow)) l5LobbySignCache.set(arrow, withMip(canvasTex(l5Wall(0), c => {
    c.fillStyle = '#c9a24a'; c.fillRect(30, 30, 68, 24);
    c.fillStyle = '#2a1a08'; c.font = 'bold 12px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(arrow < 0 ? '← LOBBY' : 'LOBBY →', 64, 43);
  })));
  return l5LobbySignCache.get(arrow);
}
// 階段（下り）
const l5StairsTex = withMip(canvasTex(paintOver(l5Wall(0), (x, y) => {
  if (x < 24 || x > 103 || y < 20) return null;
  if (x < 28 || x > 99 || y < 24) return [150, 110, 50];
  const step = ((y - 24) / 10) | 0;
  return (y - 24) % 10 < 2 ? [30, 20, 14] : [110 - step * 9, 30 - step * 2, 30 - step * 2];   // 赤い絨毯の階段が闇へ下りていく
}), c => {
  c.fillStyle = '#c9a24a'; c.fillRect(40, 4, 48, 13);
  c.fillStyle = '#2a1a08'; c.font = 'bold 9px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STAIRS ↓', 64, 10.5);
}));
// 壁の隙間（奥は真っ暗）
const l5GapTex = withMip(paintOver(l5Wall(0), (x, y) => {
  const dx = x - 60 - Math.sin(y * .25) * 4, w = 6 - Math.abs(y - 58) * .09;
  if (y > 22 && y < 96 && Math.abs(dx) < w) return Math.abs(dx) < w - 2 ? [6, 5, 4] : [60, 40, 24];
  if (y > 22 && y < 96 && Math.abs(dx) < w + 3 && rnd() < .4) return [150, 128, 90];   // ひび
  return null;
}));
// 赤い大理石の柱（エントランス）
const l5PillarTex = withMip(makeTex((x, y) => {
  if (y < 10 || (y > 112 && y < 118)) return [200, 160, 70];                       // 金の柱頭・柱礎
  if (y >= 118) return [60, 40, 26];
  const vein = Math.abs(Math.sin(x * .09 + y * .05 + Math.sin(y * .13) * 2)) < .06;
  const v = (rnd() - .5) * 10;
  return vein ? [220 + v, 190 + v, 170 + v] : [150 + v, 34 + v, 34 + v];
}));
// ビバリールームの扉（緑の壁に並ぶ、黒い両開きの扉）
const l5BevDoorTex = withMip(makeTex((x, y) => {
  const v = (rnd() - .5) * 6;
  if (y > 121) return [30, 24, 18];
  if (x < 22 || x > 105 || y < 14) {
    const d = Math.abs(((x + 8) % 16) - 8) + Math.abs(((y + 8) % 16) - 8) < 3;
    return d ? [180, 150, 70] : [40 + v, 70 + v, 50 + v];                           // 緑の壁紙
  }
  if (x < 26 || x > 101 || y < 18 || Math.abs(x - 64) < 1) return [180, 140, 60];
  if (Math.abs(x - 58) < 2 && Math.abs(y - 70) < 6 || Math.abs(x - 70) < 2 && Math.abs(y - 70) < 6) return [220, 180, 80];
  return [30 + v, 22 + v, 18 + v];
}));
// ボイラールームの壁（断熱材を巻いた白いパイプと、圧力計・バルブ）
const l5PipeWallTex = withMip(makeTex((x, y) => {
  const v = (rnd() - .5) * 10;
  const pipes = [[20, 9], [44, 6], [86, 11], [108, 5]];
  for (const [py, r] of pipes) if (Math.abs(y - py) < r) {
    const sh = 1 - Math.abs(y - py) / r * .5;
    if (x % 40 < 2) return [150 * sh, 140 * sh, 120 * sh];                          // 継ぎ目
    return [222 * sh + v, 218 * sh + v, 206 * sh + v];
  }
  if (Math.abs(x - 30) < 3 && y > 50 && y < 128) return [130 + v, 132 + v, 136 + v];   // 縦のパイプ
  if (Math.hypot(x - 90, y - 62) < 9) return Math.hypot(x - 90, y - 62) < 7 ? [230, 226, 210] : [40, 40, 40];   // 圧力計
  if (Math.abs(Math.hypot(x - 60, y - 66) - 10) < 1.5 || (Math.hypot(x - 60, y - 66) < 10 && (Math.abs(x - 60) < 1 || Math.abs(y - 66) < 1))) return [30, 30, 32];   // バルブの輪
  return [92 + v, 84 + v, 70 + v];
}));
// 天井：金の縁取りの格天井。灯りは小さなシャンデリア / ボイラールームはパイプだらけ
function l5CeilBase() {
  return makeTex((x, y) => {
    const v = (rnd() - .5) * 6, px = x % 128, py = y % 128;
    if (px < 2 || py < 2) return [150, 116, 66];
    if (px < 9 || py < 9) return [206 + v, 188 + v, 150 + v];                  // 一段低い縁
    if (px < 11 || py < 11) return [190, 156, 86];
    return [222 + v, 208 + v, 174 + v];
  });
}
const l5PipeCeil = makeTex((x, y) => {
  const v = (rnd() - .5) * 10;
  if (Math.abs((x % 42) - 21) < 9) { const sh = 1 - Math.abs((x % 42) - 21) / 9 * .5; return [210 * sh + v, 206 * sh + v, 194 * sh + v]; }
  if (Math.abs(y - 64) < 4) return [170, 120, 40];
  return [50 + v, 46 + v, 40 + v];
});
const l5CeilTex = [withMip(l5CeilBase()), withMip(l5PipeCeil)];
const l5LightTex = withMip(paintOver(l5CeilBase(), (x, y, c) => {
  const d = Math.hypot(x - 64, y - 64);
  if (d < 22 && ((x + y) % 7 < 2 || d < 10)) return d < 14 ? [255, 250, 230] : [255, 230, 170];   // 小さなシャンデリア
  if (d < 40) return c.map((q, k) => q + (40 - d) * [1.2, 1, .5][k]);
  return null;
}));
const l5DeadLightTex = l5CeilTex[0];
// 床：異国情緒の赤い絨毯 / 白と黒の大理石 / ボイラーの金網 / 緑の通路 / ビバリールームの絨毯 / 客室の絨毯
function l5Carpet(base, acc, gold) {
  return withMip(blurTex(makeTex((x, y) => {
    const v = (rnd() - .5) * 14;
    const dx = Math.abs(((x + 32) % 64) - 32), dy = Math.abs(((y + 32) % 64) - 32);
    if (Math.abs(dx + dy - 22) < 2.5 || (dx < 5 && dy < 5)) return gold.map(q => q + v);
    if (Math.abs(dx - dy) < 1.5 && dx + dy < 18) return acc.map(q => q + v);
    if (x % 64 < 3 || y % 64 < 3) return gold.map(q => q * .8 + v);
    return base.map(q => q + v);
  }), 1));
}
const l5FloorTex = [
  l5Carpet([140, 28, 30], [40, 60, 90], [200, 160, 70]),
  l5Carpet([196, 170, 120], [150, 40, 36], [120, 30, 30]),                     // エントランス：ベージュに赤の模様
  withMip(makeTex((x, y) => { const v = (rnd() - .5) * 10; return (x % 8 < 2 || y % 8 < 2) ? [40 + v, 40 + v, 42 + v] : [96 + v, 96 + v, 100 + v]; })),
  withMip(makeTex((x, y) => { const v = (rnd() - .5) * 12; return (y % 32 < 1) ? [20, 40, 30] : [34 + v, 96 + v, 60 + v]; })),
  l5Carpet([30, 70, 50], [120, 30, 30], [190, 150, 70]),
  l5Carpet([170, 140, 100], [120, 60, 40], [200, 170, 110]),
];

// ---- 置物 ----
const l5PlantSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y > 50 && Math.abs(dx) < 9 - (y - 50) * .2) return [70, 40, 26];             // 鉢
  if (y > 22 && y <= 50 && Math.abs(dx) < 1.5) return [80, 60, 30];
  for (let k = 0; k < 9; k++) {                                                    // 細長い葉（シュロ）
    const a = -Math.PI / 2 + (k - 4) * .38, L = 22 - Math.abs(k - 4) * 1.5;
    const t = ((x - 32) * Math.cos(a) + (y - 22) * Math.sin(a)) / L;
    const off = Math.abs(-(x - 32) * Math.sin(a) + (y - 22) * Math.cos(a) - t * t * 8);
    if (t > 0 && t < 1 && off < 1.6 * (1 - t) + .4) return [40 + k * 4, 100 + k * 5, 40];
  }
  return null;
});
const l5ChairSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y > 58 && (Math.abs(dx + 16) < 2 || Math.abs(dx - 16) < 2)) return [60, 36, 20];
  if (y > 24 && y < 42 && Math.abs(dx) < 16) return [200, 150, 60];                // 背もたれ（金色の布）
  if (y >= 42 && y <= 58 && Math.abs(dx) < 20) return Math.abs(dx) > 15 ? [170, 120, 50] : [160, 40, 40];
  return null;
});
const l5BedSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y > 30 && y < 40 && Math.abs(dx) < 30) return [80, 46, 26];                  // ヘッドボード
  if (y >= 40 && y < 54 && Math.abs(dx) < 30) return y < 44 ? [236, 232, 222] : [150, 30, 36];   // 枕と赤い掛け布団
  if (y >= 54 && y < 60 && (Math.abs(dx + 28) < 2 || Math.abs(dx - 28) < 2)) return [60, 36, 20];
  return null;
});
const l5DeskSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y > 36 && y < 62 && Math.abs(dx) < 30) return y < 40 ? [170, 130, 60] : (Math.abs(dx) % 12 < 1 ? [60, 36, 20] : [92, 54, 30]);   // 受付のカウンター
  if (y > 31 && y <= 36 && Math.abs(dx - 12) < 4) return y < 33 ? [230, 200, 110] : [200, 160, 70];   // 呼び鈴
  return null;
});
const l5TableSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y > 40 && y < 44 && Math.abs(dx) < 20) return [236, 232, 222];               // 白いクロス
  if (y >= 44 && y < 52 && Math.abs(dx) < 20 - (y - 44) * .5) return [226, 222, 212];
  if (y >= 52 && y < 64 && Math.abs(dx) < 2) return [60, 40, 24];
  if (y > 34 && y <= 40 && (Math.abs(dx + 8) < 1 || Math.abs(dx - 8) < 1)) return [200, 200, 210];   // グラス
  return null;
});
const l5ShelfSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y < 6 || Math.abs(dx) > 22) return null;
  if (Math.abs(dx) > 19 || (y - 6) % 14 < 2) return [70, 40, 22];
  const b = ((dx + 30) / 3) | 0, h = (b * 37) % 5;
  return [[120, 30, 30], [40, 60, 90], [140, 110, 50], [40, 80, 50], [90, 60, 40]][h];
});
// 吊り下げた布の袋（中に銅貨の入った白い箱）
const l5BagSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y < 6 && Math.abs(dx) < 1) return [60, 50, 40];
  if (y >= 6 && y < 26) { const w = 4 + (y - 6) * .5; if (Math.abs(dx) < w) return [176 - Math.abs(dx) * 2, 150 - Math.abs(dx) * 2, 110]; }
  return null;
});
// 巨大で幻想的なシャンデリアと、その下の麻雀卓
const l5ChandelierSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y < 3 && Math.abs(dx) < 1) return [200, 160, 70];
  if (y >= 3 && y < 19) {                                                          // 段になったクリスタル
    const w = 5 + (y - 3) * 1.6;
    if (Math.abs(dx) < w && ((x * 3 + y * 5) % 7 < 3)) return (y + x) % 4 ? [255, 244, 210] : [255, 200, 120];
    if (Math.abs(dx) < w && y % 5 === 0) return [220, 180, 90];
  }
  if (y >= 19 && y < 24 && Math.abs(dx) < 28 && x % 3 === 0) return [255, 236, 190];   // 垂れ下がる飾り
  return null;
});
const l5MahjongSprite = makeSprite((x, y) => {
  const dx = x - 32;
  if (y > 44 && y < 48 && Math.abs(dx) < 22) return [20, 110, 60];                 // 緑の卓
  if (y > 41 && y <= 44 && Math.abs(dx) < 20 && (x % 3 < 2)) return (x % 9 < 1) ? [40, 120, 60] : [236, 232, 214];   // 並んだ牌
  if (y >= 48 && y < 52 && Math.abs(dx) < 22) return [70, 40, 20];
  if (y >= 52 && y < 64 && (Math.abs(dx + 18) < 2 || Math.abs(dx - 18) < 2)) return [60, 36, 20];
  return null;
});
// ボイラールームの機械（青い箱 / 白い断熱タンク / 大きなバルブの輪）
const l5MachineSprites = [
  makeSprite((x, y) => {
    const dx = x - 32;
    if (y > 18 && y < 62 && Math.abs(dx) < 18) {
      if (y > 30 && y < 38 && Math.abs(dx) < 8) return (y % 2) ? [120, 130, 140] : [60, 66, 72];   // 通気口
      return [40 + (dx < 0 ? 0 : 10), 70, 100];
    }
    if (y >= 62 && Math.abs(dx) < 3) return [120, 120, 124];
    return null;
  }),
  makeSprite((x, y) => {
    const dx = x - 32;
    if (y > 6 && y < 60 && Math.abs(dx) < 16) { const sh = 1 - Math.abs(dx) / 16 * .4; return y % 14 < 1 ? [150, 146, 136] : [226 * sh, 222 * sh, 210 * sh]; }
    if (y >= 60 && Math.abs(dx) < 12) return [80, 80, 84];
    return null;
  }),
  makeSprite((x, y) => {
    const dx = x - 32, d = Math.hypot(dx, y - 30);
    if (Math.abs(d - 16) < 1.8 || (d < 16 && (Math.abs(dx) < 1 || Math.abs(y - 30) < 1))) return [30, 30, 32];
    if (y > 30 && Math.abs(dx) < 3) return [150, 150, 154];
    if (y > 48 && Math.abs(dx) < 14) return [200, 196, 186];
    return null;
  }),
];
// ============ Level 0.2（Remodeled Mess：改装された惨状） ============
// 白っぽい塗り壁に、えんじ色の細い帯。床は赤茶のカーペット、天井は白い吸音板と細長い蛍光灯
// kind 0:きれい 1:コンセント 2:石膏ボードのまま（塗りかけ） 3:剥がした跡から昔の黄色い壁紙 4:骨組みがむき出し
function l02Wall(kind) {
  const fb = makeFbm(5), fb2 = makeFbm(4);
  return makeTex((x, y) => {
    const v = fb(x, y) * 3 + (rnd() - .5) * 4;
    let c = [220 + v, 218 + v, 204 + v];
    if (y >= 104 && y <= 108) c = [112 + v * .5, 44 + v * .3, 40 + v * .3];        // えんじ色の帯
    if (y >= 122) c = [196 + v, 194 + v, 182 + v];                                  // 幅木
    if (kind === 1 && x >= 58 && x <= 69 && y >= 84 && y <= 100) {                  // コンセント
      c = (x === 58 || x === 69 || y === 84 || y === 100) ? [150, 150, 144] : [196, 196, 190];
      if (x >= 61 && x <= 66 && ((y >= 87 && y <= 90) || (y >= 94 && y <= 97))) c = (x === 62 || x === 65) ? [40, 40, 40] : [176, 176, 170];
    }
    if (kind === 2) {                                                               // 石膏ボード（継ぎ目のテープとネジ）
      c = [198 + v, 196 + v, 188 + v];
      if (Math.abs(x - 64) < 5) c = [214 + v, 212 + v, 204 + v];
      if ((x % 32 === 8 || x % 32 === 24) && y % 24 === 12) c = [150, 148, 140];
      if (y >= 122) c = [140 + v, 136 + v, 126 + v];
    }
    if (kind === 3) {                                                               // 剥がしかけ（下から Level 0 の壁紙）
      const s = fb2(x, y) + (y - 64) / 120;
      if (s > .15) { const i = y * TS + x; c = [yellowWalls[1].r[i], yellowWalls[1].g[i], yellowWalls[1].b[i]]; }
      else if (s > .1) c = [236, 234, 222];                                         // めくれた縁
    }
    if (kind === 4) {                                                               // 骨組み（間柱と断熱材）
      const sx = x % 42;
      if (sx < 7) c = [176 + v, 140 + v, 92 + v];
      else if (sx < 8) c = [110, 86, 56];
      else c = [214 + v * 2 + Math.sin(y * .5 + x * .3) * 10, 168 + v * 2, 120 + v];
      if (y > 120 || y < 4) c = [160 + v, 128 + v, 84 + v];                         // 床と天井の受け材
    }
    return c;
  });
}
const l02Walls = [l02Wall(0), l02Wall(1), l02Wall(2), l02Wall(3), l02Wall(4)];
const l02WallTex = l02Walls.map(withMip);
// 赤茶のカーペット（1:剥がされてコンクリート 2:養生シートとペンキの跡）
const fb02 = makeFbm(6);
const l02FloorTex = [
  withMip(blurTex(makeTex((x, y) => { const v = (rnd() - .5) * 30 + fb02(x, y) * 5; return [118 + v, 48 + v * .5, 42 + v * .45]; }), 1)),
  withMip(blurTex(makeTex((x, y) => {
    const v = (rnd() - .5) * 30, e = fb02(x, y) + Math.hypot(x - 64, y - 64) / 70;
    if (e < .9) { const g = (rnd() - .5) * 14; return [128 + g, 126 + g, 120 + g]; }   // 下地のコンクリート
    if (e < .95) return [70, 40, 30];
    return [118 + v, 48 + v * .5, 42 + v * .45];
  }), 1)),
  withMip(makeTex((x, y) => {
    const v = (rnd() - .5) * 6;
    if (Math.hypot(x - 40, y - 76) < 9 + fb02(x, y) * 4 || Math.hypot(x - 90, y - 30) < 4) return [232, 230, 220];   // こぼれたペンキ
    return (x + y * 2) % 37 < 2 ? [170 + v, 176 + v, 180 + v] : [196 + v, 202 + v, 206 + v];                  // 養生シートのしわ
  })),
];
// 天井：白い吸音板。照明は細長い蛍光灯
function l02CeilBase() {
  return makeTex((x, y) => {
    const v = (rnd() - .5) * 6;
    if (x % 64 < 2 || y % 64 < 2) return [186, 186, 180];
    return [226 + v, 226 + v, 220 + v];
  });
}
const l02CeilTex = withMip(l02CeilBase());
const l02CeilOpenTex = withMip(paintOver(l02CeilBase(), (x, y) => (x > 64 && y < 64) ? [40 + (rnd() * 10 | 0), 38, 34] : null));   // 板が 1 枚外れている
const l02LightTex = withMip(paintOver(l02CeilBase(), (x, y) => {
  if (x < 6 || x > 121 || y < 50 || y > 77) return null;
  if (x < 8 || x > 119 || y < 52 || y > 75) return [200, 200, 196];
  return [255, 255, 252];
}));
const l02DeadLightTex = withMip(paintOver(l02CeilBase(), (x, y) => {
  if (x < 6 || x > 121 || y < 50 || y > 77) return null;
  if (x < 8 || x > 119 || y < 52 || y > 75) return [180, 180, 176];
  return [196, 198, 196];
}));
// 白い扉（Level 0 の改装区画と、Level 0.2 の帰り道）
function l02DoorDraw(open) {
  return withMip(paintOver(l02Walls[0], (x, y) => {
    if (x < 28 || x > 99 || y < 10) return null;
    if (x < 30 || x > 97 || y < 12) return [120, 114, 100];                          // 枠の影
    if (x < 35 || x > 92 || y < 17) return [238, 236, 228];                          // 枠
    if (open) return [24 + (rnd() * 6 | 0), 20, 18];                                  // 開いた先は暗い
    if (x >= 80 && x <= 89 && y >= 64 && y <= 70) return y === 64 ? [230, 200, 120] : [176, 140, 60];   // 真鍮の取っ手
    const v = (rnd() - .5) * 5;
    if (x === 35 || x === 92) return [150, 146, 134];                                 // 扉と枠のすき間
    if (((x === 44 || x === 83) && y > 24 && y < 116) || ((y === 24 || y === 116 || y === 60 || y === 66) && x > 44 && x < 83)) return [178 + v, 174 + v, 162 + v];   // 鏡板の溝
    return [208 + v, 204 + v, 190 + v];
  }));
}
const l02DoorTex = l02DoorDraw(false), l02DoorOpenTex = l02DoorDraw(true);
// 開けても壁しかない扉（改装でふさがれた）
const l02FakeDoorTex = l02DoorTex;
// 改装の道具（脚立・ペンキ缶・石膏ボードの束・作業灯）
const l02LadderSprite = makeSprite((x, y) => {
  const l = Math.abs(x - (20 + y * .18)) < 2, r = Math.abs(x - (44 - y * .18)) < 2;
  if (y >= 4 && (l || r)) return [170, 172, 176];
  if (y >= 8 && y % 12 === 8 && x > 20 + y * .18 && x < 44 - y * .18) return [150, 152, 156];
  if (y < 5 && x >= 26 && x <= 38) return [200, 70, 40];
  return null;
});
const l02CansSprite = makeSprite((x, y) => {
  const can = (cx, top, col) => {
    if (y < top || Math.abs(x - cx) > 7) return null;
    if (y === top || y === top + 1) return [180, 180, 176];
    if (y > top + 6 && y < top + 13) return col;
    return [200 + (x - cx) * 3, 200 + (x - cx) * 3, 196 + (x - cx) * 3];
  };
  return can(20, 46, [230, 230, 224]) || can(38, 48, [120, 44, 40]) || (y > 60 && x > 6 && x < 58 ? [236, 234, 226] : null);
});
const l02BoardsSprite = makeSprite((x, y) => {
  if (y < 34 || x < 4 || x > 60) return null;
  if ((y - 34) % 5 === 0) return [168, 164, 154];
  return [212 - (x % 9 === 0 ? 10 : 0), 208, 198];
});
const l02WorkLightSprite = makeSprite((x, y) => {
  if (Math.abs(x - 32) < 2 && y > 26) return [60, 60, 62];
  if (y > 60 && Math.abs(x - 32) < 12) return [60, 60, 62];
  if (y >= 12 && y <= 26 && Math.abs(x - 32) < 10) return (y > 14 && Math.abs(x - 32) < 8) ? [255, 246, 200] : [230, 180, 30];
  return null;
});

// ============ Level 0.3（The Icy Rooms：凍りついた部屋） ============
// Level 0 と同じ造りだが、何もかもが青白く凍っている。壁紙は水玉と山形の二種類
// kind 0:水玉 1:山形の縞 2:下から霜 3:氷に覆われた
function l03Wall(kind) {
  const fb = makeFbm(5), fb2 = makeFbm(4);
  return makeTex((x, y) => {
    const v = fb(x, y) * 4 + (rnd() - .5) * 6;
    let c = [128 + v, 196 + v, 192 + v];
    if (kind === 0 || kind === 2) {
      const dx = (x % 16) - 8, dy = ((y + ((x >> 4) & 1) * 8) % 16) - 8;
      if (dx * dx + dy * dy < 3) c = [70 + v, 120 + v, 122 + v];                     // 水玉
    } else if (kind === 1 || kind === 3) {
      const xm = x % 32;
      if (xm < 2 || xm > 29) c = [100 + v, 160 + v, 158 + v];                        // 縦の縞
      const cy = (y % 32) - Math.abs(xm - 16) * .6;
      if (xm > 6 && xm < 26 && cy > 8 && cy < 13) c = [96 + v, 154 + v, 154 + v];    // 山形
      if (Math.abs(xm - 16) < 2 && (y % 32) > 22 && (y % 32) < 28) c = [80 + v, 130 + v, 132 + v];   // 小さな飾り
    }
    if (y >= 118) c = [90 + v, 140 + v, 140 + v];                                     // 巾木
    // 霜：下から白くなる
    const frost = kind === 2 ? Math.max(0, (y - 60) / 68 + fb2(x, y) * .35) : kind === 3 ? 1 : (y > 112 ? .25 + fb2(x, y) * .2 : 0);
    if (frost > 0) {
      const f = Math.min(1, frost);
      c = [c[0] + (226 - c[0]) * f, c[1] + (244 - c[1]) * f, c[2] + (248 - c[2]) * f];
    }
    if (kind === 3) {                                                                  // 厚い氷：割れ目と気泡
      const s = fb2(x * 2, y);
      c = [150 + s * 40 + v, 210 + s * 25 + v, 232 + s * 15 + v];
      if (Math.abs(s - .2) < .03 || Math.abs(fb(x, y * 2) - .4) < .02) c = [236, 250, 255];
    }
    return c;
  });
}
const l03Walls = [l03Wall(0), l03Wall(1), l03Wall(2), l03Wall(3)];
const l03WallTex = l03Walls.map(withMip);
// 暗い青緑のカーペット（1:雪が積もっている）
const fb03 = makeFbm(6);
const l03FloorTex = [
  withMip(blurTex(makeTex((x, y) => { const v = (rnd() - .5) * 26 + fb03(x, y) * 4; return [40 + v * .5, 82 + v, 86 + v]; }), 1)),
  withMip(blurTex(makeTex((x, y) => {
    const v = (rnd() - .5) * 20, s = fb03(x, y) + .35;
    if (s > .2) return [214 + v * .5, 236 + v * .5, 242 + v * .4];
    return [40 + v * .5, 82 + v, 86 + v];
  }), 1)),
];
// 天井：青みがかった吸音板。蛍光灯は白く冷たい
function l03CeilBase(ice) {
  return makeTex((x, y) => {
    const v = (rnd() - .5) * 6;
    if (x % 64 < 2 || y % 64 < 2) return [110, 160, 162];
    if (ice && (x * 5 + y * 3) % 29 < 3) return [220, 240, 246];                       // 霜の筋
    return [150 + v, 206 + v, 206 + v];
  });
}
const l03CeilTex = [withMip(l03CeilBase(false)), withMip(l03CeilBase(true))];
const l03LightTex = withMip(paintOver(l03CeilBase(false), (x, y) => {
  if (x < 20 || x > 107 || y < 44 || y > 83) return null;
  if (x < 22 || x > 105 || y < 46 || y > 81) return [190, 220, 222];
  return [255, 255, 255];
}));
const l03DeadLightTex = withMip(paintOver(l03CeilBase(true), (x, y) => {
  if (x < 20 || x > 107 || y < 44 || y > 83) return null;
  return x < 22 || x > 105 || y < 46 || y > 81 ? [150, 186, 190] : [170, 200, 206];
}));
// 通気口：霜の霧を吐き続けている
const l03VentTex = withMip(paintOver(l03Walls[2], (x, y) => {
  if (x < 34 || x > 93 || y < 24 || y > 66) return null;
  if (x < 37 || x > 90 || y < 27 || y > 63) return [200, 226, 232];
  if ((y - 27) % 6 < 3) return [20, 34, 40];
  const v = (rnd() - .5) * 10; return [214 + v, 238 + v, 246 + v];                    // 羽根に霜
}));
// 出口：オフィスのような木の扉（ガラスの細窓）。先は Level 4
const l03ExitTex = withMip(paintOver(l03Walls[1], (x, y) => {
  if (x < 30 || x > 97 || y < 10) return null;
  if (x < 33 || x > 94 || y < 13) return [210, 226, 228];
  if (x > 44 && x < 52 && y > 24 && y < 70) return [236, 248, 252];                   // 向こうから白い光
  if (x >= 82 && x <= 89 && y >= 64 && y <= 68) return [196, 206, 210];
  const v = (rnd() - .5) * 8 + Math.sin(y * .7 + x * .05) * 6;
  const frost = y > 100 ? (y - 100) / 28 : 0;
  return [178 + v + (230 - 178) * frost, 136 + v + (244 - 136) * frost, 84 + v + (248 - 84) * frost];
}));
// 置物：氷の塊・つらら（天井から下がる）・作業員のヒーター・ノートパソコン・工具箱
const l03IceSprite = makeSprite((x, y) => {
  const h = 38 + Math.sin(x * .45) * 7 + Math.sin(x * 1.3) * 4;
  if (y < h || x < 4 || x > 60) return null;
  const k = (x * 3 + y * 5) % 11 < 2 ? 30 : 0;
  return [150 + k + (y - h), 212 + k, 236];
});
const l03IcicleSprite = makeSprite((x, y) => {
  const tip = [14, 22, 9, 18, 26, 12, 16][(x / 9) | 0] || 0, xm = x % 9;
  if (y > tip * (1 - Math.abs(xm - 4) / 5)) return null;
  return [200 + (xm === 4 ? 40 : 0), 236, 250];
});
const l03HeaterSprite = makeSprite((x, y) => {
  if (x < 18 || x > 46 || y < 30) return null;
  if (y > 60) return (x < 22 || x > 42) ? [40, 40, 40] : null;
  if (x < 20 || x > 44 || y < 32) return [70, 70, 74];
  if (y > 36 && y < 54 && x > 23 && x < 41) return (y % 4 < 2) ? [255, 150, 40] : [180, 60, 20];   // 赤く光る電熱線
  return [90, 92, 96];
});
const l03LaptopSprite = makeSprite((x, y) => {
  if (y >= 40 && y <= 44 && x >= 14 && x <= 50) return [50, 52, 56];                 // キーボード
  if (y >= 22 && y < 40 && x >= 18 && x <= 46) return (y < 24 || x < 20 || x > 44) ? [40, 42, 46] : [120, 180, 230];   // 画面
  if (y > 44 && y <= 63 && (x === 16 || x === 48)) return [80, 70, 60];               // 箱の上に置いてある
  if (y > 44 && y <= 63 && x > 12 && x < 52) return [150, 120, 80];
  return null;
});
const l03ToolboxSprite = makeSprite((x, y) => {
  if (y < 46 || x < 10 || x > 54) return null;
  if (y < 49 && (x < 24 || x > 40)) return null;
  if (y < 49) return [60, 60, 60];
  if (y > 60) return [150, 30, 26];
  return y === 49 ? [230, 236, 240] : [200, 42, 36];
});
// Level 0.2 の、ひと部屋だけ凍りついている所（ラジオの先が Level 0.3）
const l02IceWallTex = (() => { const fb = makeFbm(4); return withMip(paintOver(l02Walls[0], (x, y, c) => {
  const f = Math.min(1, Math.max(0, (y - 50) / 70 + fb(x, y) * .4) + (y < 10 ? .6 : 0));
  return [c[0] + (224 - c[0]) * f, c[1] + (242 - c[1]) * f, c[2] + (250 - c[2]) * f];
})); })();
l02FloorTex.push(withMip(blurTex(paintOver(l02FloorTex[0].near, (x, y) => {   // 赤茶のカーペットに雪
  const s = fb03(x, y) + .35, v = (rnd() - .5) * 16;
  return s > .2 ? [220 + v * .5, 238 + v * .5, 244 + v * .4] : null;
}), 1)));
const l02RadioSprite = makeSprite((x, y) => {
  if (y < 34 || x < 10 || x > 54) return null;
  if (y < 40) return (x > 40 && x < 43) ? [60, 60, 60] : null;                       // アンテナ
  if (y > 58) return x > 12 && x < 52 ? [230, 244, 250] : null;                       // 霜の台
  if (x < 12 || x > 52 || y < 41) return [50, 46, 40];
  if (x > 15 && x < 32 && y > 44 && y < 55) return ((x + y) % 3 === 0) ? [30, 28, 26] : [90, 84, 74];   // スピーカー
  if (x > 36 && x < 49 && y > 44 && y < 49) return [210, 170, 80];                    // 目盛り
  if (Math.hypot(x - 42, y - 53) < 3) return [160, 150, 130];                         // つまみ
  return [130, 100, 70];
});

// ============ Level 6（Lights Out：消灯。Level 0 のような部屋が、何もかも真っ黒） ============
// 黒く煤けたような壁紙。柄は Level 0 と同じで、ライトを近づけると、かすかに模様が浮かぶ
const l6Dark = (t, k = .2) => paintOver(t, (x, y, c) => {
  const v = (rnd() - .5) * 6;
  return [c[0] * k * .8 + 6 + v, c[1] * k * .8 + 6 + v, c[2] * k + 7 + v];
});
const l6Walls = yellowWalls.map(t => l6Dark(t, .55));
const l6WallTex = l6Walls.map(withMip);
const l6FloorTex = [withMip(l6Dark(floorTex.near, .5)), withMip(l6Dark(floorTex.near, .36))];
// 床を横切るコードや配線（つまずくと転ぶ）
l6FloorTex.push(withMip(paintOver(l6Dark(floorTex.near, .5), (x, y, c) => {
  // [中心 y, うねりの大きさ, 1 枚あたりのうねりの数（つなぎ目が合うように整数）, ずれ, 色, 太さ]
  const cables = [[34, 9, 1, 0, [30, 30, 32], 5], [62, 7, 2, 2, [150, 70, 20], 4], [90, 12, 1, 4, [70, 72, 78], 5], [106, 5, 3, 1, [26, 24, 22], 3]];
  for (const [cy, amp, k, ph, col, th] of cables) {
    const yy = cy + Math.sin(x * k * 2 * Math.PI / TS + ph) * amp;
    const d = Math.abs(y - yy);
    if (d < th) { const k = 1 - d / th * .6, v = (rnd() - .5) * 10; return [col[0] * k + v + 6, col[1] * k + v + 6, col[2] * k + v + 6]; }
    if (d < th + 1.5) return [c[0] * .5, c[1] * .5, c[2] * .5];           // 影
  }
  return null;
})));
const l6CeilTex = [withMip(l6Dark(ceilTex[0].near, .5)), withMip(l6Dark(ceilTex[1].near, .5))];
const l6DeadLightTex = withMip(l6Dark(deadLightTex.near, .28));    // 照明は全部消えている
// 上り階段：黒い壁の切れ目の奥に、上へ続く段が見える
const l6StairsTex = withMip(paintOver(l6Walls[0], (x, y) => {
  if (x < 20 || x > 107) return null;
  if (x < 24 || x > 103) return [26, 25, 24];
  const step = (y >> 4), lit = 1 - step / 10;
  if (y % 16 < 3) return [70 * lit + 10, 68 * lit + 10, 64 * lit + 10];
  return [36 * lit, 35 * lit, 33 * lit];
}));
// 潮の匂いのする扉：塗装の剥げた鉄の扉、下の方に白い塩の結晶
const l6SeaDoorTex = withMip(paintOver(l6Walls[1], (x, y) => {
  if (x < 28 || x > 99 || y < 14) return null;
  if (x < 32 || x > 95 || y < 18) return [40, 44, 42];
  const v = (rnd() - .5) * 10;
  let col = [58 + v, 84 + v, 82 + v];
  if (x >= 84 && x <= 88 && y >= 66 && y <= 72) col = [150, 140, 110];                 // 取っ手
  const salt = (y - 90) / 38 + Math.sin(x * .9) * .15 + (rnd() - .5) * .3;
  if (salt > .2) col = [200 + v, 204 + v, 198 + v];
  return col;
}));
// 落ちているメモ（前にここへ来た人の走り書き）
const l6NoteSprite = makeSprite((x, y) => {
  if (y < 56 || y > 60 || x < 26 || x > 40) return null;
  return (x + y) % 5 === 0 ? [60, 60, 70] : [214, 208, 190];
});

// ============ Level 6.1（The Snackrooms：古めかしい、小さなバー） ============
// 自分で光る画素の印（窓の明かり・ネオン・酒瓶の照り返し）を付ける。fn(x, y, r, g, b) → 0〜255
function withEmit(t, fn) {
  const m = withMip(t), e = new Uint8Array(TS * TS);
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const i = y * TS + x; e[i] = fn(x, y, t.r[i], t.g[i], t.b[i]) || 0; }
  m.near.emit = e; m.far.emit = e;
  return m;
}
const l61Fb = makeFbm(6);
// 店の床：白黒の市松模様 / 板張り
const l61CheckerTex = withMip(makeTex((x, y) => {
  const v = (rnd() - .5) * 8 + l61Fb(x, y) * 6, w = ((x >> 5) + (y >> 5)) % 2;
  if (x % 32 === 0 || y % 32 === 0) return [70 + v, 68 + v, 62 + v];
  return w ? [222 + v, 216 + v, 198 + v] : [30 + v, 28 + v, 28 + v];
}));
// 天井：型押しのブリキ板（こげ茶）
const l61CeilTex = withMip(makeTex((x, y) => {
  const u = x % 32, v = y % 32, e = Math.min(u, v, 31 - u, 31 - v);
  const k = e < 2 ? -14 : e < 4 ? 10 : (Math.abs(u - 16) + Math.abs(v - 16) < 8 ? 8 : 0);
  const n = (rnd() - .5) * 6;
  return [92 + k + n, 70 + k + n, 46 + k * .7 + n];
}));
// 天井の、ペンダントライトの付け根（真鍮の円）
const l61LightTex = withMip(paintOver(l61CeilTex.near, (x, y) => {
  const d = Math.hypot(x - 64, y - 64);
  if (d < 10) return [210, 170, 90];
  if (d < 13) return [120, 90, 40];
  return null;
}));
// 店の中の壁：0 腰板と緑の壁紙 / 1 ダイナーのタイル / 2 赤い壁紙と腰板
function l61Interior(kind) {
  return makeTex((x, y) => {
    const v = (rnd() - .5) * 8;
    if (y >= 120) return [40 + v, 28 + v, 18 + v];                                      // 巾木
    if (kind === 1) {
      if (y >= 70) { if (x % 16 === 0 || y % 16 === 6) return [190, 196, 186]; return [60 + v, 140 + v, 132 + v]; }   // 青緑のタイル
      if (y >= 62 && y < 68) return [180 + v, 40 + v, 38 + v];                           // 赤い帯
      return [226 + v, 214 + v, 182 + v];                                                // クリーム色の壁
    }
    if (y >= 72) {                                                                       // 腰板（縦の板と、ふちの見切り）
      if (y < 76) return [130 + v, 88 + v, 50 + v];
      const b = x % 32; if (b === 0) return [40, 26, 14];
      const k = b < 3 ? 14 : 0; return [92 + k + v, 58 + k + v, 32 + v];
    }
    const u = x % 32, w2 = y % 32, dam = Math.abs(Math.sin(u * .2) * Math.cos(w2 * .2)) > .55;   // 壁紙の小さな地模様
    if (kind === 0) return dam ? [60 + v, 96 + v, 66 + v] : [38 + v, 70 + v, 46 + v];
    return dam ? [150 + v, 40 + v, 40 + v] : [118 + v, 26 + v, 30 + v];
  });
}
const l61InWallTex = [0, 1, 2].map(k => withMip(l61Interior(k)));
// カウンターの奥：鏡張りの棚に、酒瓶がぎっしり（瓶は後ろから照らされて光る）
const l61ShelfTex = (() => {
  const R = mulberry32(611), bottles = [];
  for (let s = 0; s < 3; s++) for (let x = 2; x < TS - 6;) {
    const w = 5 + ((R() * 5) | 0), h = 16 + ((R() * 10) | 0);
    const col = [[40, 110, 50], [150, 90, 30], [200, 190, 160], [110, 30, 30], [30, 60, 120], [180, 140, 40]][(R() * 6) | 0];
    bottles.push({ x, w, h, s, col }); x += w + 1 + ((R() * 3) | 0);
  }
  const t = makeTex((x, y) => {
    const v = (rnd() - .5) * 8;
    const shelfY = [36, 72, 108], s = shelfY.findIndex(sy => y < sy);
    if (s < 0 || y % 36 >= 33) return [74 + v, 48 + v, 26 + v];                         // 棚板
    for (const b of bottles) {
      if (b.s !== s || x < b.x || x >= b.x + b.w) continue;
      const top = shelfY[s] - b.h, neck = top + 6, cx = b.x + b.w / 2;
      if (y < top) continue;
      if (y < neck && Math.abs(x + .5 - cx) > 1.2) continue;
      const lab = y > neck + 4 && y < neck + 10;
      const hl = x === b.x + 1 ? 50 : 0;
      return lab ? [220, 210, 180] : [b.col[0] + hl, b.col[1] + hl, b.col[2] + hl];
    }
    return [60 + v * .5, 52 + v * .5, 40 + v * .5];                                    // 鏡に映った店内（暗い金色）
  });
  return withEmit(t, (x, y, r, g, b) => (r + g + b > 330 ? 140 : r + g + b > 140 && y % 36 < 33 ? 110 : 60));
})();
// 外壁：暗い赤レンガ
const l61Brick = makeTex((x, y) => {
  const row = y >> 3, off = row % 2 ? 8 : 0, v = (rnd() - .5) * 10 + l61Fb(x, y) * 8;
  if (y % 8 === 0 || (x + off) % 16 === 0) return [52 + v, 46 + v, 40 + v];
  const h = Math.abs(Math.sin(((x + off) >> 4) * 7.1 + row * 3.3)) * 24;
  return [108 + h + v, 50 + h * .4 + v, 38 + v];
});
const l61BrickTex = withMip(l61Brick);
// すりガラスの窓。外は昼の街で、ビルの影がぼんやり透ける（kind：まわりの壁の種類）
const l61GlassTex = [0, 1, 2].map(kind => withEmit(paintOver(l61InWallTex[kind].near, (x, y) => {
  if (x < 8 || x > 119 || y < 14 || y > 76) return null;
  if (x < 13 || x > 114 || y < 19 || y > 71 || Math.abs(x - 64) < 2) return y > 71 || y < 17 ? [116, 76, 42] : [92, 58, 32];   // 木の窓枠
  const u = x + Math.sin(y * .7) * 1.2, b = [[13, 40, 44], [40, 54, 34], [66, 86, 50], [88, 115, 38]].find(q => u >= q[0] && u < q[1]), k = b ? Math.max(0, Math.min(1, (y - b[2]) / 9)) : 0, v = (rnd() - .5) * 9;
  return [236 - k * 58 + v, 236 - k * 46 + v, 220 - k * 32 + v];
}), (x, y) => (x >= 13 && x <= 114 && y >= 19 && y <= 71 && Math.abs(x - 64) >= 2) ? 190 : 0));
// 表の扉（すりガラス入り）
const l61FrontTex = [0, 1, 2].map(kind => withEmit(canvasTex(l61Interior(kind), ctx => {
  ctx.fillStyle = '#4a2c16'; ctx.fillRect(14, 8, 100, 120); ctx.strokeStyle = '#241206'; ctx.lineWidth = 3; ctx.strokeRect(15, 9, 98, 122);
  ctx.fillStyle = '#e6e8dc'; ctx.fillRect(26, 20, 76, 62); ctx.fillStyle = '#b6c2c0'; ctx.fillRect(26, 58, 30, 24); ctx.fillRect(74, 48, 28, 34);
  ctx.strokeRect(26, 90, 76, 30); ctx.fillStyle = '#c8a050'; ctx.fillRect(24, 84, 80, 4);
  ctx.fillStyle = '#f4f0dc'; ctx.fillRect(42, 32, 44, 20); ctx.fillStyle = '#9a2020'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.fillText('EXIT', 64, 46);
}), (x, y, r, g, b) => (y > 20 && y < 82 && x >= 26 && x < 102 && r + g + b > 480 ? 170 : 0)));
// ネオンの看板（店の名前）
function l61SignTex(name) {
  const words = name.split(' '), lines = [];
  let cur = '';
  for (const wd of words) { if ((cur + ' ' + wd).trim().length > 8 && cur) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }
  lines.push(cur);
  const t = canvasTex(l61Brick, ctx => {
    ctx.fillStyle = '#1a1410'; ctx.fillRect(4, 24, 120, 20 + lines.length * 24);
    ctx.strokeStyle = '#ff6a8a'; ctx.lineWidth = 2; ctx.strokeRect(7, 27, 114, 14 + lines.length * 24);
    ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#ff7a96';
    ctx.shadowColor = '#ff3060'; ctx.shadowBlur = 6;
    lines.forEach((l, i) => ctx.fillText(l, 64, 50 + i * 24, 112));
  });
  return withEmit(t, (x, y, r, g, b) => (r > 150 && r > g + 50 && b > 50 ? 255 : 0));
}
// 裏口（STAFF ONLY の扉）
const l61StaffDoorTex = withMip(canvasTex(l61Interior(0), ctx => {
  ctx.fillStyle = '#3a2412'; ctx.fillRect(28, 12, 72, 108);
  ctx.strokeStyle = '#1c1008'; ctx.lineWidth = 3; ctx.strokeRect(34, 20, 60, 40); ctx.strokeRect(34, 68, 60, 44);
  ctx.fillStyle = '#c8a050'; ctx.fillRect(86, 66, 6, 8);
  ctx.fillStyle = '#e8e0c8'; ctx.fillRect(40, 30, 48, 14);
  ctx.fillStyle = '#202020'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillText('STAFF ONLY', 64, 41);
}));
// 地下の下水へ下りる階段の入口（「-206」の表示）。奥から、色のついた光が漏れている
const l61SewerTex = withEmit(canvasTex(l61Brick, ctx => {
  ctx.fillStyle = '#08040e'; ctx.beginPath(); ctx.moveTo(24, 128); ctx.lineTo(24, 62); ctx.arc(64, 62, 40, Math.PI, 0); ctx.lineTo(104, 128); ctx.fill();
  for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgb(${76 - k * 9},${60 - k * 8},${84 - k * 8})`; ctx.fillRect(28 + k * 4, 119 - k * 8, 72 - k * 8, 4); }
  const line = (col, w, a) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const t = Math.PI + k / 20 * Math.PI, r = 30 + Math.sin(k * .8 + a) * 4; ctx.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r); } ctx.stroke(); };
  line('#ff40d0', 5, 0); line('#ffd0f6', 2, 0); line('#30e8f0', 5, 2.6); line('#d8ffff', 2, 2.6);
  ctx.fillStyle = '#7dfff0'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center'; ctx.fillText('-206', 64, 17);
}), (x, y, r, g, b) => (Math.max(r, g, b) > 190 ? 230 : 0));
// 箱に貼る絵
const l61PanelTex = makeTex((x, y) => {                     // カウンターの前板（縦の板、上に真鍮の手すり）
  const v = (rnd() - .5) * 8;
  if (y < 6) return [190 + v, 150 + v, 70 + v];
  const b = x % 21; if (b === 0) return [30, 18, 10];
  return [84 + (b < 3 ? 14 : 0) + v, 50 + v, 28 + v];
});
const l61ChromeTex = makeTex((x, y) => { const s = 150 + Math.sin(x * .4) * 60 + (rnd() - .5) * 10; return [s, s, s + 8]; });
const l61VinylTex = makeTex((x, y) => { const q = (x % 16 < 1 || y % 16 < 1) ? -40 : 0, v = (rnd() - .5) * 10; return [170 + q + v, 30 + q * .3 + v, 36 + q * .3 + v]; });
const l61ClothTex = makeTex((x, y) => { const v = 196 + (rnd() - .5) * 18 + l61Fb(x * 3, y * 3) * 6; return [v, v, v]; });
const l61SteelTex = makeTex((x, y) => { const v = (rnd() - .5) * 8; return y % 64 < 2 ? [70, 72, 74] : [176 + v, 178 + v, 182 + v]; });
const l61PlateTex = makeTex((x, y) => { const d = Math.hypot((x % 64) - 32, (y % 64) - 32); return d > 26 ? [200, 200, 196] : [236, 234, 228]; });
// 黒い煙の頭（3 枚でゆらめく）。絵の上の方だけに頭があり、上へ細い煙が立ちのぼる
const l61Smoke = [0, 1, 2].map(f => makeSprite((x, y) => {
  if (y > 21) return null;
  const cx = 32 + Math.sin(y * .45 + f * 2.1) * 1.5;
  if (y < 7) {                                                           // 立ちのぼる煙
    const wx = cx + Math.sin(y * .9 + f * 2.4) * 3 + (f - 1) * 2;
    if (Math.abs(x - wx) > 1.6 + y * .25) return null;
    if ((x * 5 + y * 3 + f * 7) % 4 === 0) return null;
    const v = 34 + ((x + y + f) % 3) * 8; return [v, v, v + 3];
  }
  const r = 9.5 - Math.abs(y - 14) * .35 + Math.sin(y * .9 + f * 1.7 + x * .35) * 1.4;
  const d = Math.abs(x - cx);
  if (d > r) return null;
  const edge = d > r - 2.2;                                              // ふちは少し明るく、けば立つ
  if (edge && (x * 3 + y * 7 + f * 5) % 5 === 0) return null;
  const v = edge ? 40 + ((x * 7 + y * 13 + f * 5) % 12) : 8 + ((x * 7 + y * 13 + f * 5) % 7);
  return [v, v, v + 3];
}));
// 黒い炎（ゴミ箱の中で燃えている）
const l61BlackFlame = [0, 1].map(f => makeSprite((x, y) => {
  if (y < 34 || y > 50) return null;
  const h = 50 - y, w = Math.max(0, 9 - h * .5 + Math.sin(y * .8 + f * 2) * 2.5);
  if (Math.abs(x - 32 - Math.sin(y * .4 + f) * 2) > w) return null;
  const v = 6 + (h < 4 ? 18 : 0);
  return [v + 10, v, v + 14];
}));

// ============ Level 7（Thalassophobia：どこまでも続く海と、浸水した家） ============
const l7Fb = makeFbm(7);
// 水面（さざ波。4 枚を順に入れ替えて揺らす）。つなぎ目が合うように、波は 1 枚に整数回だけ繰り返す
const l7WaterTex = [0, 1, 2, 3].map(f => withMip(makeTex((x, y) => {
  const ph = f * Math.PI / 2, P = 2 * Math.PI / TS;
  const w = Math.sin(x * P * 3 + y * P * 2 + ph) * .5 + Math.sin(x * P * -2 + y * P * 5 + ph * 2) * .35 + Math.sin(x * P * 7 - y * P * 3 - ph) * .2;
  const v = w * 14 + (l7Fb(x, y) - .5) * 10;
  const hl = w > .78 ? 26 : 0;                                       // 波頭の白い光
  return [52 + v + hl, 92 + v + hl, 104 + v * 1.1 + hl];
})));
// 霧の向こうの、海の果て（見えない壁）
const l7HazeTex = withMip(makeTex(() => [150, 163, 168]));
// 家の外壁：白いペンキのはげた下見板。下の方は水の跡と藻
const l7Clapboard = makeTex((x, y) => {
  const v = (rnd() - .5) * 10 + (l7Fb(x, y) - .5) * 16, b = y % 14;
  let c = b === 0 ? [96, 98, 96] : b < 3 ? [150, 152, 148] : [196, 196, 188];
  if (l7Fb(x * 2, y * 2) > .68) c = [120, 106, 88];                     // ペンキがはげた所（下地の板）
  if (y > 108) { const k = (y - 108) / 20; c = [c[0] * (1 - k) + 60 * k, c[1] * (1 - k) + 86 * k, c[2] * (1 - k) + 66 * k]; }   // 水際の藻
  return [c[0] + v, c[1] + v, c[2] + v];
});
const l7ClapTex = withMip(l7Clapboard);
// 部屋の中の壁：灰色の古い漆喰に、金色の回り縁。水の染み
function l7Plaster(seed) {
  const R = mulberry32(seed);
  const stains = [0, 1, 2].map(() => [R() * TS, 40 + R() * 60, 10 + R() * 18]);
  return makeTex((x, y) => {
    const v = (rnd() - .5) * 8 + (l7Fb(x + seed, y) - .5) * 18;
    if (y < 6) return [150 + v, 120 + v, 64 + v];                    // 回り縁
    if (y < 8) return [80 + v, 64 + v, 40 + v];
    let c = [126, 128, 124];
    for (const [sx, sy, r] of stains) { const d = Math.hypot(x - sx, (y - sy) * .6); if (d < r) c = [c[0] - 22, c[1] - 18, c[2] - 26]; }
    if (y > 100) c = [c[0] - 30, c[1] - 26, c[2] - 30];                // 水の跡
    return [c[0] + v, c[1] + v, c[2] + v];
  });
}
const l7InWall = [l7Plaster(1), l7Plaster(2)];
const l7InWallTex = l7InWall.map(withMip);
// 額縁の掛かった壁
const l7FrameTex = withMip(paintOver(l7InWall[0], (x, y) => {
  if (x < 38 || x > 90 || y < 30 || y > 74) return null;
  if (x < 42 || x > 86 || y < 34 || y > 70) return [120, 92, 40];
  const v = (rnd() - .5) * 10; return [70 + v + (y - 34) * .6, 80 + v, 84 + v - (y - 34) * .3];   // 色あせた海の絵
}));
// 窓（内側）：外の白い光がまぶしい
const l7WinInTex = withEmit(paintOver(l7InWall[1], (x, y) => {
  if (x < 26 || x > 101 || y < 18 || y > 104) return null;
  if (x < 31 || x > 96 || y < 23 || y > 99 || x === 63 || x === 64 || y === 60 || y === 61) return [168, 150, 110];
  return [250, 248, 236];
}), (x, y) => (x >= 31 && x <= 96 && y >= 23 && y <= 99 && x !== 63 && x !== 64 && y !== 60 && y !== 61) ? 255 : 0);
// 窓（外側）：暗いガラス
const l7WinOutTex = withMip(paintOver(l7Clapboard, (x, y) => {
  if (x < 26 || x > 101 || y < 18 || y > 104) return null;
  if (x < 31 || x > 96 || y < 23 || y > 99 || x === 63 || x === 64 || y === 60 || y === 61) return [220, 220, 212];
  const v = (rnd() - .5) * 8; return [40 + v + (101 - y) * .2, 52 + v, 58 + v];
}));
// 部屋の中の「EXIT」の扉
const l7ExitTex = withEmit(canvasTex(l7InWall[0], ctx => {
  ctx.fillStyle = '#4a3420'; ctx.fillRect(32, 22, 64, 106);
  ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 3; ctx.strokeRect(38, 30, 52, 38); ctx.strokeRect(38, 76, 52, 44);
  ctx.fillStyle = '#c8a050'; ctx.fillRect(84, 74, 5, 7);
  ctx.fillStyle = '#0a2a10'; ctx.fillRect(40, 4, 48, 15);
  ctx.fillStyle = '#5cff7a'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.fillText('EXIT', 64, 16);
}), (x, y, r, g, b) => (g > 200 && r < 160 ? 255 : 0));
// 部屋の天井：灰色の漆喰、染みだらけ
const l7CeilTex = withMip(makeTex((x, y) => { const v = (rnd() - .5) * 8 + (l7Fb(x, y) - .5) * 30; return [104 + v, 104 + v, 98 + v]; }));
// 洞窟：青緑の鍾乳石の岩
const l7Rock = makeTex((x, y) => {
  const n = l7Fb(x * 1.5, y * .6), drip = Math.abs(Math.sin(x * .35 + n * 6)) > .86 ? 22 : 0;
  const v = (n - .5) * 60 + drip + (rnd() - .5) * 10;
  return [40 + v * .6, 150 + v, 128 + v * .9];
});
const l7RockTex = withMip(l7Rock);
const l7CaveCeilTex = withMip(makeTex((x, y) => { const n = l7Fb(x * 2, y * 2), v = (n - .5) * 70 + (rnd() - .5) * 10; return [34 + v * .5, 124 + v, 106 + v * .9]; }));
// 洞窟の奥の入口
const l7HoleTex = withMip(paintOver(l7Rock, (x, y) => {
  const d = Math.hypot((x - 64) / 34, (y - 80) / 48);
  if (d < 1) { const k = Math.max(0, d - .7) / .3; return [6 + k * 20, 10 + k * 70, 10 + k * 60]; }
  return null;
}));

// ============ Level 1005η（Foxrooms：青い光に満ちた Level 0） ============
// Level 0 の絵を、明るさだけ残して青く染める
const lv5Blue = (t, k = 1) => paintOver(t, (x, y, c) => { const L = (c[0] * .3 + c[1] * .55 + c[2] * .15) * k; return [L * .2 + 10, L * .26 + 16, Math.min(255, L * 1.05 + 50)]; });
const fxWallTex = yellowWalls.map(t => withMip(lv5Blue(blurTex(t, 1), 1.1)));
const fxFloorTex = [withMip(lv5Blue(floorTex.near, .7))];
const fxCeilTex = [withMip(lv5Blue(ceilTex[0].near, 1)), withMip(lv5Blue(ceilTex[1].near, 1))];
// 照明：光る面は青みがかった白、枠は天井と同じ青
const fxLightTex = withMip(paintOver(lightTex.near, (x, y, c) => { const L = (c[0] + c[1] + c[2]) / 3; return L > 200 ? [150 + (L - 200) * 1.2, 170 + (L - 200) * 1.1, 255] : [L * .2 + 10, L * .26 + 16, Math.min(255, L + 50)]; }));
const fxDeadLightTex = withMip(lv5Blue(deadLightTex.near, .9));
// 黒くなっている壁（触れると The Void へ）
const fxBlackTex = withMip(makeTex((x, y) => { const v = (rnd() - .5) * 4; return [3 + v, 3 + v, 6 + v]; }));
// Level 0 の青い光の部屋（壁・床が青い光に染まっている）
const l0BlueWallTex = yellowWalls.map(t => withMip(paintOver(t, (x, y, c) => [c[0] * .35, c[1] * .5, Math.min(255, c[2] * .9 + 120)])));
const l0BlueFloorTex = withMip(paintOver(floorTex.near, (x, y, c) => [c[0] * .3, c[1] * .45, Math.min(255, c[2] * .9 + 110)]));
const l0BlueLightTex = fxLightTex;
const l0BlueCeilTex = withMip(paintOver(ceilTex[0].near, (x, y, c) => [c[0] * .45, c[1] * .55, Math.min(255, c[2] * .85 + 70)]));
// 狐（活性化したときに現れる、子どもくらいの背丈の影。耳がとがっていて、目だけが白い）
const fxFoxSprite = (() => {
  const t = { r: new Uint8Array(SS * SS), g: new Uint8Array(SS * SS), b: new Uint8Array(SS * SS), a: new Uint8Array(SS * SS) };
  for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) {
    const dx = x - 32, i = y * SS + x;
    const head = Math.hypot(dx * 1.1, y - 22) / 7;
    const ear = (y >= 8 && y < 18) && (Math.abs(dx - 5) < (y - 8) * .35 + .5 || Math.abs(dx + 5) < (y - 8) * .35 + .5);
    const body = y > 26 ? Math.abs(dx) / (8 - Math.max(0, y - 46) * .2 + Math.sin(y * .5) * .8) : 9;
    const d = ear ? 0 : Math.min(head, body);
    const a = Math.max(0, Math.min(1, (1.2 - d) * 1.8)) * (y > 60 ? (64 - y) / 4 : 1);
    const eye = y >= 20 && y <= 22 && (Math.abs(dx - 3) <= 1 || Math.abs(dx + 3) <= 1);
    t.r[i] = eye ? 240 : 4; t.g[i] = eye ? 244 : 6; t.b[i] = eye ? 255 : 14; t.a[i] = eye ? 255 : a * 255;
  }
  return t;
})();

// ============ Level 11.111η（活字欠乏恐怖症：三方を本棚に囲まれた、四畳ほどの書斎） ============
// 本棚：木の枠に、4 段の棚。kind 0＝A 面（小説・要旨集）、1＝B 面（絵本・説話）、2＝C 面（羊皮紙のカバーの本。題名が無い）
function l111Shelf(kind) {
  const R = mulberry32(1111 + kind * 7), spans = [];
  const PAL = [
    [[150, 40, 36], [40, 60, 110], [30, 30, 34], [200, 190, 170], [70, 100, 70], [160, 120, 60], [110, 40, 70], [230, 225, 215]],
    [[230, 90, 70], [250, 200, 60], [90, 170, 220], [120, 200, 120], [240, 150, 180], [250, 250, 240], [180, 120, 220]],
    [[196, 178, 140], [186, 166, 126], [204, 188, 152], [176, 158, 120]],
  ][kind];
  for (let s = 0; s < 4; s++) for (let x = 6; x < TS - 6;) {
    const w = kind === 1 ? 4 + ((R() * 10) | 0) : kind === 2 ? 6 + ((R() * 6) | 0) : 3 + ((R() * 6) | 0);
    const h = kind === 1 ? 14 + ((R() * 13) | 0) : 18 + ((R() * 9) | 0);
    if (x + w > TS - 6) break;
    const lean = kind !== 2 && R() < .05;
    spans.push({ s, x0: x, x1: x + w - 1, h, c: PAL[(R() * PAL.length) | 0], band: R() < .6, lean });
    x += w + (R() < .12 ? 2 : 0);
  }
  return makeTex((x, y) => {
    const n = (rnd() - .5) * 8;
    if (x < 6 || x >= TS - 6 || y < 4) return [92 + n, 60 + n, 36 + n];               // 枠
    const s = ((y - 4) / 31) | 0, yy = (y - 4) % 31;
    if (yy >= 28) return [104 + n, 70 + n, 42 + n];                                      // 棚板
    const b = spans.find(p => p.s === s && x >= p.x0 && x <= p.x1);
    if (!b || yy < 28 - b.h) return [34 + n * .5, 24 + n * .5, 16 + n * .5];            // 奥の暗がり
    const edge = x === b.x0 || x === b.x1, top = yy === 28 - b.h;
    let [r, g, bb] = b.c;
    if (edge || top) { r *= .6; g *= .6; bb *= .6; }
    if (kind === 2) {                                                                     // 羊皮紙：しみとむら。題名は無い
      const m = fbC(x * 2, y * 2) * 22 + (rnd() - .5) * 14;
      return [r + m, g + m, bb + m * .8];
    }
    if (b.band && (yy === 28 - b.h + 4 || yy === 25)) { r = r * .5 + 110; g = g * .5 + 95; bb = bb * .5 + 40; }   // 背の金の帯
    if (kind === 0 && !edge && yy > 28 - b.h + 7 && yy < 22 && (x - b.x0) % 2 === 1 && rnd() < .5) { r = 225; g = 215; bb = 190; }   // 背の題名
    return [r + n, g + n, bb + n];
  });
}
const l111ShelfTex = [0, 1, 2].map(k => withMip(l111Shelf(k)));
// 壁：くすんだ生成りの漆喰
const l111Plaster = makeTex((x, y) => { const v = fbC(x, y) * 10 + (rnd() - .5) * 8; return [196 + v, 184 + v, 160 + v]; });
const l111WallTex = withMip(l111Plaster);
// 壁と壁の隙間から、ごく稀に光が漏れている（端に細い光の筋）
const l111LeakTex = withEmit(paintOver(l111Plaster, (x, y) => x >= 124 ? [255, 246, 220] : x >= 121 ? [230, 214, 180] : null), (x) => x >= 124 ? 255 : x >= 121 ? 120 : 0);
// 片開きの木の扉（真鍮の取っ手）
const l111DoorTex = withMip(makeTex((x, y) => {
  const n = (rnd() - .5) * 8, g = Math.sin(x * .3 + fbW(x, y) * 3) * 6;
  if (x < 14 || x > 113) return [196 + n, 184 + n, 160 + n];                           // 両脇は壁
  if (x < 20 || x > 107 || y < 6) return [80 + n, 52 + n, 30 + n];                     // 枠
  if ((x > 30 && x < 97 && (y === 20 || y === 56 || y === 66 || y === 118)) || ((x === 31 || x === 96) && ((y > 20 && y < 56) || (y > 66 && y < 118)))) return [96 + g, 64 + g, 38 + g];
  if (Math.hypot(x - 96, y - 70) < 3.5) return [210, 170, 80];                         // 取っ手
  return [126 + g + n, 86 + g + n, 52 + g * .6 + n];
}));
// 窓：厚いカーテンが閉じていて、外は見えない（ふちだけ、ほんのり明るい）
const l111CurtainTex = withEmit(makeTex((x, y) => {
  const n = (rnd() - .5) * 6;
  if (x < 16 || x > 111 || y < 10 || y > 104) return [196 + n, 184 + n, 160 + n];
  if (y < 16) return [120 + n, 90 + n, 50 + n];                                          // カーテンレール
  const fold = Math.sin(x * .32) * 22 + Math.sin(x * .11) * 8;
  return [118 + fold + n, 40 + fold * .4 + n, 40 + fold * .4 + n];
}), (x, y) => (y > 16 && y < 104 && (x === 16 || x === 17 || x === 110 || x === 111)) ? 140 : 0);
// 天井：板張り。真ん中に豆電球
const l111CeilTex = withMip(makeTex((x, y) => { const g = Math.sin(y * .25 + fbW(x, y) * 2) * 5, n = (rnd() - .5) * 6; return x % 32 === 0 ? [90, 66, 44] : [150 + g + n, 120 + g + n, 86 + g + n]; }));
const l111BulbTex = withMip(paintOver(l111CeilTex.near, (x, y) => { const d = Math.hypot(x - 64, y - 64); return d < 6 ? [255, 236, 190] : d < 9 ? [220, 190, 140] : d < 12 ? [90, 80, 70] : null; }));

// ============ Level 53η（後悔：暗闇の中の、廃れた駅のホーム） ============
// 箱の側面に貼る絵（fit 用）。canvasTex は鏡写しなので、もう一度返して正しい向きで描く。emitFn で光る画素を付ける
function l53Draw(base, draw, emitFn) {
  const t = canvasTex(base, ctx => { ctx.translate(TS, 0); ctx.scale(-1, 1); draw(ctx); });
  if (emitFn) { t.emit = new Uint8Array(TS * TS); for (let i = 0; i < TS * TS; i++) t.emit[i] = emitFn(i % TS, (i / TS) | 0, t.r[i], t.g[i], t.b[i]) || 0; }
  return t;
}
const l53Flat = (r, g, b, n = 8) => makeTex(() => { const v = (rnd() - .5) * n; return [r + v, g + v, b + v]; });
const fb53 = makeFbm(7);
// ホームの舗装：黒ずんだアスファルト。染みとひび
const l53Asphalt = makeTex((x, y) => {
  const m = fb53(x, y), v = m * 9 + (rnd() - .5) * 26, crack = Math.abs(fb53(x + 40, y + 9) - .12) < .018 ? -34 : 0;
  return [112 + v + crack, 108 + v + crack, 104 + v + crack];
});
// ホームの縁の黄色い線（すり減っている）
const l53Yellow = makeTex((x, y) => { const v = (rnd() - .5) * 26, w = fb53(x, y) > .9 ? .55 : 1; return [(206 + v) * w, (164 + v) * w, (44 + v * .5) * w]; });
// 線路：砂利と枕木（half 0：上半分のマス / 1：下半分のマス。2 マスで 1 本の線路）
const l53TrackTex = [0, 1].map(half => withMip(makeTex((x, y) => {
  const v = (rnd() - .5) * 60 + fb53(x, y) * 8, on = (x % 64) >= 20 && (x % 64) <= 40 && (half ? y < 90 : y >= 38);
  return on ? [74 + v * .3, 56 + v * .28, 42 + v * .25] : [92 + v, 82 + v, 74 + v];
})));
const l53SoilTex = withMip(makeTex((x, y) => { const v = (rnd() - .5) * 34 + fb53(x, y) * 10; return [50 + v, 48 + v, 34 + v * .8]; }));
const l53BlackTex = withMip(l53Flat(2, 3, 5, 2));
// 屋根の裏の波板・塗装の剥げた鉄・木の幹
const l53Roof = makeTex((x, y) => { const v = Math.sin(x * Math.PI / 8) * 16 + (rnd() - .5) * 10, r = fb53(x, y) > .7 ? 26 : 0; return [84 + v + r, 80 + v + r * .3, 72 + v]; });
const l53Steel = makeTex((x, y) => { const v = (rnd() - .5) * 14, r = fb53(x * 2, y) > .55; return r ? [118 + v, 72 + v, 44 + v] : [108 + v, 118 + v, 100 + v]; });
const l53Bark = makeTex((x, y) => { const v = Math.sin(x * .55 + fb53(x, y) * 2) * 22 + (rnd() - .5) * 20; return [78 + v, 66 + v, 52 + v]; });
const l53Wood = makeTex((x, y) => { const v = Math.sin(y * .5 + fb53(x, y)) * 10 + (rnd() - .5) * 12; return [122 + v, 78 + v, 50 + v]; });
// 駅名標・つり看板
const l53NameTex = l53Draw(l53Flat(196, 194, 182, 16), c => {
  c.fillStyle = '#23303a'; c.textAlign = 'center';
  c.font = 'bold 34px sans-serif'; c.fillText('後　悔', 64, 50, 118);
  c.font = '15px sans-serif'; c.fillText('こうかい', 64, 70);
  c.fillStyle = '#5a3d34'; c.fillRect(0, 82, 128, 14);
  c.fillStyle = '#e8e2d2'; c.font = 'bold 13px monospace'; c.fillText('53 η', 64, 94);
  c.fillStyle = '#4a4a46'; c.font = '12px sans-serif'; c.fillText('（かすれて読めない）', 64, 115, 116);
  c.fillStyle = 'rgba(120,64,30,.45)'; for (let k = 0; k < 9; k++) c.fillRect((k * 37) % 128, 0, 2 + k % 4, 12 + (k * 23) % 46);   // 錆の垂れ
});
const l53HangTex = l53Draw(l53Flat(26, 36, 48, 6), c => { c.fillStyle = '#cfd6d2'; c.textAlign = 'center'; c.font = 'bold 60px sans-serif'; c.fillText('53η', 64, 84, 112); });
// 何も映らない案内表示器
const l53DeadLcd = l53Draw(l53Flat(16, 17, 19, 4), c => { c.strokeStyle = '#3a3c3e'; c.lineWidth = 5; c.strokeRect(3, 3, 122, 122); c.fillStyle = '#0a0b0c'; c.fillRect(8, 8, 112, 112); });
// 地下への階段の入口
const l53StairTex = l53Draw(l53Flat(120, 118, 110, 14), c => {
  c.fillStyle = '#000'; c.fillRect(16, 26, 96, 102);
  for (let k = 0; k < 7; k++) { const v = 74 - k * 11, w = 92 - k * 7; c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect(64 - w / 2, 120 - k * 9, w, 4); }
  c.fillStyle = '#23303a'; c.fillRect(16, 4, 96, 18); c.fillStyle = '#dcdccf'; c.textAlign = 'center'; c.font = 'bold 14px sans-serif'; c.fillText('地下　↓', 64, 18);
});
// 電車の側面（1 枚に扉ひとつと、左右の窓）。open：扉が開いている
const l53TrainSide = open => l53Draw(makeTex((x, y) => { const v = (rnd() - .5) * 10 + (fb53(x, y) > .8 ? -22 : 0); return y > 74 && y < 86 ? [112 + v, 34 + v, 34 + v] : [136 + v, 138 + v, 132 + v]; }), c => {
  c.fillStyle = '#c9c29a'; c.fillRect(6, 34, 34, 34); c.fillRect(88, 34, 34, 34);           // 窓の明かり
  c.fillStyle = '#4b4c48'; c.fillRect(22, 34, 2, 34); c.fillRect(104, 34, 2, 34);
  if (open) { // 開いた扉の奥：天井の灯り・向かいの扉と窓・座席の端・床
    for (const [col, x, y, w, h] of [['#8a8266', 48, 24, 32, 94], ['#a39a78', 48, 24, 32, 9], ['#d9d2ac', 58, 27, 12, 3], ['#6f6952', 54, 38, 20, 62], ['#08090b', 57, 46, 6, 22], ['#08090b', 65, 46, 6, 22],
      ['#4a4636', 63.5, 38, 1, 62], ['#5e1f24', 48, 78, 4, 22], ['#5e1f24', 76, 78, 4, 22], ['#4d4536', 48, 100, 32, 18], ['#3a3a38', 46, 22, 2, 96], ['#3a3a38', 80, 22, 2, 96]]) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  }
  else { c.fillStyle = '#7d7f7a'; c.fillRect(48, 24, 32, 94); c.fillStyle = '#c9c29a'; c.fillRect(51, 34, 11, 30); c.fillRect(66, 34, 11, 30); c.fillStyle = '#2a2a28'; c.fillRect(63, 24, 2, 94); }
}, (x, y, r, g, b) => r > 190 && r - b > 30 ? 150 : open && x > 48 && x < 80 && y > 24 && y < 118 ? 110 : 0);
const l53SideTex = [l53TrainSide(false), l53TrainSide(true)];
const l53FrontTex = l53Draw(l53Flat(126, 128, 122, 12), c => {
  c.fillStyle = '#15181a'; c.fillRect(12, 26, 104, 42); c.fillStyle = '#6e2222'; c.fillRect(0, 78, 128, 12);
  c.fillStyle = '#fffbe6'; for (const x of [22, 106]) { c.beginPath(); c.arc(x, 102, 9, 0, 7); c.fill(); }
}, (x, y, r) => r > 235 ? 255 : 0);
// 車体の札
const l53PlateTex = ['One Good Turn', 'Deserves Another'].map(s => l53Draw(l53Flat(20, 26, 22, 4), c => { c.fillStyle = '#ffe9a0'; c.textAlign = 'center'; c.font = 'bold 92px serif'; c.fillText(s, 64, 94, 124); }, (x, y, r) => r > 90 ? Math.min(255, r) : 0));
// 車内：窓のある壁。frame 0：外は真っ暗 / 1・2：何かの明かりが流れていく
const l53CarWallTex = [0, 1, 2].map(k => withMip(paintOver(l53Flat(172, 164, 140, 12), (x, y) => {
  if (y > 100) return [74, 66, 58];
  if (x < 16 || x > 111 || y < 30 || y > 78) return null;
  if (x < 19 || x > 108 || y < 33 || y > 75) return [90, 88, 80];
  const s = k && Math.abs(x - (k === 1 ? 44 : 84)) < 5 && y < 62 ? 90 : 0;
  return [8 + s, 10 + s, 14 + s * .7];
})));
const l53CarDoorTex = withMip(paintOver(l53Flat(150, 146, 130, 10), (x, y) => (x < 34 || x > 93 || y < 14) ? null : (x > 48 && x < 80 && y > 30 && y < 72) ? [6, 7, 9] : (x < 37 || x > 90 || y < 17) ? [70, 68, 62] : [112, 112, 106]));
const l53CarFloorTex = withMip(makeTex((x, y) => { const v = (rnd() - .5) * 18 + fb53(x, y) * 7; return [88 + v, 78 + v, 66 + v]; }));
const l53CarCeilTex = withMip(l53Flat(164, 158, 138, 10));
const l53CarLightTex = withMip(paintOver(l53CarCeilTex.near, (x, y) => (y > 54 && y < 74 && x > 8 && x < 120) ? [255, 250, 226] : null));

// ============ Level 110η（エレベーターのかご） ============
const fb110 = makeFbm(8);
// 壁の張り地：毛羽立った濃い灰色 / 扉と枠：細かな織り目のある銀色 / 床：青い斑点の絨毯と、中央の敷物
const l110Felt = makeTex((x, y) => { const v = fb110(x, y) * 7 + fb110(x * 3, y * 3) * 6 + (rnd() - .5) * 26; return [92 + v, 92 + v, 98 + v]; });
const l110Steel = makeTex((x, y) => { const v = (rnd() - .5) * 12 + (fb110(x * 4, y) > .5 ? 7 : 0); return [204 + v, 203 + v, 191 + v]; });
const l110Trim = l53Flat(132, 132, 126, 8);
const l110Carpet = makeTex(() => { const v = (rnd() - .5) * 46, k = rnd(); return k < .3 ? [58 + v, 92 + v, 138 + v] : k < .5 ? [112 + v, 122 + v, 128 + v] : [44 + v, 62 + v, 92 + v]; });
const l110Mat = makeTex(() => { const v = (rnd() - .5) * 34; return [92 + v, 95 + v, 82 + v]; });
const l110Mirror = makeTex((x, y) => { const v = (rnd() - .5) * 5 + ((x + y) % 97 < 9 ? 14 : 0); return [120 + v, 128 + v, 130 + v]; });
// 操作盤
const l110PanelTex = l53Draw(l53Flat(96, 96, 92, 8), c => {
  c.strokeStyle = '#55554f'; c.lineWidth = 3; c.strokeRect(6, 3, 116, 122);
  c.fillStyle = '#d6d6cc'; c.textAlign = 'center'; c.font = 'bold 9px sans-serif'; c.fillText('定員 11 名', 64, 119, 90);
});
// 表示器：いる階（動いているときは矢印つき）
const l110DispTex = {};
for (const s of ['--', '1', '2', '3', '4', '5', '6', '7', '▲1', '▲2', '▲3', '▲4', '▲5'])
  l110DispTex[s] = l53Draw(l53Flat(12, 12, 13, 3), c => { c.fillStyle = '#ff9a2e'; c.textAlign = 'center'; c.font = 'bold 84px monospace'; c.fillText(s, 64, 94, 112); }, (x, y, r) => r > 90 ? 240 : 0);
// ボタン：0 消灯 / 1 狙っている / 2 点灯
const l110BtnTex = {};
for (const [k, s, col] of [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['7', '7'], ['open', '◀▶', '#7fe08a'], ['close', '▶◀', '#d8d8d8'], ['emg', '非常', '#2a2a22']])
  l110BtnTex[k] = [0, 1, 2].map(m => l53Draw(k === 'emg' ? l53Flat(212, 178, 40, 8) : m === 2 ? l53Flat(250, 176, 74, 6) : l53Flat(46, 46, 46, 6), c => {
    c.strokeStyle = m === 1 ? '#fff' : '#8d8d86'; c.lineWidth = m === 1 ? 18 : 8; c.strokeRect(4, 4, 120, 120);
    c.fillStyle = m === 2 ? '#3a1c00' : col || '#f0f0e8'; c.textAlign = 'center'; c.font = `bold ${s.length > 1 ? 50 : 92}px sans-serif`; c.fillText(s, 64, s.length > 1 ? 82 : 97, 104);
  }, (x, y, r, g, b) => m === 2 ? 200 : m === 1 && r + g + b > 600 ? 200 : 0));
// 扉の注意書き（オリジナルの図柄）
const l110StickerTex = [0, 1].map(k => l53Draw(l53Flat(238, 238, 232, 6), c => {
  c.fillStyle = '#e0a92a'; c.beginPath(); c.moveTo(24, 24); c.lineTo(36, 4); c.lineTo(48, 24); c.fill();
  c.fillStyle = '#333'; c.font = 'bold 20px sans-serif'; c.fillText('注意', 58, 23);
  c.fillStyle = '#444'; if (k) c.fillRect(56, 44, 16, 44); else { c.beginPath(); c.arc(64, 54, 9, 0, 7); c.fill(); c.fillRect(56, 62, 16, 28); }
  c.strokeStyle = '#c8302c'; c.lineWidth = 9; c.beginPath(); c.arc(64, 68, 34, 0, 7); c.moveTo(40, 44); c.lineTo(88, 92); c.stroke();
  c.fillStyle = '#888'; for (const y of [110, 118]) c.fillRect(18, y, 92, 3);
}));
// 鏡に映る撮影者：フードを被り、顔の前にカメラを構えている
const l110SelfSprite = makeSprite((x, y) => {
  const dx = x - 31.5, v = (rnd() - .5) * 8;
  if (Math.hypot(dx - 9, y - 8) < 1.6) return [255, 40, 30];                               // 録画中の赤い灯り
  if (y > 5 && y < 15 && Math.abs(dx) < 8) return Math.hypot(dx, y - 10) < 3.4 ? [70, 84, 104] : [26 + v, 26 + v, 28 + v];   // カメラとレンズ
  if (y > 9 && y < 18 && Math.abs(dx) > 7 && Math.abs(dx) < 11.5) return [150 + v, 116 + v, 96 + v];   // 手
  if (Math.hypot(dx * 1.05, (y - 9) * .95) < 9.5) return [52 + v, 54 + v, 60 + v];         // フード
  if (y >= 16 && y < 42 && Math.abs(dx) < Math.min(17, 9 + (y - 15) * 2)) return Math.abs(dx) < 1 ? [30, 30, 34] : [58 + v, 60 + v, 66 + v];
  if (y >= 42 && y < 61 && Math.abs(dx) < 11 && Math.abs(dx) > 1) return [38 + v, 42 + v, 54 + v];
  if (y >= 61 && Math.abs(dx) < 12 && Math.abs(dx) > 1) return [24, 22, 22];
  return null;
});

// ============ Level 8（洞窟網） ============
const fb8a = makeFbm(9), fb8b = makeFbm(12), fb8c = makeFbm(10);
// 石灰岩：黄土色がかった灰緑。細かなひび・くぼみ・水の染み（起伏の陰は描画のほうで付く）
const l8Rock = makeTex((x, y) => {
  const n = fb8a(x, y), m = fb8b(x * 2, y * 2), crack = Math.abs(fb8c(x, y)) < .05 ? -26 : 0, pit = m < -1 ? (m + 1) * 34 : 0;
  const v = n * 9 + m * 10 + crack + pit + (rnd() - .5) * 26, g = fb8c(x + 40, y + 9) * 5;
  return [140 + v + g, 134 + v, 106 + v * .9 - g];
});
const l8RockTex = withMip(l8Rock);
// 鍾乳石群：乳白色の、濡れた流れ石
const l8FlowTex = withMip(makeTex((x, y) => { const v = fb8a(x, y) * 8 + fb8b(x, y) * 6 + (rnd() - .5) * 14; return [172 + v, 160 + v, 132 + v]; }));
// コンクリートの通路：型枠の継ぎ目と、染み
const l8ConcreteTex = withMip(makeTex((x, y) => { const v = fb8a(x, y) * 7 + (rnd() - .5) * 12 - (x < 2 || y < 2 ? 34 : 0) - Math.max(0, fb8c(x, y)) * 8; return [134 + v, 134 + v, 130 + v]; }));
// Level 7 の洞窟の、水面より高い所に開いた乾いた横穴
const l7DryTex = withMip(paintOver(l7Rock, (x, y, c) => {
  const d = Math.hypot((x - 64) / 44, (y - 44) / 34);
  const e = l7Fb(x * 2, 7) * 3;
  if (y > 70 + e && y < 79 + e * 1.6 - Math.abs(x - 64) * .06 && Math.abs(x - 64) < 47 + e * 2) { const v = (rnd() - .5) * 26 + l7Fb(x * 3, y * 3) * 14 - (y - 70) * 3; return [96 + v, 104 + v, 84 + v]; }   // 乾いた岩棚
  if (d < 1 && y <= 70) { const k = Math.max(0, d - .62) / .38; return [5 + k * 58, 5 + k * 74, 5 + k * 58]; }
  return null;
}));
