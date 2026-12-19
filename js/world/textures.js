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
