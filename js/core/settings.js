// ---------- 設定（localStorage に保存） ----------
// 指で操作する端末か（スマホ・タブレット）
const IS_TOUCH = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches;
const settings = Object.assign({ volume: 7, vhs: 'HIGH', bob: true, sens: 5 },
  JSON.parse(localStorage.getItem('brrec-settings') || '{}'));
function saveSettings() {
  localStorage.setItem('brrec-settings', JSON.stringify(settings));
  for (const v of ['off', 'low', 'high']) document.body.classList.toggle('vhs-' + v, settings.vhs.toLowerCase() === v);
  if (master) master.gain.value = settings.volume / 10 * 0.8;
}
