// ===== Sidebar: penanda "masuk slot" yang meluncur + panel tombol yang muncul di samping =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const clickText = (scope, txt) => { const b = [...document.querySelectorAll(scope + ' button, ' + scope + ' label')].find(x => x.textContent.trim().toLowerCase().startsWith(txt.toLowerCase())); if (b) b.click(); return !!b; };
  const rib = (tab, item) => window.ebGis?.ribbonDo ? ebGis.ribbonDo(tab, item) : false;
  // panel tombol per item sidebar aplikasi
  const APP = () => ({
    menu: [['add', tt('Proyek baru', 'New project'), () => ebProj?.open('new')], ['folder_open', tt('Buka proyek', 'Open project'), () => ebProj?.open('open')], ['download', tt('Unduh sampel data', 'Download sample data'), () => sampleCat?.open()]],
    data: [['upload_file', tt('Buka berkas', 'Open file'), () => document.getElementById('file')?.click()], ['note_add', tt('Lembar baru', 'New sheet'), () => typeof shAdd === 'function' && shAdd()], ['dataset', tt('Data contoh', 'Example data'), () => document.getElementById('bSample')?.click()], ['download', tt('Sampel data', 'Sample data'), () => sampleCat?.open()]],
  });
  // panel tombol per kontrol WebGIS
  const GIS = () => ({
    add: [['add_circle', tt('Tambah data', 'Add data'), () => rib(tt('Data', 'Data'), tt('Tambah data', 'Add data'))], ['function', tt('Kalkulator kolom', 'Field calculator'), () => rib(tt('Data', 'Data'), tt('Kalkulator kolom', 'Field calculator'))], ['join_left', tt('Gabung tabel', 'Join table'), () => rib(tt('Data', 'Data'), tt('Gabung tabel', 'Join'))], ['manage_search', 'SQL', () => rib(tt('Data', 'Data'), 'SQL')], ['download', tt('Ekspor layer', 'Export layer'), () => rib(tt('Data', 'Data'), tt('Ekspor layer', 'Export layer'))]],
    tools: [['radio_button_checked', 'Buffer', () => rib(tt('Analisis', 'Analysis'), 'Buffer')], ['content_cut', tt('Potong', 'Clip'), () => rib(tt('Analisis', 'Analysis'), tt('Potong', 'Clip'))], ['join_inner', tt('Irisan', 'Intersect'), () => rib(tt('Analisis', 'Analysis'), tt('Irisan', 'Intersect'))], ['blur_on', tt('Interpolasi IDW', 'IDW interpolation'), () => rib(tt('Analisis', 'Analysis'), tt('Interpolasi IDW', 'IDW'))], ['line_curve', tt('Kontur', 'Contours'), () => rib(tt('Analisis', 'Analysis'), tt('Kontur', 'Contour'))], ['home_repair_service', tt('Semua alat…', 'All tools…'), () => rib(tt('Analisis', 'Analysis'), tt('Kotak alat', 'Toolbox'))]],
    samp: [['grid_on', tt('Grid plot AOI', 'AOI plot grid'), () => rib('Sampling', tt('Grid plot', 'Plot grid'))], ['shuffle', tt('Titik acak', 'Random points'), () => rib('Sampling', tt('Titik acak', 'Random points'))], ['calculate', tt('Kalkulator n', 'Sample size'), () => rib('Sampling', tt('Kalkulator n', 'Sample size'))], ['travel_explore', 'GBIF', () => rib(tt('Keanekaragaman', 'Biodiversity'), 'GBIF')], ['photo_camera', 'iNaturalist', () => rib(tt('Keanekaragaman', 'Biodiversity'), 'iNaturalist')]],
  });
  let fly = null, flyFor = null, hideT = 0;
  function closeFly() { if (fly) { fly.classList.remove('show'); const f = fly; setTimeout(() => f.remove(), 160); fly = null; flyFor = null; } }
  function openFly(btn, title, items) {
    closeFly(); clearTimeout(hideT);
    const r = btn.getBoundingClientRect(), side = document.getElementById('side').getBoundingClientRect();
    fly = document.createElement('div'); fly.className = 'rfly'; flyFor = btn;
    fly.innerHTML = `<b>${title}</b>${items.map((x, i) => `<button data-i="${i}" style="--d:${i * 28}ms"><span class="ms">${x[0]}</span><span>${x[1]}</span></button>`).join('')}`;
    fly.style.left = (side.right + 8) + 'px'; fly.style.top = Math.max(r.top - 6, 52) + 'px';
    document.body.appendChild(fly);
    const fr = fly.getBoundingClientRect(); if (fr.bottom > innerHeight - 8) fly.style.top = Math.max(52, innerHeight - 8 - fr.height) + 'px';
    fly.style.setProperty('--ay', (r.top + r.height / 2 - fly.getBoundingClientRect().top) + 'px');
    requestAnimationFrame(() => fly && fly.classList.add('show'));
    fly.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const it = items[+b.dataset.i]; closeFly(); try { it[2](); } catch (er) { console.warn(er); } });
    fly.addEventListener('mouseleave', () => { hideT = setTimeout(closeFly, 900); });
    fly.addEventListener('mouseenter', () => clearTimeout(hideT));
  }
  // penanda slot yang meluncur
  function slotFor(container) {
    let s = container.querySelector(':scope > .rslot'); if (!s) { s = document.createElement('span'); s.className = 'rslot'; container.prepend(s); }
    return s;
  }
  function moveSlot(container, btn, press) {
    if (!container || !btn || !btn.offsetParent) { const s = container && container.querySelector(':scope > .rslot'); if (s) s.style.opacity = 0; return; }
    const s = slotFor(container); s.style.opacity = 1;
    s.style.transform = `translateY(${btn.offsetTop}px)`; s.style.height = btn.offsetHeight + 'px';
    if (press) { btn.classList.remove('rpress'); void btn.offsetWidth; btn.classList.add('rpress'); setTimeout(() => btn.classList.remove('rpress'), 420); }
  }
  function sync() {
    const side = document.getElementById('side'); if (!side) return;
    const gx = side.querySelector('.gx-rail');
    if (document.body.classList.contains('gx-mode') && gx) { moveSlot(gx, gx.querySelector('button.on'), false); }
    else moveSlot(side, side.querySelector('.nl.on'), false);
  }
  function init() {
    const side = document.getElementById('side'); if (!side) return setTimeout(init, 400);
    // klik di sidebar aplikasi: penanda meluncur, ikon "masuk slot", lalu panel tombol muncul
    side.addEventListener('click', e => {
      const nl = e.target.closest('.nl');
      if (nl && !document.body.classList.contains('gx-mode')) {
        moveSlot(side, nl, true);
        const k = nl.dataset.go, items = APP()[k];
        if (items) setTimeout(() => openFly(nl, nl.textContent.trim(), items), 230); else closeFly();
        return;
      }
      const gb = e.target.closest('.gx-rail [data-gr]');
      if (gb) {
        const k = gb.dataset.gr, items = GIS()[k], gx = side.querySelector('.gx-rail');
        if (items) { e.stopImmediatePropagation(); e.preventDefault(); moveSlot(gx, gb, true); if (flyFor === gb) return closeFly(); setTimeout(() => openFly(gb, gb.title, items), 230); return; }
        moveSlot(gx, gb, true); closeFly(); setTimeout(sync, 120);
      }
    }, true);
    document.addEventListener('pointerdown', e => { if (fly && !fly.contains(e.target) && !e.target.closest('#side')) closeFly(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFly(); });
    window.addEventListener('hashchange', () => setTimeout(sync, 120));
    window.addEventListener('resize', sync);
    setInterval(sync, 1200); setTimeout(sync, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
