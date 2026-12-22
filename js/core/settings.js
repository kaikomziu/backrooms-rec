// ---------- 設定（localStorage に保存） ----------
// 指で操作する端末か（スマホ・タブレット）
// ブラウザによって pointer の判定がずれることがあるので、any-pointer と UA（Android・iPhone など）でも確かめる
const IS_TOUCH = (() => {
  try {
    const mq = q => !!(window.matchMedia && matchMedia(q).matches);
    if (mq('(pointer: coarse)')) return true;
    if (navigator.maxTouchPoints > 0 && !mq('(pointer: fine)')) return true;
    if (navigator.maxTouchPoints > 0 && mq('(any-pointer: coarse)') && !mq('(any-pointer: fine)')) return true;
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  } catch (e) { return false; }
})();
const settings = Object.assign({ volume: 7, vhs: 'HIGH', bob: true, sens: 5, ldm: false },
  JSON.parse(localStorage.getItem('brrec-settings') || '{}'));
function saveSettings() {
  localStorage.setItem('brrec-settings', JSON.stringify(settings));
  for (const v of ['off', 'low', 'high']) document.body.classList.toggle('vhs-' + v, settings.vhs.toLowerCase() === v);
  document.body.classList.toggle('ldm', settings.ldm);
  applyLdm();
  if (master) master.gain.value = settings.volume / 10 * 0.8;
}
