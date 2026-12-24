// ---------- オートフォーカス / 露出 ----------
let focus = { t: 0, next: 7 }, exposure = 1;
let fxFilter = ''; // Manila Room の異常などで一時的に足す CSS フィルター
function updateLens(dt) {
  focus.next -= dt;
  // ズームした直後や、ときどき勝手にピントを探す
  if (focus.t <= 0 && (focus.next < 0 || Math.abs(cam.tzoom - cam.zoom) > .25)) { focus.t = 1.1 + rnd() * .8; focus.next = 9 + rnd() * 10; }
  // LDM では、画面全体をぼかす処理が重いのでピントぼけは付けない
  let blur = settings.vhs === 'HIGH' ? .6 : settings.vhs === 'LOW' ? .35 : 0;
  const af = document.getElementById('af');
  if (settings.calm) { focus.t = 0; blur = 0; }          // 酔い対策：ピントを探さない・ぼかさない
  if (focus.t > 0) {
    focus.t -= dt;
    blur += Math.abs(Math.sin(focus.t * 5)) * 2.6 * Math.min(1, focus.t * 2);
    af.classList.add('hunt'); af.style.opacity = '';
  } else { af.classList.remove('hunt'); af.style.opacity = 0; }
  // 自動露出：暗くなると遅れて持ち上げる
  const target = 1 + Math.max(0, 1 - lightLevel) * .7;
  exposure += (target - exposure) * (1 - Math.exp(-dt * 1.5));
  const base = settings.vhs === 'OFF' ? '' : 'contrast(1.08) saturate(.85) ';
  view.style.filter = `${base}brightness(${exposure.toFixed(3)}) ${LDM ? '' : `blur(${blur.toFixed(2)}px) `}${settings.calm ? fxFilter.replace(/(blur|hue-rotate)\([^)]*\)/g, '') : fxFilter}`;
}

// ---------- 酔い対策：動いているあいだだけ、視界の端を暗くする ----------
let tunK = 0, tunA = 0;
function updateComfort(dt) {
  const turn = Math.abs(Math.atan2(Math.sin(cam.a - tunA), Math.cos(cam.a - tunA))) / Math.max(dt, .004); tunA = cam.a;
  const el = $('tunnel'), k = settings.tunnel && state === 'game' ? Math.min(1, Math.max(0, turn - .4) / 1.8 + walkAmt * .45) : 0;
  tunK += (k - tunK) * (1 - Math.exp(-dt * (k > tunK ? 9 : 3)));
  el.style.opacity = tunK < .01 ? 0 : tunK.toFixed(2);
  $('cdot').style.display = settings.dot && state === 'game' ? 'block' : 'none';
}
