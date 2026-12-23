// ---------- ログ（不具合を調べるための記録。設定の「ログ」か F8 で書き出す） ----------
// ・エラー・階層の移動・動作の軽さ・マルチプレイの接続の様子を、この端末の中にだけ残す（どこにも送らない）
// ・プレイヤーの名前・チャット・部屋 ID は書かない。エラーの文に混ざったときも伏せる
// ・急に落ちても分かるように localStorage にも残し、前回の分も一緒に書き出す
const LOG_KEY = 'brrec-log', LOG_MAX = 500;
const LOG = { lines: [], prev: [], dirty: false, last: '', rep: 0, t: 0, n: 0, sum: 0, worst: 0, frames: 0, fpsT: 0, saveT: 0, seen: {} };

const logTwo = n => String(n).padStart(2, '0');
const logTime = (d = new Date()) => `${logTwo(d.getHours())}:${logTwo(d.getMinutes())}:${logTwo(d.getSeconds())}`;
const logDay = (d = new Date()) => `${d.getFullYear()}-${logTwo(d.getMonth() + 1)}-${logTwo(d.getDate())}`;
function logHide(s) {
  s = String(s).split(location.href.replace(/[^/]*$/, '')).join('');   // 置き場所（手元で開いたときのフォルダ名など）
  if (typeof MP === 'undefined') return s;
  const cut = (v, to) => { if (v && String(v).length > 1) s = s.split(v).join(to); };
  cut(MP.roomId, '[部屋ID]'); cut(MP.myId, '[自分]'); cut(MP.name, '[名前]');
  for (const p of MP.peers.values()) { cut(p.id, '[相手]'); cut(p.name, '[名前]'); }
  return s;
}
function logAdd(kind, text) {
  text = logHide(text).slice(0, 900);
  const key = kind + text;
  LOG.dirty = true;
  if (key === LOG.last) {                                  // 同じ内容が続いたら、回数だけ増やす
    LOG.rep++; LOG.lines[LOG.lines.length - 1] = LOG.base + `（×${LOG.rep}）`;
    return;
  }
  LOG.last = key; LOG.rep = 1; LOG.base = `${logTime()} [${kind}] ${text}`;
  LOG.lines.push(LOG.base);
  if (LOG.lines.length > LOG_MAX) LOG.lines.splice(0, LOG.lines.length - LOG_MAX);
}
function logStore() {
  if (!LOG.dirty) return;
  LOG.dirty = false;
  try { localStorage.setItem(LOG_KEY, JSON.stringify({ day: LOG.day, v: VERSION, lines: LOG.lines.slice(-200) })); } catch (e) { /* 残せなくても遊べる */ }
}
const logErr = e => e && e.stack ? (String(e.stack).includes(e.message) ? e.stack : `${e.name}: ${e.message}\n${e.stack}`) : e && e.message ? e.message : typeof e === 'object' ? JSON.stringify(e) : String(e);
const logWhere = () => typeof scene === 'undefined' || typeof cam === 'undefined' ? '' : `${scene}（${cam.x.toFixed(1)}, ${cam.y.toFixed(1)}）`;

LOG.day = `${logDay()} ${logTime()}`;
try { const p = JSON.parse(localStorage.getItem(LOG_KEY)); if (p && Array.isArray(p.lines)) LOG.prev = [`${p.day}　v${p.v}`, ...p.lines]; } catch (e) { /* 前回の分なし */ }
addEventListener('error', e => {
  if (e.target && e.target !== window) return logAdd('エラー', '読み込めなかった：' + (e.target.src || e.target.href || e.target.tagName));
  logAdd('エラー', `${e.error ? logErr(e.error) : `${e.message} ${e.filename}:${e.lineno}`}\n  場所：${logWhere()}`); logStore();
}, true);
addEventListener('unhandledrejection', e => { logAdd('エラー', `${logErr(e.reason)}\n  場所：${logWhere()}`); logStore(); });
for (const [k, name] of [['warn', '警告'], ['error', 'エラー']]) {
  const orig = console[k].bind(console);
  console[k] = (...a) => { orig(...a); try { logAdd(name, a.map(logErr).join(' ')); } catch (e) { /* 記録に失敗しても続ける */ } };
}
addEventListener('pagehide', () => { logAdd('終了', 'ページを閉じた'); logStore(); });
document.addEventListener('visibilitychange', () => { logAdd('画面', document.hidden ? '裏に回った' : '戻ってきた'); LOG.t = 0; if (document.hidden) logStore(); });
logAdd('開始', `v${VERSION}`);

// 毎フレーム呼ぶ（main.js）。軽さを測り、1 秒ごとに様子の変化を見る
function logTick(t) {
  const ms = LOG.t ? t - LOG.t : 0; LOG.t = t;
  if (ms > 0) {
    LOG.n++; LOG.sum += ms; LOG.worst = Math.max(LOG.worst, ms);
    if (ms > 1000) logAdd('重い', `${(ms / 1000).toFixed(1)} 秒止まった　${logWhere()}`);
  }
  if (++LOG.frames % 60) return;
  const s = LOG.seen, is = (k, v, fn) => { if (s[k] !== v) { const old = s[k]; s[k] = v; fn(old); } };
  is('set', JSON.stringify(settings), () => logAdd('設定', s.set));
  is('scene', scene + ':' + (MP.cur.key === scene ? MP.cur.seed : ''), () => logAdd('階層', `${scene}${MP.cur.key === scene ? `　種 ${MP.cur.seed}` : ''}　位置（${cam.x.toFixed(1)}, ${cam.y.toFixed(1)}）`));
  if (!['transition', 'chat'].includes(state)) is('state', state, () => logAdd('状態', state));
  is('mp', MP.active ? `${MP.isHost ? '部屋の主' : '参加者'}　自分を入れて ${MP.peers.size + 1} 人${MP.started ? '' : '（接続中）'}` : '', old => { if (s.mp || old) logAdd('マルチ', s.mp || '部屋から抜けた'); });
  if (t - LOG.fpsT > 30000) {
    if (LOG.fpsT && LOG.n && scene !== 'title') logAdd('軽さ', `平均 ${(1000 * LOG.n / LOG.sum).toFixed(0)} fps　最長 ${LOG.worst.toFixed(0)} ms　${logWhere()}`);
    LOG.fpsT = t; LOG.n = LOG.sum = LOG.worst = 0;
  }
  if (t - LOG.saveT > 5000) { LOG.saveT = t; logStore(); }
}

// ---------- 書き出し ----------
function logText() {
  const v = $('view');
  return [
    `Backrooms:REC ログ　v${VERSION}`,
    '制作：かるわか ・ AI（Claude Code）で作成 ・ 非公式ファンゲーム',
    `書き出し：${logDay()} ${logTime()}`,
    `ブラウザ：${navigator.userAgent}`,
    `画面：${innerWidth}×${innerHeight}（倍率 ${devicePixelRatio}）　描画 ${W}×${H}　表示 ${Math.round(v.getBoundingClientRect().width)}px　${IS_TOUCH ? 'タッチ' : 'マウス・キーボード'}`,
    `端末：CPU ${navigator.hardwareConcurrency || '?'} コア　メモリ ${navigator.deviceMemory || '?'} GB　音 ${actx ? actx.state : 'まだ'}`,
    `設定：${JSON.stringify(settings)}`,
    `今いる所：${logWhere()}　状態 ${state}`,
    '', `==== 今回（${LOG.day} から） ====`, ...LOG.lines,
    ...(LOG.prev.length ? ['', `==== 前回（${LOG.prev[0]} から） ====`, ...LOG.prev.slice(1)] : []), '',
  ].join('\r\n');
}
function logSave() {
  const d = new Date(), a = document.createElement('a'), url = URL.createObjectURL(new Blob(['\ufeff' + logText()], { type: 'text/plain;charset=utf-8' }));
  a.href = url; a.download = `backrooms-rec-log-${logDay(d).replace(/-/g, '')}-${logTime(d).replace(/:/g, '')}.txt`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast('ログを保存した。', 3);
}
async function logCopy() {
  const text = logText();
  try { await navigator.clipboard.writeText(text); toast('ログをコピーした。', 3); }
  catch (e) { toast('コピーできなかった。「ファイルに保存」を使ってください。', 4); }
}
function logClear() {
  LOG.lines = []; LOG.prev = []; LOG.last = ''; LOG.seen = {};
  try { localStorage.removeItem(LOG_KEY); } catch (e) { /* 消せなくても遊べる */ }
  logAdd('開始', `v${VERSION}（記録を消した）`);
}
addEventListener('keydown', e => { if (e.code === 'F8' && !e.repeat) { e.preventDefault(); logSave(); } });
