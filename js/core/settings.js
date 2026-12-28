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
const settings = Object.assign({ lang: /^ja/i.test(navigator.language || 'ja') ? 'ja' : 'en', volume: 7, vhs: 'HIGH', bob: true, sens: 5, ldm: false, calm: false, steady: false, tunnel: false, dot: false, fov: 87, blood: 'red', optic: '', space: true, rumble: true, padInv: false, padZone: 15, finder: true, radio: true, caps: false, keys: {}, odd: true, film: 'VHS' },
  JSON.parse(localStorage.getItem('brrec-settings') || '{}'));
// ---------- ビデオの質感 ----------
// 強さ（vhs：OFF / LOW / HIGH）とは別。VHS：走査線と砂嵐 / 8MM：暖かい色と、縦の傷 / CCTV：色の薄い監視カメラ / CLEAN：加工なし
const FILMS = ['VHS', '8MM', 'CCTV', 'CLEAN'], FILM_NAME = { VHS: 'VHS', '8MM': '8 ミリ', CCTV: '監視カメラ', CLEAN: '加工なし' };
const film = k => settings.film === k;
// ---------- 酔い対策 ----------
// bob：画面の揺れ（手ぶれ・歩くときの上下。OFF が対策） / calm：映像の乱れを抑える / steady：勝手に動く視点を止める / tunnel：動くとき視界の端を暗く / dot：中央の点 / fov：視野の広さ（度）
const COMFORT = { bob: false, calm: true, steady: true, tunnel: true, dot: true };
const comfortState = () => { const n = Object.keys(COMFORT).filter(k => settings[k] === COMFORT[k]).length; return n === 5 ? 'ON' : n ? '一部' : 'OFF'; };
function toggleComfort() { const on = comfortState() !== 'ON'; for (const k in COMFORT) settings[k] = on ? COMFORT[k] : !COMFORT[k]; }
// 階層の側で、本人の操作ではない視点の揺れ（ふらつき・手の震えなど）を足すときは、必ずこれを掛ける
const swayK = () => settings.steady ? 0 : 1;
function saveSettings() {
  localStorage.setItem('brrec-settings', JSON.stringify(settings));
  for (const v of ['off', 'low', 'high']) document.body.classList.toggle('vhs-' + v, settings.vhs.toLowerCase() === v);
  for (const f of FILMS) document.body.classList.toggle('film-' + f, film(f));
  document.body.classList.toggle('ldm', settings.ldm);
  applyLdm(); applyBlood();
  if (master) master.gain.value = settings.volume / 10 * 0.8;
}
