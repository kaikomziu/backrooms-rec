// ---------- OSD（時刻・カウンター・バッテリー・ズーム） ----------
const now = new Date();
const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
let clock = 3 * 3600 + 14 * 60 + 7, counter = 0, recording = false, zoomShow = 0;
const p2 = n => String(n).padStart(2, '0');
function updateOSD(dt) {
  clock += dt;
  if (recording) counter += dt;
  const h = Math.floor(clock / 3600) % 24, m = Math.floor(clock / 60) % 60, s = Math.floor(clock) % 60;
  document.getElementById('stamp').innerHTML =
    `${MON[now.getMonth()]}.${p2(now.getDate())}.1996<br>${h < 12 ? 'AM' : 'PM'} ${(h % 12) || 12}:${p2(m)}:${p2(s)}`;
  const c = Math.floor(counter);
  document.getElementById('counter').textContent = `${Math.floor(c / 3600)}:${p2(Math.floor(c / 60) % 60)}:${p2(c % 60)}`;
  const bat = document.getElementById('bat');
  bat.classList.toggle('low', counter > 90);
  bat.classList.toggle('empty', counter > 240);
  // ズームバー（ズーム中だけ表示）
  if (Math.abs(cam.tzoom - cam.zoom) > .02) zoomShow = 1.5;
  zoomShow -= dt;
  const z = document.getElementById('zoom');
  z.classList.toggle('show', zoomShow > 0);
  const lv = Math.round((cam.zoom - 1) * 10);
  z.innerHTML = 'W ' + '&#9646;'.repeat(lv + 1) + '&#9647;'.repeat(10 - lv) + ' T';
}

// 右下の階層名
function setLevelName(name) { document.getElementById('levelName').textContent = name; }
