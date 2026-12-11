// ===== WebGIS: lapisan antarmuka sederhana (cari, filter, daftar plot, atur ulang) di atas peta =====
(() => {
  'use strict';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const E = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = { q: '', sel: {}, open: false, cards: false, lyr: false, more: {} }; // sel[colIndex] = Set nilai yang dicentang
  let root = null;
  const map = () => (typeof MAP !== 'undefined' ? MAP : null);
  const colIdx = re => (S.hdr || []).findIndex(h => re.test(h));
  function groups() {
    const m = S.map || {}, G = [];
    const add = (i, n) => { if (i != null && i >= 0 && !G.some(g => g.i === i)) G.push({ i, n }); };
    add(m.strata, tt('Tingkat', 'Stage')); add(colIdx(/^zona$|^zone$/i), tt('Zona', 'Zone')); add(colIdx(/^famili$|^family$/i), tt('Famili', 'Family')); add(colIdx(/^lereng$|aspect/i), tt('Lereng', 'Aspect'));
    return G;
  }
  const RK = { pohon: 0, tiang: 1, pancang: 2, semai: 3 };
  function vals(i) {
    const c = new Map(); (typeof activeRows === 'function' ? activeRows() : []).forEach(r => { const v = String(r[i] ?? '').trim(); if (v) c.set(v, (c.get(v) || 0) + 1); });
    const a = [...c.entries()]; const st = a.every(([v]) => v.toLowerCase() in RK);
    return a.sort((x, y) => st ? RK[x[0].toLowerCase()] - RK[y[0].toLowerCase()] : y[1] - x[1]);
  }
  function rowPass(r) {
    const m = S.map || {};
    for (const k in F.sel) { const s = F.sel[k]; if (s && s.size && !s.has(String(r[k] ?? '').trim())) return false; }
    if (F.q) { const q = F.q.toLowerCase(); const hay = [m.species, m.local, m.plot, colIdx(/^zona$/i), colIdx(/^famili$/i)].filter(i => i != null && i >= 0).map(i => String(r[i] ?? '')).join(' ').toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  }
  const active = () => !!F.q || Object.values(F.sel).some(s => s && s.size);
  function apply() {
    const M = map(); if (!M || !M.getStyle) return;
    const pg = typeof pointsGeo === 'function' ? pointsGeo() : null; if (!pg) return;
    const ids = (M.getStyle().layers || []).map(l => l.id).filter(id => /^ls-pts/.test(id));
    let shown = pg.rows.length;
    if (active()) { const keep = []; pg.rows.forEach((r, i) => { if (rowPass(r)) keep.push(i); }); shown = keep.length; ids.forEach(id => { try { M.setFilter(id, ['in', ['get', 'i'], ['literal', keep]]); } catch (e) { } }); }
    else ids.forEach(id => { try { M.setFilter(id, null); } catch (e) { } });
    const c = root?.querySelector('.gx-count'); if (c) c.innerHTML = active() ? `<b>${shown.toLocaleString()}</b> ${tt('dari', 'of')} ${pg.rows.length.toLocaleString()} ${tt('titik', 'points')}` : `<b>${pg.rows.length.toLocaleString()}</b> ${tt('titik', 'points')}`;
    const fb = root?.querySelector('[data-gx="filter"]'); if (fb) fb.classList.toggle('dot', active());
    drawCards();
  }
  function plots() {
    const m = S.map || {}; if (m.plot == null) return [];
    const zi = colIdx(/^zona$|^zone$/i), P = new Map();
    (typeof activeRows === 'function' ? activeRows() : []).filter(rowPass).forEach(r => {
      const k = String(r[m.plot] ?? '').trim(); if (!k) return;
      const o = P.get(k) || { k, z: zi >= 0 ? r[zi] : '', lat: 0, lon: 0, nc: 0, el: [], sp: new Map(), n: 0 };
      const n = m.count != null && r[m.count] !== '' ? (+r[m.count] || 0) : 1; o.n += n;
      const sp = String(r[m.species] ?? '').trim(); if (sp) o.sp.set(sp, (o.sp.get(sp) || 0) + n);
      if (m.lat != null && isFinite(+r[m.lat]) && r[m.lat] !== '') { o.lat += +r[m.lat]; o.lon += +r[m.lon]; o.nc++; }
      if (m.elev != null && isFinite(+r[m.elev]) && r[m.elev] !== '') o.el.push(+r[m.elev]);
      P.set(k, o);
    });
    return [...P.values()].map(o => { const N = [...o.sp.values()].reduce((a, b) => a + b, 0); const H = N ? -[...o.sp.values()].reduce((a, v) => a + (v / N) * Math.log(v / N), 0) : 0; return { ...o, S: o.sp.size, H, el: o.el.length ? o.el.reduce((a, b) => a + b, 0) / o.el.length : null, lat: o.nc ? o.lat / o.nc : null, lon: o.nc ? o.lon / o.nc : null }; })
      .sort((a, b) => a.k.localeCompare(b.k, undefined, { numeric: true }));
  }
  const fmt = (x, d = 2) => x == null ? '–' : (+x).toLocaleString(LANG === 'en' ? 'en-GB' : 'id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
  const ZC = ['#2f7d32', '#e8590c', '#2f86c6', '#7c4dff', '#c2185b', '#00897b', '#f9a825'];
  function drawCards() {
    const w = root?.querySelector('.gx-cards'); if (!w) return;
    w.hidden = !F.cards; root.classList.toggle('cards-on', F.cards); if (!F.cards) return;
    const L = plots(), zs = [...new Set(L.map(p => p.z))];
    w.innerHTML = `<div class="gx-ch"><b>${tt('Daftar plot', 'Plot list')}</b><span>${L.length} ${tt('plot', 'plots')}</span><button data-gx="cards-x" title="${tt('Sembunyikan', 'Hide')}"><span class="ms">expand_more</span></button></div><div class="gx-cl">${L.map(p => `<div class="gx-card"><div class="gx-ct"><span class="gx-badge" style="background:${ZC[zs.indexOf(p.z) % ZC.length]}">${E(p.k)}</span><div><b>${E(p.z || tt('Plot', 'Plot') + ' ' + p.k)}</b><small>${p.el != null ? fmt(p.el, 0) + ' m dpl' : ''}${p.lat != null ? ` · ${fmt(p.lat, 4)}, ${fmt(p.lon, 4)}` : ''}</small></div></div><div class="gx-st"><span><span class="ms">forest</span>${p.n.toLocaleString()} ${tt('individu', 'individuals')}</span><span><span class="ms">eco</span>S ${p.S}</span><span><span class="ms">diversity_3</span>H′ ${fmt(p.H)}</span></div><div class="gx-cb"><button data-gx-zoom="${E(p.k)}" ${p.lat == null ? 'disabled' : ''}><span class="ms">my_location</span>${tt('Perbesar', 'Zoom')}</button><button data-gx-sheet="${E(p.k)}"><span class="ms">table_chart</span>${tt('Lihat data', 'View data')}</button></div></div>`).join('') || `<p class="gx-none">${tt('Tidak ada plot yang cocok dengan filter.', 'No plots match the filter.')}</p>`}</div>`;
  }
  function filterHTML() {
    const G = groups();
    return `<div class="gx-fh"><span class="ms">tune</span><b>${tt('Filter', 'Filter')}</b><span class="sp"></span><button data-gx="clear">${tt('Hapus', 'Clear')}</button><button data-gx="filter" class="x" title="${tt('Tutup', 'Close')}"><span class="ms">close</span></button></div><div class="gx-fb">${G.length ? G.map(g => { const V = vals(g.i), s = F.sel[g.i] || new Set(), more = F.more[g.i], lim = more ? V.length : 5; return `<div class="gx-fg"><h5>${g.n}</h5>${V.length > 8 ? `<label class="gx-fs"><span class="ms">search</span><input data-gx-fs="${g.i}" placeholder="${tt('Cari…', 'Search…')}"></label>` : ''}<div class="gx-fl" data-gx-list="${g.i}">${V.slice(0, lim).map(([v, n]) => `<label><input type="checkbox" data-gx-v="${g.i}" value="${E(v)}" ${s.has(v) ? 'checked' : ''}><span>${E(typeof stName === 'function' ? stName(v) : v)}</span><small>${n}</small></label>`).join('')}</div>${V.length > 5 ? `<button class="gx-more" data-gx-more="${g.i}"><span class="ms">${more ? 'remove' : 'add'}</span>${more ? tt('Lebih sedikit', 'Show less') : tt('Lihat lainnya', 'See more') + ` (${V.length - 5})`}</button>` : ''}</div>`; }).join('') : `<p class="gx-none">${tt('Tetapkan kolom tingkat, zona, atau famili di lembar data untuk memfilter.', 'Assign stage, zone or family columns in the data sheet to filter.')}</p>`}</div>`;
  }
  function build() {
    const host = document.getElementById('map'); if (!host || !map()) return false;
    if (root && host.contains(root)) { const g = document.getElementById('gbs'); if (g && !root.contains(g)) { g.classList.add('gx-bm'); root.querySelector('.gx-bmw')?.appendChild(g); } return true; }
    root = document.createElement('div'); root.className = 'gx'; host.appendChild(root);
    root.innerHTML = `<div class="gx-top"><label class="gx-q"><span class="ms">search</span><input data-gx-q placeholder="${tt('Cari spesies, plot, atau zona…', 'Search species, plot or zone…')}" value="${E(F.q)}"><button data-gx="q-x" title="${tt('Hapus', 'Clear')}" hidden><span class="ms">close</span></button></label><button class="gx-chip" data-gx="lyr"><span class="ms">layers</span>${tt('Layer', 'Layers')}</button><button class="gx-chip" data-gx="filter"><span class="ms">tune</span>${tt('Filter', 'Filter')}</button><span class="gx-bmw"></span><span class="gx-count"></span></div><button class="gx-reset" data-gx="reset"><span class="ms">restart_alt</span>${tt('Atur ulang', 'Reset')}</button><div class="gx-filter" hidden></div><div class="gx-cards" hidden></div>`;
    // pemilih peta dasar dipindah ke bilah atas peta
    const gbs = document.getElementById('gbs'); if (gbs) { gbs.classList.add('gx-bm'); root.querySelector('.gx-bmw').appendChild(gbs); }
    root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onInput);
    ['wheel', 'mousedown', 'touchstart', 'dblclick'].forEach(ev => root.querySelectorAll('.gx-filter,.gx-cards,.gx-top').forEach(el => el.addEventListener(ev, e => e.stopPropagation(), { passive: true })));
    const M = map(); let tm = 0; M.on('sourcedata', e => { if (e.sourceId && /pts/.test(e.sourceId) && e.isSourceLoaded) { clearTimeout(tm); tm = setTimeout(apply, 120); } });
    M.on('styledata', () => { clearTimeout(tm); tm = setTimeout(apply, 200); });
    apply(); return true;
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.gx;
    if (k === 'lyr') { F.lyr = !F.lyr; if (F.lyr && F.open) { F.open = false; root.querySelector('.gx-filter').hidden = true; root.querySelector('.gx-chip[data-gx="filter"]').classList.remove('on'); } document.querySelector('#pg-peta .gmap')?.classList.toggle('gx-lyr', F.lyr); b.classList.toggle('on', F.lyr); return; }
    if (k === 'filter' && !F.open && F.lyr) { F.lyr = false; document.querySelector('#pg-peta .gmap')?.classList.remove('gx-lyr'); root.querySelector('.gx-chip[data-gx="lyr"]').classList.remove('on'); }
    if (k === 'filter') { F.open = !F.open; const f = root.querySelector('.gx-filter'); f.hidden = !F.open; if (F.open) f.innerHTML = filterHTML(); root.querySelector('.gx-chip[data-gx="filter"]').classList.toggle('on', F.open); return; }
    if (k === 'cards' || k === 'cards-x') { F.cards = k === 'cards' ? !F.cards : false; root.querySelector('.gx-chip[data-gx="cards"]').classList.toggle('on', F.cards); drawCards(); return; }
    if (k === 'clear') { F.sel = {}; root.querySelector('.gx-filter').innerHTML = filterHTML(); apply(); return; }
    if (k === 'q-x') { F.q = ''; const i = root.querySelector('[data-gx-q]'); i.value = ''; b.hidden = true; apply(); return; }
    if (k === 'reset') { F.sel = {}; F.q = ''; root.querySelector('[data-gx-q]').value = ''; if (F.open) root.querySelector('.gx-filter').innerHTML = filterHTML(); apply(); const pg = pointsGeo(); if (pg && pg.rows.length) { const c = pg.fc.features.map(f => f.geometry.coordinates); const b2 = c.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [180, 90, -180, -90]); map().fitBounds([[b2[0], b2[1]], [b2[2], b2[3]]], { padding: 80, pitch: 0, bearing: 0, duration: 800 }); } return; }
    if (b.dataset.gxMore) { F.more[b.dataset.gxMore] = !F.more[b.dataset.gxMore]; root.querySelector('.gx-filter').innerHTML = filterHTML(); return; }
    if (b.dataset.gxZoom) { const p = plots().find(x => x.k === b.dataset.gxZoom); if (p && p.lat != null) map().flyTo({ center: [p.lon, p.lat], zoom: Math.max(map().getZoom(), 15), duration: 900 }); return; }
    if (b.dataset.gxSheet) { const m = S.map; if (m.plot == null) return; S.filters = { ...(S.filters || {}), [m.plot]: b.dataset.gxSheet }; go('data'); if (typeof toast === 'function') toast(tt(`Lembar disaring ke plot ${b.dataset.gxSheet}. Klik "Hapus filter" untuk melihat semua.`, `Sheet filtered to plot ${b.dataset.gxSheet}. Click "Clear filters" to see all.`)); return; }
  }
  function onInput(e) {
    const x = e.target;
    if (x.matches('[data-gx-q]')) { F.q = x.value.trim(); root.querySelector('[data-gx="q-x"]').hidden = !F.q; clearTimeout(onInput.t); onInput.t = setTimeout(apply, 180); return; }
    if (x.matches('[data-gx-v]') && e.type === 'change') { const i = x.dataset.gxV; const s = F.sel[i] || (F.sel[i] = new Set()); x.checked ? s.add(x.value) : s.delete(x.value); apply(); return; }
    if (x.matches('[data-gx-fs]')) { const i = x.dataset.gxFs, q = x.value.toLowerCase(), s = F.sel[i] || new Set(); const V = vals(+i).filter(([v]) => v.toLowerCase().includes(q)); root.querySelector(`[data-gx-list="${i}"]`).innerHTML = V.slice(0, 40).map(([v, n]) => `<label><input type="checkbox" data-gx-v="${i}" value="${E(v)}" ${s.has(v) ? 'checked' : ''}><span>${E(v)}</span><small>${n}</small></label>`).join(''); }
  }

  // ---------- sidebar menjadi kontrol WebGIS saat di halaman Peta ----------
  function ribbonDo(tab, item) {
    const R = document.getElementById('gRib'); if (!R) return false;
    const tb = [...R.querySelectorAll('.gribt button')].find(b => b.textContent.trim().toLowerCase().startsWith(tab.toLowerCase())); if (tb) tb.click();
    const it = [...R.querySelectorAll('button')].find(b => !b.closest('.gribt') && b.textContent.trim().toLowerCase().includes(item.toLowerCase()));
    if (it) it.click();
    setTimeout(() => { const G = document.getElementById('gRib'); if (G && !G.classList.contains('gribmin')) G.querySelector('[data-rmin]')?.click(); }, 50);
    return !!it;
  }
  const RAIL = () => [
    ['back', 'arrow_back', tt('Menu', 'Menu'), () => go('menu')],
    ['sep'],
    ['lyr', 'layers', tt('Layer', 'Layers'), () => root?.querySelector('[data-gx="lyr"]')?.click()],
    ['flt', 'tune', tt('Filter', 'Filter'), () => root?.querySelector('[data-gx="filter"]')?.click()],
    ['leg', 'legend_toggle', tt('Legenda', 'Legend'), () => document.querySelector('#pg-peta .gmap')?.classList.toggle('gx-noleg')],
    ['add', 'add_circle', tt('Tambah', 'Add data'), () => ribbonDo(tt('Data', 'Data'), tt('Tambah data', 'Add data'))],
    ['sep'],
    ['tools', 'home_repair_service', tt('Alat', 'Tools'), () => ribbonDo(tt('Analisis', 'Analysis'), tt('Kotak alat', 'Toolbox'))],
    ['samp', 'grid_on', tt('Sampling', 'Sampling'), () => ribbonDo('Sampling', tt('Grid plot', 'Plot grid'))],
    ['measure', 'straighten', tt('Ukur', 'Measure'), () => tool('measure')],
    ['d3', 'landscape', '3D', () => tool('d3')],
    ['sep'],
    ['print', 'print', tt('Cetak', 'Print'), () => ribbonDo(tt('Tata letak', 'Layout'), tt('Buka tata letak', 'Open print'))],
    ['shot', 'photo_camera', tt('Gambar', 'Image'), () => tool('shot')],
    ['full', 'fullscreen', tt('Penuh', 'Full'), () => tool('full')],
  ];
  let railEl = null;
  function rail() {
    const on = ((location.hash || '').slice(1).split('/')[0] === 'peta');
    document.body.classList.toggle('gx-mode', on);
    const R = document.getElementById('side');
    if (on && R && !railEl) {
      railEl = document.createElement('div'); railEl.className = 'gx-rail';
      railEl.innerHTML = RAIL().map(x => x[0] === 'sep' ? '<span class="gx-rs"></span>' : `<button data-gr="${x[0]}" title="${x[2]}"><span class="ms">${x[1]}</span><span>${x[2]}</span></button>`).join('');
      railEl.addEventListener('click', e => { const b = e.target.closest('[data-gr]'); if (!b) return; const a = RAIL().find(x => x[0] === b.dataset.gr); try { a && a[3](); } catch (er) { console.warn(er); } setTimeout(syncRail, 80); });
      R.appendChild(railEl);
    }
    if (on) { syncRail(); const G = document.getElementById('gRib'); if (G && !G.dataset.gxmin) { G.dataset.gxmin = 1; if (!G.classList.contains('gribmin')) G.querySelector('[data-rmin]')?.click(); } }
  }
  function syncRail() {
    if (!railEl) return; const g = document.querySelector('#pg-peta .gmap');
    const st = { lyr: F.lyr, flt: F.open, leg: g && !g.classList.contains('gx-noleg'), measure: typeof MST !== 'undefined' && MST.measure, d3: typeof MST !== 'undefined' && MST.d3 };
    railEl.querySelectorAll('[data-gr]').forEach(b => b.classList.toggle('on', !!st[b.dataset.gr]));
  }

  // bangun saat halaman peta tampil dan peta siap
  function tick() { rail(); const pg = (location.hash || '').slice(1).split('/')[0]; if (pg !== 'peta') return; if (build()) apply(); }
  window.addEventListener('hashchange', () => setTimeout(tick, 400));
  setInterval(tick, 1500);
  window.ebGis = { apply, plots, state: F, ribbonDo: (a, b) => ribbonDo(a, b) };
})();
