// ---------- ゲームパッド ----------
// ・ボタンは、対応するキーを「押した・離した」ことにして流す（input.js や会話・写真モードが、そのまま動く）
// ・左スティックは touchMove、右スティックは mouseDX / mouseDY に入れる（player.js と各階層が読む所）
// ・振動は padRumble(強い方, 弱い方, 秒)。心音・叫び声・映像の乱れなどの音（audio.js）から呼ぶ
// ・PAD.on は「いまゲームパッドで遊んでいる」しるし。キーボード・マウス・指を使うと、すぐ外れる
const PAD = { on: false, i: -1, kind: 0, b: [], held: new Map(), rep: null, run: false, moved: false, last: 0 };
const PAD_LABEL = [   // 下・右・左・上 のボタン、L1 R1 L2 R2、左右の小さいボタン
  { a: 'A', b: 'B', x: 'X', y: 'Y', l: 'LB', r: 'RB', lt: 'LT', rt: 'RT', back: 'BACK', start: 'START' },
  { a: '×', b: '○', x: '□', y: '△', l: 'L1', r: 'R1', lt: 'L2', rt: 'R2', back: 'SHARE', start: 'OPTIONS' },
  { a: 'B', b: 'A', x: 'Y', y: 'X', l: 'L', r: 'R', lt: 'ZL', rt: 'ZR', back: '−', start: '＋' },
];
const padName = k => PAD_LABEL[PAD.kind][k];
const PB = { a: 0, b: 1, x: 2, y: 3, l: 4, r: 5, lt: 6, rt: 7, back: 8, start: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 };
// 画面ごとの割り当て（[code, key]）。書いていないボタンは何もしない
const K_ENTER = ['Enter', 'Enter'], K_ESC = ['Escape', 'Escape'], K_ARROW = { up: ['ArrowUp', 'ArrowUp'], down: ['ArrowDown', 'ArrowDown'], left: ['ArrowLeft', 'ArrowLeft'], right: ['ArrowRight', 'ArrowRight'] };
const PAD_MAP = {
  game: { a: ['KeyE', 'e'], x: ['KeyF', 'f'], b: ['KeyC', 'c'], y: ['Space', ' '], back: ['KeyP', 'p'], start: K_ESC, rt: ['KeyG', 'g'], r3: ['KeyV', 'v'], up: ['Digit1', '1'], right: ['Digit2', '2'], left: ['Digit3', '3'] },
  menu: { ...K_ARROW, a: K_ENTER, b: K_ESC, start: K_ESC },
  talk: { up: K_ARROW.up, down: K_ARROW.down, a: K_ENTER },
  reading: { left: K_ARROW.left, right: K_ARROW.right, l: K_ARROW.left, r: K_ARROW.right, a: K_ENTER, b: K_ESC, start: K_ESC },
  photo: { a: K_ENTER, b: K_ESC, back: K_ESC, start: K_ESC, y: ['KeyH', 'h'], lt: ['KeyQ', 'q'], rt: ['KeyE', 'e'], l: ['KeyZ', 'z'], r: ['KeyX', 'x'], up: ['KeyR', 'r'], down: ['KeyF', 'f'] },
  any: { a: K_ENTER, b: K_ENTER, start: K_ENTER },            // テープの始まり・説明文・お知らせ
};
const PAD_MODE = { game: 'game', title: 'menu', pause: 'menu', talk: 'talk', reading: 'reading', photo: 'photo', boot: 'any', intro: 'any', msg: 'any' };

function padKey(type, k, repeat = false) { dispatchEvent(new KeyboardEvent(type, { code: k[0], key: k[1], repeat, bubbles: true, cancelable: true })); }
function padRelease() {                                        // 押していたことにしたキーと、スティックを全部戻す
  for (const k of PAD.held.values()) padKey('keyup', k); PAD.held.clear(); PAD.rep = null; PAD.run = false;
  if (PAD.moved) { touchMove.x = touchMove.y = 0; touchMove.run = false; PAD.moved = false; }
}
function padUse(on) {
  if (PAD.on === on) return; PAD.on = on; document.body.classList.toggle('pad', on); if (!on) padRelease();
  for (const e of document.querySelectorAll('#title .hint, #pause .pKeys')) { e.dataset.key = e.dataset.key || e.innerHTML; e.innerHTML = on ? `十字ボタン 選ぶ・変える　${padName('a')} 決定　${padName('b')} 戻る` : e.dataset.key; }   // 下の案内を、ボタンの名前にする
}
// 遊び（少しの傾き）を除いて、円の中の値に直す
function padStick(x, y) { const d = Math.hypot(x, y), z = settings.padZone / 100; if (d < z) return [0, 0]; const m = Math.min(1, (d - z) / (.96 - z)); return [x / d * m, y / d * m]; }
function padFind() {
  let list = []; try { list = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { return null; }   // 埋め込みなどで使えないとき
  const live = list.filter(p => p && p.connected && p.buttons.length > 9); if (!live.length) return null;
  const busy = live.find(p => p.buttons.some(b => b.pressed));                             // 2 台以上あるときは、触った方
  return busy || live.find(p => p.index === PAD.i) || live[0];
}
function padTick(dt) {
  const p = padFind();
  if (!p) { if (PAD.i >= 0) { const was = PAD.on; PAD.i = -1; padUse(false); PAD.b = []; if (was && state === 'game') { pauseGame(); toast('ゲームパッドの接続が切れた。', 3); } } return; }
  if (p.index !== PAD.i) { padRelease(); PAD.i = p.index; PAD.b = p.buttons.map(b => b.pressed); PAD.kind = /054c|dualsense|dualshock|playstation|wireless controller/i.test(p.id) && !/045e|xbox/i.test(p.id) ? 1 : /057e|nintendo|joy-con|switch/i.test(p.id) ? 2 : 0; }
  const [lx, ly] = padStick(p.axes[0] || 0, p.axes[1] || 0), [rx, ry] = padStick(p.axes[2] || 0, p.axes[3] || 0);
  const now = p.buttons.map(b => b.pressed || b.value > .4), old = PAD.b; PAD.b = now;
  if (now.some((v, i) => v && !old[i]) || lx || ly || rx || ry) { if (!PAD.on) padUse(true); PAD.last = performance.now(); }
  if (!PAD.on) return;
  const mode = PAD_MODE[state], map = PAD_MAP[mode] || {}, hit = k => now[PB[k]] && !old[PB[k]];

  // 離したボタン：押したときと同じキーを離す（途中で画面が変わっても、押しっぱなしにならない）
  for (const [i, k] of [...PAD.held]) if (!now[i]) { PAD.held.delete(i); padKey('keyup', k); }
  if (state === 'lobby') return padLobby(hit, lx, ly, dt);
  if (state === 'chat') { if (hit('b') || hit('start')) mpChatClose(false); else if (hit('a')) mpChatClose(true); return; }
  for (const n in map) {
    if (!hit(n) || PAD.held.has(PB[n])) continue; if (mode === 'game' && n in K_ARROW && (!MP.active || scene === 'level110')) continue;   // 十字ボタンは身ぶり
    PAD.held.set(PB[n], map[n]); padKey('keydown', map[n]); if (PAD_MODE[state] !== mode) return;
  }

  if (mode === 'game') {
    if (hit('l3')) PAD.run = !PAD.run; if (!lx && !ly) PAD.run = false;
    if (lx || ly) { touchMove.x = lx; touchMove.y = -ly; touchMove.run = PAD.run || now[PB.l] || now[PB.lt]; PAD.moved = true; }
    else if (PAD.moved) { touchMove.x = touchMove.y = 0; touchMove.run = false; PAD.moved = false; }
    const c = v => v * Math.abs(v) ** .7, inv = settings.padInv ? -1 : 1; mouseDX += c(rx) * dt * 1150; mouseDY += c(ry) * inv * dt * 640;   // 少し倒すとゆっくり、倒しきると速く
  } else {
    if (PAD.moved) { touchMove.x = touchMove.y = 0; touchMove.run = false; PAD.moved = false; }
    if (mode === 'photo') {
      for (const [k, on] of [['KeyW', ly < -.4], ['KeyS', ly > .4], ['KeyA', lx < -.4], ['KeyD', lx > .4]]) if (on) keys[k] = PAD.shot = true; else if (PAD.shot) keys[k] = false;
      if (rx || ry) shotTurn(-rx * dt * innerWidth * .5, -ry * dt * innerWidth * .32);
      if (hit('x')) shotAct('look'); if (hit('r3')) shotAct('shape'); if (hit('l3')) shotAct('reset');
    } else if (mode === 'menu' || mode === 'talk' || mode === 'reading') padRepeat(now, lx, ly, dt, mode);
  }
  if (mode !== 'photo' && PAD.shot) { for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) keys[k] = false; PAD.shot = false; }
}
// 一覧を送る：十字ボタンを押し続けるか、左スティックを倒し続けると、くり返す
function padDir(now, lx, ly) { return now[PB.up] ? 'up' : now[PB.down] ? 'down' : now[PB.left] ? 'left' : now[PB.right] ? 'right' : Math.max(Math.abs(lx), Math.abs(ly)) < .55 ? '' : Math.abs(ly) >= Math.abs(lx) ? (ly < 0 ? 'up' : 'down') : lx < 0 ? 'left' : 'right'; }
function padStep(now, lx, ly, dt) {                            // 今のコマで動かす向き（なければ ''）
  const d = padDir(now, lx, ly); if (!d) { PAD.rep = null; return ''; }
  if (!PAD.rep || PAD.rep.d !== d) { PAD.rep = { d, t: .38 }; return d; }
  if ((PAD.rep.t -= dt) < 0) { PAD.rep.t = .1; return d; } return '';
}
function padRepeat(now, lx, ly, dt, mode) {
  const first = !PAD.rep, d = padStep(now, lx, ly, dt); if (!d) return;
  if (first && [...PAD.held.values()].includes(K_ARROW[d])) return;                        // 十字ボタンの 1 回目は、もう流してある
  if (mode === 'talk' ? d === 'left' || d === 'right' : mode === 'reading' && (d === 'up' || d === 'down')) return; padKey('keydown', K_ARROW[d]);
}
// マルチプレイの画面：ボタンと入力欄を、上から順に選ぶ
function padLobby(hit, lx, ly, dt) {
  if (hit('b') || hit('start')) return mpCloseLobby();
  const box = $('mpLobby'), list = [...box.querySelectorAll('button, input, select')].filter(e => !e.disabled && e.offsetParent), cur = list.indexOf(document.activeElement), d = padStep(PAD.b, lx, ly, dt);
  if (d && list.length) { const e = list[cur < 0 ? 0 : (cur + (d === 'up' || d === 'left' ? -1 : 1) + list.length) % list.length]; for (const q of list) q.classList.toggle('padSel', q === e); e.focus(); e.scrollIntoView({ block: 'nearest' }); blip(700, .03); }
  if (hit('a') && cur >= 0) list[cur].click();
}
function padRumble(strong, weak, sec) {
  if (!PAD.on || !settings.rumble || state === 'pause' || state === 'title') return;
  try {
    const p = navigator.getGamepads()[PAD.i], v = p && p.vibrationActuator, c = n => Math.max(0, Math.min(1, n));
    if (v && v.playEffect) { const r = v.playEffect('dual-rumble', { duration: sec * 1000, strongMagnitude: c(strong), weakMagnitude: c(weak) }); if (r && r.catch) r.catch(() => {}); }
    else if (p && p.hapticActuators && p.hapticActuators[0]) p.hapticActuators[0].pulse(c(Math.max(strong, weak)), sec * 1000);
  } catch (e) { /* 振動の無いゲームパッド */ }
}
// 本物のキー・マウス・指が使われたら、そちらに切り替える
for (const n of ['keydown', 'pointerdown', 'touchstart']) addEventListener(n, e => { if (e.isTrusted) padUse(false); }, { capture: true, passive: true });
addEventListener('mousemove', e => { if (e.isTrusted && PAD.on && Math.hypot(e.movementX, e.movementY) > 6) padUse(false); }, { passive: true });
addEventListener('blur', () => PAD.on && padRelease());

// ---------- 設定と、ボタンの一覧 ----------
MENU_UP.pad = 'settings';
menus.pad = () => [
  { ...onOff('振動', 'rumble', '心音や大きな物音に合わせて、ゲームパッドが震える'), step() { settings.rumble = !settings.rumble; const s = state; if (settings.rumble) { state = 'game'; padRumble(.5, .5, .2); state = s; } } },
  onOff('視点の上下を逆にする', 'padInv', '右スティックを上に倒すと、下を向く'),
  { ...setMeter('スティックの遊び', 'padZone', 5, 40, '触っていないのに動くときは、大きくする'), step(d) { this.set(settings.padZone + d * 5); } },
  { ic: '&#8617;', label: '戻る', act: menuBack },
];
menuHead.pad = () => {
  const n = padName, rows = [['移動 ／ 見回す', '左 ／ 右スティック'], ['走る', `${n('l')} ／ 左スティック押し込み`], ['調べる・決定', n('a')], ['ライト', n('x')], ['しゃがむ・戻る', n('b')], ['写真 ／ 一時停止', `${n('back')} ／ ${n('start')}`],
    ...(MP.active ? [['手を振る・指さす・合図', '十字ボタン 上・右・左'], ['マイク', '右スティック押し込み'], ['トランシーバー', `${n('rt')} を押しながら話す`]] : [])];
  return `<p class="s">${PAD.i >= 0 ? 'ゲームパッドにつながっています。' : 'ゲームパッドをつないで、どれかのボタンを押してください。'}</p><table>` + rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('') + '</table>';
};
