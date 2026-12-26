// ---------- アプリのように入れる ----------
// manifest.webmanifest があるので、対応したブラウザでは、ホーム画面やパソコンのアプリ一覧に入れて、全画面で開ける
// ・ブラウザが「入れられる」と知らせてきたら（beforeinstallprompt）、その場で入れる窓を出す。来ないブラウザ（iPhone など）では、やり方を文で出す
// ・オフライン用の保存（Service Worker）はしない。前の版と混ざるのを避けるため、いつも最新を読む
let appAsk = null;
const appIn = () => ['fullscreen', 'standalone', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches) && !document.fullscreenElement || navigator.standalone === true;
const appCan = () => !appIn() && window.top === window;                               // もう入れてあるとき・itch.io などの埋め込みでは出さない
addEventListener('beforeinstallprompt', e => { e.preventDefault(); appAsk = e; if (menuOpen() && menuMode === 'app') openMenu('app'); });
addEventListener('appinstalled', () => { appAsk = null; toast('アプリとして入れた。次からは、ホーム画面やアプリの一覧から開ける。', 5); });
MENU_UP.app = 'settings';
menus.app = () => [
  ...(appAsk ? [{ ic: '&#8595;', label: 'いま入れる', act: async () => { const e = appAsk; appAsk = null; try { e.prompt(); await e.userChoice; } catch (_) { /* 閉じられた */ } if (menuOpen() && menuMode === 'app') openMenu('app'); } }] : []),
  { ic: '&#8617;', label: '戻る', act: menuBack },
];
menuHead.app = () => {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const how = appIn() ? 'もう、アプリとして開いています。' : appAsk ? '「いま入れる」を選ぶと、ブラウザの確認が出ます。' : ios ? 'Safari の共有ボタン（□ に ↑ の印）を押して、「ホーム画面に追加」を選んでください。' : IS_TOUCH ? 'ブラウザのメニュー（︙）を開いて、「ホーム画面に追加」か「アプリをインストール」を選んでください。' : 'Chrome か Edge なら、アドレスバーの右端のインストールの印か、メニューの「アプリ」から入れられます。';
  return `<p>アプリのように入れる</p><p class="s">ホーム画面やアプリの一覧から、全画面で開けるようになります。中身は同じで、いつも最新の版が開きます。遊ぶには通信が必要です。<br><br>${how}</p>`;
};
