// ---------- メニュー（テープデッキの操作） ----------
const menuEl = document.getElementById('menu');
document.getElementById('ver').textContent = VERSION;
let state = 'boot', menuMode = 'main', sel = 0;
const menus = {
  main: () => [
    { ic: '&#9654;', label: 'PLAY', note: 'TAPE 01', act: newTape },
    (s => s
      ? { ic: '&#9664;&#9664;', label: 'REWIND', note: LEVEL_LABEL[s.level], act: rewindTape }
      : { ic: '&#9664;&#9664;', label: 'REWIND', note: 'NO RECORDING', disabled: true })(loadSave()),
    { ic: '&#8644;', label: 'MULTIPLAYER', note: 'ONLINE', act: () => mpOpenLobby() },
    { ic: '&#9881;', label: 'SETUP', act: () => openMenu('settings') },
    { ic: '&#9167;', label: 'EJECT', act: eject },
  ],
  settings: () => [
    { label: 'VOLUME', note: '<span class="meter">' + '&#9608;'.repeat(settings.volume) + '&#9617;'.repeat(10 - settings.volume) + '</span>',
      left: () => settings.volume = Math.max(0, settings.volume - 1),
      right: () => settings.volume = Math.min(10, settings.volume + 1),
      act: () => settings.volume = (settings.volume + 1) % 11 },
    { label: 'VHS FILTER', note: settings.vhs, act: () => cycleVhs(1), left: () => cycleVhs(-1), right: () => cycleVhs(1) },
    { label: 'LDM', note: settings.ldm ? 'ON' : 'OFF', act: toggleLdm, left: toggleLdm, right: toggleLdm },   // Low Detail Mode（低負荷モード）
    { label: 'HEAD BOB', note: settings.bob ? 'ON' : 'OFF', act: () => settings.bob = !settings.bob,
      left: () => settings.bob = !settings.bob, right: () => settings.bob = !settings.bob },
    { label: 'MOUSE SENS', note: '<span class="meter">' + '&#9608;'.repeat(settings.sens) + '&#9617;'.repeat(10 - settings.sens) + '</span>',
      left: () => settings.sens = Math.max(1, settings.sens - 1),
      right: () => settings.sens = Math.min(10, settings.sens + 1),
      act: () => settings.sens = settings.sens % 10 + 1 },
    { label: 'BACK', act: () => openMenu('main', 3) },
  ],
};
function cycleVhs(d) { const o = ['OFF', 'LOW', 'HIGH']; settings.vhs = o[(o.indexOf(settings.vhs) + d + 3) % 3]; }
function toggleLdm() { settings.ldm = !settings.ldm; }
let items = [];
function buildMenu() {
  items = menus[menuMode]();
  menuEl.innerHTML = '';
  items.forEach((it, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${it.ic !== undefined ? `<span class="ic">${it.ic}</span>` : ''}${it.label}</span>${it.note ? `<small>${it.note}</small>` : ''}`;
    if (it.disabled) li.classList.add('disabled');
    if (i === sel) li.classList.add('sel');
    li.addEventListener('mouseenter', () => { if (!it.disabled && sel !== i && state === 'title') { sel = i; blip(700, .03); buildMenu(); } });
    li.addEventListener('click', e => { e.stopPropagation(); if (state === 'title') { sel = i; activate(); } });
    menuEl.appendChild(li);
  });
}
function openMenu(mode, s = 0) { menuMode = mode; sel = s; buildMenu(); }
function move(d) {
  let n = sel;
  do { n = (n + d + items.length) % items.length; } while (items[n].disabled && n !== sel);
  sel = n; blip(700, .03); buildMenu();
}
function activate() {
  const it = items[sel];
  if (!it || it.disabled) { blip(160, .15, 'sawtooth'); return; }
  blip(1200, .06);
  it.act && it.act();
  if (menuMode === 'settings') saveSettings();
  if (state === 'title') buildMenu();
}
function side(d) {
  const it = items[sel];
  const f = d < 0 ? it.left : it.right;
  if (f) { f(); blip(900, .03); saveSettings(); buildMenu(); }
}
