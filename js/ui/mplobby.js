// ---------- マルチプレイのロビー（部屋一覧・部屋を作る・ID で参加） ----------
// タイトルの MULTIPLAYER から開く。開いている間は state = 'lobby'
(() => {
  const html = `
  <div class="mpBox">
    <div class="mpHead"><span id="mpTitle"></span> <small id="mpSub"></small></div>
    <label class="mpRow">名前 <input id="mpName" maxlength="12" autocomplete="off"><button id="mpLook" type="button">見た目</button></label>
    <div id="mpKept"></div>
    <div class="mpTabs">
      <button data-tab="list" class="on">部屋一覧</button><button data-tab="create">部屋を作る</button><button data-tab="id">ID で参加</button>
    </div>
    <div class="mpPane show" data-pane="list">
      <div id="mpRooms"><div class="mpEmpty">読み込み中……</div></div>
      <button id="mpRefresh" class="mpSub">一覧を更新</button>
    </div>
    <div class="mpPane" data-pane="create">
      <label class="mpRow">部屋名 <input id="mpRoomName" maxlength="20" autocomplete="off"></label>
      <div class="mpVis"><button data-vis="1" class="on">パブリック</button><button data-vis="0">プライベート</button></div>
      <p class="mpNote" id="mpVisNote"></p>
      <button id="mpCreate" class="mpGo">作成して始める</button>
    </div>
    <div class="mpPane" data-pane="id">
      <input id="mpCode" maxlength="6" placeholder="ABC234" autocomplete="off" spellcheck="false">
      <button id="mpJoinId" class="mpGo">参加する</button>
    </div>
    <div class="mpPane" data-pane="world">
      <p class="mpNote">だれでも入れる、ひとつの世界です。部屋も、主もいません。</p>
      <ul class="mpList"><li>階層の移動は、ひとりずつ自由。だれかが移っても、ほかの人は動きません</li><li>同じ階層にいる人が見えます。地形はみんな同じで、毎日 4 時に新しくなります</li><li>ポーズメニューの「みんなの居場所」から、会いに行ったり、ミュートや通報をしたりできます</li><li>連投やひどい言葉は、自動でミュートします。連絡先や URL は送れません</li><li>知らない人もいます。本名や住所など、自分のことは書かないでください</li></ul>
      <div id="owNow"><div class="mpEmpty">読み込み中……</div></div>
      <button id="owGo" class="mpGo">入る</button>
    </div>
    <div id="mpStatus"></div>
    <button id="mpClose" class="mpSub">閉じる [ESC]</button>
  </div>`;
  const lobby = document.createElement('div');
  lobby.id = 'mpLobby'; lobby.className = 'layer osd-text';
  lobby.innerHTML = html;
  $('screen').appendChild(lobby);

  // ゲーム中に使う表示：部屋の情報・チャットの記録・入力欄・スマホのボタン
  const extra = document.createElement('div');
  extra.innerHTML = `
    <div id="mpInfo" class="osd-text"></div>
    <div id="mpLog" class="osd-text"></div>
    <div id="mpChat" class="osd-text"><span>SAY:</span><input maxlength="120" autocomplete="off"></div>
    <div id="mpTouch"><button id="mpMicBtn" class="osd-text" type="button">マイク</button><button id="mpChatBtn" class="osd-text" type="button">チャット</button><button id="mpGestBtn" class="osd-text" type="button">身ぶり</button><button id="mpRadioBtn" class="osd-text" type="button">無線</button>
      <div id="mpGest">${[1, 2, 3].map(n => `<button id="mpG${n}" type="button">${GEST_LIST[n].label}</button>`).join('')}</div></div>`;
  while (extra.firstElementChild) $('screen').appendChild(extra.firstElementChild);

  const q = s => lobby.querySelector(s);
  const nameIn = q('#mpName');
  nameIn.value = localStorage.getItem('brrec-name') || 'CAM-' + Math.floor(1000 + Math.random() * 9000);
  let vis = true, sub = null;

  const visNote = () => q('#mpVisNote').textContent = vis
    ? '部屋一覧に出ます。誰でも自由に参加できます。' : '部屋一覧には出ません。部屋 ID を知っている人だけが参加できます。';
  visNote();

  function tab(name) {
    lobby.querySelectorAll('.mpTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
    lobby.querySelectorAll('.mpPane').forEach(p => p.classList.toggle('show', p.dataset.pane === name));
    if (name === 'list') refresh();
  }
  const myName = () => {
    const n = nameIn.value.trim().slice(0, 12) || 'CAM';
    localStorage.setItem('brrec-name', n);
    return n;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 続きから：途中でやめた部屋の記録
  function kept() {
    const list = mpKept(), two = n => String(n).padStart(2, '0');
    q('#mpKept').innerHTML = !list.length ? '' : '<div class="mpKeptHd">続きから <small>途中でやめた部屋（同じ部屋 ID で再開）</small></div>' + list.map(r => {
      const d = new Date(r.t);
      return `<div class="mpRoom"><span class="nm"><span translate="no">${esc(r.name)}</span><small>${d.getMonth() + 1}/${d.getDate()} ${two(d.getHours())}:${two(d.getMinutes())}　ID ${esc(r.id)}${r.who && r.who.length ? '　一緒にいた人：' + esc(r.who.join('、')) : ''}</small></span>
        <span class="lv">${esc(MP_LABEL[r.key])}</span><button data-resume="${esc(r.id)}">再開</button><button data-forget="${esc(r.id)}" title="この記録を消す">×</button></div>`;
    }).join('');
  }

  // 公開ワールド：いまいる人の数と、いる階層
  async function owNow() {
    const box = q('#owNow');
    try {
      await mpBackend.init();
      const rows = await mpBackend.openList(`W${owDay()}-`), by = {};
      for (const r of rows) { const n = owLabel(r.level) || 'LEVEL 0'; by[n] = (by[n] || 0) + 1; }
      box.innerHTML = rows.length ? `<div class="mpNow">いま <b>${rows.length}</b> 人</div><div class="mpWhere">${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, c]) => `<span>${esc(n)}　${c} 人</span>`).join('')}</div>` : '<div class="mpEmpty">いまは、だれもいません。最初のひとりになれます。</div>';
    } catch (e) { console.warn('[mp]', e); box.innerHTML = '<div class="mpEmpty">通信サーバーに接続できません。</div>'; }
  }
  let world = false;
  async function refresh() {
    if (world) return owNow();
    const box = q('#mpRooms');
    try {
      await mpBackend.init();
      if (!sub) { sub = [mpBackend.onRooms(() => lobby.classList.contains('show') && refreshSoon()), mpBackend.onMembers(() => lobby.classList.contains('show') && refreshSoon())]; }
      const rooms = await mpBackend.listPublicRooms();
      if (!rooms.length) { box.innerHTML = '<div class="mpEmpty">公開されている部屋はありません。「部屋を作る」から始められます。</div>'; return; }
      box.innerHTML = rooms.map(r => {
        const full = r.members.length >= (r.maxMembers || MP_CONF.maxMembers);
        return `<div class="mpRoom"><span class="nm"><span translate="no">${esc(r.name)}</span></span><span class="lv">${esc(MP_LABEL[r.level] || '')}</span>
          <span class="ct">${r.members.length}/${r.maxMembers || MP_CONF.maxMembers}</span>
          <button data-join="${esc(r.$id)}" ${full ? 'disabled' : ''}>${full ? '満員' : '参加'}</button></div>`;
      }).join('');
    } catch (e) {
      console.warn('[mp]', e);
      box.innerHTML = '<div class="mpEmpty">部屋の一覧を読み込めませんでした。（通信サーバーに接続できません）</div>';
    }
  }
  let refreshT = null;
  setInterval(() => { if (lobby.classList.contains('show') && !document.hidden && !MP.active && !busy) refresh(); }, 10000);   // 急に閉じた人は知らせが来ないので、開いているあいだは数え直す
  const refreshSoon = () => { clearTimeout(refreshT); refreshT = setTimeout(refresh, 600); };

  async function run(fn) {
    if (busy) return;
    busy = true; status('接続しています……');
    try { await fn(); } catch (e) { console.warn('[mp]', e); mpLeave(); status(e.message || '接続できませんでした', true); }
    busy = false;
  }
  let busy = false;
  function status(t, err) { const s = q('#mpStatus'); s.textContent = t || ''; s.classList.toggle('err', !!err); }
  window.mpLobbyStatus = status;

  lobby.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation();
    blip(1100, .04);
    if (b.dataset.tab) tab(b.dataset.tab);
    else if (b.dataset.vis) { vis = b.dataset.vis === '1'; lobby.querySelectorAll('.mpVis button').forEach(x => x.classList.toggle('on', x === b)); visNote(); }
    else if (b.dataset.resume) run(() => mpResume(myName(), b.dataset.resume));
    else if (b.dataset.forget) { if (b.dataset.sure) { mpForget(b.dataset.forget); kept(); } else { b.dataset.sure = 1; b.textContent = '記録を消す？'; } }
    else if (b.dataset.join) run(() => mpJoinById(myName(), b.dataset.join));
    else if (b.id === 'owGo') run(() => owEnter(myName()));
    else if (b.id === 'mpRefresh') refresh();
    else if (b.id === 'mpCreate') run(() => mpCreateRoom(myName(), q('#mpRoomName').value.trim().slice(0, 20) || `${myName()} の部屋`, vis));
    else if (b.id === 'mpJoinId') {
      const code = q('#mpCode').value.trim().toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(code)) { status('部屋 ID は 6 文字です', true); return; }
      run(() => mpJoinById(myName(), code));
    } else if (b.id === 'mpLook') { myName(); mpCloseLobby(); openMenu('look'); }
    else if (b.id === 'mpClose') mpCloseLobby();
  });
  q('#mpCode').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
  lobby.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') mpCloseLobby();
    if (e.key === 'Enter' && e.target.id === 'mpCode') q('#mpJoinId').click();
  });
  addEventListener('keydown', e => { if (state === 'lobby' && e.key === 'Escape') mpCloseLobby(); });

  window.mpOpenLobby = mode => {
    if (state !== 'title') return;
    state = 'lobby';
    $('title').classList.remove('show');
    lobby.classList.add('show');
    status('');
    world = mode === 'world';
    q('#mpTitle').textContent = world ? 'OPEN WORLD' : 'MULTIPLAYER';
    q('#mpSub').textContent = world ? `公開ワールド · ${OW.max} 人まで` : `最大 ${MP_CONF.maxMembers} 人 · WebRTC`;
    lobby.classList.toggle('world', world);
    if (world) { tab('world'); refresh(); } else { kept(); tab('list'); }
  };
  window.mpCloseLobby = () => {
    lobby.classList.remove('show');
    if (state === 'lobby') {
      if (MP.active && !MP.started && !MP.isHost) mpLeave();
      state = 'title';
      $('title').classList.add('show');
      openMenu('main', world ? 3 : 2);
    }
  };

  // ---- チャットの入力欄 ----
  const chatIn = $('mpChat').querySelector('input');
  chatIn.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); mpChatClose(true); }
    else if (e.key === 'Escape') mpChatClose(false);
  });
  chatIn.addEventListener('blur', () => { if (state === 'chat') setTimeout(() => state === 'chat' && IS_TOUCH && mpChatClose(true), 100); });

  // ---- スマホのボタン ----
  const touchBtn = (id, fn) => {
    const el = $(id);
    let last = 0;
    const go = e => { e.preventDefault(); e.stopPropagation(); const t = performance.now(); if (t - last < 350) return; last = t; fn(); };
    el.addEventListener('touchstart', go, { passive: false });
    el.addEventListener('pointerdown', go);
  };
  touchBtn('mpMicBtn', () => mpToggleMic());
  touchBtn('mpChatBtn', () => mpChatOpen());
  touchBtn('mpGestBtn', () => gestMenu());
  touchBtn('mpRadioBtn', () => radioKey(!RADIO.on));
  for (const n of [1, 2, 3]) touchBtn('mpG' + n, () => gestDo(n));
})();
