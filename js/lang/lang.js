// ---------- 英語表示 ----------
// 元の文は日本語のまま書き、画面に出る直前に、辞書（js/lang/en-*.js）で置き換える。辞書は、英語を選んだときだけ読む
// ・ふつうの文は、画面の文字の変化を見張って自動で置き換わる（階層の側は、何もしなくてよい）
// ・1 文字ずつ出す会話と、毎フレーム比べる案内だけは、先に tr(文) を通す
// ・人が書いた文（チャット・名前）は置き換えない：translate="no" を付ける
// ・辞書に無い文は日本語のまま出る。足りない文は node tools/lang.mjs で分かる
// 辞書の書き方：'日本語': 'English'。文の途中に入る値は {0} {1}。<br> などのタグの所で分けた、文字だけのひとまとまりが 1 つの鍵
const LANG = { dict: new Map(), pats: [], heads: new Map(), memo: new Map(), nodes: new Map(), load: null, obs: null };
const JA = /[ぁ-んァ-ヶ一-龠々]/, langOn = () => settings.lang === 'en' && LANG.dict.size > 0;
const LANG_FILES = ['ui', 'a', 'c'];                                  // ui：画面まわり / a：The Hub・Level 0.1〜6。階層の訳を足したら、ここにも足す
function langAdd(o) {                                          // 辞書のファイルから呼ばれる
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const k in o) {
    LANG.dict.set(k, o[k]); if (!/\{\d+\}/.test(k)) { if (k.length > 1) { const h = k.slice(0, 2), l = LANG.heads.get(h); if (l) l.push(k); else LANG.heads.set(h, [k]); } continue; }
    const ids = []; const src = k.split(/(\{\d+\})/).map(p => /^\{\d+\}$/.test(p) ? (ids.push(p.slice(1, -1)), '([\\s\\S]*?)') : esc(p)).join('');
    LANG.pats.push({ re: new RegExp('^' + src + '$'), ids, en: o[k], w: k.replace(/\{\d+\}/g, '').length });
  }
}
function langReady() { LANG.pats.sort((a, b) => b.w - a.w); for (const l of LANG.heads.values()) l.sort((a, b) => b.length - a.length); LANG.memo.clear(); }
function trOne(s) {                                            // 1 つの文がそのまま、または {0} の形で辞書にあるか
  const hit = LANG.dict.get(s); if (hit !== undefined) return hit;
  for (const p of LANG.pats) { const m = p.w > 1 && s.match(p.re); if (m) return p.en.replace(/\{(\d+)\}/g, (_, n) => { const i = p.ids.indexOf(n); return i < 0 ? '' : JA.test(m[i + 1]) ? tr(m[i + 1]) : m[i + 1]; }).replace(/\.(\.\.\.(?=\w))/g, '. $1'); }
}
function trCore(s) {
  const one = trOne(s); if (one !== undefined) return one;
  if (s.includes('\n')) return s.split('\n').map(tr).join('\n');
  // つなげて作った文：知っている文を、前から長い順に当てはめる。無ければ、次の「。」か「）」までを {0} の形で探す
  let out = '', i = 0;
  while (i < s.length) {
    const l = LANG.heads.get(s.slice(i, i + 2)); let k = l && l.find(q => s.startsWith(q, i)), e = k && LANG.dict.get(k);
    if (!k) for (const c of ['。', '）']) { const j = s.indexOf(c, i) + 1; if (j && j - i < s.length && (e = trOne(s.slice(i, j))) !== undefined) { k = s.slice(i, j); break; } }
    if (k) { out += (/[\w.!?…,”"')\]]$/.test(out) && /^[\w“"'(\[….]/.test(e) ? ' ' : '') + e; i += k.length; } else out += s[i++];
  }
  return JA.test(out.replace(/かるわか/g, '')) ? s : out;                       // 訳せない所が残るなら、混ざった文にせず、元の文のまま出す
}
const TR_MARK = { '。': '. ', '、': ', ', '「': '“', '」': '”', '（': '(', '）': ')', '：': ': ', '　': '  ', '／': '/', '？': '?', '！': '!', '・': ' · ' };
function tr(text) {
  if (!langOn() || typeof text !== 'string' || !JA.test(text)) return text;
  const m = LANG.memo.get(text); if (m !== undefined) return m;
  const [, a, s, z] = text.match(/^(\s*)([\s\S]*?)(\s*)$/); let r = trCore(s); if (r !== s && !JA.test(r)) r = r.replace(/[。、「」（）：　／？！]/g, c => TR_MARK[c]).replace(/ +([.,])(?!\.)/g, '$1');
  r = (/^[.,](?!\.)/.test(r) ? '' : a) + r + z; if (LANG.memo.size > 4000) LANG.memo.clear(); LANG.memo.set(text, r); return r;
}
const TR_ATTR = ['placeholder', 'aria-label', 'title'], trSkip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || e.closest('[translate=no], script, style, textarea'); };
function trText(n) { const v = n.nodeValue; if (!JA.test(v) || trSkip(n)) return; const t = tr(v); if (t !== v) { LANG.nodes.set(n, [v, t]); n.nodeValue = t; } }
function trTree(n) {
  if (n.nodeType === 3) return trText(n); if (n.nodeType !== 1 || trSkip(n)) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (w.nextNode()) trText(w.currentNode);
  for (const e of [n, ...n.querySelectorAll('[placeholder],[aria-label],[title]')]) for (const a of TR_ATTR) { const v = e.getAttribute(a); if (v && JA.test(v)) { const t = tr(v); if (t !== v) { e.setAttribute(a, t); LANG.nodes.set(e, [...(LANG.nodes.get(e) || []), a, v]); } } }
}
function langLoad() {
  return LANG.load = LANG.load || Promise.all(LANG_FILES.map(f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `js/lang/en-${f}.js?v=${VERSION}`; s.onload = ok; s.onerror = () => no(new Error(f)); document.head.appendChild(s); }))).then(langReady)
    .catch(e => { console.warn('[lang]', e); LANG.load = null; throw e; });
}
async function langApply() {
  document.documentElement.lang = settings.lang;
  if (settings.lang === 'en') {
    try { await langLoad(); } catch (e) { settings.lang = 'ja'; toast('英語の文を読み込めませんでした。', 4); return; } if (settings.lang !== 'en') return;
    if (!LANG.obs) LANG.obs = new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') trText(m.target); else for (const n of m.addedNodes) trTree(n); } if (LANG.nodes.size > 3000) for (const n of LANG.nodes.keys()) if (!n.isConnected) LANG.nodes.delete(n); });
    LANG.obs.observe(document.body, { childList: true, characterData: true, subtree: true }); trTree(document.body);
  } else {
    if (LANG.obs) LANG.obs.disconnect();
    for (const [n, v] of LANG.nodes) { if (n.nodeType === 3) { if (n.nodeValue === v[1]) n.nodeValue = v[0]; } else for (let i = 0; i < v.length; i += 2) n.setAttribute(v[i], v[i + 1]); } LANG.nodes.clear();
  }
  if (menuOpen()) { const s = sel; openMenu(menuMode, s); }
}
if (settings.lang === 'en') addEventListener('load', langApply);
