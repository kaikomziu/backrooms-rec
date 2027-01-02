// ---------- トランシーバーと、仲間のいる方向の表示 ----------
// トランシーバー：G を押しているあいだ、離れた仲間にも声が届く（スマホは「無線」ボタンで入れる・切る）
// ・送るのは、位置の知らせに付ける印（r）だけ。声そのものは、ふだんと同じ道で届いている
// ・受け取った側で、声を無線の音（狭い帯域・ひずみ・雑音）に通し、距離に関係なく鳴らす。遠いほど雑音が増える
// ・部屋では、別々の空間になる階層（Level 110η など）にいる人へも届く。公開ワールドでは、同じ階層の中だけ
// 方向の表示：名札が見えていない仲間を、画面の上（前）か左右の端（横・うしろ）に出す
const RADIO = { on: false, own: false, busy: false, curve: null, hiss: null };
const RADIO_FAR = 60;                                         // 雑音がいちばん多くなる距離（マス）

async function radioTalk(on) {
  if (on === RADIO.on || on && (state !== 'game' || !MP.active || RADIO.busy)) return;
  if (on) {
    if (!MP.micOn) { RADIO.busy = RADIO.want = true; await mpToggleMic(); RADIO.busy = false; if (!MP.micOn) return; RADIO.own = true; if (!RADIO.want) { radioMicOff(); return; } }   // 許可を待つあいだに、離していた
    RADIO.on = true; radioClick(true);
  } else { RADIO.on = false; radioClick(false); radioMicOff(); }
  $('mpRadioBtn').classList.toggle('ready', RADIO.on); mpInfo();
}
function radioMicOff() { if (RADIO.own && MP.micOn) mpToggleMic(); RADIO.own = false; }   // 無線のためだけに入れたマイクは、切る
function radioKey(down) { if (!down) RADIO.want = false; radioTalk(down); }
function radioClick(on, v = 1) { noiseBurst(on ? .07 : .16, .1 * v); if (!on) blip(1250, .05, 'square', .02 * v); }
function noiseBurst(sec, vol) {
  if (!actx) return; const t = actx.currentTime, s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .8;
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + sec * .8); g.gain.linearRampToValueAtTime(0, t + sec); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random(), sec + .02);
}
// 声を無線の音にする道。はじめて無線で話しかけられたときに作る
function radioPath(p) {
  const A = p.audio; if (A.radio) return A.radio; const mk = (t, f, q) => { const n = actx.createBiquadFilter(); n.type = t; n.frequency.value = f; n.Q.value = q; return n; };
  if (!RADIO.curve) { RADIO.curve = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; RADIO.curve[i] = Math.tanh(x * 5) * .8; } }
  const hp = mk('highpass', 480, .8), pre = actx.createGain(), sh = actx.createWaveShaper(), lp = mk('lowpass', 2700, .9), pk = mk('peaking', 1500, 1), g = actx.createGain(), hs = actx.createGain(), ns = actx.createBufferSource(), nf = mk('bandpass', 1900, .6);
  pk.gain.value = 7; pre.gain.value = 2.2; sh.curve = RADIO.curve; g.gain.value = hs.gain.value = 0; A.src.connect(hp); hp.connect(pre); pre.connect(sh); sh.connect(pk); pk.connect(lp); lp.connect(g); g.connect(master);
  ns.buffer = noiseBuf; ns.loop = true; ns.connect(nf); nf.connect(hs); hs.connect(master); ns.start(); return A.radio = { g, hs, ns, lp, on: false };
}
// 毎フレーム、相手ごとに（mpUpdate から）。here：同じ場所にいるか　d：距離
function radioPeer(p, here, d) {
  const on = !!p.rd && settings.radio && p.seen && !(MP.open && (OW.mute.has(p.id) || !owHere(p))); p.air = on;
  if (on !== !!p.airOld) { p.airOld = on; if (scene !== 'title') radioClick(on, .6); } if (!p.audio || !on && !p.audio.radio) return;
  const R = radioPath(p), t = actx.currentTime, far = here ? Math.min(1, d / RADIO_FAR) : .8, near = here ? Math.max(0, Math.min(1, (d - 4) / 4)) : 1;   // すぐ近くなら、もとの声だけで足りる
  const v = on && near > 0, now = performance.now();
  // はぐれるほど、声が途切れる：ときどき 0.3～2 秒、雑音だけになる
  if (v && far > .2 && !(now < p.cutUntil) && Math.random() < (far - .2) * .03) p.cutUntil = now + 300 + Math.random() * 1700 * far;
  const crack = v && now < p.cutUntil ? .04 : v && Math.random() < far * .05 ? .25 : 1;
  R.g.gain.setTargetAtTime(v ? .85 * near * crack : 0, t, .03); R.hs.gain.setTargetAtTime(v ? .012 + far * .05 + (crack < .1 ? .05 : 0) : 0, t, .04); R.lp.frequency.setTargetAtTime(2900 - far * 900, t, .1);
}
const radioDrop = a => { if (a && a.radio) try { a.radio.ns.stop(); a.radio.g.disconnect(); a.radio.hs.disconnect(); } catch (e) { /* もう止まっている */ } };
function radioTick() { if (RADIO.on && (!MP.active || state !== 'game' && state !== 'chat')) { RADIO.want = false; radioTalk(false); } }

// ---------- 仲間のいる方向 ----------
const FIND_MAX = 4;                                           // 公開ワールドで人が多いときは、近い 4 人だけ
const findBox = document.createElement('div'); findBox.id = 'mpFind'; findBox.translate = false; findBox.setAttribute('aria-hidden', 'true'); $('screen').insertBefore(findBox, $('pause'));
function findDraw(list) {
  if (!settings.finder || state !== 'game' && state !== 'chat' || scene === 'title') list = []; list = list.sort((a, b) => a.d - b.d).slice(0, FIND_MAX);
  while (findBox.children.length < list.length) findBox.appendChild(document.createElement('div')); while (findBox.children.length > list.length) findBox.lastChild.remove();
  const half = Math.atan(Math.tan(settings.fov * Math.PI / 360) / cam.zoom), n = { l: 0, r: 0 }, tops = [];
  list.forEach((o, i) => {
    const e = findBox.children[i], m = Math.round(o.d * 3), up = Math.abs(o.dz) > .8 ? (o.dz > 0 ? ' ↑' : ' ↓') : '', a = Math.abs(o.rel); let text, cls;   // 1 マス = 3 m
    if (a < half * .9) { const x = 50 + Math.tan(o.rel) / Math.tan(half) * 50, row = tops.filter(q => Math.abs(q - x) < 14).length; tops.push(x); cls = 'top'; text = `▼ ${o.name} ${m} m${up}`; e.style.left = Math.max(12, Math.min(88, x)).toFixed(1) + '%'; e.style.top = 20 + row * 5 + 'vh'; }
    else { const s = o.rel > 0 ? 'r' : 'l', back = a > 2.2 ? tr('うしろ') + ' ' : ''; cls = s; text = s === 'l' ? `◀ ${back}${o.name} ${m} m${up}` : `${back}${o.name} ${m} m${up} ▶`; e.style.left = ''; e.style.top = 40 + n[s]++ * 5.5 + 'vh'; }
    if (o.air) text = '((•)) ' + text; if (e.className !== cls) e.className = cls; if (e.textContent !== text) e.textContent = text;
  });
}
