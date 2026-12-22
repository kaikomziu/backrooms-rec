// ---------- ノイズ・トラッキング ----------
const nz = document.getElementById('noise'), nctx = nz.getContext('2d');
const nimg = nctx.createImageData(160, 90), nbuf = new Uint32Array(nimg.data.buffer);
let bandY = -20;
function drawNoise(dt) {
  if (LDM && glitch <= 0) { nz.style.opacity = ''; return; }   // LDM：砂嵐は、映像が乱れたときだけ（ふだんは CSS で隠す）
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
  nz.style.opacity = g ? (LDM ? .22 : .45) : '';   // LDM は重ね方が単純で暗くなりやすいので薄く
}

function resize() { view.width = innerWidth; view.height = innerHeight; vctx.imageSmoothingEnabled = true; }
addEventListener('resize', resize); resize();
