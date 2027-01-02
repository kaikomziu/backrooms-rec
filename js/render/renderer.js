// ---------- レイキャスト描画 ----------
// PW・PH：基準の画面の細かさ。視線の上下（cam.pitch）など、ゲーム側の画素の数はこの細かさで数える
// W・H：いま実際に描いている細かさ。LDM（低負荷モード）では下げる。下の配列は PW×PH 分を取っておき、先頭だけを使う
const PW = 480, PH = 270;
let W = PW, H = PH, RK = 1;   // RK：基準に対する倍率（W / PW）
let LDM = false;              // 低負荷モードか（見た目だけを軽くする。階層の作り・敵・当たり判定は変えない）
const low = document.createElement('canvas'); low.width = W; low.height = H;
const lctx = low.getContext('2d');
let img = lctx.createImageData(W, H);
const buf = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(W * H);
const zbuf = new Float32Array(W);
const dbuf = new Float32Array(W * H);
const wmask = new Uint8Array(W * H);    // 水面の画素（映り込みを重ねる。Level 7）
const ybot = new Float32Array(W);       // 列ごとの壁の下端（水面に映すときの折り返し線）   // 画素ごとの奥行き（立体の箱を描く階層だけで使う）
const view = document.getElementById('view'), vctx = view.getContext('2d');
let lightLevel = 1;
let videoLight = 0;   // カメラのビデオライトの強さ（0:消灯 〜 1）。game/videolight.js が決める
// ビデオライトの照らす範囲（画面の中心ほど明るい円。カメラに付いているので画面上の位置は動かない）
const SPOT = new Float32Array(W * H), SPOT_CV = new Float32Array(W * H);   // SPOT_CV：洞窟用（岩に跳ね返った光がまわりにも回るので、円を広くなだらかにする）
function makeSpot() {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.hypot((x - W / 2) / (W * .3), (y - H / 2) / (H * .46)), v = (r < 1 ? Math.pow(1 - r * r, 1.4) : 0) + .1 * Math.max(0, 1 - r / 2.2);
    SPOT[y * W + x] = v; SPOT_CV[y * W + x] = Math.pow(v, .62) * .95 + .05;
  }
}
makeSpot();
// LDM の切り替え（settings.js の saveSettings から）。遊んでいる途中でも切り替えられる
function applyLdm() {
  if (LDM === !!settings.ldm) return;
  LDM = !!settings.ldm;
  W = LDM ? 288 : PW; H = LDM ? 162 : PH; RK = W / PW;   // 3 で割り切れる数にする（suburb.js のにじみが 1/3 で計算するため）
  low.width = W; low.height = H;
  img = new ImageData(new Uint8ClampedArray(buf.buffer, 0, W * H * 4), W, H);
  GW3 = W / 3; GH3 = H / 3; WTW = W * 2; WTH = H * 2;
  wmask.fill(0); makeSpot();
}
const FOG = [26, 22, 11]; // 今いるワールドの霧の色（描画のたびに入れ替える）
const seen = { manila: false }; // このフレームで画面に映った特別な壁

// 明るい所は急に白く切れず、なだらかに飽和する（フィルム / 撮像素子の肩）
const TONE = new Uint8Array(1024);
for (let v = 0; v < 1024; v++) TONE[v] = v <= 185 ? v : Math.min(255, 185 + 70 * (1 - Math.exp(-(v - 185) / 70)));

// 色 × 明るさ、遠くは暗がりに沈める
function shade(r, g, b, L, f) {
  const k = L * f, q = 1 - f;
  let R = r * k + FOG[0] * q, G = g * k + FOG[1] * q, B = b * k + FOG[2] * q;
  if (R > 1023) R = 1023; if (G > 1023) G = 1023; if (B > 1023) B = 1023;
  return 0xff000000 | (TONE[B | 0] << 16) | (TONE[G | 0] << 8) | TONE[R | 0];
}

// 床を這う霧の濃さのゆらぎ（0.24〜1）
const fogAt = (x, y, t) => .62 + .38 * Math.sin(x * .9 + t * .23) * Math.sin(y * .8 - t * .17);

// 各マスの周囲 8 マスのどれが壁か（床・天井の隅を暗くするのに使う）
// bit 0:右 1:左 2:下 3:上 4:右下 5:左下 6:右上 7:左上
function neighborMask(w) {
  if (w.nmask) return w.nmask;
  const { MW, MH, map } = w, m = new Uint8Array(MW * MH);
  const S = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || (map[y * MW + x] && map[y * MW + x] !== 0) ? 1 : 0;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    m[y * MW + x] = S(x + 1, y) | S(x - 1, y) << 1 | S(x, y + 1) << 2 | S(x, y - 1) << 3 |
      S(x + 1, y + 1) << 4 | S(x - 1, y + 1) << 5 | S(x + 1, y - 1) << 6 | S(x - 1, y - 1) << 7;
  }
  return (w.nmask = m);
}
// 壁との距離から、隅にたまる影の強さ（1:影なし）
const AO_R = .42;
function cornerAO(m, u, v) {
  if (!m) return 1;
  let d = 1;
  if (m & 1) d = Math.min(d, 1 - u);
  if (m & 2) d = Math.min(d, u);
  if (m & 4) d = Math.min(d, 1 - v);
  if (m & 8) d = Math.min(d, v);
  if (m & 16) d = Math.min(d, Math.hypot(1 - u, 1 - v));
  if (m & 32) d = Math.min(d, Math.hypot(u, 1 - v));
  if (m & 64) d = Math.min(d, Math.hypot(1 - u, v));
  if (m & 128) d = Math.min(d, Math.hypot(u, v));
  if (d >= AO_R) return 1;
  const k = 1 - d / AO_R;
  return 1 - k * k;
}

function render(hh) {
  const w = world, MW = w.MW, MH = w.MH, map = w.map, tex = w.tex, fogK = w.fogK;
  // 霧の色は照明が落ちると一緒に暗くなる（停電中に霧だけ光って見えないように）
  const VL = videoLight * (w.lightBoost || 1), fl = Math.min(1, lightLevel * 1.05 + VL * .25);
  FOG[0] = w.fog[0] * fl; FOG[1] = w.fog[1] * fl; FOG[2] = w.fog[2] * fl;
  const gfog = w.groundFog || 0, tNow = performance.now() / 1000;
  const graf = w.graffiti, seenAt = w.seenAt;
  const a = cam.a + hh.yaw;
  const dirX = Math.cos(a), dirY = Math.sin(a);
  const fov = Math.tan(settings.fov * Math.PI / 360) / cam.zoom;   // 視野の広さ（標準は約 87°）
  const F = (W / 2) / fov; // 焦点距離（正方形ピクセルになるように）
  const plX = -dirY * fov, plY = dirX * fov;
  const bob = settings.bob ? (1 - Math.abs(Math.sin(cam.phase))) * 3.6 * walkAmt : 0;   // 基準の細かさでの画素数
  const horizon = H / 2 + (bob + hh.pitch + cam.pitch) * RK;
  const eye = cam.h;                         // 目の高さ（床 0 / 天井 1）
  const rd0x = dirX - plX, rd0y = dirY - plY, rd1x = dirX + plX, rd1y = dirY + plY;
  const LL = lightLevel * 1.25;
  // absorb：光を吸う空気（Level 6）。ビデオライトが近くしか照らさない
  const absorb = w.lightAbsorb || 0, noCeil = !!w.noCeil;
  const useD = !!(w.ryokan || w.singular || w.shady || w.corr || w.tube || w.neon || w.cave || w.suburb || w.field || w.city || w.isVoid || w.white || w.apart || w.forest || w.keep || w.pool || w.sky256 || w.memory || w.park22 || w.hosp || w.ship || (w.tun8n && w.tun8n.on) || (w.boxes && w.boxes.length) || (w.objs && w.objs.length)), cmask = w.ceilMask;
  // water：床はすべて水面。sky：天井の無い所は空の色（[r,g,b] 0〜1023 の明るさ）。floorDark：水の下を通る大きな影
  const water = !!w.water, sky = w.sky, fdk = w.floorDark;
  const wet = (w.hosp || w.ship || w.wetFloor) && !LDM ? w.wet : null, gloss = (w.hosp || w.ship) && !LDM && w.gloss ? w.gloss * 255 | 0 : 0;   // wet：水たまりの深さの地図（軍事病院） / gloss：床全体のつや（Level ZH 338）。濃さを wmask に残し、あとで映り込みを重ねる
  const pit = w.pit;
  if (water || wet || gloss) wmask.fill(0);
  if (wet || gloss) w.mirrorOn = !!gloss;
  const nm = neighborMask(w);
  seen.manila = false;

  // 洞窟（Level 8）は、マス目ではなく起伏で描く
  if (w.cave) renderCave(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 地下通路（Level 8η）は、管の集まりとして描く
  // 輝く下水道（Level -206）は、アーチ形の管と、水面の映り込みとして描く
  else if (w.neon) renderNeon(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  else if (w.tube) renderTube(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 夜の郊外（Level 9）は、向きの自由な面で描く
  else if (w.suburb) renderSuburb(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 霧の麦畑（Level 10）
  // 赤いチューリップ畑（Level 394η）・密林（Level 14η）
  else if (w.corr) renderCorridor(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL);   // 虚空回廊（Level 254η）
  else if (w.soviet) renderSoviet(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL);   // ソビエトの倦怠（Level 245）
  else if (w.steppe) renderSteppe(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 古代の草原（Level 420η）
  else if (w.tulip) renderTulip(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  else if (w.court && w.court.on) renderCourt(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 窓々の中庭（Level 188）
  else if (w.alley) renderAlley(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 裏裏路地（Level 43η）
  else if (w.yard) renderYard(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 貸しコンテナの街（Level 176η）
  else if (w.ruins) renderRuins(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 肉喰石殿（Level 263η）
  else if (w.fantasy) renderFantasy(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // Level Fantasy と、The Frontrooms
  else if (w.balls) renderBalls(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL);   // ボールの海（Level 421）
  else if (w.daydream) renderDaydream(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 白昼夢（Level 72）
  else if (w.singular) renderSingular(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 特異点（Level -10000η）
  else if (w.cookie) renderCookie(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // クッキーの世界（Level 107η）
  else if (w.junk) renderJunk(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // ゴミの山と処理場（Level 63η）
  else if (w.sakura) renderSakura(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 桜並木（Level 393η）
  else if (w.grove) renderGrove(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 安らぎの森（Level 3645η）
  else if (w.stars958) renderStars(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 天体観測（Level 958）
  else if (w.jungle) renderJungle(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  else if (w.nightwood) renderNightwood(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);   // 静寂、あるいは喧騒の森（Level 17η）
  else if (w.field) renderField(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 晴れた街（Level 11）
  else if (w.city === 'cn') renderCityN(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL);   // 拡張都市 η
  else if (w.city === true) renderCity(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 白い部屋（Level 12）
  else if (w.white) renderWhite(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 無限マンション（Level 13）
  else if (w.apart) renderApart(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 血に染まった森（Level 14）
  else if (w.forest) renderForest(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 嵐が石砦（Level 28）
  else if (w.keep) renderKeep(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // Pool Rooms（Level 37）
  else if (w.sky256) renderSkyIsle(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL);
  else if (w.park22) renderPark(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL);   // 見覚えのある遊園地（Level ??? η）
  else if (w.pool) renderPool(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL);
  // 地下室（Level 71）の階段の上：マス目は描かず、黒から始める
  else if (w.base71 && w.base71.on) v71Clear();
  else if (w.shady && w.shady.out) renderGray(w, dirX, dirY, plX, plY, F, horizon, eye, VL, fogK);   // 陰りゆく灰の、屋外の亜階層
  // 何も無い（The Void）
  else if (w.isVoid) renderVoid(w, dirX, dirY, F, horizon);
  else if (w.memory) renderMemory(w, dirX, dirY, plX, plY, F, horizon, eye, VL);
  // 床と天井
  else for (let y = 0; y < H; y++) {
    const floor = y > horizon;
    const p = floor ? y - horizon : horizon - y;
    const row = y * W;
    if (p < .5) { const c = shade(0, 0, 0, 0, 0); for (let x = 0; x < W; x++) { buf[row + x] = c; if (useD) dbuf[row + x] = 1e9; } continue; }
    const dist = F * (floor ? eye : 1 - eye) / p;
    const sx = dist * (rd1x - rd0x) / W, sy = dist * (rd1y - rd0y) / W;
    let fx = cam.x + dist * rd0x, fy = cam.y + dist * rd0y;
    const f = Math.exp(-dist * fogK);
    const lvl = dist > 3 ? 'far' : 'near';
    // 空の色：地平線に近いほど霧の色、上ほど空の色
    let skyC = 0xff000000;
    if (sky && !floor) { const q = Math.min(1, p / (H * .55)), lo = w.skyLow || FOG; skyC = shade(lo[0] + (sky[0] - lo[0]) * q, lo[1] + (sky[1] - lo[1]) * q, lo[2] + (sky[2] - lo[2]) * q, 1, 1); }
    const lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) * (absorb ? Math.exp(-dist * absorb) : 1) : 0;   // ビデオライトの届き方
    const gk = floor && gfog ? gfog * (1 - Math.exp(-dist * .22)) : 0; // 床を這う霧（遠いほど厚く見える）
    let fogA = 0, fogB = null;
    if (useD) dbuf.fill(dist, row, row + W);
    for (let x = 0; x < W; x++) {
      const lamp = lampK ? lampK * SPOT[row + x] : 0;
      const cx = Math.floor(fx), cy = Math.floor(fy);
      const inside = cx >= 0 && cy >= 0 && cx < MW && cy < MH, ci = cy * MW + cx;
      const ti = (((fy - cy) * TS) & TM) * TS + (((fx - cx) * TS) & TM);
      const ao = inside && dist < 14 ? cornerAO(nm[ci], fx - cx, fy - cy) : 1;
      if (floor) {
        if (pit && inside && pit[ci]) { buf[row + x] = 0xff000000; dbuf[row + x] = 1e9; }          // 下へ続く階段の穴（Level 17）。段は部品として描く
        else if (inside && w.floor[ci] === F_CRACK && l0Crack(w.crack.get(ci), fx - cx, fy - cy)) {
          // 踏み割った床
          const c = l0CrackC; buf[row + x] = c[0] ? shade(c[0], c[1], c[2], sampleL(w, w.fmap, fx, fy) * LL * .95 + lamp, f) : 0xff000000;
        } else if (inside && w.floor[ci] === F_HOLE) {
          // 床に開いた穴：縁はめくれたカーペット、中は底の見えない闇
          const u = fx - cx, v = fy - cy, e = Math.min(u, v, 1 - u, 1 - v);
          if (e > .1) { const d = Math.max(0, 14 - (e - .1) * 120); buf[row + x] = 0xff000000 | ((d * .6) << 16) | ((d * .8) << 8) | d; }
          else { const t = (w.name === 'level6' || w.hosp ? tex.floor : floorTex)[lvl]; buf[row + x] = shade(t.r[ti], t.g[ti], t.b[ti], sampleL(w, w.fmap, fx, fy) * LL * (.3 + e * 4), f); }
        } else {
          const fv = inside ? w.floorVar[ci] : 0;
          const t = (tex.floors && inside ? tex.floors[fv] : tex.floor)[lvl];
          // 霧はゆっくり流れて、濃い所と薄い所ができる（8 ピクセルごとに計算して間を補間）
          let ff = f;
          if (gk) {
            if ((x & 7) === 0) {
              fogA = fogB === null || x === 0 ? fogAt(fx, fy, tNow) : fogB;
              fogB = fogAt(fx + sx * 8, fy + sy * 8, tNow);
            }
            ff = f * (1 - gk * (fogA + (fogB - fogA) * (x & 7) / 8));
          }
          let dk = 1;
          if (fdk) { const ddx = fx - fdk.x, ddy = fy - fdk.y, q = (ddx * ddx * fdk.sx + ddy * ddy * fdk.sy) / (fdk.r * fdk.r); if (q < 1) dk = 1 - fdk.k * Math.min(1, (1 - q) * 1.6); }
          if (water) wmask[row + x] = 1 + ((1 - dk) * 254 | 0);   // 1 以上：水面（大きいほど、水の下の影で暗い）
          if (wet && inside && dist < 22) { const q = (sampleL(w, wet, fx, fy) + hsWetN[ti] - .5) * 5; if (q > 0) { wmask[row + x] = q > 1 ? 255 : q * 255; w.mirrorOn = true; dk = 1 - .35 * Math.min(1, q); } }
          if (gloss && dist < 24) { const q = w.glossBy ? w.glossBy[fv] : gloss; if (wmask[row + x] < q) wmask[row + x] = q; }   // glossBy：床の種類ごとのつや（Level 3999）
          let c = shade(t.r[ti], t.g[ti], t.b[ti], (sampleL(w, w.fmap, fx, fy) * LL * .95 * (.42 + .58 * ao) + lamp) * dk, ff);
          // 水たまり：床で跳ね返った視線の先（天井）に点いた灯りがあれば、映り込ませる
          if (!LDM && fv === w.wetVar && puddleMask[ti]) {
            const k = 1 + (1 - eye) / eye;
            const rx = cam.x + (fx - cam.x) * k, ry = cam.y + (fy - cam.y) * k;
            const rcx = Math.floor(rx), rcy = Math.floor(ry);
            if (rcx >= 0 && rcy >= 0 && rcx < MW && rcy < MH && w.lightGrid[rcy * MW + rcx] === 2) {
              // 水面はざらついているので、映った灯りは奥行き方向に縦長くにじむ
              const lt = tex.light.far, ux = (fx - cam.x) / dist, uy = (fy - cam.y) / dist;
              let hit = 0;
              for (let s = -3; s <= 3; s++) {
                const qx = rx + ux * s * .09, qy = ry + uy * s * .09, qcx = Math.floor(qx), qcy = Math.floor(qy);
                if (qcx !== rcx || qcy !== rcy) continue;
                if (lt.r[(((qy - qcy) * TS) & TM) * TS + (((qx - qcx) * TS) & TM)] > 250) hit += 1 - Math.abs(s) * .22;
              }
              if (hit > 0) {
                // 波紋でゆらぐ明るさを足す
                const a = Math.min(1, hit * .5) * puddleMask[ti] / 255 * .6 * lightLevel * f * (.8 + .2 * Math.sin(fx * 23 + fy * 17 + performance.now() * .004));
                const R = Math.min(255, (c & 255) + 235 * a), G = Math.min(255, (c >> 8 & 255) + 240 * a), B = Math.min(255, (c >> 16 & 255) + 230 * a);
                c = 0xff000000 | (B << 16) | (G << 8) | R;
              }
            }
          }
          buf[row + x] = c;
        }
      } else if (noCeil || (cmask && !(inside && cmask[ci]))) {
        buf[row + x] = skyC;                    // 天井が無い：上は闇（sky があれば空）が続くだけ（ceilMask：天井のあるマスだけ天井を描く）
        if (useD) dbuf[row + x] = 1e9;
      } else {
        const lg = inside ? w.lightGrid[ci] : 0;
        if (lg === 2) {
          const t = ((tex.lights && inside && tex.lights[w.ceilVar[ci]]) || tex.light)[lvl], lit = t.r[ti] > 250;   // lights：天井の種類ごとの照明（Level 0 の改装区画など）
          buf[row + x] = shade(t.r[ti], t.g[ti], t.b[ti], lit ? 1.25 * lightLevel + lamp * .5 : sampleL(w, w.lmap, fx, fy) * LL * (w.lampAO ? .78 * (.6 + .4 * ao) : .85) + lamp * .8, lit ? Math.max(f, .7) : f);
        } else if (lg === 1) {
          const t = ((tex.deadLights && inside && tex.deadLights[w.ceilVar[ci]]) || tex.deadLight)[lvl];
          buf[row + x] = shade(t.r[ti], t.g[ti], t.b[ti], sampleL(w, w.lmap, fx, fy) * LL * .78 * (.6 + .4 * ao) + lamp * .8, f);
        } else {
          const t = tex.ceil[inside ? w.ceilVar[ci] : 0][lvl];
          buf[row + x] = shade(t.r[ti], t.g[ti], t.b[ti], sampleL(w, w.lmap, fx, fy) * LL * .78 * (.6 + .4 * ao) + lamp * .8, f);
        }
      }
      fx += sx; fy += sy;
    }
  }

  // 壁（昼の谷あいは、地図の端の壁を描かない。端は山肌が隠す）
  if (w.vale) zbuf.fill(1e9);
  if (!w.singular && !w.corr && !w.tube && !w.neon && !w.cave && !w.suburb && !w.field && !w.city && !w.isVoid && !w.white && !w.apart && !w.forest && !w.keep && !w.pool && !w.sky256 && !w.memory && !w.park22 && !w.vale && !(w.court && w.court.on) && !(w.base71 && w.base71.on) && !(w.shady && w.shady.out)) for (let x = 0; x < W; x++) {
    const camX = 2 * x / W - 1;
    const rdx = dirX + plX * camX, rdy = dirY + plY * camX;
    let mx = Math.floor(cam.x), my = Math.floor(cam.y);
    const ddx = Math.abs(1 / rdx), ddy = Math.abs(1 / rdy);
    let stepX, stepY, sdx, sdy, side = 0, type = 0;
    if (rdx < 0) { stepX = -1; sdx = (cam.x - mx) * ddx; } else { stepX = 1; sdx = (mx + 1 - cam.x) * ddx; }
    if (rdy < 0) { stepY = -1; sdy = (cam.y - my) * ddy; } else { stepY = 1; sdy = (my + 1 - cam.y) * ddy; }
    for (let i = 0; i < 80 && !type; i++) {
      if (sdx < sdy) { sdx += ddx; mx += stepX; side = 0; } else { sdy += ddy; my += stepY; side = 1; }
      type = (mx < 0 || my < 0 || mx >= MW || my >= MH) ? T_WALL : map[my * MW + mx];
    }
    if (!type) { zbuf[x] = 1e9; ybot[x] = horizon; continue; }
    let perp = Math.max(.05, side === 0 ? sdx - ddx : sdy - ddy);
    // やわらかい壁（Level -382η）：押した所を中心に、奥へへこむ
    if (w.dent && w.dent.k) { const ex = cam.x + perp * rdx - w.dent.x, ey = cam.y + perp * rdy - w.dent.y; perp = Math.max(.05, perp + w.dent.k * Math.exp(-(ex * ex + ey * ey) * 7)); }
    zbuf[x] = perp;
    const start = horizon - F * (1 - eye) / perp, lh = F / perp;
    ybot[x] = start + lh;
    const hx = cam.x + perp * rdx, hy = cam.y + perp * rdy;
    let wx = side === 0 ? hy : hx;
    wx -= Math.floor(wx);
    let tx = (wx * TS) | 0;
    if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) tx = TM - tx;
    // 入隅：手前のマスの左右に壁があれば、角に近いほど暗い
    let cornerK = 1;
    {
      const ox = side === 0 ? mx - stepX : mx, oy = side === 1 ? my - stepY : my;
      const along = side === 0 ? hy - Math.floor(hy) : hx - Math.floor(hx);
      const sA = side === 0 ? solid(ox + .5, oy - .5) : solid(ox - .5, oy + .5);
      const sB = side === 0 ? solid(ox + .5, oy + 1.5) : solid(ox + 1.5, oy + .5);
      let d = 1;
      if (sA) d = Math.min(d, along);
      if (sB) d = Math.min(d, 1 - along);
      if (d < .35) { const k = 1 - d / .35; cornerK = 1 - .45 * k * k; }
    }
    // 壁の手前側で光を拾う
    const Lw = sampleL(w, w.lmap, hx - (side === 0 ? stepX * .05 : 0), hy - (side === 1 ? stepY * .05 : 0)) * LL * (side ? .88 : 1) * cornerK;
    const f = Math.exp(-perp * fogK);
    const lvl = perp > 3 ? 'far' : 'near';
    let t;
    if (type === T_WALL) {
      let v = (mx >= 0 && my >= 0 && mx < MW && my < MH) ? w.wallVar[my * MW + mx] : 0;
      // lineVar：壁の面を「同じ線上なら同じ絵」にする（パイプが隣のマスでずれないように）
      const lv = w.lineVar;
      if (lv) {
        const b = side === 0 ? (stepX > 0 ? mx : mx + 1) : (stepY > 0 ? my : my + 1);
        if (side === 0) { v = lv.v[b]; lv.seenV[b] = tNow; } else { v = lv.h[b]; lv.seenH[b] = tNow; }
      }
      t = tex.walls[v][lvl];
    }
    else { t = (tex.doors[type] || tex.walls[0])[lvl]; if (type === T_MANILA && perp < 9) seen.manila = true; }
    // マスごとに決まった絵（番号の扉など）があればそれを使う
    if (w.cellTex) { const ct = w.cellTex.get(my * MW + mx); if (ct) t = ct[lvl]; }
    // faceTex：同じ壁でも面ごとに違う絵（建物の外側と内側など）。キーは マス番号*4+面（0:西 1:東 2:北 3:南）
    if (w.faceTex) { const ft = w.faceTex.get((my * MW + mx) * 4 + (side === 0 ? (stepX > 0 ? 0 : 1) : (stepY > 0 ? 2 : 3))); if (ft) t = ft[lvl]; }
    const emit = t.emit;    // 自分で光る画素（窓の明かり・ネオン）
    const glow = type === T_MANILA || type === T_EXIT ? 1.12 : 1;  // 入口の奥は自前の明かり
    const inMap = mx >= 0 && my >= 0 && mx < MW && my < MH, wi = my * MW + mx;
    if (seenAt && inMap) seenAt[wi] = tNow;                      // この壁は今見えている（落書きの変化に使う）
    const gr = graf && inMap && type === T_WALL && graf[wi] ? GRAFFITI[graf[wi] - 1] : null;
    const lampK = VL ? VL * 1.35 / (1 + perp * perp * .16) * (absorb ? Math.exp(-perp * absorb) : 1) : 0;
    const gwk = gfog ? gfog * (1 - Math.exp(-perp * .3)) : 0;
    // 天井が無い階層では、壁は画面の上端まで（上へどこまでも）続く
    const y0 = noCeil ? 0 : Math.max(0, Math.ceil(start)), y1 = Math.min(H - 1, Math.floor(start + lh));
    for (let y = y0; y <= y1; y++) {
      const v = (y - start) / lh;          // 0:上端 1:下端（天井の無い階層では上端より上はマイナス）
      const z = 1 - v;
      let l = noCeil ? Lw * (.7 + .42 * Math.min(1, z)) * glow * (z > 1 ? Math.exp(-(z - 1) * .45) : 1) : Lw * (.7 + .42 * z) * glow;  // 天井の照明に近い上ほど明るい（天井が無ければ、上ほど闇に沈む）
      if (z < .12) { const q = z / .12; l *= .42 + .58 * q * (2 - q); }   // 床との境目の陰
      else if (z > .955 && !noCeil) l *= .78 + (1 - z) / .045 * .22; // 天井との境目の陰
      const ty = ((v * TS) | 0) & TM, ti = ty * TS + tx;
      // 入口の奥（向こう側の部屋）は、こちらの照明に関係なく明るい
      if (glow > 1 && tx >= 32 && tx <= 95 && ty >= 20) l = Math.max(l, .9);
      if (lampK) l += lampK * SPOT[y * W + x];
      if (emit && emit[ti]) l = Math.max(l, emit[ti] / 200);
      let r = t.r[ti], g = t.g[ti], b = t.b[ti];
      if (gr) { const m = gr.m[ti]; if (m) { const k = m / 255 * .82; r += (gr.col[0] - r) * k; g += (gr.col[1] - g) * k; b += (gr.col[2] - b) * k; } }
      // 床を這う霧が壁の下のほうを覆う
      const ff = gwk && z < .32 ? f * (1 - gwk * (1 - z / .32) * (1 - z / .32)) : f;
      buf[y * W + x] = shade(r, g, b, l, ff);
      if (useD) dbuf[y * W + x] = perp;
    }
  }

  // 立体の箱（机・カウンター・椅子・人の体など）
  if (useD && w.boxes && !w.corr) drawBoxes(w, dirX, dirY, F, horizon, eye, LL, VL, fogK, absorb);
  if (w.nightwood) w17Fall(w, dirX, dirY, plX, plY, F, horizon, eye);   // 雨・雪・花びら
  // Level 0 の、白いパネルの通路（Level 8η へ）
  if (w.tun8n && w.tun8n.on) l0TunDraw(w, dirX, dirY, F, horizon, eye, VL, fogK);
  // OBJ から読み込んだモデル（js/world/obj.js の objPut で置く）
  if (w.objs && w.objs.length) drawObjs(w, dirX, dirY, F, horizon, eye, LL, VL, fogK, absorb);
  // 昼の谷あいの山肌・木立（Level 20η）。箱のあとに描いて、隠れる所の計算を省く
  if (w.vale && !w.valeOff) renderVale(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // 家具・幽霊・水たまり（軍事病院）
  if (w.hosp) renderHospital(w, dirX, dirY, F, horizon, eye, LL, VL, fogK);
  // 部品で組み立てた階層（Level 17）
  if (w.parts) renderParts(w, dirX, dirY, plX, plY, F, horizon, eye, VL, fogK);
  // 入口のボールプール（Level 421 へ。js/render/balls.js）
  if (w.jbPits) jbPitsDraw(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK);
  // Level 1：濡れた床に部屋を映す
  if (w.wetFloor && w.mirrorOn && !LDM) hsMirror(w, F, horizon, eye, tNow);
  // 水面に、壁・窓・空を映す（列ごとに壁の下端で折り返す）
  if (water) waterReflect(w, horizon, tNow);

  // 置物（遠い順に描き、壁より奥の部分は隠す）
  if (w.sprites.length) {
    const det = dirX * plY - plX * dirY;
    const list = w.sprites.map(s => {
      const sx = s.x - cam.x, sy = s.y - cam.y;
      const depth = (sx * plY - plX * sy) / det;
      return { s, depth, camX: (dirX * sy - sx * dirY) / det / depth };
    }).filter(o => o.depth > .08 && !o.s.hidden).sort((p, q) => q.depth - p.depth);
    for (const { s, depth, camX } of list) {
      const t = s.tex, scrX = (camX + 1) * W / 2;
      const hp = F * s.h * (w.sprK || 1) / depth, wp = F * s.w * (w.sprK || 1) / depth;   // sprK：天井の高い階層での、人の大きさ
      const bottom = horizon + F * (eye - (s.z || 0)) / depth, top = bottom - hp;
      const left = scrX - wp / 2;
      const x0 = Math.max(0, Math.ceil(left)), x1 = Math.min(W - 1, Math.floor(left + wp));
      const y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(bottom));
      const L = sampleL(w, w.lmap, s.x, s.y) * LL + (s.lit || 0) + (VL ? VL * 1.35 / (1 + depth * depth * .16) * (absorb ? Math.exp(-depth * absorb) : 1) * SPOT[(H >> 1) * W + Math.max(0, Math.min(W - 1, scrX | 0))] : 0);
      const f = Math.exp(-depth * fogK);
      if (s.shadow) {
        // 影のようなもの：光を返さない暗がり。輪郭はちらつきながら揺らぐ
        const al = s.alpha ?? 1, seed = (tNow * 30) | 0;
        for (let x = x0; x <= x1; x++) {
          if (depth >= zbuf[x]) continue;
          const u = Math.min(SS - 1, ((x - left) / wp * SS) | 0);
          for (let y = y0; y <= y1; y++) {
            const vv = Math.min(SS - 1, ((y - top) / hp * SS) | 0), a = t.a[vv * SS + u] / 255 * al;
            if (!a || (useD && depth >= dbuf[y * W + x])) continue;
            const hsh = ((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)) >>> 0;
            if ((hsh % 1000) / 1000 > a) continue;
            const i = y * W + x, c = buf[i], k = .12;
            buf[i] = 0xff000000 | (((c >> 16 & 255) * k) << 16) | (((c >> 8 & 255) * k) << 8) | ((c & 255) * k);
          }
        }
        continue;
      }
      // 床に落ちる影：置物の真下を楕円状に暗くする（宙に浮いて見えないように。吊り下げた物などは noShadow で付けない）
      if (!s.noShadow) {
        const r = s.w * .55, dn = Math.max(.1, depth - r), df = depth + r;
        const yA = horizon + F * eye / df, yB = horizon + F * eye / dn;
        const cy = (yA + yB) / 2, ry = Math.max(1, (yB - yA) / 2), rx = wp * .62;
        const sy0 = Math.max(0, Math.ceil(yA)), sy1 = Math.min(H - 1, Math.floor(yB));
        const sx0 = Math.max(0, Math.ceil(scrX - rx)), sx1 = Math.min(W - 1, Math.floor(scrX + rx));
        for (let y = sy0; y <= sy1; y++) for (let x = sx0; x <= sx1; x++) {
          if (depth - r >= zbuf[x]) continue;
          const ex = (x - scrX) / rx, ey = (y - cy) / ry, e = ex * ex + ey * ey;
          if (e >= 1) continue;
          const k = 1 - .55 * (1 - e) * (1 - e), i = y * W + x, c = buf[i];
          buf[i] = 0xff000000 | (((c >> 16 & 255) * k) << 16) | (((c >> 8 & 255) * k) << 8) | ((c & 255) * k);
        }
      }
      for (let x = x0; x <= x1; x++) {
        if (depth >= zbuf[x]) continue;
        const u = Math.min(SS - 1, ((x - left) / wp * SS) | 0);
        for (let y = y0; y <= y1; y++) {
          const vv = Math.min(SS - 1, ((y - top) / hp * SS) | 0), i = vv * SS + u;
          if (!t.a[i] || (useD && depth >= dbuf[y * W + x])) continue;
          buf[y * W + x] = shade(t.r[i], t.g[i], t.b[i], L * (.75 + .3 * (1 - vv / SS)), f);
        }
      }
    }
  }

  if (w.berry) berryPost();   // 画面全体を、青紫の濃淡にそろえる（Level 334η）
  if (w.red01) z01Post(w);    // 暗い所は赤、明るい所は橙から黄に（Level 0.1）
  if (w.base71) v71Post(w);   // 色が抜ける（Level 71）
  if (w.shady) grPost(w);     // 灰色の調子（TH3 SH4DY GR3Y）
  if (w.grey6) g6Post(w);     // 灰色の一面に、輪郭だけを白と黒で浮かせる（Level 0.6η）
  if (settings.vhs !== 'OFF' && film('VHS') && !LDM) tapeDamage();
  lctx.putImageData(img, 0, 0);
}

// ---------- 立体の箱 ----------
// w.boxes：{ x0, y0, x1, y1（床の上の範囲）, z0, z1（高さ。床 0・天井 1）, tex（128 の絵）または col（[r,g,b]）,
//            ts（1 マスあたりの絵の画素数）, emit（光る強さ）, solid（ぶつかる）,
//            fit（側面に絵をぴったり 1 枚貼る。文字も正しい向き。rep で横の繰り返し、flip で左右逆＝鏡の中）, map（上下の面を場所ごとの明るさで描く。広い床や屋根用） }
// w.boxFar：箱を描く距離（既定 26。箱ごとに far でも決められる）。絵に emit があれば、その画素は自分で光る
// 面を画面に投影して塗りつぶし、画素ごとの奥行き（dbuf）で前後を決める
const BX_NEAR = .06;
const bxV = [], bxC = [];
function drawBoxes(w, dirX, dirY, F, horizon, eye, LL, VL, fogK, absorb) {
  const cx = cam.x, cy = cam.y, ez = eye, far = w.boxFar || 26;
  const sq = Math.hypot(F, W / 2 + 2), sc = F / sq, ss = (W / 2 + 2) / sq;                            // 画角の端の向き
  for (const b of w.boxes) {
    if (b.hidden) continue;
    const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2, rx = mx - cx, ry = my - cy;
    const rad = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 2 + .1, lim = (b.far || far) + (rad > 2 ? rad : 0);
    if (rx * rx + ry * ry > lim * lim) continue;
    const dep = rx * dirX + ry * dirY;
    if (dep < -rad) continue;
    if (Math.abs(ry * dirX - rx * dirY) * sc - dep * ss > rad) continue;                             // 画面の左右の外
    if (w.boxMin && dep > rad && (rad + b.z1 - b.z0) * F < w.boxMin * dep) continue;                // 遠くて 1 画素に満たない小物（w.boxMin を決めた階層だけ）
    // 壁の向こうに、すっぽり隠れている箱は飛ばす（w.boxHide を付けた、壁が天井まである階層だけ）
    if (w.boxHide && dep > rad + .3) {
      const lt = ry * dirX - rx * dirY, d0 = dep - rad, d1 = dep + rad, l0 = lt - rad, l1 = lt + rad; let i = Math.max(0, Math.floor(W / 2 + F * l0 / (l0 < 0 ? d0 : d1))); const e = Math.min(W - 1, Math.ceil(W / 2 + F * l1 / (l1 > 0 ? d0 : d1)));
      while (i <= e && zbuf[i] < d0) i++; if (i > e) continue;
    }
    if (b.L === undefined) b.L = b.emit ? 0 : sampleL(w, w.lmap, Math.max(.01, Math.min(w.MW - .01, mx)), Math.max(.01, Math.min(w.MH - .01, my)));
    const { x0, y0, x1, y1, z0, z1 } = b;
    const A = [dirX, dirY, F, horizon, ez, LL, VL, fogK, absorb], m = b.map ? w : null;
    if (ez > z1) bxFace(b, [[x0, y0, z1, x0, y0], [x1, y0, z1, x1, y0], [x1, y1, z1, x1, y1], [x0, y1, z1, x0, y1]], 1, ...A, m);
    if (ez < z0) bxFace(b, [[x0, y0, z0, x0, y0], [x1, y0, z0, x1, y0], [x1, y1, z0, x1, y1], [x0, y1, z0, x0, y1]], .45, ...A, m);
    // 側面の絵の座標。fit：見る側から左→右・上→下に 1 枚（rep 枚）
    const ft = b.fit, R1 = (b.rep || 1) - .001, R = b.flip ? 0 : R1, Z = b.flip ? R1 : 0, vT = ft ? 0 : z1, vB = ft ? .999 : z0;
    if (cy < y0) { const a = ft ? R : x0, c = ft ? Z : x1; bxFace(b, [[x0, y0, z1, a, vT], [x1, y0, z1, c, vT], [x1, y0, z0, c, vB], [x0, y0, z0, a, vB]], .82, ...A); }
    if (cy > y1) { const a = ft ? Z : x0, c = ft ? R : x1; bxFace(b, [[x0, y1, z1, a, vT], [x1, y1, z1, c, vT], [x1, y1, z0, c, vB], [x0, y1, z0, a, vB]], .82, ...A); }
    if (cx < x0) { const a = ft ? Z : y0, c = ft ? R : y1; bxFace(b, [[x0, y0, z1, a, vT], [x0, y1, z1, c, vT], [x0, y1, z0, c, vB], [x0, y0, z0, a, vB]], .66, ...A); }
    if (cx > x1) { const a = ft ? R : y0, c = ft ? Z : y1; bxFace(b, [[x1, y0, z1, a, vT], [x1, y1, z1, c, vT], [x1, y1, z0, c, vB], [x1, y0, z0, a, vB]], .66, ...A); }
  }
}
// 1 枚の面（四角形）を描く。q：[x, y, z, u, v]
function bxFace(b, q, faceK, dirX, dirY, F, horizon, eye, LL, VL, fogK, absorb, lw) {
  const cx = cam.x, cy = cam.y;
  // カメラから見た座標（横・奥行き・高さ）
  bxV.length = 0;
  for (const [x, y, z, u, v] of q) {
    const rx = x - cx, ry = y - cy;
    bxV.push([ry * dirX - rx * dirY, rx * dirX + ry * dirY, z, u, v]);
  }
  // 手前の面で切る
  bxC.length = 0;
  for (let i = 0; i < bxV.length; i++) {
    const a = bxV[i], c = bxV[(i + 1) % bxV.length];
    const ain = a[1] >= BX_NEAR, cin = c[1] >= BX_NEAR;
    if (ain) bxC.push(a);
    if (ain !== cin) {
      const t = (BX_NEAR - a[1]) / (c[1] - a[1]);
      bxC.push([a[0] + (c[0] - a[0]) * t, BX_NEAR, a[2] + (c[2] - a[2]) * t, a[3] + (c[3] - a[3]) * t, a[4] + (c[4] - a[4]) * t]);
    }
  }
  const n = bxC.length;
  if (n < 3) return;
  // 画面へ投影（奥行きの逆数で補間すると、遠近が正しく付く）
  const P = bxC.map(([lat, d, z, u, v]) => { const iz = 1 / d; return [W / 2 + F * lat * iz, horizon + F * (eye - z) * iz, iz, u * iz, v * iz]; });
  let ya = 1e9, yb = -1e9;
  for (const p of P) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
  const yS = Math.max(0, Math.ceil(ya)), yE = Math.min(H - 1, Math.floor(yb));
  if (yS > yE) return;
  // shine：磨かれた床に、天井の細長い灯りを映す。{ s：灯りの位置（複数）, ax：0 なら x 方向・1 なら y 方向に伸びる灯り, z：天井の高さ, k：強さ }
  const sh = lw && faceK === 1 && !LDM ? b.shine : null, shK = sh ? 1 + (sh.z - b.z1) / Math.max(.02, eye - b.z1) : 0, shA = sh ? (sh.k || 1) * .75 : 0;
  const tex = b.tex, col = b.col, ts = b.ts || TS, L0 = b.L * LL * faceK, em = b.emit || 0;
  for (let y = yS; y <= yE; y++) {
    let xl = 1e9, xr = -1e9, al = null, ar = null;
    for (let i = 0; i < n; i++) {
      const a = P[i], c = P[(i + 1) % n];
      if ((a[1] <= y && c[1] > y) || (c[1] <= y && a[1] > y)) {
        const t = (y - a[1]) / (c[1] - a[1]), x = a[0] + (c[0] - a[0]) * t;
        const at = [a[2] + (c[2] - a[2]) * t, a[3] + (c[3] - a[3]) * t, a[4] + (c[4] - a[4]) * t];
        if (x < xl) { xl = x; al = at; }
        if (x > xr) { xr = x; ar = at; }
      }
    }
    if (!al || xr <= xl) continue;
    const xS = Math.max(0, Math.ceil(xl)), xE = Math.min(W - 1, Math.floor(xr));
    const span = xr - xl, row = y * W;
    let lx = -9, lc = 0;                       // 床や天井の明かりは、なだらかなので 2 画素に 1 回だけ測る
    for (let x = xS; x <= xE; x++) {
      const t = (x - xl) / span, iz = al[0] + (ar[0] - al[0]) * t, d = 1 / iz, i = row + x;
      if (d >= dbuf[i]) continue;
      let r, g, bb, l = L0;
      if (tex) {
        const u = (al[1] + (ar[1] - al[1]) * t) * d, v = (al[2] + (ar[2] - al[2]) * t) * d;
        const ti = ((((v * ts) | 0) & TM) * TS) + (((u * ts) | 0) & TM);
        r = tex.r[ti]; g = tex.g[ti]; bb = tex.b[ti];
        if (col) { r = r * col[0] / 200; g = g * col[1] / 200; bb = bb * col[2] / 200; }
        if (lw) { if (x - lx > 1) { lc = sampleL(lw, lw.lmap, u, v) * LL * faceK; lx = x; } l = lc; }
        if (sh) { const q = sh.ax ? cx + (u - cx) * shK : cy + (v - cy) * shK, w = .16 + d * .03; for (const e of sh.s) { const o = Math.abs(q - e); if (o < w) l += (1 - o / w) * shA * (.2 + .8 * Math.min(1, d / 7)) * LL; } }
        if (tex.emit && tex.emit[ti]) l = Math.max(l, tex.emit[ti] / 200);
      } else { r = col[0]; g = col[1]; bb = col[2]; }
      if (VL) l += VL * 1.35 / (1 + d * d * .16) * (absorb ? Math.exp(-d * absorb) : 1) * SPOT[i] * faceK;
      if (em) l = Math.max(l, em);
      buf[i] = shade(r, g, bb, l, Math.exp(-d * fogK));
      dbuf[i] = d; wmask[i] = 0;
    }
  }
}

// ---------- 水面の映り込み ----------
function waterReflect(w, horizon, t) {
  const k = w.reflect || .5, k1 = 1 - k;
  for (let x = 0; x < W; x++) {
    const yb = ybot[x], ys = Math.max(Math.ceil(yb), Math.floor(horizon) + 1, 0);
    for (let y = ys; y < H; y++) {
      const i = y * W + x;
      if (!wmask[i]) continue;
      // さざ波で、映った像が横に揺れる
      let sx = x + ((Math.sin(y * .9 + t * 2.3) * 1.6 * Math.min(1, (y - yb) / 30)) | 0);
      if (sx < 0) sx = 0; else if (sx >= W) sx = W - 1;
      let sy = (2 * yb - y) | 0;
      if (sy < 0) sy = 0;
      const a = buf[i], b = buf[sy * W + sx], m = 1 - (wmask[i] - 1) / 254;
      const R = ((a & 255) * k1 + (b & 255) * k) * m, G = ((a >> 8 & 255) * k1 + (b >> 8 & 255) * k) * m, B = ((a >> 16 & 255) * k1 + (b >> 16 & 255) * k) * m;
      buf[i] = 0xff000000 | (B << 16) | (G << 8) | R;
    }
  }
}

// テープの劣化：色ずれ・ヘッド切替ノイズ・ドロップアウト
function tapeDamage() {
  tmp.set(buf);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 2; x < W - 2; x++) {
      const i = row + x;
      buf[i] = 0xff000000 | (tmp[i + 2] & 0xff0000) | (tmp[i] & 0xff00) | (tmp[i - 2] & 0xff);
    }
  }
  for (let y = H - 6; y < H; y++) {
    const row = y * W, off = 4 + (rnd() * 14) | 0;
    for (let x = W - 1; x >= off; x--) buf[row + x] = buf[row + x - off];
    for (let x = 0; x < off; x++) { const v = (rnd() * 200) | 0; buf[row + x] = 0xff000000 | (v << 16) | (v << 8) | v; }
  }
  const n = settings.vhs === 'HIGH' ? 2 : 1;
  for (let k = 0; k < n; k++) {
    if (rnd() < .1) {
      const y = (rnd() * H) | 0, x0 = (rnd() * W) | 0, len = 8 + (rnd() * 70) | 0;
      for (let x = x0; x < Math.min(W, x0 + len); x++) {
        const v = 180 + (rnd() * 75) | 0;
        buf[y * W + x] = 0xff000000 | (v << 16) | (v << 8) | v;
      }
    }
  }
}

// 光のにじみ（明るい所だけ抜き出して、ぼかして足す）
const bloomA = document.createElement('canvas'); bloomA.width = W / 4; bloomA.height = H / 4;
const bA = bloomA.getContext('2d', { willReadFrequently: true });
const bloomB = document.createElement('canvas'); bloomB.width = W / 12; bloomB.height = H / 12;
const bB = bloomB.getContext('2d');
function makeBloom(neon) {
  bA.drawImage(low, 0, 0, bloomA.width, bloomA.height);
  const d = bA.getImageData(0, 0, bloomA.width, bloomA.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const lum = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11;
    // neon：明るさではなく、いちばん強い色で拾う（紫や赤の光も、にじむように）
    const mx = neon ? Math.max(p[i], p[i + 1], p[i + 2]) : 0;
    const m = neon ? (mx > 150 ? Math.min(1, (mx - 150) / 85) : 0) : lum > 175 ? (lum - 175) / 80 : 0;
    p[i] *= m; p[i + 1] *= m; p[i + 2] *= m * .85;
  }
  bA.putImageData(d, 0, 0);
  bB.clearRect(0, 0, bloomB.width, bloomB.height);
  bB.drawImage(bloomA, 0, 0, bloomB.width, bloomB.height);
}

// 画面へ拡大転送（残像・にじみ・手ブレの回転と微振動、グリッチ時は横ずれ）
let glitch = 0;
function present(hh) {
  const vw = view.width, vh = view.height;
  vctx.setTransform(1, 0, 0, 1, 0, 0);
  vctx.translate(vw / 2 + hh.jx, vh / 2 + hh.jy);
  const tl = world && world.tilt ? world.tilt * swayK() : 0, ro = hh.roll + tl;        // tilt：階層が付ける画面の傾き（Level !）
  vctx.rotate(ro);
  const zs = Math.max(1.035, Math.cos(ro) + Math.abs(Math.sin(ro)) * Math.max(vw / vh, vh / vw) + (tl || SHOT.on ? .015 : .002 + 2 * Math.max(Math.abs(hh.jx) / vw, Math.abs(hh.jy) / vh)));     // 傾きで端が見えない程度に
  vctx.scale(zs, zs);
  // 縦横比を保ったまま画面を覆うように拡大
  const s = Math.max(vw / W, vh / H), dw = W * s, dh = H * s;
  vctx.translate(-dw / 2, -dh / 2);
  // ビデオっぽい残像：前のフレームに少し重ねる
  vctx.globalAlpha = settings.vhs === 'OFF' || settings.calm || film('CLEAN') ? 1 : film('8MM') ? .85 : .62;
  if (glitch > 0 && !settings.calm) {
    const strips = 18, sh = H / strips;
    for (let i = 0; i < strips; i++) {
      const off = rnd() < .4 ? (rnd() - .5) * 60 * RK : 0;
      vctx.drawImage(low, 0, i * sh, W, sh, off * s, i * sh * s, dw, sh * s + 1);
    }
  } else {
    vctx.drawImage(low, 0, 0, dw, dh);
  }
  if (LDM) { vctx.globalAlpha = 1; return; }   // にじみは、描いた絵を読み戻すので重い
  const neon = !!(world && world.neonGlow);
  makeBloom(neon);
  vctx.globalCompositeOperation = 'lighter';
  if (neon) {                                   // ネオンの階層：芯の近くの光と、遠くまで広がる光を、ぼかして重ねる
    vctx.filter = `blur(${Math.max(2, dw / 260) | 0}px)`; vctx.globalAlpha = .55; vctx.drawImage(bloomA, 0, 0, dw, dh);
    vctx.filter = `blur(${Math.max(6, dw / 70) | 0}px)`; vctx.globalAlpha = .72; vctx.drawImage(bloomB, 0, 0, dw, dh);
    vctx.filter = 'none'; vctx.globalCompositeOperation = 'source-over'; vctx.globalAlpha = 1; return;
  }
  vctx.globalAlpha = .22; vctx.drawImage(bloomA, 0, 0, dw, dh);
  vctx.globalAlpha = .3; vctx.drawImage(bloomB, 0, 0, dw, dh);
  vctx.globalCompositeOperation = 'source-over';
  vctx.globalAlpha = 1;
}
