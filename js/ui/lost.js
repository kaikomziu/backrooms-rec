// ---------- SIGNAL LOST（テープが途切れる場面） ----------
// 怖がらせるためではなく、「回収されたテープが、ここで終わっている」ことを見せる演出
//   1. 最後の数秒が、だんだん遅く再生されて、途切れる（途切れ方は、階層ごとに LOST_KIND で変わる）
//   2. ブラウン管のように、1 本の線になって消える
//   3. 最後の 1 コマをうっすら残して、文と、記録の票が出る
// ・階層の側は、これまで通り showMsg('<div>SIGNAL LOST</div><div class="jp">文</div>…', 閉じたあと) を呼ぶだけ（screens.js から lostStart に来る）
// ・Enter で、いつでも票まで飛ばせる。出そろってから、もう一度押すと閉じる
// ・設定の「映像の乱れを抑える」（calm）と、端末の「視差効果を減らす」では、横ずれ・縦流れ・砂嵐の濃さを抑える
const LOST = { ring: [], at: 0, n: 0, wait: 0, black: 0, noise: null, run: 0 };
// 途切れ方。cut：横ずれ（ふつう） / water：水に揺れる / heat：熱で揺らぐ / cold：端から霜 / sleep：まぶたが閉じる / burn：フィルムが焼ける / dark：まわりから暗くなる / fall：縦に流れる / fade：色が抜ける / smile：笑顔が描かれる
const LOST_KIND = {
  level7: 'water', level17: 'water', level2: 'heat', level03: 'cold', level338: 'cold', level3008n: 'dark', level245: 'sleep', level254: 'sleep', level18: 'sleep', level333: 'fade', level22n: 'fade', level901n: 'fade', level5: 'fade',
  level3: 'burn', level28: 'burn', level263: 'burn', level6: 'dark', level61: 'dark', level01: 'dark', level71: 'dark', gray: 'dark', level1005: 'dark', level256: 'dark', level8: 'dark', level14: 'dark', levelm10000: 'fall', level421: 'fall', void: 'fall', levelfun: 'smile', leveltag: 'dark', level17n: 'dark',
};
const LOST_LEN = 3.3, lostCalm = () => settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;

// 映像の控え：0.25 秒ごとに 1 コマ、14 コマまで（main.js から毎フレーム）。暗転しきったあとの映像は残さない
function lostTick(dt) {
  if (state !== 'game' && state !== 'transition') return;
  LOST.black = +$('flash').style.opacity >= .9 ? LOST.black + dt : 0; if (LOST.black > .7 || (LOST.wait -= dt) > 0) return;
  LOST.wait = LDM ? .5 : .25; const max = LDM ? 7 : 14; let c = LOST.ring[LOST.at]; if (!c) { c = LOST.ring[LOST.at] = document.createElement('canvas'); c.width = 320; }
  const h = Math.round(320 * H / W); if (c.height !== h) c.height = h; c.getContext('2d').drawImage(low, 0, 0, 320, h); c.sc = scene; LOST.at = (LOST.at + 1) % max; LOST.n = Math.min(max, LOST.n + 1);
}
// 古い順に並べた、この階層のコマ
function lostFrames() { const max = LDM ? 7 : 14, o = []; for (let i = 0; i < LOST.n; i++) { const c = LOST.ring[(LOST.at - LOST.n + i + max * 2) % max]; if (c && c.sc === scene) o.push(c); } return o; }
function lostNoise() {
  if (LOST.noise) return LOST.noise; return LOST.noise = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0, v = 0; x < 128; x++) { if (Math.random() < .55) v = Math.random() * 200; const i = (y * 128 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; });
}
const lostTime = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

// 途切れていく映像の 1 コマ。t：秒 / F：控えたコマ
function lostDraw(g, F, kind, t, calm, o) {
  const w = g.canvas.width, h = g.canvas.height, c01 = v => Math.max(0, Math.min(1, v)), d = c01((t - .5) / 1.9), k = calm ? .15 : 1, img = F[Math.floor(c01(t / 2.2) ** .75 * (F.length - 1))];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const q = c01((t - 2.45) / .42), sy = Math.max(.008, 1 - q * q * (3 - 2 * q)), z = c01((t - 2.87) / .3), sx = 1 - z * z; if (sx <= .002) return;
  g.setTransform(sx, 0, 0, sy, w * (1 - sx) / 2, h * (1 - sy) / 2);
  if (img) {
    const wave = kind === 'water' || kind === 'heat', roll = kind === 'fall' ? (d * d * 2.4 * k % 1) * h : 0, step = 4, ih = img.height, seed = Math.floor(t * 14);
    for (let y = 0; y < h; y += step) {
      let x = 0; if (wave) x = Math.sin(y * .045 + t * 3) * (3 + d * 16) * (calm ? .4 : 1); else { const b = l2Hash(y >> 5, seed, 5), e = l2Hash(y >> 2, seed, 8) - .5; x = (b > 1 - d * .5 ? (b - .75) * 90 * d : 0) * k + e * d * 5 * k; }
      const u = (y + roll) % h; g.drawImage(img, 0, u / h * ih, img.width, Math.max(.5, step / h * ih), x, y, w, step + .6);
    }
    g.globalCompositeOperation = 'saturation'; g.globalAlpha = c01(d * (kind === 'fade' ? 1.6 : .75)); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }
  const R = Math.hypot(w, h) / 2, ring = (r0, r1, a, b) => { const v = g.createRadialGradient(w / 2, h / 2, Math.max(0, r0), w / 2, h / 2, Math.max(1, r1)); v.addColorStop(0, a); v.addColorStop(1, b); g.globalAlpha = 1; g.fillStyle = v; g.fillRect(0, 0, w, h); };
  if (kind === 'water') { g.globalAlpha = d * .5; g.fillStyle = '#0c3a52'; g.fillRect(0, 0, w, h); }
  if (kind === 'heat') { g.globalAlpha = d * .3; g.fillStyle = '#b8602a'; g.fillRect(0, 0, w, h); }
  if (kind === 'fade') { g.globalAlpha = d * .45; g.fillStyle = '#b9b4a6'; g.fillRect(0, 0, w, h); }
  if (kind === 'dark') ring(R * (.8 - d * .8), R * (1.15 - d * .75), 'rgba(0,0,0,0)', 'rgba(0,0,0,.96)');
  if (kind === 'cold') {
    ring(R * (.85 - d * .6), R * (1.3 - d * .45), 'rgba(214,230,240,0)', 'rgba(206,224,236,.8)'); g.strokeStyle = '#e8f3fa'; g.lineWidth = 1;
    for (let i = 0; i < 46; i++) { const a = l2Hash(i, 1, 3) * 6.283, x0 = w / 2 + Math.cos(a) * w * .56, y0 = h / 2 + Math.sin(a) * h * .56, l = d * (24 + l2Hash(i, 2, 3) * 60); g.globalAlpha = .5; for (const s of [-.5, 0, .5]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - Math.cos(a + s) * l, y0 - Math.sin(a + s) * l); g.stroke(); } }
  }
  if (kind === 'burn') {                                    // 真ん中から、ゆっくり焼けていく
    const r = d * d * R * 1.05; if (r > 1) { const P = e => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, v = r * e * (.8 + l2Hash(i % 40, 4, 7) * .4); g[i ? 'lineTo' : 'moveTo'](w * .54 + Math.cos(a) * v, h * .48 + Math.sin(a) * v); } g.closePath(); g.fill(); }; g.globalAlpha = .55; g.fillStyle = '#4a2410'; P(1.16); g.globalAlpha = .9; g.fillStyle = '#c4702c'; P(1.05); g.globalAlpha = 1; g.fillStyle = '#d9c39a'; P(.97); }
  }
  if (kind === 'sleep') {                                   // 2 度またたいて、閉じる
    const e = c01(Math.max(Math.sin(c01((t - .5) / .7) * 3.14) * .55, Math.sin(c01((t - 1.2) / .6) * 3.14) * .75, (t - 1.7) / .7)), y = h * .56 * e; g.globalAlpha = 1; g.fillStyle = '#050304'; for (const s of [0, 1]) { g.beginPath(); const b = s ? h : 0, m = s ? -1 : 1; g.moveTo(0, b); g.lineTo(w, b); g.lineTo(w, b + m * y * .72); g.quadraticCurveTo(w / 2, b + m * y * 1.2, 0, b + m * y * .72); g.fill(); }
  }
  if (kind === 'smile') {                                   // だれかが、画面に笑顔を描いていく
    const s = Math.min(w, h) * .27, X = w / 2, Y = h * .5, u = c01((t - .8) / 1.4) * 3, C = BLOOD.off ? [190, 30, 24] : BLOOD.rgb.map(v => Math.min(255, v * 1.2 + 4)); g.globalAlpha = .92; g.strokeStyle = `rgb(${C})`; g.lineWidth = s * .13; g.lineCap = 'round';
    for (const [i, x] of [[0, -.42], [1, .42]]) { const e = c01((u - i * .7) / .6); if (e > 0) { g.beginPath(); g.moveTo(X + x * s, Y - s * .75); g.lineTo(X + x * s, Y - s * (.75 - .55 * e)); g.stroke(); } } const e = c01((u - 1.5) / 1.5); if (e > 0) { g.beginPath(); g.arc(X, Y, s, 2.85, 2.85 - 2.55 * e, true); g.stroke(); }
  }
  // 砂嵐と、下から上がる帯。明るさは抑えて、点滅させない
  const N = lostNoise(), n = N[Math.floor(t * (calm ? 4 : 16)) % 3], tile = (y, hh, a) => { g.globalAlpha = a; for (let x = -((t * 311) % 128); x < w; x += 256) g.drawImage(n, 0, 0, 128, Math.min(128, hh), x, y, 256, hh); };
  g.globalCompositeOperation = 'screen'; tile(0, h, (.05 + d * d * .3) * (calm ? .4 : 1)); const by = h * (1.1 - (t * .42 % 1.25)); tile(by, h * .09, (.12 + d * .3) * k); g.globalCompositeOperation = 'source-over';
  if (q > 0) { g.globalAlpha = q * .75; g.fillStyle = '#dfe6ea'; g.fillRect(0, 0, w, h); }     // 線になるところだけ、白く
}

// 音：回る音が遅くなり、最後にカチッと止まる
function lostSound() {
  if (!actx) return; const t = actx.currentTime, o = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(118, t); o.frequency.setValueAtTime(118, t + .6); o.frequency.exponentialRampToValueAtTime(26, t + 2.6); f.type = 'lowpass'; f.frequency.value = 420;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .15); g.gain.setValueAtTime(.05, t + 1.9); g.gain.linearRampToValueAtTime(0, t + 2.7); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 2.8);
  const s = actx.createBufferSource(), h = actx.createBiquadFilter(), v = actx.createGain(); s.buffer = noiseBuf; s.loop = true; h.type = 'bandpass'; h.frequency.value = 2400; h.Q.value = .5; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.045, t + 2.2); v.gain.linearRampToValueAtTime(0, t + 2.8); s.connect(h); h.connect(v); v.connect(master); s.start(t); s.stop(t + 2.9); return [g, v];
}
const lostClick = () => { blip(150, .06, 'square', .05); noiseHit(.05, 'highpass', 2600, 1, .1, .002); };

// 始める。返り値 skip()：押されたとき。閉じてよければ true
function lostStart(m, html) {
  const src = document.createElement('div'); src.innerHTML = html; const jp = src.querySelector('.jp'); if (!jp) return null;
  const F = lostFrames(), kind = LOST_KIND[scene] || 'cut', calm = lostCalm(), id = ++LOST.run, place = $('levelName').textContent, stamp = $('stamp').innerHTML.replace(/<br\s*\/?>/g, '  ').replace(/&nbsp;/g, ' '), len = $('counter').textContent, plain = /^[\d:]+$/.test(len);
  let all = {}; try { all = JSON.parse(localStorage.getItem('brrec-lost') || '{}') || {}; } catch (e) { } const n = all[scene] = (all[scene] | 0) + 1; try { localStorage.setItem('brrec-lost', JSON.stringify(all)); } catch (e) { }
  const lines = jp.innerHTML.split(/<br\s*\/?>/).filter(l => l.trim()), D = i => `style="--d:${i.toFixed(2)}s"`, e0 = 1 + lines.length * .6, row = (a, b, i) => `<div class="lr" ${D(e0 + i * .14)}><span>${a}</span><b>${b}</b></div>`;
  m.classList.add('lost'); m.innerHTML = `<canvas aria-hidden="true"></canvas><div class="lTop" aria-hidden="true"><span class="lp">PLAY &#9654;</span><span class="lc"></span></div><div class="lCard"><div class="lt" aria-label="SIGNAL LOST">${[...'SIGNAL LOST'].map((c, i) => `<i ${D(i * .055)}>${c === ' ' ? '&nbsp;' : c}</i>`).join('')}</div>`
    + `<div class="jp">${lines.map((l, i) => `<div class="ln" ${D(.8 + i * .6)}>${l}</div>`).join('')}</div><div class="lb">${row('場所', place, 0)}${row('撮影日時', stamp, 1)}${row('記録した長さ', len, 2)}${n > 1 ? row('この階層で途切れたテープ', `${n} 本目`, 3) : ''}</div><div class="k" ${D(e0 + .8)}>PRESS ENTER</div></div>`;
  const cv = m.querySelector('canvas'), g = cv.getContext('2d'); cv.width = LDM ? 320 : 480; cv.height = Math.max(120, Math.round(cv.width * (m.clientHeight || 3) / (m.clientWidth || 4)));
  const t0 = performance.now(), snd = lostSound(), clock = m.querySelector('.lc'), play = m.querySelector('.lp'), on = () => LOST.run === id && m.contains(cv) && m.classList.contains('show'); const c0 = counter; let card = 0, last = -1, off = false;
  const toCard = now => {
    card = performance.now(); if (now && snd) for (const v of snd) { v.gain.cancelScheduledValues(0); v.gain.setTargetAtTime(0, actx.currentTime, .04); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);        // 背景：最後の 1 コマを、うっすらと
    const f = F[F.length - 1]; if (f) { g.drawImage(f, 0, 0, cv.width, cv.height); g.globalCompositeOperation = 'saturation'; g.globalAlpha = .8; g.fillStyle = '#808080'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; }
    play.innerHTML = 'STOP &#9632;'; clock.textContent = len; m.classList.add('card');
  };
  const tick = () => {
    if (!on() || card) return; const t = (performance.now() - t0) / 1000; if (t >= LOST_LEN) return toCard(); requestAnimationFrame(tick); if (t > 2.45 && !off) { off = true; lostClick(); } if (LDM && t - last < .05) return; last = t;
    lostDraw(g, F, kind, t, calm); clock.textContent = plain ? lostTime(c0 - Math.max(0, 1 - t / 2.2) * 3.5) : len;
  };
  tick(); const full = (e0 + 1) * 1000;
  return () => { if (performance.now() - t0 < 450) return false; if (!card) toCard(true); else if (performance.now() - card >= full || m.classList.contains('now')) { m.classList.remove('lost', 'card', 'now'); return true; } m.classList.add('now'); return false; };
}
