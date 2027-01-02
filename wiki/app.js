// Backrooms:REC Wiki の画面。levels.js（文章）・maps/maps.js（地図）・photos/photos.js（写真の一覧）から組み立てる
const VER = new URL(document.currentScript.src).search;   // 画像にも、このファイルと同じ ?v=番号 を付ける
(() => {
  const MAPS = window.WIKI_MAPS, PHOTOS = new Set(window.WIKI_PHOTOS || []), main = document.getElementById('main'), find = document.getElementById('q');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CAT = { num: '番号の階層', eta: 'η の階層', etc: 'そのほかの階層' }, SAFE = { safe: '安全', care: '注意', danger: '危険' };
  const KIND = { spawn: '着く所', exit: '出口', key: '大事な物・場所', danger: '危険' };
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 保存できない環境 */ } } };

  // ---- 並べ方：levels.js は足した順なので、ここで分類と番号の順にそろえる ----
  const RANGE = ['0 〜 0.99', '1 〜 9', '10 〜 99', '100 〜 999', '1000 以上', 'マイナス', '名前・記号'];
  const numOf = l => { const m = /^Level (-?[\d.]+)/.exec(l.no); return m ? parseFloat(m[1]) : NaN; };
  const catOf = l => l.cat === 'etc' ? 'etc' : /η/.test(l.no) ? 'eta' : 'num';
  const rangeOf = l => { const n = numOf(l); return isNaN(n) ? 6 : /^Level -/.test(l.no) ? 5 : n < 1 ? 0 : n < 10 ? 1 : n < 100 ? 2 : n < 1000 ? 3 : 4; };
  const L = window.WIKI_LEVELS.map((l, i) => ({ ...l, i, cat: catOf(l), range: rangeOf(l), n: numOf(l) }));
  const ORDER = Object.keys(CAT);
  L.sort((a, b) => ORDER.indexOf(a.cat) - ORDER.indexOf(b.cat) || a.range - b.range || (a.range === 5 ? b.n - a.n : a.n - b.n) || a.i - b.i);
  const by = new Map(L.map(l => [l.id, l])), byNo = new Map(L.map(l => [l.no, l]));
  for (const l of L) if (l.no !== l.name && l.no.endsWith(' ' + l.name)) l.no = l.no.slice(0, -l.name.length - 1);   // 番号の欄に名前まで入っているものは、番号だけにする
  // もう作った階層が「未作成」に残っていたら外す
  for (const l of L) l.out = l.out.flatMap(o => {
    if (!o.to.none) return [o];
    const rest = o.to.none.split('・').filter(s => { const d = byNo.get('Level ' + s.replace(/^Level /, '')); return !d || !l.out.some(x => x.to === d.id); });
    return rest.length ? [{ ...o, to: { none: rest.map((s, i) => i || /^Level|^The/.test(s) ? s : 'Level ' + s).join('・') } }] : [];
  });
  const made = l => l.out.filter(o => by.has(o.to)), notYet = l => l.out.filter(o => !by.has(o.to));
  const INS = new Map(L.map(l => [l.id, []])); for (const f of L) for (const o of made(f)) INS.get(o.to).push({ from: f, how: o.how, rare: o.rare });   // 入口は、ほかの階層の出口から作る

  // ---- 部品 ----
  const same = l => l.name === l.no, full = l => same(l) ? l.no : `${l.no} ${l.name}`;   // The Hub などは、番号の欄と名前が同じ
  const mapsOf = id => Object.entries(MAPS).filter(([, m]) => m.lv === id);
  const badge = l => `<span class="safe s-${SAFE[l.safe] ? l.safe : 'care'}">${SAFE[l.safe] || SAFE.care}</span>`;
  const chip = l => `<a class="lv" href="#${l.id}"><b>${esc(l.no)}</b>${same(l) ? '' : `<span>${esc(l.name)}</span>`}</a>`;
  const thumb = l => PHOTOS.has(l.id) ? `photos/${l.id}.jpg${VER}` : `maps/${mapsOf(l.id)[0]?.[0]}.webp${VER}`;
  const rareTag = '<span class="tag">まれ・条件つき</span>';
  // 文章の中の階層名を、その階層へのリンクにする（長い名前から順に当てる）
  const NOS = [...byNo.keys()].filter(s => /^Level|^The /.test(s)).sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RE = new RegExp(`(?:${NOS.join('|')})(?![\\d.]*[\\dη])`, 'g');
  const text = (s, me) => { let out = '', at = 0; for (const m of String(s).matchAll(RE)) { const l = byNo.get(m[0]); out += esc(s.slice(at, m.index)) + (l.id === me ? esc(m[0]) : `<a href="#${l.id}">${esc(m[0])}</a>`); at = m.index + m[0].length; } return out + esc(s.slice(at)); };
  // 地図の凡例は「L494η」「6.1η」のような略し方が混ざっているので「Level 494η」にそろえる
  const tidy = s => s.replace(/(^|[・、]|(?<!Level)\s)L?(-?\d[\d.]*η?)(?=$|[・、（(\s])/g, (a, p, n) => byNo.has('Level ' + n) ? `${p}Level ${n}` : a);
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/イータ|えーた|eta/g, 'η').replace(/れべる|レベル/g, 'level').replace(/[\s　]/g, '');

  // ---- 一覧 ----
  let cat = 'all', safe = 'all', view = store.get('brrecWikiView') === 'text' ? 'text' : 'photo';
  const shown = () => { const w = norm(find.value), num = /^-?[\d.]+η?$/.test(w);
    return L.filter(l => (cat === 'all' || l.cat === cat) && (safe === 'all' || l.safe === safe) && (!w || (num ? norm(l.no).replace(/^.*level/, '').replace(/^zh/, '').startsWith(w) : norm(l.no + l.name + l.ja + l.sum).includes(w)))); };
  const card = l => `<li><a href="#${l.id}">${view === 'photo' ? `<img src="${thumb(l)}" alt="" width="640" height="400" loading="lazy">` : ''}<span class="cap"><b>${esc(l.no)}</b>${badge(l)}${same(l) ? '' : `<span class="nm">${esc(l.name)}</span>`}</span></a></li>`;
  function listHtml() {
    const hit = shown(); if (!hit.length) return '<p class="empty">当てはまる階層がありません。番号か、名前の一部で探してください。まだ作られていない階層は載っていません。</p>';
    const secs = ORDER.map(c => [c, hit.filter(l => l.cat === c)]).filter(s => s[1].length);
    const group = (c, ls) => RANGE.map((t, r) => [t, r, ls.filter(l => l.range === r)]).filter(g => g[2].length);
    const jump = hit.length > 40 ? `<nav class="jump" aria-label="番号の範囲へ移動">${secs.filter(s => s[0] !== 'etc').map(([c, ls]) => `<p><span>${CAT[c]}</span>${group(c, ls).map(g => `<button data-to="${c}${g[1]}">${g[0]}</button>`).join('')}</p>`).join('')}</nav>` : '';
    return `<p class="count">${hit.length === L.length ? `全 ${L.length} 階層` : `${hit.length} 階層が見つかりました`}</p>${jump}` + secs.map(([c, ls]) => `<section><h2>${CAT[c]}<small>${ls.length}</small></h2>${c === 'etc' ? `<ul class="list ${view}">${ls.map(card).join('')}</ul>` : group(c, ls).map(([t, r, g]) => `<h3 id="g-${c}${r}">${t}</h3><ul class="list ${view}">${g.map(card).join('')}</ul>`).join('')}</section>`).join('');
  }
  function home() {
    const set = (name, now, items) => `<div class="chips" role="group" aria-label="${name}"><span>${name}</span>${items.map(([k, t]) => `<button data-set="${name}" data-v="${k}" aria-pressed="${now === k}">${t}</button>`).join('')}</div>`;
    main.innerHTML = `<h1>階層一覧</h1><p class="lead">見下ろしマップ・入口・出口・特性・解き方を、階層ごとにまとめています。</p>
      <div class="filter">${set('分類', cat, [['all', 'すべて'], ['num', '番号'], ['eta', 'η'], ['etc', 'そのほか']])}${set('危険度', safe, [['all', 'すべて'], ...Object.entries(SAFE)])}${set('表示', view, [['photo', '写真'], ['text', '文字だけ']])}</div><div id="out" aria-live="polite">${listHtml()}</div>`;
    for (const b of main.querySelectorAll('[data-set]')) b.onclick = () => {
      const k = b.dataset.set, v = b.dataset.v; if (k === '分類') cat = v; else if (k === '危険度') safe = v; else { view = v; store.set('brrecWikiView', v); }
      for (const q of main.querySelectorAll(`[data-set="${k}"]`)) q.setAttribute('aria-pressed', q === b); main.querySelector('#out').innerHTML = listHtml();
    };
    main.querySelector('#out').onclick = e => { const b = e.target.closest('[data-to]'); if (b) document.getElementById('g-' + b.dataset.to).scrollIntoView(); };
  }

  // ---- 地図 ----
  function mapHtml(id, m, me) {
    let last = ''; const row = (q, i) => {
      const cut = q.t.lastIndexOf('→'), to = cut < 0 ? '' : text(tidy(q.t.slice(cut + 1).trim()), me), go = to.includes('<a '), head = last === q.k ? '' : `<li class="hd">${KIND[q.k] || ''}</li>`; last = q.k;
      return `${head}<li><button data-i="${i}" aria-pressed="false"><span class="pin k-${q.k}">${i + 1}</span><span>${esc(go ? q.t.slice(0, cut).trim() : q.t)}</span></button>${go ? `<span class="go">${to}</span>` : ''}</li>`;
    };
    return `<div class="map"><div class="left"><div class="sheet" tabindex="0" role="region" aria-label="${esc(m.t)}の地図"><div class="in" style="max-width:${Math.round(m.w / m.h * 64)}vh"><img src="maps/${id}.webp${VER}" width="${m.w}" height="${m.h}" alt="${esc(m.t)}を真上から見た地図" loading="lazy">${m.items.map((q, i) => q.p.map(p => `<span class="pin k-${q.k}" data-p="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-hidden="true">${i + 1}</span>`).join('')).join('')}</div></div><button class="zoom" data-big aria-pressed="false">大きく見る</button></div>
      <ul class="legend">${m.items.map(row).join('')}</ul></div><p class="dim">${esc(m.t)}。${esc(m.fix)}</p>`;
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
  const MORE = 8;   // 入口・出口は、この行数を超えたら折りたたむ
  const rows = (list, unit) => { const li = list.map((r, i) => `<li${i >= MORE + 2 && list.length > MORE + 2 ? ' class="over"' : ''}><div class="who">${r[0]}</div><div class="how">${r[1]}</div></li>`).join(''), n = list.length - MORE - 2; return `<ul class="ways">${li}</ul>${n > 0 ? `<button class="more" data-more>残り ${n} ${unit}を表示</button>` : ''}`; };
  const group = (list, key) => { const m = new Map(); for (const o of list) { const k = key(o); m.has(k) ? m.get(k).push(o) : m.set(k, [o]); } return [...m.values()]; };
  function page(l) {
    const ms = mapsOf(l.id), ok = made(l), not = notYet(l), ins = INS.get(l.id), i = L.indexOf(l), a = L[i - 1], b = L[i + 1], open = store.get('brrecWikiOpen') === '1';
    // 同じ行き方で着くところが分かれる出口と、同じ階層からの入口は、1 行にまとめる
    const pos = o => L.indexOf(by.get(o.to)); ok.sort((x, y) => !!x.rare - !!y.rare || pos(x) - pos(y));   // ふつうの出口を先に、番号の順
    const outs = group(ok, o => o.how + !!o.rare).map(g => [[...new Set(g.map(o => o.to))].map(t => chip(by.get(t))).join(''), `${text(g[0].how, l.id)}${g[0].rare ? rareTag : ''}`]);
    const inRows = group(ins, w => w.from.id).sort((x, y) => L.indexOf(x[0].from) - L.indexOf(y[0].from)).map(g => [chip(g[0].from), g.map(w => `<p>${text(w.how, l.id)}${w.rare ? rareTag : ''}</p>`).join('')]);
    const tab = t => [full(l), l.no, l.name].reduce((r, n) => r.startsWith(n) ? r.slice(n.length) : r, t).trim().replace(/^（(.*)）$/, '$1') || t;   // 切り替えボタンでは、階層の名前を省く
    const tips = l.tips.filter(s => s !== '記事をもとに、遊べる形にしている。'), first = l.id === 'level0';
    const secs = [
      ['map', '地図', `${ms.length > 1 ? `<div class="tabs" role="group" aria-label="地図の切り替え">${ms.map(([, m], k) => `<button data-tab="${k}" aria-pressed="${!k}">${esc(tab(m.t))}</button>`).join('')}</div>` : ''}${ms.map(([id, m], k) => `<div data-map${k ? ' hidden' : ''}>${mapHtml(id, m, l.id)}</div>`).join('')}`],
      ['in', '入口', `${first ? '<p>ゲームを始めると、最初に着く階層です。ほかの階層からも来られます。</p>' : ''}${l.noIn ? `<p>${esc(l.noIn)}ふつうに遊んでいる間は、まだ行けません。</p>` : ''}${ins.length ? rows(inRows, '階層') : ''}`, inRows.length],
      ['out', '出口', `${ok.length ? rows(outs, '件') : `<p>${not.length ? '今のところ、作成済みの階層へ行ける出口はありません。' : 'この階層に、出口はありません。'}</p>`}${l.trains ? `<h3>電車</h3><div class="scroll"><table><thead><tr><th>列車</th><th>番線と時間</th><th>行き先（作成済みの階層）</th></tr></thead><tbody>${l.trains.map(t => `<tr><td>${esc(t[0])}</td><td>${esc(t[1])}</td><td>${t[2].map(d => `<a href="#${d}">${esc(by.get(d).no)}</a>`).join('、')}</td></tr>`).join('')}</tbody></table></div>` : ''}${not.length ? `<details class="not"><summary>行き先がまだ作られていない出口（${not.length}）</summary><p class="dim">行き先の階層ができるまで、ゲームには出てきません。</p><ul>${not.map(o => `<li><b>${esc(o.to.none)}</b>${esc(o.how)}</li>`).join('')}</ul></details>` : ''}`, outs.length],
      ['traits', '特性', `<dl>${l.traits.map(t => `<div><dt>${esc(t[0])}</dt><dd>${text(t[1], l.id)}</dd></div>`).join('')}</dl>`],
      ['solve', '解き方', `<details data-solve ${open ? 'open' : ''}><summary>解き方を見る（ネタバレ）</summary><ol>${l.solve.map(s => `<li>${text(s, l.id)}</li>`).join('')}</ol></details><label class="dim"><input type="checkbox" id="keep" ${open ? 'checked' : ''}> どの階層でも、最初から開いておく</label>`],
      ...(tips.length ? [['tips', '物・コツ', `<ul class="tips">${tips.map(s => `<li>${text(s, l.id)}</li>`).join('')}</ul>`]] : []),
    ];
    main.innerHTML = `<div class="hero"><img src="${thumb(l)}" width="640" height="400" alt="${esc(l.no)}の${PHOTOS.has(l.id) ? 'ゲーム画面' : '地図'}"><div><p class="crumb"><a href="#">階層一覧</a> ／ ${CAT[l.cat]}</p>${same(l) ? '' : `<p class="no">${esc(l.no)}</p>`}<h1>${esc(l.name)}</h1>${badge(l)}<p class="sum">${esc(l.sum)}</p>${first || !ins.length ? '' : `<a class="btn" href="#links/level0/${l.id}">Level 0 からの行き方</a>`}</div></div>
      <nav class="secs" aria-label="このページの中">${secs.map(s => `<button data-sec="${s[0]}">${s[1]}${s[3] ? `<small>${s[3]}</small>` : ''}</button>`).join('')}</nav>
      ${secs.map(s => `<section id="s-${s[0]}"><h2>${s[1]}${s[3] ? `<small>${s[3]}</small>` : ''}</h2>${s[2]}</section>`).join('')}
      <nav class="pager" aria-label="前後の階層"><div>${a ? `<small>前の階層</small>${chip(a)}` : ''}</div><div>${b ? `<small>次の階層</small>${chip(b)}` : ''}</div></nav>`;
    const all = s => main.querySelectorAll(s), maps = all('[data-map]'); maps.forEach(mapWire);
    for (const t of all('[data-tab]')) t.onclick = () => { for (const q of all('[data-tab]')) q.setAttribute('aria-pressed', q === t); maps.forEach((m, k) => { m.hidden = k !== +t.dataset.tab; }); };
    for (const t of all('[data-sec]')) t.onclick = () => document.getElementById('s-' + t.dataset.sec).scrollIntoView();
    for (const t of all('[data-more]')) t.onclick = () => { t.previousElementSibling.classList.add('all'); t.remove(); };
    main.querySelector('#keep').onchange = e => { store.set('brrecWikiOpen', e.target.checked ? '1' : '0'); main.querySelector('[data-solve]').open = e.target.checked; };
  }

  // ---- 行き方を調べる ----
  // まれな出口や、身を危険にさらす出口は、ほかに道があれば避ける
  const cost = o => 1 + (o.rare || /まれ|約 ?\d%/.test(o.how) ? 1.5 : 0) + (/命を絶|飛び降り|首を|死/.test(o.how) ? 3 : 0);
  function pathTo(from, to) {
    const d = new Map([[from, 0]]), prev = new Map(), done = new Set();
    for (;;) {
      let u = null; for (const [k, v] of d) if (!done.has(k) && (u === null || v < d.get(u))) u = k;
      if (u === null) return null; if (u === to) break; done.add(u);
      for (const o of made(by.get(u))) { const c = d.get(u) + cost(o); if (!(d.get(o.to) <= c)) { d.set(o.to, c); prev.set(o.to, [u, o]); } }
    }
    const steps = []; for (let k = to; k !== from; k = prev.get(k)[0]) steps.unshift([prev.get(k)[0], prev.get(k)[1]]); return steps;
  }
  function links(from, to) {
    const opts = now => ORDER.map(c => `<optgroup label="${CAT[c]}">${L.filter(l => l.cat === c).map(l => `<option value="${l.id}"${l.id === now ? ' selected' : ''}>${esc(full(l))}</option>`).join('')}</optgroup>`).join('');
    from = by.has(from) ? from : 'level0'; to = by.has(to) ? to : '';
    const stop = (id, how) => { const l = by.get(id); return `<li><a href="#${id}"><img src="${thumb(l)}" alt="" width="640" height="400"><span><b>${esc(l.no)}</b>${same(l) ? '' : `<span class="nm">${esc(l.name)}</span>`}${badge(l)}</span></a>${how ? `<p>${esc(how.how)}${how.rare ? rareTag : ''}</p>` : ''}</li>`; };
    let res = '<p class="dim">行きたい階層を選ぶと、途中で通る階層と、それぞれの出口が出ます。</p>';
    if (to && to === from) res = '<p>出発と行き先が同じ階層です。</p>';
    else if (to) { const p = pathTo(from, to); res = p ? `<p class="count">${p.length} 回の移動で着きます</p><ol class="route">${p.map(s => stop(s[0], s[1])).join('')}${stop(to)}</ol>` : `<p>${esc(by.get(from).no)} から ${esc(by.get(to).no)} へ行ける道は、今のところありません。</p>`; }
    main.innerHTML = `<h1>行き方を調べる</h1><p class="lead">出発する階層と行きたい階層を選ぶと、いちばん近い道順を出します。</p>
      <div class="trip"><label>出発<select id="from">${opts(from)}</select></label><button id="swap" aria-label="出発と行き先を入れ替える">⇄</button><label>行き先<select id="to"><option value="">選んでください</option>${opts(to)}</select></label></div><div aria-live="polite">${res}</div>
      <p class="dim">まれにしか開かない出口は、ほかに道があれば避けています。出口の場所は来るたびに変わる階層が多いので、くわしくは各階層のページを見てください。</p>
      <details class="table"><summary>全階層の行き先の表</summary><div class="scroll"><table><thead><tr><th>階層</th><th>行ける階層</th></tr></thead><tbody>${L.map(l => `<tr><td><a href="#${l.id}">${esc(l.no)}</a>${same(l) ? '' : '<br>' + esc(l.name)}</td><td>${[...new Set(made(l).map(o => o.to))].map(t => `<a href="#${t}">${esc(by.get(t).no)}</a>`).join('、') || 'なし'}</td></tr>`).join('')}</tbody></table></div></details>`;
    const f = main.querySelector('#from'), t = main.querySelector('#to'), go = () => { history.replaceState(null, '', `#links/${f.value}/${t.value}`); const k = document.activeElement?.id; route(true); document.getElementById(k)?.focus(); };
    f.onchange = t.onchange = go; main.querySelector('#swap').onclick = () => { if (!t.value) return; [f.value, t.value] = [t.value, f.value]; go(); };
  }

  // ---- 遊び方 ----
  function guide() {
    main.innerHTML = `<h1>遊び方</h1><p class="lead">どの階層でも使う操作と、知っておくとよい決まりです。</p>
      <h2>操作</h2><div class="scroll"><table><thead><tr><th>すること</th><th>パソコン</th><th>スマホ</th></tr></thead><tbody>${[['移動', 'WASD ／ ↑↓', '画面の左に触れてスティック'], ['視点', 'マウス ／ ←→', '画面の右をドラッグ'], ['走る', 'Shift', 'スティックを端まで倒す'], ['調べる', 'E', '「調べる」ボタン'], ['ライト', 'F', '「ライト」ボタン'], ['一時停止', 'Esc', '上の「❚❚」']].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h2>決まり</h2><dl>${[['ライトの電池', '点けたままだと、約 2 分半でなくなる。拾った電池や、コンセントで戻せる。'], ['鞄', '水と食べ物は、階層をまたいで持っていける。'], ['続きから', 'タイトルの REWIND で、最後にいた階層から続けられる。'], ['変わる地図', '多くの階層は、来るたびに形が変わる。この Wiki の地図は例なので、並びではなく、目印の種類と行き方を参考にする。']].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
      <h2>地図の印</h2><ul class="keys">${Object.entries(KIND).map(([k, t]) => `<li><span class="pin k-${k}">1</span>${t}</li>`).join('')}</ul><p class="dim">地図は、実際のゲームの地図生成から書き出した例の一枚です。凡例の行を押すと、その場所だけが目立ちます。</p>
      <h2>危険度</h2><dl>${[['safe', 'その階層の中では、ふつう終わりにならない。'], ['care', '困ることや、特別な条件での終わりがある。'], ['danger', '放っておいたり、近づいたりすると終わりになるものがある。']].map(r => `<div><dt><span class="safe s-${r[0]}">${SAFE[r[0]]}</span></dt><dd>${r[1]}</dd></div>`).join('')}</dl>`;
  }

  function route(stay) {
    const h = decodeURIComponent(location.hash.slice(1)).split('/'); if (h[0] === 'main') return;
    const l = by.get(h[0]), at = l ? '' : h[0] === 'links' || h[0] === 'guide' ? h[0] : 'home';
    if (at !== 'home') find.value = '';
    if (l) page(l); else if (at === 'links') links(h[1], h[2]); else if (at === 'guide') guide(); else home();
    for (const a of document.querySelectorAll('.bar nav a[data-at]')) a.dataset.at === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    document.title = (l ? `${full(l)}｜` : at === 'links' ? '行き方｜' : at === 'guide' ? '遊び方｜' : '') + 'Backrooms:REC Wiki';
    if (stay !== true) { scrollTo({ top: 0, behavior: 'instant' }); if (document.activeElement !== find) main.focus({ preventScroll: true }); }
  }
  // 探す欄は、どのページからでも使える。一覧でなければ、一覧へ移ってから絞りこむ
  find.oninput = () => { const out = main.querySelector('#out'); if (out) { out.innerHTML = listHtml(); return; } history.pushState(null, '', '#'); route(); };
  find.form.onsubmit = e => { e.preventDefault(); const hit = shown(); if (find.value.trim() && hit.length === 1) location.hash = hit[0].id; find.blur(); };
  addEventListener('hashchange', route); addEventListener('popstate', () => route()); route(true);
})();
