// ---------- Level -382η（チーズプリン）の描画のうち、ここだけの物 ----------
// 庭の木と草（切り抜き）。奥行き dbuf で家具・壁と前後を判定する
const cpVis = [];
function cpCards(w, dirX, dirY, env, LL) {
  const cx = cam.x, cy = cam.y, G = w.zones.garden, pl = W / 2 / env.F; if (Math.max(G.x - cx, cx - G.x - G.w, G.y - cy, cy - G.y - G.h) > 12) return;
  foR.fill(FOG[0]); foG.fill(FOG[1]); foB.fill(FOG[2]); cpVis.length = 0; const t = performance.now() / 1000;
  for (const c of w.cards) { const dx = c.x - cx, dy = c.y - cy, z = dx * dirX + dy * dirY; if (z < .25 || c.near && z > (LDM ? 5 : c.near)) continue; const lat = dy * dirX - dx * dirY; if (Math.abs(lat) > z * pl + c.w) continue; if (!c.near && !cpSee(w, cx, cy, c)) continue; cpVis.push([z, lat, c]); }
  cpVis.sort((a, b) => a[0] - b[0]);
  for (const [z, lat, c] of cpVis) { const k = LL * .98 * c.k; foCard(c.t, z, lat + (c.near ? 0 : Math.sin(t * .7 + c.x) * .01), 0, c.h, c.w, [k, k, k], env, c.f); }
}
function cpSee(w, x, y, c) { for (const s of [-.6, 0, .6]) { const tx = c.x + s, ty = c.y + s, n = Math.ceil(Math.hypot(tx - x, ty - y) * 3); let ok = true; for (let k = 1; k < n; k++) if (w.map[((y + (ty - y) * k / n) | 0) * w.MW + ((x + (tx - x) * k / n) | 0)]) { ok = false; break; } if (ok) return true; } return false; }
// プリンのゆれ：上ほど大きく動く。歩くだけでも、近くのプリンは少しゆれる
function cpJiggle(w, dt, t) {
  for (const j of w.jig) {
    const d2 = (j.x - cam.x) ** 2 + (j.y - cam.y) ** 2; if (d2 > 90) continue; j.v += (-j.k * 210 - j.v * 3.2) * dt; j.k += j.v * dt; const a = Math.max(-.16, Math.min(.16, j.k)) + Math.sin(t * 2.1 + j.ph) * .006;
    if (Math.abs(a - (j.last || 0)) < .0008) continue; j.last = a; if (j.z0 === undefined) { j.z0 = 1e9; for (const p of j.base) for (let k = 2; k < 12; k += 3) j.z0 = Math.min(j.z0, p[k]); }
    j.q.forEach((q, i) => { const p = j.base[i]; for (let k = 0; k < 4; k++) { const h = p[k * 3 + 2] - j.z0; q.P[k * 3] = p[k * 3] + a * h * 1.3; q.P[k * 3 + 1] = p[k * 3 + 1] + a * h * .7; q.P[k * 3 + 2] = p[k * 3 + 2] - Math.abs(a) * h * .3; } });
  }
}
