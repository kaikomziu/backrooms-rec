// Backrooms:REC Wiki の画面。levels.js（文章）と maps/maps.js（地図）から組み立てる
const VER = new URL(document.currentScript.src).search;   // 地図の画像にも、このファイルと同じ ?v=番号 を付ける
(() => {
  const L = window.WIKI_LEVELS, MAPS = window.WIKI_MAPS, main = document.getElementById('main'), by = new Map(L.map(l => [l.id, l]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CAT = { num: '番号の階層', eta: 'η の階層', etc: 'そのほか' }, SAFE = { safe: '安全', care: '注意', danger: '終わりの危険あり' };
  const KIND = { spawn: '着く所', exit: '出口', key: '大事な物・場所', danger: '危険' };
  const full = l => l.name === l.no ? l.no : `${l.no} ${l.name}`;   // The Hub などは、番号の欄と名前が同じ
  const mapsOf = id => Object.entries(MAPS).filter(([, m]) => m.lv === id), link = l => `<a href="#${l.id}">${esc(l.no)}</a>`, badge = l => `<span class="safe s-${l.safe}">${SAFE[l.safe]}</span>`;
  // 入口は、ほかの階層の出口から作る（同じ所からの行き方は 1 つにまとめる）
  const waysIn = l => L.flatMap(f => f.out.filter(o => o.to === l.id).map(o => ({ from: f, how: o.how, rare: o.rare })));
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 保存できない環境 */ } } };
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/イータ|えーた|eta/g, 'η').replace(/れべる|レベル/g, 'level').replace(/[\s　]/g, '');
  let cat = 'all', word = '';

  // ---- 一覧 ----
  function listHtml() {
    const w = norm(word), num = /^-?[\d.]+η?$/.test(w), hit = L.filter(l => (cat === 'all' || l.cat === cat) && (!w || (num ? norm(l.no).replace(/^.*level/, '').replace(/^zh/, '').startsWith(w) : norm(l.no + l.name + l.ja + l.sum).includes(w))));
    if (!hit.length) return '<p>当てはまる階層がありません。番号か、名前の一部で探してください。まだ作られていない階層は載っていません。</p>';
    return Object.keys(CAT).map(c => { const a = hit.filter(l => l.cat === c); return a.length ? `<h2>${CAT[c]}</h2><ul class="list">${a.map(l => `<li><a href="#${l.id}"><img src="maps/${mapsOf(l.id)[0][0]}.webp${VER}" alt="" width="76" height="76" loading="lazy"><span><b>${esc(l.no)}</b>${l.name === l.no ? '' : `<span class="nm">${esc(l.name)}</span>`}${badge(l)}</span></a></li>`).join('')}</ul>` : ''; }).join('');
  }
  function home() {
    main.innerHTML = `<h1>階層の記録</h1><p>Backrooms:REC に出てくる ${L.length} の階層の、見下ろしマップ・入口・出口・特性・解き方です。解き方は折りたたんであります。</p>
      <div class="find"><input type="search" id="q" placeholder="番号や名前で探す（例：37、Hotel、420η）" aria-label="階層を探す" value="${esc(word)}"><div class="chips" role="group" aria-label="分類">${[['all', 'すべて'], ...Object.entries(CAT)].map(([k, t]) => `<button data-c="${k}" aria-pressed="${cat === k}">${t}</button>`).join('')}</div></div><div id="out" aria-live="polite">${listHtml()}</div>`;
    const out = main.querySelector('#out'); main.querySelector('#q').oninput = e => { word = e.target.value; out.innerHTML = listHtml(); };
    for (const b of main.querySelectorAll('[data-c]')) b.onclick = () => { cat = b.dataset.c; for (const q of main.querySelectorAll('[data-c]')) q.setAttribute('aria-pressed', q === b); out.innerHTML = listHtml(); };
  }

  // ---- 地図 ----
  function mapHtml(id, m) {
    let last = ''; const n = m.items.map((q, i) => (last === q.k ? '' : (last = q.k, `<li class="hd">${KIND[q.k]}</li>`)) + `<li><button data-i="${i}" aria-pressed="false"><span class="pin k-${q.k}">${i + 1}</span><span>${esc(q.t)}</span></button></li>`).join('');
    return `<h3>${esc(m.t)}</h3><div class="map"><div><div class="tools"><button data-big aria-pressed="false">大きく見る</button></div><div class="sheet" tabindex="0" role="region" aria-label="${esc(m.t)}の地図"><div class="in" style="max-width:${Math.round(m.w / m.h * 78)}vh"><img src="maps/${id}.webp${VER}" width="${m.w}" height="${m.h}" alt="${esc(m.t)}を真上から見た地図" loading="lazy">${m.items.map((q, i) => q.p.map(p => `<span class="pin k-${q.k}" data-p="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-hidden="true">${i + 1}</span>`).join('')).join('')}</div></div></div>
      <div><ul class="legend">${n}</ul></div></div><p class="dim fix">${esc(m.fix)}</p>`;
  }
  function mapWire(root) {
    const s = root.querySelector('.sheet'), big = root.querySelector('[data-big]'); let on = null;
    big.onclick = () => { const v = s.classList.toggle('big'); big.setAttribute('aria-pressed', v); big.textContent = v ? '元の大きさに戻す' : '大きく見る'; };
    for (const b of root.querySelectorAll('.legend button')) b.onclick = () => {
      on = on === b.dataset.i ? null : b.dataset.i; s.classList.toggle('pick', on !== null);
      for (const q of root.querySelectorAll('.legend button')) q.setAttribute('aria-pressed', q.dataset.i === on);
      for (const p of s.querySelectorAll('.pin')) p.classList.toggle('on', p.dataset.p === on);
    };
  }

  // ---- 階層のページ ----
  function page(l) {
    const ms = mapsOf(l.id), ins = waysIn(l), made = l.out.filter(o => by.has(o.to)), not = l.out.filter(o => !by.has(o.to)), rare = o => o.rare ? '<span class="tag">まれ・条件つき</span>' : '', i = L.indexOf(l), a = L[i - 1], b = L[i + 1];
    const notHtml = `<ul class="ways">${not.map(o => `<li><span class="t n">${esc(o.to.none)}<span class="tag">未作成</span></span><span>${esc(o.how)}</span></li>`).join('')}</ul>`;
    main.innerHTML = `${l.name === l.no ? '' : `<p class="no">${esc(l.no)}</p>`}<div class="top"><h1>${esc(l.name)}</h1>${badge(l)}</div><p class="lead">${esc(l.sum)}</p>${(window.WIKI_PHOTOS || []).includes(l.id) ? `<figure class="photo"><img src="photos/${l.id}.jpg${VER}" width="640" height="400" alt="${esc(l.no)}のゲーム画面" loading="lazy"><figcaption class="dim">実際のゲーム画面</figcaption></figure>` : ''}
      <h2>見下ろしマップ</h2><p class="dim">実際のゲームの地図生成から書き出した、例の一枚です。凡例を押すと、その場所だけが目立ちます。</p>${ms.map(([id, m]) => `<section data-map>${mapHtml(id, m)}</section>`).join('')}
      <h2>入口</h2>${l.noIn ? `<p>${esc(l.noIn)}ふつうに遊んでいる間は、まだ行けません。</p>` : ''}${l.id === 'level0' ? '<p>ゲームを始めると、最初に着く階層です。ほかの階層からも来られます。</p>' : ''}${ins.length ? `<ul class="ways">${ins.map(w => `<li><span class="t">${link(w.from)}${rare(w)}</span><span>${esc(w.how)}</span></li>`).join('')}</ul>` : ''}
      <h2>出口</h2>${made.length ? `<ul class="ways">${made.map(o => `<li><span class="t">${link(by.get(o.to))}${rare(o)}</span><span>${esc(o.how)}</span></li>`).join('')}</ul>` : `<p>${l.out.length ? '今のところ、作成済みの階層へ行ける出口はありません。' : 'この階層に、出口はありません。'}</p>`}
      ${not.length > 8 ? `<details><summary>行き先の階層ができたら現れる出口（${not.length}）</summary><p class="dim">今はゲームに出てきません。</p>${notHtml}</details>` : not.length ? `<h3>行き先の階層ができたら現れる出口</h3><p class="dim">今はゲームに出てきません。</p>${notHtml}` : ''}
      ${l.trains ? `<h3>電車</h3><div class="scroll"><table><thead><tr><th>列車</th><th>番線と時間</th><th>行き先（作成済みの階層）</th></tr></thead><tbody>${l.trains.map(t => `<tr><td>${esc(t[0])}</td><td>${esc(t[1])}</td><td>${t[2].map(d => link(by.get(d))).join('、')}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <h2>特性</h2><dl>${l.traits.map(t => `<dt>${esc(t[0])}</dt><dd>${esc(t[1])}</dd>`).join('')}</dl>
      <h2>解き方</h2><details data-solve ${store.get('brrecWikiOpen') === '1' ? 'open' : ''}><summary>解き方を見る（ネタバレ）</summary><ol>${l.solve.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details><label class="dim"><input type="checkbox" id="keep" ${store.get('brrecWikiOpen') === '1' ? 'checked' : ''}> どの階層でも、解き方を最初から開いておく</label>
      <h2>拾える物・コツ</h2><ul class="tips">${l.tips.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <nav class="pager" aria-label="前後の階層"><span>${a ? `前：${link(a)}` : ''}</span><span>${b ? `次：${link(b)}` : ''}</span></nav>`;
    for (const s of main.querySelectorAll('[data-map]')) mapWire(s);
    main.querySelector('#keep').onchange = e => { store.set('brrecWikiOpen', e.target.checked ? '1' : '0'); main.querySelector('[data-solve]').open = e.target.checked; };
  }

  // ---- つながりの図（輪） ----
  function links() {
    const C = 500, R = 330, n = L.length, at = i => { const t = i / n * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(t) * R, C + Math.sin(t) * R, t]; }, E = [], seen = new Set();
    for (const l of L) for (const o of l.out) if (by.has(o.to) && o.to !== l.id && !seen.has(l.id + '>' + o.to)) { seen.add(l.id + '>' + o.to); E.push([l.id, o.to]); }
    const ix = new Map(L.map((l, i) => [l.id, i])), sh = l => l.no.replace(/^Level /, '').replace('14 (OLD)', '14 OLD').replace('The Manila Room', 'Manila');
    main.innerHTML = `<h1>階層のつながり</h1><p>作成済みの階層どうしを結んだ図です。番号を選ぶと、<span class="cO">緑で「行ける階層」</span>、<span class="cI">青で「来られる階層」</span>が光ります。</p>
      <div class="wheel"><svg viewBox="80 80 840 840" role="group" aria-label="階層のつながりの図">${E.map(([a, b]) => { const p = at(ix.get(a)), q = at(ix.get(b)); return `<path data-a="${a}" data-b="${b}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}Q${C} ${C} ${q[0].toFixed(1)} ${q[1].toFixed(1)}"/>`; }).join('')}
      ${L.map((l, i) => { const [x, y, t] = at(i), left = Math.cos(t) < -.001, d = t * 180 / Math.PI + (left ? 180 : 0); return `<g role="button" tabindex="0" data-n="${l.id}" aria-label="${esc(full(l))}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><text transform="translate(${(C + Math.cos(t) * (R + 13)).toFixed(1)} ${(C + Math.sin(t) * (R + 13)).toFixed(1)}) rotate(${d.toFixed(1)})" text-anchor="${left ? 'end' : 'start'}" dy=".35em">${esc(sh(l))}</text></g>`; }).join('')}</svg></div>
      <div id="sel" aria-live="polite"><p class="dim">階層を選ぶと、ここに行き先が出ます。</p></div>
      <h2>全階層の行き先</h2><div class="scroll"><table><thead><tr><th>階層</th><th>行ける階層</th><th>これから現れる出口</th></tr></thead><tbody>${L.map(l => `<tr><td>${link(l)}${l.name === l.no ? '' : '<br>' + esc(l.name)}</td><td>${[...new Set(l.out.map(o => o.to).filter(t => by.has(t)))].map(t => link(by.get(t))).join('、') || 'なし'}</td><td>${l.out.filter(o => !by.has(o.to)).length || '―'}</td></tr>`).join('')}</tbody></table></div>`;
    const W = main.querySelector('.wheel'), sel = main.querySelector('#sel');
    const pick = id => {
      W.classList.add('pick'); const near = new Set(); for (const p of W.querySelectorAll('path')) { const o = p.dataset.a === id, i = p.dataset.b === id; p.classList.toggle('o', o); p.classList.toggle('i', i && !o); if (o) near.add(p.dataset.b); if (i) near.add(p.dataset.a); }
      for (const g of W.querySelectorAll('g[data-n]')) { g.classList.toggle('on', near.has(g.dataset.n)); g.classList.toggle('me', g.dataset.n === id); }
      const l = by.get(id), to = E.filter(e => e[0] === id).map(e => link(by.get(e[1]))), fr = E.filter(e => e[1] === id).map(e => link(by.get(e[0])));
      sel.innerHTML = `<h3>${link(l)}${l.name === l.no ? '' : '　' + esc(l.name)}</h3><p><span class="cO">行ける階層：</span>${to.join('、') || 'なし'}</p><p><span class="cI">来られる階層：</span>${fr.join('、') || 'なし'}</p>`;
    };
    for (const g of W.querySelectorAll('g[data-n]')) { g.onclick = () => pick(g.dataset.n); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.n); } }; }
  }

  // ---- 遊び方 ----
  function guide() {
    main.innerHTML = `<h1>遊び方</h1><p>どの階層でも使う操作と、知っておくとよい決まりです。</p>
      <h2>操作</h2><div class="scroll"><table><thead><tr><th></th><th>パソコン</th><th>スマホ</th></tr></thead><tbody>${[['移動', 'WASD ／ ↑↓', '画面の左に触れてスティック'], ['視点', 'マウス ／ ←→', '画面の右をドラッグ'], ['走る', 'Shift', 'スティックを端まで倒す'], ['調べる', 'E', '「調べる」ボタン'], ['ライト', 'F', '「ライト」ボタン'], ['一時停止', 'Esc', '上の「❚❚」']].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h2>決まり</h2><dl><dt>ライトの電池</dt><dd>点けたままだと、約 2 分半でなくなる。拾った電池や、コンセントで戻せる。</dd><dt>鞄</dt><dd>水と食べ物は、階層をまたいで持っていける。</dd><dt>続きから</dt><dd>タイトルの REWIND で、最後にいた階層から続けられる。</dd><dt>変わる地図</dt><dd>多くの階層は、来るたびに形が変わる。この Wiki の地図は例なので、並びではなく、目印の種類と行き方を参考にする。</dd></dl>
      <h2>印の意味</h2><ul class="legend">${Object.entries(KIND).map(([k, t]) => `<li><span class="pin k-${k}" style="display:inline-block;margin-right:8px">1</span>${t}</li>`).join('')}</ul>
      <h2>危険の目安</h2><dl><dt><span class="safe s-safe">安全</span></dt><dd>その階層の中では、ふつう終わりにならない。</dd><dt><span class="safe s-care">注意</span></dt><dd>困ることや、特別な条件での終わりがある。</dd><dt><span class="safe s-danger">終わりの危険あり</span></dt><dd>放っておいたり、近づいたりすると終わりになるものがある。</dd></dl>`;
  }

  function route(first) {
    const h = decodeURIComponent(location.hash.slice(1)); if (h === 'main') return;
    const l = by.get(h); if (l) page(l); else if (h === 'links') links(); else if (h === 'guide') guide(); else home();
    document.title = (l ? `${full(l)}｜` : h === 'links' ? 'つながり｜' : h === 'guide' ? '遊び方｜' : '') + 'Backrooms:REC Wiki';
    if (first !== true) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', route); route(true);
})();
