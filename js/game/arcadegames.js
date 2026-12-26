// ---------- Level 3999 の筐体とパソコンで遊べるゲーム ----------
// ・どれも、このゲームのために作ったもの。画面は 128×128。筐体の画面に、そのまま絵として貼る（GCScreen）
// ・操作は方向だけ（スマホのスティックでも遊べる）。やめるのは [E]
// ・状態 s は、ただの値の集まり（JSON にできる）。途中でやめても、そのまま続きから始められる
// ・1 本のゲーム = { name, bg, cols, body（筐体の色）, help, init(), step(s, dt, i), draw(g, s), ai(s) }
//   i：{ x, y（倒している向き -1〜1）, px, py（倒した瞬間だけ -1 / 1） }　s.over：終わった　s.score：点　s.ev：鳴らす音の名前
const ggT = (g, s, x, y, px, col, al = 'center') => { g.font = `bold ${px}px "Yu Gothic UI", Meiryo, monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y, 126); };
const ggR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, ggRnd = n => Math.random() * n | 0, ggTop = (g, s, c) => { ggT(g, 'SCORE ' + s.score, 3, 6, 9, c, 'left'); if (s.life !== undefined) for (let k = 0; k < s.life; k++) ggR(g, 118 - k * 8, 3, 5, 5, c); };
const GG_LIST = [
  { // 球を板ではね返して、上の段を消す
    name: 'BOUNCE', bg: [16, 40, 86], cols: ['#1c6fd6', '#38c8e8', '#f0f4ff'], body: [40, 90, 180], help: '← → で板を動かす　↑ で球を打つ',
    init: () => ({ x: 64, bx: 64, by: 112, vx: 0, vy: 0, held: 1, life: 3, score: 0, lv: 1, br: Array(40).fill(1) }),
    step(s, dt, i) {
      s.x = Math.max(13, Math.min(115, s.x + i.x * 96 * dt)); if (s.held) { s.bx = s.x; s.by = 112; if (i.py < 0) { s.held = 0; s.vx = 26 + ggRnd(18); if (Math.random() < .5) s.vx *= -1; s.vy = -62 - s.lv * 7; s.ev = 'hit'; } return; }
      for (let k = 0; k < 3; k++) {
        const d = dt / 3; s.bx += s.vx * d; s.by += s.vy * d; if (s.bx < 2 && s.vx < 0 || s.bx > 126 && s.vx > 0) { s.vx *= -1; s.ev = 'tick'; } if (s.by < 14 && s.vy < 0) { s.vy *= -1; s.ev = 'tick'; }
        if (s.vy > 0 && s.by > 113 && s.by < 119 && Math.abs(s.bx - s.x) < 14) { s.vy = -Math.abs(s.vy); s.vx = (s.bx - s.x) * 5.6 + s.vx * .25; s.ev = 'hit'; }
        const c = Math.floor(s.bx / 16), r = Math.floor((s.by - 20) / 7), n = r * 8 + c; if (r >= 0 && r < 5 && c >= 0 && c < 8 && s.br[n]) { s.br[n] = 0; s.vy *= -1; s.score += (5 - r) * 10; s.ev = 'get'; }
      }
      if (!s.br.some(v => v)) { s.br.fill(1); s.lv++; s.held = 1; s.ev = 'clear'; } if (s.by > 132) { s.life--; s.held = 1; s.ev = 'miss'; if (s.life <= 0) s.over = 1; }
    },
    draw(g, s) { ggR(g, 0, 0, 128, 128, '#071430'); ggR(g, 0, 12, 128, 1, '#2f63b8'); const C = ['#ff5c7a', '#ffa03c', '#ffe04a', '#58e07a', '#4ab8ff']; s.br.forEach((v, k) => v && ggR(g, k % 8 * 16 + 1, 20 + (k >> 3) * 7, 14, 5, C[k >> 3])); ggR(g, s.x - 13, 116, 26, 4, '#f4f8ff'); ggR(g, s.bx - 2, s.by - 2, 4, 4, '#fff'); ggTop(g, s, '#9fd4ff'); },
    ai: s => ({ x: Math.max(-1, Math.min(1, (s.bx - s.x) / 5)), y: 0, px: 0, py: s.held ? -1 : 0 }),
  },
  { // 落ちてくる隕石を、撃って・よける
    name: 'METEOR', bg: [44, 16, 62], cols: ['#ff7a2c', '#b02ce0', '#ffd23c'], body: [96, 40, 150], help: '← → でよける　弾は勝手に出る',
    init: () => ({ x: 64, sh: 0, m: [], b: [], t: 0, nx: 1, life: 3, score: 0, inv: 0, st: Array.from({ length: 22 }, () => [ggRnd(128), ggRnd(116) + 12, 6 + ggRnd(22)]) }),
    step(s, dt, i) {
      s.t += dt; s.inv = Math.max(0, s.inv - dt); s.x = Math.max(6, Math.min(122, s.x + i.x * 92 * dt)); for (const q of s.st) { q[1] += q[2] * dt; if (q[1] > 128) q[1] = 12; }
      if ((s.sh -= dt) < 0) { s.sh = .26; s.b.push([s.x, 108]); } for (const b of s.b) b[1] -= 150 * dt; if ((s.nx -= dt) < 0) { s.nx = Math.max(.22, .85 - s.t * .007); const r = 4 + ggRnd(6); s.m.push([8 + ggRnd(112), 8, r, (Math.random() - .5) * 26, 26 + ggRnd(20) + Math.min(50, s.t * .6), Math.ceil(r / 3)]); }
      for (const m of s.m) { m[0] += m[3] * dt; m[1] += m[4] * dt; for (const b of s.b) if (b[1] > 0 && Math.hypot(b[0] - m[0], b[1] - m[1]) < m[2] + 2) { b[1] = -9; if (--m[5] <= 0) { m[1] = 999; s.score += 10 * m[2]; s.ev = 'get'; } } if (!s.inv && Math.hypot(m[0] - s.x, m[1] - 114) < m[2] + 4) { s.inv = 1.6; s.life--; m[1] = 999; s.ev = 'miss'; if (s.life <= 0) s.over = 1; } } s.m = s.m.filter(m => m[1] < 140); s.b = s.b.filter(b => b[1] > 8);
    },
    draw(g, s) { ggR(g, 0, 0, 128, 128, '#0c0618'); for (const q of s.st) ggR(g, q[0], q[1], 1, 1, '#a99ad0'); for (const m of s.m) { g.fillStyle = '#ff8a34'; g.beginPath(); g.arc(m[0], m[1], m[2], 0, 7); g.fill(); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(m[0] - m[2] * .25, m[1] + m[2] * .2, m[2] * .5, 0, 7); g.fill(); ggR(g, m[0] - 1, m[1] - m[2] * 2.2, 2, m[2] * 1.4, '#c0502e'); } for (const b of s.b) ggR(g, b[0] - 1, b[1], 2, 5, '#7af0ff'); if (!(s.inv * 10 & 1)) { g.fillStyle = '#e8ecff'; g.beginPath(); g.moveTo(s.x, 106); g.lineTo(s.x + 6, 119); g.lineTo(s.x, 116); g.lineTo(s.x - 6, 119); g.fill(); ggR(g, s.x - 1, 118, 2, 4, '#ff9a3c'); } ggTop(g, s, '#ffc46a'); },
    ai: s => { const m = s.m.filter(q => q[1] > 40 && q[1] < 122 && Math.abs(q[0] - s.x) < q[2] + 12).sort((a, b) => b[1] - a[1])[0], t = s.m.filter(q => q[1] < 70)[0]; return { x: m ? (m[0] > s.x ? -1 : 1) * (s.x < 12 || s.x > 116 ? -1 : 1) : t ? Math.max(-1, Math.min(1, (t[0] - s.x) / 8)) : 0, y: 0, px: 0, py: 0 }; },
  },
  { // 食べるほど長くなる尾
    name: 'LONG TAIL', bg: [16, 62, 42], cols: ['#1a8c4a', '#8cf06a', '#f4ffcf'], body: [36, 120, 74], help: '← ↑ → ↓ で曲がる　自分の尾に当たると終わり',
    init: () => ({ b: [[8, 8], [7, 8], [6, 8]], d: [1, 0], q: [1, 0], f: [12, 5], t: 0, score: 0 }),
    step(s, dt, i) {
      const n = i.px ? [i.px, 0] : i.py ? [0, i.py] : null; if (n && (n[0] !== -s.d[0] || n[1] !== -s.d[1])) s.q = n; if ((s.t += dt) < Math.max(.075, .17 - s.b.length * .0022)) return; s.t = 0; s.d = s.q;
      const h = [(s.b[0][0] + s.d[0] + 16) % 16, (s.b[0][1] + s.d[1] + 14) % 14]; if (s.b.slice(0, -1).some(b => b[0] === h[0] && b[1] === h[1])) { s.over = 1; s.ev = 'miss'; return; } s.b.unshift(h);
      if (h[0] === s.f[0] && h[1] === s.f[1]) { s.score += 10; s.ev = 'get'; do s.f = [ggRnd(16), ggRnd(14)]; while (s.b.some(b => b[0] === s.f[0] && b[1] === s.f[1])); } else s.b.pop();
    },
    draw(g, s) { ggR(g, 0, 0, 128, 128, '#06180f'); for (let y = 0; y < 14; y++) for (let x = y & 1; x < 16; x += 2) ggR(g, x * 8, 14 + y * 8, 8, 8, '#0a2417'); s.b.forEach((b, k) => ggR(g, b[0] * 8 + .5, 14 + b[1] * 8 + .5, 7, 7, k ? k & 1 ? '#4fc45e' : '#6fe070' : '#e4ffb0')); g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(s.f[0] * 8 + 4, 18 + s.f[1] * 8, 3.4, 0, 7); g.fill(); ggTop(g, s, '#a8f08a'); },
    ai: s => { const h = s.b[0], hit = d => s.b.some(b => b[0] === (h[0] + d[0] + 16) % 16 && b[1] === (h[1] + d[1] + 14) % 14), D = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => !(d[0] === -s.d[0] && d[1] === -s.d[1]) && !hit(d)).sort((a, b) => Math.abs(h[0] + a[0] - s.f[0]) + Math.abs(h[1] + a[1] - s.f[1]) - Math.abs(h[0] + b[0] - s.f[0]) - Math.abs(h[1] + b[1] - s.f[1]))[0] || s.d; return { x: 0, y: 0, px: D[0], py: D[1] }; },
  },
  { // 屋根の上を走って、すきまを跳ぶ
    name: 'ROOF RUN', bg: [90, 40, 26], cols: ['#e8502c', '#ffc23c', '#6a2ca8'], body: [190, 70, 44], help: '↑ で跳ぶ（倒し続けると、高く跳べる）',
    init: () => ({ x: 0, y: 70, vy: 0, on: 1, v: 48, r: [[0, 150, 84], [168, 90, 84]], score: 0, air: 0 }),
    step(s, dt, i) {
      s.v = Math.min(112, s.v + dt * 1.5); s.x += s.v * dt; while (s.r[s.r.length - 1][0] + s.r[s.r.length - 1][1] < s.x + 180) { const l = s.r[s.r.length - 1]; s.r.push([l[0] + l[1] + 14 + s.v * (.16 + Math.random() * .22), 44 + ggRnd(70), Math.max(62, Math.min(104, l[2] + (ggRnd(5) - 2) * 9))]); } while (s.r[0][0] + s.r[0][1] < s.x - 10) s.r.shift();
      const c = s.r.find(r => s.x + 26 > r[0] && s.x + 19 < r[0] + r[1]); if (s.on && i.py < 0) { s.vy = -96; s.on = 0; s.air = .2; s.ev = 'jump'; } if (!s.on && i.y < -.5 && s.air > 0) { s.air -= dt; s.vy = -96; } else if (i.y > -.5) s.air = 0;
      const y0 = s.y; s.vy += 330 * dt; s.y += s.vy * dt; if (c && y0 <= c[2] + 3 && s.y >= c[2] && s.vy >= 0) { s.y = c[2]; s.vy = 0; s.on = 1; } else { s.on = 0; if (c && s.y > c[2] + 6) { s.over = 1; s.ev = 'miss'; } } if (s.y > 134) { s.over = 1; s.ev = 'miss'; } s.score = s.x / 10 | 0;
    },
    draw(g, s) { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#3a1c5c'); q.addColorStop(1, '#ff8a4a'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(96, 58, 13, 0, 7); g.fill(); for (let k = 0; k < 9; k++) { const x = ((k * 23 - s.x * .3) % 184 + 184) % 184 - 28; ggR(g, x, 78 - k * 17 % 30, 18, 90, '#5c2c5e'); } for (const r of s.r) { const x = r[0] - s.x; ggR(g, x, r[2], r[1], 70, '#241430'); ggR(g, x, r[2], r[1], 3, '#7c4a86'); for (let k = 6; k < r[1] - 6; k += 12) ggR(g, x + k, r[2] + 10, 5, 6, '#ffc85a'); } const f = s.on ? Math.sin(s.x * .35) * 3 : 2; ggR(g, 20, s.y - 11, 5, 6, '#fff4e0'); ggR(g, 20.5, s.y - 15, 4, 4, '#fff4e0'); ggR(g, 20 + f, s.y - 5, 2, 5, '#fff4e0'); ggR(g, 23 - f, s.y - 5, 2, 5, '#fff4e0'); ggTop(g, s, '#fff0c8'); },
    ai: s => { const c = s.r.find(r => s.x + 26 > r[0] && s.x + 19 < r[0] + r[1]), e = c && c[0] + c[1] - s.x - 24 < s.v * .07; return { x: 0, y: -1, px: 0, py: s.on && e ? -1 : 0 }; },
  },
  { // 揺れる段を、ずれないように積む
    name: 'PILE UP', bg: [70, 62, 20], cols: ['#ffd83c', '#ff8ab8', '#6adcff'], body: [206, 166, 40], help: '↓ で段を落とす　はみ出た分は、切れてなくなる',
    init: () => ({ a: [[34, 60]], w: 60, t: 0, dir: 1, x: 0, score: 0, cut: null, dx: 0 }),
    step(s, dt, i) {
      s.x += s.dir * (46 + s.score * 2.2) * dt; if (s.x > 128 - s.w) { s.x = 128 - s.w; s.dir = -1; } if (s.x < 0) { s.x = 0; s.dir = 1; } if (s.cut && (s.cut[2] += dt * 90) > 90) s.cut = null; if (i.py <= 0) return;
      const l = s.a[s.a.length - 1], a = Math.max(l[0], s.x), b = Math.min(l[0] + l[1], s.x + s.w); if (b - a < 2) { s.over = 1; s.ev = 'miss'; return; } const d = Math.abs(s.x - l[0]); if (d < 2.4) { s.a.push([l[0], l[1]]); s.ev = 'clear'; } else { s.cut = [s.x < l[0] ? s.x : b, d, 0]; s.a.push([a, b - a]); s.w = b - a; s.ev = 'hit'; } s.score++; s.x = s.score & 1 ? 128 - s.w : 0; s.dir = s.score & 1 ? -1 : 1;
    },
    draw(g, s) { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#16405c'); q.addColorStop(1, '#4a94a8'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const n = s.a.length, col = k => `hsl(${(k * 17 + 30) % 360},80%,64%)`; for (let k = Math.max(0, n - 9); k < n; k++) ggR(g, s.a[k][0], 116 - (k - Math.max(0, n - 9)) * 9, s.a[k][1], 8.4, col(k)); const y = 116 - Math.min(n, 9) * 9; ggR(g, s.x, y - 5, s.w, 8.4, col(n)); if (s.cut) ggR(g, s.cut[0], y + 9 + s.cut[2], s.cut[1], 8, 'rgba(255,255,255,.6)'); ggTop(g, s, '#fff'); },
    ai: s => { const l = s.a[s.a.length - 1]; return { x: 0, y: 0, px: 0, py: Math.abs(s.x - l[0]) < 1.8 + (s.score % 4 === 3 ? 3 : 0) ? 1 : 0 }; },
  },
];
// ---- パソコンのゲーム ----
const GG_PC = [
  { // 1〜15 を順に並べる
    name: 'PIECES', help: '← ↑ → ↓ で、空いた所へ札を滑らせる',
    init() { const s = { a: Array.from({ length: 16 }, (_, k) => (k + 1) % 16), e: 15, score: 0, win: 0 }; for (let k = 0, l = 0; k < 240; k++) { const d = [1, -1, 4, -4][ggRnd(4)]; if (d !== -l && ggSlide(s, d)) l = d; } s.score = 0; return s; },
    step(s, dt, i) { if (s.win) return; const d = i.px ? -i.px : i.py ? -i.py * 4 : 0; if (d && ggSlide(s, d)) { s.score++; s.ev = 'tick'; if (s.a.every((v, k) => v === (k + 1) % 16)) { s.win = 1; s.over = 1; s.ev = 'clear'; } } },
    draw(g, s) { ggWin(g, 'PIECES', s.score + ' 手'); s.a.forEach((v, k) => { const x = 14 + (k & 3) * 25, y = 20 + (k >> 2) * 25; if (!v) return; ggR(g, x, y, 24, 24, '#fff'); ggR(g, x + 1.5, y + 1.5, 22.5, 22.5, '#808080'); ggR(g, x + 1.5, y + 1.5, 21, 21, v === k + 1 ? '#b8d8c0' : '#d4d0c8'); ggT(g, v, x + 12, y + 13, 14, '#101840'); }); },
  },
  { // 同じ数をくっつける
    name: 'TWINS', help: '← ↑ → ↓ で全部の札を寄せる　同じ数は 1 つになる',
    init() { const s = { a: Array(16).fill(0), score: 0 }; ggAdd(s); ggAdd(s); return s; },
    step(s, dt, i) {
      if (!i.px && !i.py) return; let mv = false; for (let l = 0; l < 4; l++) { const ix = Array.from({ length: 4 }, (_, k) => { const q = i.px + i.py > 0 ? 3 - k : k; return i.px ? l * 4 + q : q * 4 + l; }), v = ix.map(k => s.a[k]).filter(q => q), o = []; for (let k = 0; k < v.length; k++) if (v[k] === v[k + 1]) { o.push(v[k] + 1); s.score += 2 ** (v[k] + 1); s.ev = 'get'; k++; } else o.push(v[k]); ix.forEach((k, j) => { const n = o[j] || 0; if (s.a[k] !== n) { s.a[k] = n; mv = true; } }); }
      if (!mv) return; s.ev = s.ev || 'tick'; ggAdd(s); if (!s.a.includes(0) && !s.a.some((v, k) => (k & 3) < 3 && s.a[k + 1] === v || k < 12 && s.a[k + 4] === v)) { s.over = 1; s.ev = 'miss'; }
    },
    draw(g, s) { ggWin(g, 'TWINS', s.score); s.a.forEach((v, k) => { const x = 14 + (k & 3) * 25, y = 20 + (k >> 2) * 25; ggR(g, x, y, 24, 24, v ? `hsl(${200 + v * 27},62%,${74 - v * 3}%)` : '#b4b0a8'); if (v) ggT(g, 2 ** v, x + 12, y + 13, v > 9 ? 9 : v > 6 ? 11 : 14, v > 6 ? '#fff' : '#182040'); }); },
  },
];
function ggSlide(s, d) { const t = s.e + d; if (t < 0 || t > 15 || Math.abs(d) === 1 && t >> 2 !== s.e >> 2) return false; s.a[s.e] = s.a[t]; s.a[t] = 0; s.e = t; return true; }
function ggAdd(s) { const e = s.a.flatMap((v, k) => v ? [] : [k]); if (e.length) s.a[e[ggRnd(e.length)]] = Math.random() < .9 ? 1 : 2; }
function ggWin(g, t, r) { ggR(g, 0, 0, 128, 128, '#3a7078'); ggR(g, 6, 3, 116, 121, '#d4d0c8'); ggR(g, 8, 5, 112, 11, '#16307c'); ggT(g, t, 12, 11, 8.5, '#fff', 'left'); ggT(g, r, 116, 11, 8.5, '#cfe0ff', 'right'); }
function ggDesk(g, t) { ggR(g, 0, 0, 128, 128, '#2f7f86'); ggR(g, 0, 115, 128, 13, '#c8c4bc'); ggR(g, 3, 117, 26, 9, '#e4e0d8'); ggT(g, 'MENU', 16, 122, 7, '#111'); ggT(g, 'こいん 1 まいで あそべます', 64, 104, 8, '#fff'); [['PIECES', '#ffd24a'], ['TWINS', '#ff8ab0'], ['3999', '#e03030']].forEach(([n, c], k) => { ggR(g, 10, 8 + k * 30, 16, 16, '#f0f0f0'); ggR(g, 12, 10 + k * 30, 12, 12, c); ggT(g, n, 18, 30 + k * 30, 7, '#fff'); }); const x = 70 + Math.sin(t * .7) * 26, y = 48 + Math.cos(t * .9) * 24; g.strokeStyle = '#ffffff90'; g.strokeRect(x - 12, y - 9, 24, 18); }

// ---------- 画面の絵：128×128 の絵を、部品に貼れる形にする ----------
class GCScreen {
  constructor() { const c = document.createElement('canvas'); c.width = c.height = TS; this.g = c.getContext('2d', { willReadFrequently: true }); const n = TS * TS, t = { r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n) }; this.tex = { near: t, far: t }; this.t = 0; }
  // 描いたものを写す。ブラウン管の横すじも、ここで付ける
  flush() { const d = this.g.getImageData(0, 0, TS, TS).data, { r, g, b } = this.tex.near; for (let i = 0, k = 0; i < r.length; i++, k += 4) { const q = (i / TS & 1) ? .88 : 1; r[i] = d[k] * q; g[i] = d[k + 1] * q; b[i] = d[k + 2] * q; } }
}
