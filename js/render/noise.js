// ---------- ノイズ・トラッキング ----------
const nz = document.getElementById('noise'), nctx = nz.getContext('2d');
const nimg = nctx.createImageData(160, 90), nbuf = new Uint32Array(nimg.data.buffer);
let bandY = -20;
function drawNoise(dt) {
  if (LDM && glitch <= 0) { nz.style.opacity = ''; return; }   // LDM：砂嵐は、映像が乱れたときだけ（ふだんは CSS で隠す）
  bandY += dt * 40;
  if (bandY > 130) bandY = -40 - rnd() * 200;
  const g = glitch > 0;
  if (film('8MM') && !g) return noise8mm();
  for (let y = 0; y < 90; y++) {
    const inBand = Math.abs(y - bandY) < 3;
    for (let x = 0; x < 160; x++) {
      let v = rnd() * 255;
      if (inBand || g) v = rnd() < .5 ? 255 : v;
      nbuf[y * 160 + x] = 0xff000000 | (v << 16) | (v << 8) | v;
    }
  }
  nctx.putImageData(nimg, 0, 0);
  nz.style.opacity = g ? (LDM ? .22 : .45) : '';   // LDM は重ね方が単純で暗くなりやすいので薄く
}

// 8 ミリフィルム：縦の傷と、白いほこり。傷は、しばらく同じ所に残る
const scr8 = [{ x: 40, t: 1 }, { x: 120, t: 3 }];
function noise8mm() {
  nbuf.fill(0xff000000); const dot = (x, y, v) => { if (x >= 0 && x < 160 && y >= 0 && y < 90) nbuf[(y | 0) * 160 + (x | 0)] = 0xff000000 | (v << 16) | (v << 8) | v; };
  for (const s of scr8) { if ((s.t -= .03) < 0) { s.t = 1 + rnd() * 5; s.x = rnd() * 160; s.on = rnd() < .55; } if (s.on) { s.x += (rnd() - .5) * .5; for (let y = 0; y < 90; y++) if (rnd() < .8) dot(s.x, y, 90 + rnd() * 90); } }
  for (let k = rnd() * 4 | 0; k > 0; k--) { const x = rnd() * 160, y = rnd() * 90; dot(x, y, 235); if (rnd() < .5) dot(x + 1, y, 200); }
  nctx.putImageData(nimg, 0, 0); nz.style.opacity = '';
}

function resize() { view.width = innerWidth; view.height = innerHeight; vctx.imageSmoothingEnabled = true; }
addEventListener('resize', resize); resize();
