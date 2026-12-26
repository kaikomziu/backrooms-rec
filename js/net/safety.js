// ---------- 公開ワールドの通報と自動ミュート ----------
// ・サーバーに判定する人はいない。通報は、同じワールドにいる人へ送り合い、数がそろうと、全員の画面でその人をミュートする
//   数えるのは、1 分以上いる人からの通報だけ。5 人以上いれば 3 人、それより少なければ 2 人でそろう
// ・そろった本人は、この端末で 30 分、チャットと声を送れなくなる（入り直しても続く）
// ・通報が無くても、連投とひどい言葉のくり返しは 5 分ミュートする。連絡先・URL は隠す
// ・ミュートの一覧は OW.mute。自動で入れた分は SAFE.auto に、理由と終わる時刻を残す（本人が「やめる」と、もう自動では入れない）
const SAFE = { auto: new Map(), trust: new Set(), got: new Map(), sent: new Map(), pick: '' };
const SAFE_WHY = ['暴言・いやがらせ', '連投・うるさい音', '個人情報を聞く・書く', 'そのほかの迷惑'];
const SAFE_KEY = 'brrec-quiet';
const SAFE_INFO = [/(?:https?:\/\/|www\.)\S+/gi, /[\w.+-]+@[\w-]+\.[\w.]+/g, /\b[\w-]+\.(?:com|net|org|jp|gg|io|me|tv|app|dev|xyz|link|info|site)\b\S*/gi, /(?<!\d)0\d{1,4}[-\s]?\d{1,4}[-\s]?\d{3,4}(?!\d)/g, /〒?(?<!\d)\d{3}-\d{4}(?!\d)/g];
const SAFE_BAD = /死ね|氏ね|タヒね|殺す|殺して|ころすぞ|消えろ|きえろ|レイプ|fuck\w*|n[i1]gg\w+|faggot\w*|kill\s*(?:your\s?self|urself)|\bkys\b/gi;
// 文を調べて、連絡先とひどい言葉を隠す。全角の数字や英字でも見つける
function safeText(s) {
  const n = s.normalize('NFKC'); let t = n, info = false, bad = false;
  for (const r of SAFE_INFO) t = t.replace(r, () => { info = true; return '（連絡先は隠しました）'; });
  t = t.replace(SAFE_BAD, m => { bad = true; return '＊'.repeat(Math.min(4, m.length)); });
  return { t: info || bad ? t : s, info, bad };
}
function safeReset() { SAFE.auto.clear(); SAFE.trust.clear(); SAFE.got.clear(); SAFE.sent.clear(); }
function safeMute(id, why, min) {
  const p = MP.peers.get(id); if (!p || SAFE.trust.has(id) || OW.mute.has(id) && !SAFE.auto.has(id)) return;   // 自分で決めたミュートは、そのまま
  const old = SAFE.auto.get(id), until = min ? performance.now() + min * 6e4 : Infinity; if (old && old.until >= until) return;
  SAFE.auto.set(id, { why, until }); OW.mute.add(id); owLine(`${p.name} を自動でミュートした（${why}）。「みんなの居場所」で、やめられる。`);
}
// 届いたチャット。出す文を返す（出さないときは ''）
function safeChat(id, p, x) {
  const now = performance.now(), h = p.chats = (p.chats || []).filter(q => now - q.t < 40000), r = safeText(x); h.push({ x, t: now, bad: r.bad });
  if (h.filter(q => q.x === x).length >= 4 || h.filter(q => now - q.t < 20000).length >= 8) { safeMute(id, '連投', 5); if (OW.mute.has(id)) return ''; }
  if (r.bad && (p.badN = (p.badN || 0) + 1) >= 3) { p.badN = 0; safeMute(id, 'ひどい言葉', 5); if (OW.mute.has(id)) return ''; }
  return r.t;
}
// 自分が送れない残り時間（分）。0 なら送れる
function safeQuiet() { let t = 0; try { t = +localStorage.getItem(SAFE_KEY) || 0; } catch (e) { /* 読めなければ、制限なし */ } const m = Math.ceil((t - Date.now()) / 6e4); return m > 0 && m <= 30 ? m : 0; }
// 送る前に確かめる。送ってよければ true
function safeSend(x) {
  const q = safeQuiet(); if (q) { owLine(`通報が重なったため、あと ${q} 分、チャットを送れません。`); return false; }
  const r = safeText(x); if (r.info) { owLine('送りませんでした。連絡先や URL は、公開ワールドでは書けません。'); return false; }
  if (r.bad) { owLine('送りませんでした。人を傷つける言葉が入っています。'); return false; } return true;
}
// ---------- 通報 ----------
function safeReport(id, why) {
  const p = MP.peers.get(id); if (!p) return; SAFE.sent.set(id, why); SAFE.auto.delete(id); OW.mute.add(id);
  mpSend({ t: 'rep', id, w: why }); safeGot(MP.myId, id, why); owLine(`${p.name} を通報した。あなたの画面では、もうミュートしてある。`);
}
function safeGot(from, id, why) {
  if (from === id || !Number.isInteger(why) || !SAFE_WHY[why] || typeof id !== 'string' || id !== MP.myId && !MP.peers.has(id)) return;
  let n = 0; for (const m of SAFE.got.values()) if (m.has(from)) n++; const m = SAFE.got.get(id) || new Map(); if (n >= 4 && !m.has(from)) return;   // 1 人が通報できるのは、4 人まで
  m.set(from, why); SAFE.got.set(id, m); safeJudge(id);
}
function safeJudge(id) {
  const m = SAFE.got.get(id); if (!m) return; const now = performance.now(), need = mpCount() >= 5 ? 3 : 2;
  const by = [...m.keys()].filter(f => { if (f === MP.myId) return true; const p = MP.peers.get(f); return p && p.on && now - p.born > 60000; }); if (by.length < need) return;
  if (id !== MP.myId) return safeMute(id, `${by.length} 人からの通報`, 0);
  if (safeQuiet()) return; try { localStorage.setItem(SAFE_KEY, String(Date.now() + 30 * 6e4)); } catch (e) { return; }
  if (MP.micOn) mpToggleMic(); if (state === 'chat') mpChatClose(false); owLine('ほかの人からの通報が重なったため、30 分のあいだ、チャットと声を送れません。');
}
// あとから来た人にも、自分の通報を伝える
function safeHello(id) { for (const [t, w] of SAFE.sent) if (MP.peers.has(t) && t !== id) MP.mesh.sendTo(id, { t: 'rep', id: t, w }); }
// 0.5 秒ごと（owUpdate から）
function safeTick() {
  const now = performance.now(); for (const [id, a] of SAFE.auto) if (!MP.peers.has(id) || now > a.until) { SAFE.auto.delete(id); OW.mute.delete(id); }
  for (const id of SAFE.got.keys()) if (id !== MP.myId && !MP.peers.has(id)) SAFE.got.delete(id); else safeJudge(id);
}

// ---------- ポーズメニュー ----------
MENU_UP.report = 'who';
menus.who = () => {
  const p = MP.peers.get(OW.pick), back = { ic: '&#8617;', label: '戻る', act: menuBack }; if (!p) return [back]; const m = OW.mute.has(p.id), no = !p.seen || OW_ALONE.has(p.key), sent = SAFE.sent.has(p.id);
  return [{ ic: '&#9654;', label: '会いに行く', note: no ? 'いまは会えない所' : owWhere(p), disabled: no, act: () => owMeet(p.id) },
    { ic: '&#8856;', label: m ? 'ミュートをやめる' : 'ミュート', note: '声とチャット', act: () => { if (m) { OW.mute.delete(p.id); SAFE.auto.delete(p.id); SAFE.trust.add(p.id); } else { OW.mute.add(p.id); SAFE.trust.delete(p.id); } openMenu('who', 1); } },
    { ic: '!', label: '通報する', note: sent ? '通報ずみ' : '', disabled: sent, to: 'report' }, back];
};
menuHead.who = () => {
  const p = MP.peers.get(OW.pick), a = p && SAFE.auto.get(p.id); if (!p) return '<p class="s">この人は、もういません。</p>';
  return `<p>${owEsc(p.name)}</p><p class="s">いま ${owWhere(p)} にいます。${a ? `<br>自動でミュートしています（${a.why}）。` : ''}</p>`;
};
menus.report = () => [{ ic: '&#8617;', label: 'やめておく', act: menuBack }, ...SAFE_WHY.map((label, i) => ({ label, act: () => { safeReport(OW.pick, i); openMenu('who', 3); } }))];
menuHead.report = () => { const p = MP.peers.get(OW.pick); return `<p>${p ? owEsc(p.name) + ' を通報しますか？' : 'この人は、もういません。'}</p><p class="s">あなたの画面で、すぐにミュートします。同じワールドのほかの人からも通報が集まると、全員の画面でミュートになり、相手は 30 分、チャットと声を送れなくなります。通報したことは、相手には名前では伝わりません。</p>`; };
