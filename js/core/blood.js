// ---------- 血の色（設定の「血の色」。settings.blood） ----------
// 血を描くときは、色を直に書かず、必ずここを通す。遊んでいる途中で変えても、すぐに反映される
//   壁・床の絵：bloodTex(元の絵, 濃さの配列)  ／  画面に重ねる絵：bloodCss(明るさ, 濃さ)  ／  CSS：var(--blood-edge)
//   Level 14 の滝：bloodFlow(絵)、滝壺の水面：BLOOD.pool・BLOOD.foam  ／  描かない設定か：BLOOD.off
const BLOOD_COLORS = {
  red: ['赤', [150, 14, 16]], black: ['黒', [22, 18, 22]], blue: ['青', [28, 72, 176]], green: ['緑', [38, 134, 44]],
  purple: ['紫', [108, 34, 156]], white: ['白', [216, 212, 206]], none: ['なし', null],
};
const BLOOD = { key: 'red', off: false, rgb: [150, 14, 16], pool: [104, 9, 34], foam: [1, .5, .66], tex: [], flow: [] };
const bloodCss = (k = 1, a = 1) => `rgba(${BLOOD.rgb.map(v => Math.min(255, v * k) | 0).join(',')},${a})`;
const bloodName = () => (BLOOD_COLORS[settings.blood] || BLOOD_COLORS.red)[0];
function cycleBlood(d) { const o = Object.keys(BLOOD_COLORS), i = Math.max(0, o.indexOf(settings.blood)); settings.blood = o[(i + d + o.length) % o.length]; }
// t：血の無い絵（near）/ mass：画素ごとの血の濃さ 0〜1 / dry：色の明るさ（乾いた血ほど暗い）
function bloodTex(t, mass, rad = 2, dry = .62) {
  const cp = q => ({ r: q.r.slice(), g: q.g.slice(), b: q.b.slice() }), e = { t: { near: cp(t.near), far: cp(t.near) }, base: t.near, mass, rad, dry };
  BLOOD.tex.push(e); bloodPaint(e); return e.t;
}
function bloodPaint(e) {
  const c = BLOOD.rgb, n = e.t.near;
  ['r', 'g', 'b'].forEach((ch, q) => { const s = e.base[ch], o = n[ch], v = c[q] * e.dry; for (let i = 0; i < o.length; i++) { const m = BLOOD.off ? 0 : e.mass[i]; o[i] = s[i] * (1 - m) + v * m; } });
  const f = blurTex(n, e.rad); for (const ch of ['r', 'g', 'b']) e.t.far[ch].set(f[ch]);   // 使っている側が配列を持ったままでもよいように、中身だけ入れ替える
}
// 流れる血（Level 14 の滝）：赤で描いた絵を、明るさの模様を残したまま別の色にする
function bloodFlow(t) { const e = { t, r: t.near.r.slice(), g: t.near.g.slice(), b: t.near.b.slice() }; BLOOD.flow.push(e); if (BLOOD.key !== 'red') bloodFlowPaint(e); return t; }
function bloodFlowPaint(e) {
  const n = e.t.near, m = Math.max(...BLOOD.rgb), c = BLOOD.off ? [104, 128, 136] : BLOOD.rgb.map(v => v * Math.min(1, .4 + m / 220));
  if (BLOOD.key === 'red') { n.r.set(e.r); n.g.set(e.g); n.b.set(e.b); } else ['r', 'g', 'b'].forEach((ch, q) => { for (let i = 0; i < e.r.length; i++) { const w = Math.max(0, e.g[i] - 50) * .6; n[ch][i] = Math.min(255, c[q] * e.r[i] / 150 + w); } });
  const f = blurTex(n, 2); for (const ch of ['r', 'g', 'b']) e.t.far[ch].set(f[ch]);
}
// settings.js の saveSettings から
function applyBlood() {
  const k = BLOOD_COLORS[settings.blood] ? settings.blood : 'red'; if (BLOOD.key === k) return;
  const c = BLOOD_COLORS[k][1]; BLOOD.key = k; BLOOD.off = !c; BLOOD.rgb = c || [12, 12, 16];
  // 水面：赤だけは元の色のまま。「なし」は、ふつうの暗い水にする
  BLOOD.pool = k === 'red' ? [104, 9, 34] : c ? c.map(v => v * .7) : [38, 56, 64];
  BLOOD.foam = k === 'red' ? [1, .5, .66] : c ? c.map(v => .5 + .5 * v / Math.max(...c)) : [.86, .95, 1];
  document.body.style.setProperty('--blood-edge', bloodCss(1, .62));
  for (const e of BLOOD.tex) bloodPaint(e); for (const e of BLOOD.flow) bloodFlowPaint(e);
}

// ---------- 画面（レンズ）に血が飛ぶ演出 ----------
// bloodLens.start(on)：始める。on() が偽になったら自分で消える / hit(n)：n 個はねる / blades(k)：足もとから薄い刃が出る（0〜1）/ stop()
const bloodLens = (() => {
  let cv = null, g = null, raf = 0, on = null, drops = [], blade = 0, goal = 0, last = 0, set = [];
  const W0 = 640, H0 = 360;
  function draw(now) {
    if (!on || !on()) return stop();
    raf = requestAnimationFrame(draw); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; blade += (goal - blade) * (1 - Math.exp(-dt * 7));
    g.clearRect(0, 0, W0, H0);
    for (const b of set) {                                                     // 薄い刃：細長い台形。ふちだけ光る
      const h = b.h * Math.max(0, Math.min(1, blade * 1.5 - b.d)); if (h < 2) continue; g.save(); g.translate(b.x, H0 + 4); g.rotate(b.a);
      const q = g.createLinearGradient(-b.w, 0, b.w, 0); q.addColorStop(0, '#1e2227'); q.addColorStop(.45, '#565d64'); q.addColorStop(.8, '#a2aab0'); q.addColorStop(1, '#30363c'); g.fillStyle = q;
      g.beginPath(); g.moveTo(-b.w, 0); g.lineTo(-b.w, -h + b.w * 1.6); g.lineTo(b.w, -h); g.lineTo(b.w, 0); g.fill(); g.strokeStyle = 'rgba(30,34,40,.55)'; g.lineWidth = 1; for (let y = 22; y < h - 8; y += 22) { g.beginPath(); g.moveTo(-b.w, -y + 4); g.lineTo(b.w, -y - 4); g.stroke(); }
      g.fillStyle = bloodCss(.5, .92); g.beginPath(); g.moveTo(-b.w, 0); g.lineTo(-b.w, -h * .42); g.quadraticCurveTo(0, -h * (.42 + b.s), b.w, -h * .3); g.lineTo(b.w, 0); g.fill(); g.restore();
    }
    for (const p of drops) {
      p.t += dt; const k = Math.min(1, p.t * 14); if (p.run) { p.v += (p.run - p.v) * dt * 1.4; p.len = Math.min(p.max, p.len + p.v * dt); }
      if (p.len > 1) { const q = g.createLinearGradient(0, p.y, 0, p.y + p.len); q.addColorStop(0, bloodCss(.42, .2)); q.addColorStop(1, bloodCss(.45, .75)); g.fillStyle = q; g.fillRect(p.x - p.r * .22, p.y, p.r * .44, p.len); g.fillStyle = bloodCss(.45, .88); g.beginPath(); g.ellipse(p.x, p.y + p.len, p.r * .3, p.r * .42, 0, 0, 7); g.fill(); }
      { const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); q.addColorStop(0, bloodCss(.4, .93)); q.addColorStop(.7, bloodCss(.5, .88)); q.addColorStop(1, bloodCss(.62, .5)); g.fillStyle = q; } g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i % 18 / 18 * Math.PI * 2, r = p.r * k * p.e[i % 18]; g.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } g.fill();
      if (p.r > 5) { g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.ellipse(p.x - p.r * .3, p.y - p.r * .35, p.r * .28 * k, p.r * .14 * k, -.6, 0, 7); g.fill(); }
    }
  }
  function start(f) {
    stop(); if (!cv) { cv = document.createElement('canvas'); cv.id = 'bloodfx'; cv.width = W0 / 2; cv.height = H0 / 2; g = cv.getContext('2d'); g.scale(.5, .5);   /* 映像と同じくらいの粗さにする */ $('screen').insertBefore(cv, $('osd')); }
    on = f; drops = []; blade = goal = 0; set = Array.from({ length: 13 }, (_, i) => { const x = (i + .5 + (Math.random() - .5) * .8) / 13 * W0; return { x, w: 3 + Math.random() * 5, h: 40 + Math.random() * 105, a: (x / W0 - .5) * .7 + (Math.random() - .5) * .5, d: Math.random() * .5, s: Math.random() * .3 }; });
    cv.style.display = 'block'; last = performance.now(); raf = requestAnimationFrame(draw);
  }
  // 1 回のはね：1 点から放射状に、大きい粒は近く・小さい粒は遠くへ
  function hit(n) {
    if (!on || BLOOD.off) return; const cx = W0 * (.15 + Math.random() * .7), cy = H0 * (.35 + Math.random() * .55);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.random() ** 1.6 * 230, r = Math.max(1.2, (1.5 + Math.random() ** 2.2 * 26) * (1 - d / 260)); drops.push({ x: cx + Math.cos(a) * d * 1.3, y: cy + Math.sin(a) * d, r, e: Array.from({ length: 18 }, () => .66 + Math.random() * .5), t: 0, v: 0, len: 0, run: r > 7 && Math.random() < .6 ? 14 + r * 2.4 : 0, max: 40 + Math.random() * 190 }); }
  }
  function stop() { on = null; if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) cv.style.display = 'none'; }
  return { start, hit, blades: k => { goal = k; }, stop, get live() { return !!on; } };
})();
