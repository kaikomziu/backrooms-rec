// ---------- カメラのビデオライト ----------
// ・F キー（スマホは「ライト」ボタン）で点ける / 消す。どの階層でも使える
// ・点けている間は電池が減る。電池は Level 1 の木箱から見つかることがある
// ・電池が切れかけると、ちらついてから消える
const vlight = { on: false, battery: 1, flick: 0 };
const VLIGHT_DRAIN = 1 / 150;   // 点けっぱなしで約 2 分半で切れる

function toggleVideoLight() {
  if (state !== 'game') return;
  if (!vlight.on && scene === 'level53') { blip(220, .08, 'square', .04); toast('ライトが点かない。……ここでは、機械がまともに動かないらしい。', 3); return; }
  if (!vlight.on && g6Broke()) { blip(220, .08, 'square', .04); toast('ライトが点かない。……電磁波で、壊れたままだ。', 3); return; }
  if (!vlight.on && vlight.battery <= 0) { blip(220, .08, 'square', .04); toast('ライトの電池が切れている。', 2.5); return; }
  vlight.on = !vlight.on;
  blip(vlight.on ? 1800 : 1200, .03, 'square', .04);      // スイッチの音
  noiseHit(.04, 'highpass', 3000, 1, .08);
}
function addBattery(amount) {
  vlight.battery = Math.min(1, vlight.battery + amount);
}

function updateVideoLight(dt) {
  if (vlight.on && state !== 'boot') {
    vlight.battery = Math.max(0, vlight.battery - VLIGHT_DRAIN * dt);
    if (vlight.battery <= 0) { vlight.on = false; toast('ライトが消えた。電池が切れたらしい。', 3); }
  }
  // 電池が少ないと、光が弱く、ちらつく
  let p = vlight.on ? .55 + .45 * Math.min(1, vlight.battery * 4) : 0;
  if (vlight.on && vlight.battery < .15) {
    vlight.flick -= dt;
    if (vlight.flick < 0) vlight.flick = Math.random() * .5;
    if (vlight.flick < .06) p *= .2;
  }
  // タイトル画面では使わない
  videoLight = scene === 'title' ? 0 : p;

  // 右上の電池表示（タイトルでは録画時間に応じた飾りのまま）
  if (scene !== 'title') {
    const bat = document.getElementById('bat');
    bat.classList.toggle('low', vlight.battery < .66);
    bat.classList.toggle('empty', vlight.battery < .33);
  }
}

// タイトルから新しく始めたときは電池を満タンに戻す
function resetVideoLight() { vlight.on = false; vlight.battery = 1; }
