// ---------- ノイズ・トラッキング ----------
const nz = document.getElementById('noise'), nctx = nz.getContext('2d');
const nimg = nctx.createImageData(160, 90), nbuf = new Uint32Array(nimg.data.buffer);
let bandY = -20;
function drawNoise(dt) {
  bandY += dt * 40;
  if (bandY > 130) bandY = -40 - rnd() * 200;
  const g = glitch > 0;
  for (let y = 0; y < 90; y++) {
    const inBand = Math.abs(y - bandY) < 3;
    for (let x = 0; x < 160; x++) {
      let v = rnd() * 255;
      if (inBand || g) v = rnd() < .5 ? 255 : v;
      nbuf[y * 160 + x] = 0xff000000 | (v << 16) | (v << 8) | v;
    }
  }
  nctx.putImageData(nimg, 0, 0);
  nz.style.opacity = g ? .45 : '';
}

function resize() { view.width = innerWidth; view.height = innerHeight; vctx.imageSmoothingEnabled = true; }
addEventListener('resize', resize); resize();
