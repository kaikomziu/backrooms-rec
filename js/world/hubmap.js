// ---------- The Hub のマップ ----------
// ・x 方向にどこまでも続く、幅の広い道路トンネル（幅 4 マス）。ナトリウム灯のオレンジ色に沈んでいる
//   行：y=0 北の壁 / 1 北の歩道＋車線 / 2・3 車線（間に白い破線） / 4 車線＋南の歩道 / 5 南の壁
// ・壁の上の方に照明が横一列に並び、天井からは円筒形のジェットファンが吊り下がっている
// ・北の壁（y=0）に番号つきの茶色い扉。0 が中心、±1 は 2 マス先、以降 3 倍ずつ遠くなる（±6 まで）
// ・両側の壁に、こちらからは開けられない黒い扉がランダムに並ぶ
// ・南側には 40 マスごとに避難所（物資が置かれた小部屋。緑の案内板が目印）がある
// ・中心から 500 マスより外は 40 マス周期の繰り返し。600 マスを越えたら 40 マス戻す（hub.js）ことで、
//   トンネルが終わりなく続いているように見せる
// トップレベルの名前はほかの作業者と衝突しないよう、すべて hub / HUB で始める

const HUB_P = 40;          // 繰り返しの周期（マス）
const HUB_NEAR = 500;      // これより中心に近い所は一点もの（番号の扉・ランダムな黒い扉）
const HUB_WRAP = 600;      // これより外へ出たら HUB_P だけ戻す
const HUB_HALF = 690;      // 中心から端の壁まで
const HUB_DOOR_OFFS = [0, 2, 6, 18, 54, 162, 486];   // 番号 0〜6 の扉の、中心からの距離
const HUB_N = 0, HUB_S = 5;        // 北の壁・南の壁の行（トンネルは 1〜4 行）
const HUB_FAN_P = 10;              // ジェットファンの間隔（マス。HUB_P を割り切れること）

// ---------- テクスチャ ----------
const HUB_TEX = (() => {
  // 0〜1 の決まった乱数（座標から）
  const hash = (a, b) => {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const cl = v => v < 0 ? 0 : v > 255 ? 255 : v;

  // canvas に描いたものを、左右反転した RGBA 配列にする
  // （このレイキャスターは壁の絵を左右反転して貼るので、文字は先に反転しておく）
  function canvasRGBA(draw) {
    const c = document.createElement('canvas'); c.width = c.height = TS;
    const g = c.getContext('2d');
    g.translate(TS, 0); g.scale(-1, 1);
    draw(g);
    return g.getImageData(0, 0, TS, TS).data;
  }

  // 吹付けコンクリートの壁。上に配線の棚と照明、下に幅木
  // （0:普通 1:水の筋 2:消火器箱 3:非常電話のくぼみと緑の非常灯）
  function wall(kind) {
    const fb = makeFbm(6), fb2 = makeFbm(4), fb3 = makeFbm(5);
    return makeTex((x, y) => {
      // ざらついた吹付け面：大きなむら＋細かい粒＋小さな穴
      let v = fb(x, y) * 8 + fb2(x * 2, y * 2) * 4 + (rnd() - .5) * 26;
      if (rnd() < .05) v -= 20;
      else if (rnd() < .03) v += 14;
      let r = 172 + v, g = 120 + v * .8, b = 56 + v * .5;
      // 照明の真下は、光が扇形に当たって少し明るい
      if (y > 24 && y < 86) {
        const t = (y - 24) / 62, half = 12 + (y - 24) * 1.1;
        const k = Math.max(0, 1 - Math.abs(x - 63.5) / half) * (1 - t) * .3;
        r *= 1 + k; g *= 1 + k; b *= 1 + k * .7;
      }
      if (kind === 1) {   // 上から垂れた水の筋
        const s = Math.max(0, fb3(x, 0) * .9 - .25) * Math.max(0, 1 - y / (110 + fb3(x, y) * 20));
        r -= s * 60; g -= s * 52; b -= s * 36;
      }
      if (kind === 2 && x >= 18 && x <= 46 && y >= 62 && y <= 102) {   // 消火器箱（赤い扉に白い表示）
        if (x === 18 || x === 46 || y === 62 || y === 102) return [70, 30, 18];
        if (y <= 70) return [212 + v * .2, 196 + v * .2, 160 + v * .2];
        if (x >= 24 && x <= 40 && y >= 76 && y <= 96) return x === 24 || y === 76 ? [70, 18, 10] : [120, 30, 18];   // のぞき窓の奥
        return [168 + v * .3, 40 + v * .2, 24];
      }
      if (kind === 3) {   // 非常電話のくぼみ。上に緑の非常灯（自分で光っているので明るい）
        if (x >= 52 && x <= 76 && y >= 34 && y <= 44) {
          if (x === 52 || x === 76 || y === 34 || y === 44) return [40, 60, 40];
          if (x >= 58 && x <= 70 && y >= 37 && y <= 41) return [235, 255, 235];
          return [90, 255, 150];
        }
        if (x >= 46 && x <= 82 && y >= 50 && y <= 106) {
          if (x === 46 || y === 50) return [30, 24, 16];
          if (x >= 56 && x <= 72 && y >= 64 && y <= 82) return x === 56 || y === 64 ? [150, 140, 110] : [104, 98, 80];  // 電話の箱
          const k = .4 + (y - 50) / 56 * .15;
          return [r * k + 10, g * k + 18, b * k + 6];   // 緑の光がくぼみにこぼれる
        }
      }
      // 上端：天井へつながる暗い面
      if (y < 9) { const k = .45 + y * .03; return [r * k, g * k, b * k]; }
      // 配線を載せた金属の棚（途切れず続く）
      if (y <= 13) {
        const s = [1.25, 1, .9, .8, .6][y - 9];
        return [96 * s + v * .2, 84 * s + v * .2, 64 * s + v * .2];
      }
      if (y === 14) { r *= .6; g *= .6; b *= .6; }   // 棚の影
      // 照明（横長の灯具。オレンジ色に光る）とその周りのにじみ
      if (x >= 44 && x <= 83 && y >= 15 && y <= 24) {
        if (x >= 47 && x <= 80 && y >= 17 && y <= 22) return y === 17 ? [255, 244, 210] : [255, 226 - (y - 18) * 5, 150];
        return [58, 50, 38];
      }
      const d = Math.hypot((x - 63.5) / 2.6, (y - 20) * 1.2);
      if (d < 22) { const k = Math.exp(-d / 6) * 90; r += k; g += k * .72; b += k * .35; }
      // 下端：幅木と黒ずみ
      if (y >= 112) {
        if (y <= 113) return [r * 1.12 + 10, g * 1.1 + 8, b * 1.05 + 4];
        if (y >= 124) { const k = .55 + (127 - y) * .06; return [r * .8 * k, g * .78 * k, b * .75 * k]; }
        return [r * .82, g * .8, b * .78];
      }
      return [r, g, b];
    });
  }
  const wallRaw = [wall(0), wall(1), wall(2), wall(3)];
  const walls = wallRaw.map(withMip);

  // 床：アスファルトの車線・白線・歩道
  //  walk  'n' / 's'：その側（北 / 南）に歩道と縁石がある
  //  dash  'top' / 'bottom'：マスの上 / 下の端に中央の破線（となりのマスと半分ずつ）
  //  tracks：車の通り道（わだち）の位置（0〜1）  stain：油のしみ
  function road(o) {
    const fb = makeFbm(6), fb2 = makeFbm(3), fb3 = makeFbm(5);
    return makeTex((x, y) => {
      const v = (y + .5) / TS;
      const vw = o.walk === 's' ? 1 - v : v;          // 歩道側からの距離（北の歩道と同じ形にそろえる）
      const n = fb(x, y);
      let q = n * 5 + (rnd() - .5) * 24;
      if (rnd() < .05) q += 18;                       // 骨材の白い粒
      // 歩道（コンクリート平板）と縁石
      if (o.walk && vw < .39) {
        if (vw < .32) {
          let w = n * 4 + (rnd() - .5) * 14;
          if (x % 64 < 2) w -= 22;                     // 平板の目地
          return [124 + w, 94 + w * .85, 56 + w * .6];
        }
        if (vw < .355) return [170 + q * .4, 134 + q * .4, 80 + q * .3];   // 縁石の上面
        return [34 + q * .2, 27 + q * .2, 18];                              // 縁石の側面（影）
      }
      let r = 70 + q, g = 54 + q * .85, b = 34 + q * .6;
      // わだち：少し黒く、なめらか
      for (const t of o.tracks || []) {
        const d = Math.abs(v - t);
        if (d < .08) { const k = 1 - d / .08; r -= 9 * k; g -= 8 * k; b -= 6 * k; }
      }
      if (o.stain) {
        const p = fb2(x, y);
        if (p > .25) { const k = Math.min(1, (p - .25) * 3) * .45; r *= 1 - k; g *= 1 - k; b *= 1 - k * .8; }
      }
      // 白線（すり減ってかすれている）
      const worn = fb3(x * 2, y) > .85 || rnd() < .04;
      const line = [226 + q * .3, 196 + q * .3, 132 + q * .3];
      const edge = o.walk && vw >= .45 && vw <= .51;
      const dash = (o.dash === 'top' && v < .03) || (o.dash === 'bottom' && v > .97);
      if ((edge || dash) && !worn) return line;
      return [r, g, b];
    });
  }
  // 避難所の床：リノリウム
  const linoleum = makeTex((x, y) => {
    if (x % 32 === 0 || y % 32 === 0) return [96, 102, 96];
    const chk = ((x >> 5) + (y >> 5)) & 1, v = (rnd() - .5) * 8;
    return chk ? [150 + v, 156 + v, 146 + v] : [128 + v, 136 + v, 128 + v];
  });
  // 0:北の歩道 1:南の歩道 2:2 行目（破線あり） 3:2 行目 4:3 行目（破線あり） 5:3 行目 6:避難所 7・8:油じみ
  const floors = [
    road({ walk: 'n', tracks: [.85] }), road({ walk: 's', tracks: [.15] }),
    road({ dash: 'bottom', tracks: [.6] }), road({ tracks: [.6] }),
    road({ dash: 'top', tracks: [.4] }), road({ tracks: [.4] }),
    linoleum,
    road({ tracks: [.6], stain: true }), road({ tracks: [.4], stain: true }),
  ].map(withMip);

  // 天井：平らなコンクリート。型枠の継ぎ目と、しみ（同じ模様が並んで見えないよう 3 種類）
  function ceilConcrete() {
    const fb = makeFbm(6), fb2 = makeFbm(4);
    return makeTex((x, y) => {
      let v = fb(x, y) * 5 + (rnd() - .5) * 10;
      if (x % 64 < 2 || y % 64 < 2) v -= 16;
      const s = fb2(x, y);
      if (s > .55) v -= (s - .55) * 30;
      return [74 + v, 55 + v * .8, 32 + v * .55];
    });
  }
  const ceilRaw = ceilConcrete(), ceilB = ceilConcrete(), ceilC = ceilConcrete();
  const shelterCeil = makeTex((x, y) => {
    const v = (rnd() - .5) * 6 - (x < 2 || y < 2 ? 12 : 0);
    return [176 + v, 174 + v, 166 + v];
  });
  const ceils = [withMip(ceilRaw), withMip(shelterCeil), withMip(ceilB), withMip(ceilC)];   // 1 は避難所

  // 避難所の天井の照明（金網つきの防水灯。白い光）
  const light = withMip(paintOver(shelterCeil, (x, y) => {
    if (x < 22 || x > 105 || y < 50 || y > 77) return null;
    if (x < 26 || x > 101 || y < 54 || y > 73) return [58, 58, 56];      // 本体
    if ((x - 26) % 12 === 0) return [150, 148, 140];                     // 金網
    return [255, 252, 238];
  }));
  // ジェットファンを吊っている天井の金具（ファン本体は置物として描く）
  const fanMount = withMip(paintOver(ceilRaw, (x, y) => {
    if (x >= 30 && x <= 97 && y >= 54 && y <= 73) {
      if (x === 30 || y === 54) return [104, 90, 66];
      if ((x === 36 || x === 91) && (y === 60 || y === 67)) return [130, 118, 90];   // ボルト
      return [62, 54, 40];
    }
    if (x >= 34 && x <= 93 && y >= 74 && y <= 76) return [30, 24, 16];      // 金具の影
    return null;
  }));

  // 扉の枠と影（茶・黒で共通）
  const FX0 = 42, FX1 = 85, FY = 42;
  const frame = (x, y, base) => {
    if (x < FX0 - 2 || x > FX1 + 2 || y < FY - 2) return null;
    if (x < FX0 || x > FX1 || y < FY) return [base[0] * .55, base[1] * .55, base[2] * .55];   // 枠まわりの影
    if (x < FX0 + 3 || x > FX1 - 3 || y < FY + 3) {
      const v = (x === FX0 || y === FY) ? 22 : 0;
      return [80 + v, 70 + v, 54 + v];                                              // 鋼製の枠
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

  // 茶色い扉（n が null なら番号なし）。照明の下なので、全体にオレンジがかって見える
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
      let r = 120 + v, g = 74 + v * .8, b = 40 + v * .6;
      if (y > 116 && fb(x * 3, y) > .3) { r = 96 + v; g = 86 + v; b = 70 + v; }   // 下の塗装がはげて地金が出ている
      // ノブ（取っ手）は左側。描くときに左右反転しているので、ここでは右寄りに置く
      if (x >= 76 && x <= 79 && y >= 82 && y <= 94) return [62, 56, 46];
      if (x >= 70 && x <= 79 && y >= 86 && y <= 88) return y === 86 ? [200, 180, 140] : [146, 128, 100];
      if (mask && mask[i]) {
        const s = fb(x * 2, y * 2) > .6 ? .75 : 1;                    // かすれ
        return [cl(232 * s + v * .3), cl(214 * s + v * .3), cl(176 * s + v * .3)];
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
      let v = fb(x, y) * 4 + (rnd() - .5) * 6 + Math.max(0, 6 - Math.abs(x - 56)) * 1.4;   // 鈍いつや（オレンジの照り返し）
      const edge = Math.min(x - FX0 - 3, FX1 - 3 - x, y - FY - 3);
      if (edge < 3 && fb(x * 2, y * 2) > .4) v += 26;                // 角の塗装がすれている
      if ((x === 46) && ((y > 52 && y < 60) || (y > 104 && y < 112))) return [48, 42, 36];   // 蝶番
      return [26 + v, 22 + v * .9, 18 + v * .7];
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

  // 避難所の案内板（緑に光る板に、水と寝台の絵。矢印で入口を指す）
  // 南の壁は北から見るので左右反転されずに貼られる。矢印の向きは signL / signR の作り方（下）で合わせてある
  function shelterSign(dir) {
    const d = canvasRGBA(g => {
      g.fillStyle = '#3fbf78'; g.fillRect(34, 36, 60, 34);
      g.strokeStyle = '#f0fff4'; g.lineWidth = 2; g.strokeRect(36, 38, 56, 30);
      g.fillStyle = '#f0fff4';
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
      if (!d[i + 3]) {
        // 板の緑の光が、まわりの壁にこぼれる
        const e = Math.max(0, 1 - Math.hypot(Math.max(0, 34 - x, x - 93), Math.max(0, 36 - y, y - 69)) / 12);
        return e > 0 ? [base[0] * (1 - e * .3), cl(base[1] + e * 50), base[2] + e * 10] : null;
      }
      const s = .9 + (rnd() - .5) * .08;
      return [d[i] * s, d[i + 1] * s, d[i + 2] * s];
    }));
  }

  // ---------- 置物 ----------
  // ジェットファン：天井から吊られた円筒を正面から見た形（置物は床から立つので、絵の上の端だけに描く）
  // 高さ 1（床から天井まで）・幅 .4 の置物。横 64 画素 = .4 マス、縦 64 画素 = 1 マス
  const fan = makeSprite((x, y) => {
    const cx = 31.5, rx = 30, ry = rx * .4;          // 縦は 1 画素あたりの長さが違うので、つぶして真円に見せる
    const cyF = 14;                                   // 手前の口の中心
    const nx = (x - cx) / rx;
    // 吊り棒
    if (y < 5 && (Math.abs(x - 14) < 1.5 || Math.abs(x - 49) < 1.5)) return [70, 60, 46];
    // 手前の口（円）
    const df = Math.hypot(nx, (y - cyF) / ry);
    if (df <= 1) {
      if (df > .84) {                                  // 縁（光が当たる上側が明るい）
        const k = .8 + .4 * Math.max(0, -(y - cyF) / ry) + (rnd() - .5) * .1;
        return [cl(150 * k), cl(130 * k), cl(96 * k)];
      }
      if (df < .2) return [70, 62, 50];                // 中心の軸
      const ang = Math.atan2((y - cyF) / ry, nx);
      if (Math.abs(Math.sin(ang * 3)) < .18 && df < .8) return [46, 40, 32];   // 羽根
      return [18, 15, 12];                             // 奥の暗がり
    }
    // 円筒の胴：奥の端は見上げると口より下に見えるので、口の下に胴が続いて見える
    const cyB = cyF + 8;
    if (Math.abs(nx) <= 1 && y > cyF && y <= cyB + ry * Math.sqrt(1 - nx * nx)) {
      const k = .5 + .5 * Math.cos(nx * 1.4) + (rnd() - .5) * .06;   // 丸みの陰
      const band = (y - cyF) % 4 === 0 ? .8 : 1;                      // 胴の継ぎ目
      return [cl(130 * k * band), cl(114 * k * band), cl(86 * k * band)];
    }
    return null;
  });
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
    return rim ? [190, 190, 186] : [cl(lab[0] * s), cl(lab[1] * s), cl(lab[2] * s)];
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

  return { walls, floors, ceils, light, fanMount, numbered, brownDoor: brownDoor(null),
    blackDoor, shelterWall, signL: shelterSign(-1), signR: shelterSign(1), fan, waterCrate, foodShelf, cot, logTable, hash };
})();

// ---------- マップ生成 ----------
// seed だけで決まる（Math.random は使わない）ので、マルチプレイでも全員同じトンネルになる
function buildHub(seed) {
  const t0 = performance.now();
  const R = mulberry32(seed);
  const hash = HUB_TEX.hash;
  const MW = HUB_HALF * 2 + 1, MH = 10, n = MW * MH, x0 = HUB_HALF;
  // 行：y=0 北の壁 / 1〜4 トンネル / 5 南の壁 / 6〜8 避難所 / 9 奥の壁
  const SY = HUB_S;
  const map = new Uint8Array(n).fill(T_WALL);
  const mod = (a, m) => ((a % m) + m) % m;
  const far = x => Math.abs(x - x0) > HUB_NEAR;
  const key = x => far(x) ? 100000 + mod(x - x0, HUB_P) : x;     // 遠い所は周期的に同じ値
  const isShelter = x => mod(x - x0, HUB_P) === HUB_P / 2;
  const isFan = x => mod(x - x0, HUB_FAN_P) === HUB_FAN_P / 2;

  for (let y = 1; y < SY; y++) for (let x = 1; x < MW - 1; x++) map[y * MW + x] = 0;

  const cellTex = new Map();
  const doorNum = new Map();
  const shelters = [];
  // 避難所
  for (let x = 3; x < MW - 3; x++) {
    if (!isShelter(x)) continue;
    shelters.push(x);
    for (let y = SY + 1; y <= SY + 3; y++) for (let xx = x - 1; xx <= x + 1; xx++) map[y * MW + xx] = 0;
    map[SY * MW + x] = 0;
    // 部屋の壁は塗装、入口の両脇に案内板
    for (let y = SY + 1; y <= SY + 4; y++) for (let xx = x - 2; xx <= x + 2; xx++)
      if (map[y * MW + xx]) cellTex.set(y * MW + xx, HUB_TEX.shelterWall);
    cellTex.set(SY * MW + x - 1, HUB_TEX.signL);
    cellTex.set(SY * MW + x + 1, HUB_TEX.signR);
  }
  // 茶色い扉（番号つき）
  const brownX = new Set();
  HUB_DOOR_OFFS.forEach((off, num) => {
    for (const s of num ? [1, -1] : [1]) {
      const x = x0 + off * s, i = HUB_N * MW + x;     // y=0 の行
      brownX.add(x); if (num * s < 0 && !l20Has('Level ' + num * s)) continue;   // まだ無い階層の扉は出さない（場所は空けておく）
      map[i] = T_HUBDOOR;
      doorNum.set(i, num * s);
      cellTex.set(i, HUB_TEX.numbered.get(num * s));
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
      north = R() < .13 && map[HUB_N * MW + x - 1] !== T_BLACKDOOR;
      south = R() < .13 && map[SY * MW + x - 1] !== T_BLACKDOOR;
    }
    if (north && !nearBrown) { map[HUB_N * MW + x] = T_BLACKDOOR; if (!far(x)) blackDoors.push({ x, y: HUB_N }); }
    if (south && !nearShelter) { map[SY * MW + x] = T_BLACKDOOR; if (!far(x)) blackDoors.push({ x, y: SY }); }
  }

  // 置物：ジェットファン（2 台並び）と、避難所ごとの物資
  const sprites = [];
  for (let x = 2; x < MW - 2; x++) {
    if (!isFan(x)) continue;
    sprites.push({ x: x + .5, y: 2.5, w: .4, h: 1, tex: HUB_TEX.fan, noShadow: true }, { x: x + .5, y: 3.5, w: .4, h: 1, tex: HUB_TEX.fan, noShadow: true });
  }
  for (const sx of shelters) {
    sprites.push(
      { x: sx - .55, y: SY + 3.62, w: .3, h: .2, tex: HUB_TEX.waterCrate, r: .22, use: 'hubwater' },
      { x: sx + .95, y: SY + 3.62, w: .38, h: .48, tex: HUB_TEX.foodShelf, r: .24, use: 'hubfood' },
      { x: sx + 1.6, y: SY + 1.75, w: .5, h: .13, tex: HUB_TEX.cot, r: .28, use: 'hubcot' },
      { x: sx - 1.55, y: SY + 1.75, w: .3, h: .19, tex: HUB_TEX.logTable, r: .2, use: 'hublog' },
    );
  }

  // 床の模様：歩道・車線・中央の破線（4 マスに 1 つ）。遠い所も周期 HUB_P でそろう
  const floorVarFn = (cx, cy) => {
    if (cy >= SY) return 6;
    if (cy === 1) return 0;
    if (cy === SY - 1) return 1;
    const dash = mod(cx - x0, 4) === 0, stain = hash(key(cx), cy) < .12;
    if (cy === 2) return dash ? 2 : stain ? 7 : 3;
    return dash ? 4 : stain ? 8 : 5;
  };
  // 光源：壁ぎわの行に 2 マスおき（北と南で互い違い）＋避難所の真ん中。
  // 壁の照明は壁の絵に描いてあるので、明るさを焼き込んだあとで天井の照明の印は消す（下）
  const wallLamp = (cx, cy) => (cy === 1 && mod(cx - x0, 2) === 0) || (cy === SY - 1 && mod(cx - x0, 2) === 1);
  const w = createWorld({
    name: 'hub', MW, MH, map, rand: R, LR: 2, fogK: .042, eye: .42, fog: [60, 35, 10], ambient: .5, lightPower: 1.1, damp: 0,
    ceilStainRate: 0, lightRadius: 4,
    tex: { walls: HUB_TEX.walls, floor: HUB_TEX.floors[3], floors: HUB_TEX.floors, ceil: HUB_TEX.ceils,
      light: HUB_TEX.light, deadLight: HUB_TEX.fanMount, doors: { [T_HUBDOOR]: HUB_TEX.brownDoor, [T_BLACKDOOR]: HUB_TEX.blackDoor } },
    floorVarFn,
    panelFn: (cx, cy) => wallLamp(cx, cy) || (cy === SY + 2 && isShelter(cx)) ? 2 : 0,
  });
  // 天井：壁ぎわの光源の印は消し（ふつうの天井に）、ファンの真上は吊り金具（lightGrid 1 = 消えた灯りの絵を流用）にする
  for (let x = 0; x < MW; x++) {
    w.lightGrid[1 * MW + x] = 0;
    w.lightGrid[(SY - 1) * MW + x] = 0;
    if (isFan(x)) { w.lightGrid[2 * MW + x] = 1; w.lightGrid[3 * MW + x] = 1; }
  }
  // 壁の汚れ・天井の種類も、遠い所は周期的にそろえる（戻されたときに気づかれないように）
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x, r = hash(key(x) + 7777, y);
    w.wallVar[i] = r < .66 ? 0 : r < .86 ? 1 : r < .94 ? 2 : 3;
    w.ceilVar[i] = y >= SY ? 1 : [0, 2, 3][(hash(key(x) + 3333, y) * 3) | 0];
  }
  w.sprites = sprites;
  w.cellTex = cellTex;
  w.doorNum = doorNum;          // マス番号 → 扉の番号
  w.blackDoors = blackDoors;    // 出てくる候補（中心から HUB_NEAR 以内）。y は HUB_N（北）か HUB_S（南）
  w.x0 = x0;
  if (typeof l188PutHub === 'function') l188PutHub(w, seed);   // 壁の窓（Level 188 へ）
  w.buildMs = performance.now() - t0;
  return w;
}
