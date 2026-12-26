// ---------- 音の字幕 ----------
// 物音の種類と、聞こえてくる方向を、文字で出す（設定「音の字幕」）
// ・下の表に「音を出す関数の名前：出す文」を書くだけで付く。表に無い音は cap('文', 方角) を直接呼ぶ
// ・方向は soundFrom に渡された方角から取る。体の向きを変えると、矢印も変わる。soundFrom を通らない音は、矢印なし
//   pan: n 番目の引数が左右（-1〜1）　vol: n 番目の引数が音量で、min より小さければ出さない　far: n 番目の引数が距離で、max より遠ければ出さない
const CAP = { list: [], now: null };
const CAP_SND = {
  growl: '低いうなり声', scream: '遠くの叫び声', machine: '機械の動く音', thump: '壁を叩く音', heartbeat: { t: '自分の心音', vol: 0, min: .12, def: .25 }, drip: 'しずくの音', shuffleSteps: 'だれかの足音', staticBurst: { t: '雑音', vol: 1, min: .12, def: .25 }, fallSound: '落ちていく音',
  explodeMachine: '機械の破裂音', steamHiss: { t: '蒸気の噴き出す音', vol: 0, min: .1, def: .4 }, l3Buzz: { t: '非常口のブザー', pan: 0, vol: 1, min: .004 }, l02WorkSound: '工事の音', z01Breath: { t: '荒い息づかい', vol: 1, min: .02 },
  l5Voice: { t: 'ささやき声', pan: 0, vol: 1, min: .01 }, l6Crawl: '床を引っかく音', l6Breath: 'すぐ後ろの息づかい', l6Call: 'だれかの呼ぶ声', l6Music: { t: '遠いジャズ', far: 0, max: 14 }, l6Waves: { t: '波の音', far: 0, max: 12 }, l61Clink: 'グラスの触れ合う音', l61Sizzle: '何かを焼く音',
  l7Groan: '水の下の、低いうなり', l7Drip: 'しずくの音', l8Creak: '岩のきしむ音', l8nCry: '奥からの鳴き声', l14Howl: '遠吠え', hsCreak: '天井のきしむ音', hsDrip: 'しずくの音', fxLaugh: '子どもの笑い声', fxRadio: '途切れ途切れの放送',
  l20Bird: '山鳥の声', l20Chime: '駅のチャイム', l20Motor: '電車の走る音', l20Doors: '電車の扉の音', l53Horn: '電車の警笛', l256Bell: { t: '鐘の音', vol: 0, min: .004 }, l28Thunder: '雷の音', l28Clank: '鎧の鳴る音', l37Splash: '水しぶきの音', l37Drop: 'しずくの音', l420Cry: '動物の鳴き声',
  l3Voice: '「閉店しております」と言う声', l4nLaugh: '笑い声', l93Storm: '花びらの舞う音', lbShout: 'こもった怒鳴り声', lbCreak: '箱のきしむ音', p421Click: 'ボールのぶつかる音', pg63Creak: '遊具のきしむ音', l17Clank: '鉄の鳴る音', l64Clank: '遠くの扉の音', lm1Clank: '扉の音', lm1Ding: 'エレベーターの着く音', m15Ding: 'エレベーターの着く音', m15Latch: '扉の音',
};
const capBox = document.createElement('div'); capBox.id = 'caps'; capBox.setAttribute('role', 'log'); $('screen').insertBefore(capBox, $('prompt'));
function cap(text, ang) {
  if (!settings.caps || state !== 'game' && state !== 'chat' && state !== 'transition') return; const now = performance.now(), o = CAP.list.find(q => q.text === text);
  if (o) { o.until = now + 2600; if (ang !== undefined) o.ang = ang; return; }
  const e = document.createElement('div'); e.innerHTML = '<i></i><span></span>'; e.lastChild.textContent = langOn() ? `(${tr(text)})` : `（${text}）`; capBox.appendChild(e); CAP.list.push({ text, ang, e, until: now + 2600 });
  if (CAP.list.length > 4) CAP.list.shift().e.remove(); capTick();
}
function capTick() {
  if (!CAP.list.length) return; const now = performance.now(), off = !settings.caps || state === 'title' || state === 'pause' || state === 'photo';
  CAP.list = CAP.list.filter(o => { if (!off && now < o.until) return true; o.e.remove(); return false; });
  for (const o of CAP.list) { const i = o.e.firstChild; if (o.ang === undefined) { if (i.textContent) i.textContent = ''; continue; } const r = o.ang - cam.a; i.textContent = '↑'; i.style.transform = `rotate(${Math.round(Math.atan2(Math.sin(r), Math.cos(r)) / Math.PI * 4) * 45}deg)`; }
}
for (const n in CAP_SND) {
  const f = window[n], c = typeof CAP_SND[n] === 'string' ? { t: CAP_SND[n] } : CAP_SND[n]; if (typeof f !== 'function') { console.warn('[字幕] 関数が無い：' + n); continue; }
  window[n] = function (...a) {
    if (!settings.caps || CAP.now) return f.apply(this, a);
    if (c.vol !== undefined && (a[c.vol] ?? c.def ?? 1) < c.min || c.far !== undefined && a[c.far] > c.max) return f.apply(this, a);
    const o = CAP.now = { ang: c.pan === undefined ? undefined : cam.a + Math.asin(Math.max(-1, Math.min(1, a[c.pan] || 0))) };
    try { return f.apply(this, a); } finally { CAP.now = null; cap(c.t, o.ang); }
  };
}
{ const f = soundFrom; soundFrom = function (ang, ...a) { if (CAP.now) CAP.now.ang ??= ang; return f(ang, ...a); }; }
{ const f = spaceStep; spaceStep = function (dx, dy) { f(dx, dy); const d = Math.hypot(dx, dy); if (d > .3 && d < 9) cap('仲間の足音', Math.atan2(dy, dx)); }; }
