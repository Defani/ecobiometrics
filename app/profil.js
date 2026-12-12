// ===== Profil hutan 3D =====
// Diadaptasi dari BiometTrics (sexi-fs-studio): ThreeView (tajuk 8 jari-jari, mode kawat/padat/tekstur,
// cabang, daun, akar) dan ProfileView (proyeksi vertikal). Data diambil dari lembar Pohon EcoBiometrics.
const V = '0.170.0';
const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
const PALETTE = ['#2d6a4f', '#95a83a', '#8c6a46', '#52b788', '#1b4332', '#b5a642', '#5e503f', '#74c69d', '#6b8f71', '#a3b18a', '#40916c', '#ccd5ae', '#7f5539', '#588157', '#dda15e', '#344e41'];
const FONT = 'Arial, Helvetica, sans-serif';

// ---------- geometri tajuk (dari crown.js BiometTrics) ----------
function radiusAt(radii, bearing) {
  const n = radii.length, f = ((bearing / (Math.PI * 2)) * n + n) % n, i = Math.floor(f), t = f - i;
  const p0 = radii[(i - 1 + n) % n], p1 = radii[i], p2 = radii[(i + 1) % n], p3 = radii[(i + 2) % n];
  const v = 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  return Math.max(v, 0.05);
}
function profileAt(tr, h) {
  const depth = Math.max(tr.crDepth, 0.1), curve = Math.min(Math.max(depth * 0.45, 0.05), depth), widest = depth - curve;
  if (h <= 0 || h >= depth) return 0;
  if (h < widest) { const u = 1 - h / widest; return Math.sqrt(Math.max(1 - u * u, 0)) * 0.98 + 0.02; }
  const u = (h - widest) / curve; return Math.sqrt(Math.max(1 - u * u, 0));
}
const crownBase = tr => Math.max(tr.height - Math.max(tr.crDepth, 0.1), 0);
function rng(seed) {
  let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

// ---------- data: lembar → pohon ----------
const RX = {
  sp: /nama ilmiah|scientific|spesies|species|^jenis$/i, plot: /^plot|petak|kode plot/i, d: /diam|dbh|^d$|^d \(cm\)/i, k: /keliling|girth|circ/i,
  h: /^t$|^h$|tinggi total|^tinggi|height/i, hbc: /bebas cabang|tbc|clear ?bole|branch-?free/i,
  x: /^x$|^x \(m\)|posisi x|koord.*x|^pos ?x/i, y: /^y$|^y \(m\)|posisi y|koord.*y|^pos ?y/i,
  xm: /^x\s*[-−–]$|tajuk.*barat/i, xp: /^x\s*\+$|tajuk.*timur/i, ym: /^y\s*[-−–]$|tajuk.*selatan/i, yp: /^y\s*\+$|tajuk.*utara/i, cw: /lebar tajuk|crown width|diameter tajuk/i,
};
const num = v => { if (v == null || v === '') return NaN; const n = +String(v).replace(',', '.'); return isFinite(n) ? n : NaN; };
function sheets() {
  const B = window.BOOK, out = [];
  try { if (B && B.sheets && B.sheets.length) B.sheets.forEach((s, i) => out.push({ i, title: s.title, st: i === B.cur ? { hdr: S.hdr, rows: S.rows } : s.st })); else if (S.hdr) out.push({ i: 0, title: S.name || 'Data', st: { hdr: S.hdr, rows: S.rows } }); } catch (e) { }
  return out;
}
function demo() {
  const sp = ['Shorea leprosula', 'Castanopsis argentea', 'Schima wallichii', 'Altingia excelsa', 'Litsea firma', 'Syzygium sp.'], r = rng('demo'), T = [];
  for (let i = 0; i < 24; i++) {
    const s = sp[Math.floor(Math.pow(r(), 1.6) * sp.length)], d = 10 + Math.pow(r(), 1.8) * 55, h = 1.3 + 30 * (1 - Math.exp(-0.035 * d)) * (0.85 + r() * 0.3), base = 0.9 + d * 0.075;
    T.push({ key: 'd' + i, species: s, plot: 'Contoh', x: 1 + r() * 18, y: 1 + r() * 18, dbh: d / 100, dcm: d, height: h, crDepth: h * (0.3 + r() * 0.15), radii: Array.from({ length: 8 }, () => base * (0.75 + r() * 0.5)) });
  }
  return T;
}
function trees(st) {
  if (!st || !st.hdr) return { T: demo(), demo: true, fields: {} };
  const H = st.hdr, f = {}; for (const k in RX) f[k] = H.findIndex(h => RX[k].test(String(h).trim()));
  if (f.d < 0 && f.k < 0) return { T: demo(), demo: true, fields: f };
  const r = rng('pos'), T = [];
  (st.rows || []).forEach((row, ri) => {
    const v = row.v || row, g = i => (i >= 0 ? num(v[i]) : NaN);
    let d = g(f.d); if (!isFinite(d) && f.k >= 0) d = g(f.k) / Math.PI; if (!isFinite(d) || d <= 0) return;
    let h = g(f.h); if (!isFinite(h) || h <= 0) h = 1.3 + 28 * (1 - Math.exp(-0.035 * d));
    const hbc = g(f.hbc), cd = isFinite(hbc) && hbc < h ? h - hbc : h * 0.45;
    const base = isFinite(g(f.cw)) ? g(f.cw) / 2 : 0.5 + d * 0.065;
    const E = g(f.xp), W = g(f.xm), N = g(f.yp), So = g(f.ym), q = (a, b) => (isFinite(a) ? a : base) * .5 + (isFinite(b) ? b : base) * .5;
    const nr = [N, NaN, E, NaN, So, NaN, W, NaN].map(x => (isFinite(x) && x > 0 ? x : base));
    if (isFinite(N) || isFinite(E)) { nr[1] = q(N, E); nr[3] = q(E, So); nr[5] = q(So, W); nr[7] = q(W, N); }
    T.push({ key: 'r' + ri, species: f.sp >= 0 ? String(v[f.sp] || '—') : '—', plot: f.plot >= 0 ? String(v[f.plot] || '—') : '—',
      x: isFinite(g(f.x)) ? g(f.x) : 1 + r() * 18, y: isFinite(g(f.y)) ? g(f.y) : 1 + r() * 18, dbh: d / 100, dcm: d, height: h, crDepth: cd, radii: nr });
  });
  return T.length ? { T, demo: false, fields: f } : { T: demo(), demo: true, fields: f };
}

// ---------- status halaman ----------
const ST = { sheet: null, plot: null, view: '3d', mode: 'tex', parts: { crown: true, branches: true, leaves: true, roots: false }, rot: true, axis: 'x', nat: true };
let ALL = [], TR = [], PLOT = { w: 20, h: 20 }, COLOR = new Map(), DEMO = false, FIELDS = {};
const GREENS = ['#4f7a3a', '#6d8f2f', '#2f6b45', '#7f9a46', '#3e5f2c', '#5f8a5a', '#8a9a3c', '#355c3a', '#6a7f3a', '#48704f'];
const natural = s => { const i = [...COLOR.keys()].indexOf(s); return GREENS[(i < 0 ? 0 : i) % GREENS.length]; };
const color = s => { if (!COLOR.has(s)) COLOR.set(s, PALETTE[COLOR.size % PALETTE.length]); return COLOR.get(s); };

function load() {
  const L = sheets();
  if (ST.sheet == null) { const p = L.find(s => /pohon|tree/i.test(s.title)); ST.sheet = p ? p.i : (L[0]?.i ?? 0); }
  const sh = L.find(s => s.i === ST.sheet);
  const res = trees(sh && sh.st); ALL = res.T; DEMO = res.demo; FIELDS = res.fields;
  const plots = [...new Set(ALL.map(t => t.plot))];
  if (!plots.includes(ST.plot)) ST.plot = plots[0];
  TR = ALL.filter(t => t.plot === ST.plot);
  const mx = Math.max(...TR.map(t => t.x + 1), 10), my = Math.max(...TR.map(t => t.y + 1), 10), c = v => Math.max(10, Math.ceil(v / 10) * 10);
  PLOT = { w: c(mx), h: c(my) };
  COLOR = new Map(); [...new Set(ALL.map(t => t.species))].sort().forEach(color);
  return { L, plots };
}

// ---------- tampilan halaman ----------
let pg, view3d = null;
const ICON = { '3d': 'view_in_ar', side: 'align_vertical_bottom', top: 'grid_view' };
function shell() {
  const { L, plots } = load();
  const sp = [...new Set(TR.map(t => t.species))].sort();
  const ba = TR.reduce((a, t) => a + Math.PI / 4 * t.dbh * t.dbh, 0), ha = PLOT.w * PLOT.h / 1e4;
  const hm = TR.length ? TR.reduce((a, t) => a + t.height, 0) / TR.length : 0;
  const fd = k => FIELDS[k] >= 0, chk = (k, l) => `<li class="${fd(k) ? 'ok' : ''}"><span class="ms">${fd(k) ? 'check_circle' : 'radio_button_unchecked'}</span>${l}</li>`;
  pg.innerHTML = `<div class="pf">
    <aside class="pf-data">
      <h4>${tt('Data', 'Data')}</h4>
      <label>${tt('Lembar', 'Sheet')}<select class="in" id="pfSheet">${L.map(s => `<option value="${s.i}" ${s.i === ST.sheet ? 'selected' : ''}>${s.title}</option>`).join('') || `<option>${tt('Data contoh', 'Sample data')}</option>`}</select></label>
      <label>${tt('Plot', 'Plot')}<select class="in" id="pfPlot">${plots.map(p => `<option ${p === ST.plot ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
      <h5>${tt('Kolom yang dipakai', 'Fields used')}</h5>
      <ul class="pf-f">${chk('sp', tt('Spesies', 'Species'))}${chk('d', tt('Diameter', 'Diameter'))}${chk('h', tt('Tinggi total', 'Total height'))}${chk('hbc', tt('Tinggi bebas cabang', 'Branch-free height'))}${chk('x', 'X')}${chk('y', 'Y')}${chk('xm', tt('Tajuk x−, x+, y−, y+', 'Crown x−, x+, y−, y+'))}</ul>
      ${DEMO ? `<p class="pf-note">${tt('Lembar ini belum punya kolom diameter, jadi yang tampil tegakan contoh. Isi lembar Pohon dengan D, T, X, Y, dan x−/x+/y−/y+.', 'This sheet has no diameter column yet, so a sample stand is shown. Fill the Tree sheet with D, H, X, Y and x−/x+/y−/y+.')}</p>` : `<p class="pf-note">${tt('Kolom yang kosong diperkirakan: tinggi dari diameter, tajuk dari diameter, posisi acak tetap.', 'Missing fields are estimated: height and crown from diameter, fixed random position.')}</p>`}
      <h5>${tt('Ringkasan plot', 'Plot summary')}</h5>
      <dl class="pf-kpi"><div><dt>${tt('Pohon', 'Trees')}</dt><dd>${TR.length}</dd></div><div><dt>${tt('Spesies', 'Species')}</dt><dd>${sp.length}</dd></div>
        <div><dt>LBDS</dt><dd>${(ba / ha).toFixed(1).replace('.', ',')}<small> m²/ha</small></dd></div><div><dt>${tt('Tinggi rerata', 'Mean height')}</dt><dd>${hm.toFixed(1).replace('.', ',')}<small> m</small></dd></div></dl>
    </aside>
    <section class="pf-main">
      <div class="pf-bar">
        <div class="pf-seg">${[['3d', tt('3D', '3D')], ['side', tt('Profil vertikal', 'Vertical profile')], ['top', tt('Denah tajuk', 'Crown map')]].map(([k, l]) => `<button data-v="${k}" class="${ST.view === k ? 'on' : ''}"><span class="ms">${ICON[k]}</span>${l}</button>`).join('')}</div>
        <span class="pf-sp"></span>
        ${ST.view === '3d' ? `<div class="pf-seg sm">${[['wire', tt('Kawat', 'Wire')], ['solid', tt('Padat', 'Solid')], ['tex', tt('Tekstur', 'Textured')], ['real', tt('Realistis', 'Realistic')]].map(([k, l]) => `<button data-m="${k}" class="${ST.mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          <div class="pf-tg">${[['crown', tt('Tajuk', 'Crown')], ['branches', tt('Cabang', 'Branches')], ['leaves', tt('Daun', 'Leaves')], ['roots', tt('Akar', 'Roots')]].map(([k, l]) => `<label><input type="checkbox" data-p="${k}" ${ST.parts[k] ? 'checked' : ''}>${l}</label>`).join('')}</div>
          <div class="pf-seg sm"><button data-n="1" class="${ST.nat ? 'on' : ''}">${tt('Warna alami', 'Natural')}</button><button data-n="0" class="${ST.nat ? '' : 'on'}">${tt('Warna spesies', 'By species')}</button></div>
          <button class="pf-ib ${ST.rot ? 'on' : ''}" data-a="rot" title="${tt('Putar otomatis', 'Auto-rotate')}"><span class="ms">360</span></button>
          <button class="pf-ib" data-a="sun" title="${tt('Geser matahari', 'Move sun')}"><span class="ms">wb_sunny</span></button>
          <button class="pf-ib" data-a="reset" title="${tt('Atur ulang kamera', 'Reset camera')}"><span class="ms">center_focus_strong</span></button>`
          : ST.view === 'side' ? `<div class="pf-seg sm">${[['x', tt('Dari selatan', 'From south')], ['y', tt('Dari timur', 'From east')]].map(([k, l]) => `<button data-ax="${k}" class="${ST.axis === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
        <button class="pf-ib" data-a="png" title="${tt('Unduh PNG', 'Download PNG')}"><span class="ms">download</span></button>
      </div>
      <div class="pf-stage"><div class="pf-cv" id="pfCv"></div>
        <div class="pf-leg"><b>${tt('Spesies', 'Species')}</b>${sp.map(s => `<span><i style="background:${ST.view === '3d' && ST.nat ? natural(s) : color(s)}"></i><em>${s}</em></span>`).join('')}</div>
        <div class="pf-tip" id="pfTip"></div></div>
      <p class="pf-cap">${ST.view === '3d' ? tt(`Gambar 1. Profil tiga dimensi tegakan plot ${ST.plot} (${PLOT.w} × ${PLOT.h} m). Seret untuk memutar, gulir untuk memperbesar.`, `Figure 1. Three-dimensional stand profile, plot ${ST.plot} (${PLOT.w} × ${PLOT.h} m). Drag to rotate, scroll to zoom.`)
        : ST.view === 'side' ? tt(`Gambar 1. Diagram profil vertikal plot ${ST.plot}, dilihat dari ${ST.axis === 'x' ? 'selatan' : 'timur'}.`, `Figure 1. Vertical profile diagram of plot ${ST.plot}, seen from the ${ST.axis === 'x' ? 'south' : 'east'}.`)
        : tt(`Gambar 1. Denah proyeksi tajuk plot ${ST.plot}.`, `Figure 1. Crown projection map of plot ${ST.plot}.`)}</p>
    </section></div>`;
  pg.querySelector('#pfSheet').onchange = e => { ST.sheet = +e.target.value; ST.plot = null; render(); };
  pg.querySelector('#pfPlot').onchange = e => { ST.plot = e.target.value; render(); };
  pg.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { ST.view = b.dataset.v; render(); });
  pg.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { ST.mode = b.dataset.m; render(); });
  pg.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { ST.nat = b.dataset.n === '1'; render(); });
  pg.querySelectorAll('[data-ax]').forEach(b => b.onclick = () => { ST.axis = b.dataset.ax; render(); });
  pg.querySelectorAll('[data-p]').forEach(b => b.onchange = () => { ST.parts[b.dataset.p] = b.checked; view3d?.update(); });
  pg.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'rot') { ST.rot = !ST.rot; b.classList.toggle('on', ST.rot); if (view3d) view3d.controls.autoRotate = ST.rot; }
    if (a === 'sun' && view3d) { view3d.sunA += Math.PI / 4; view3d.placeSun(); }
    if (a === 'reset' && view3d) view3d.resetCamera();
    if (a === 'png') png();
  });
}
function png() {
  const cv = pg.querySelector('#pfCv canvas'); if (!cv) return;
  if (view3d) view3d.renderer.render(view3d.scene, view3d.camera);
  const a = document.createElement('a'); a.download = `profil_${ST.view}_${ST.plot}.png`; a.href = cv.toDataURL('image/png'); a.click();
}
const tip = (e, tr) => {
  const el = pg.querySelector('#pfTip'); if (!el) return;
  if (!tr) { el.classList.remove('on'); return; }
  const r = pg.querySelector('.pf-stage').getBoundingClientRect();
  el.innerHTML = `<b><i style="background:${color(tr.species)}"></i>${tr.species}</b><span>D ${tr.dcm.toFixed(1).replace('.', ',')} cm · T ${tr.height.toFixed(1).replace('.', ',')} m</span><span>X ${tr.x.toFixed(1).replace('.', ',')} · Y ${tr.y.toFixed(1).replace('.', ',')} m</span>`;
  el.style.left = Math.min(e.clientX - r.left + 14, r.width - 190) + 'px'; el.style.top = (e.clientY - r.top + 14) + 'px'; el.classList.add('on');
};

function render() {
  pg = document.getElementById('pg-profil'); if (!pg) return;
  if (view3d) { view3d.dispose(); view3d = null; }
  shell();
  const host = pg.querySelector('#pfCv');
  if (ST.view === '3d') mount3d(host); else canvas2d(host);
}

// ---------- 2D: profil vertikal & denah tajuk (gaya figur jurnal: sumbu L, tick ke luar, Arial) ----------
function niceStep(range, n) { const raw = range / Math.max(n, 1), p = 10 ** Math.floor(Math.log10(raw || 1)), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const darken = (a, k) => mix(a, '#000000', k);
function canvas2d(host) {
  const cv = document.createElement('canvas'); host.appendChild(cv);
  const ctx = cv.getContext('2d'); let hitList = [];
  const draw = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), W = host.clientWidth, H = host.clientHeight; if (!W || !H) return;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    const m = { l: 58, r: 24, t: 24, b: 50 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const side = ST.view === 'side', span = side ? (ST.axis === 'x' ? PLOT.w : PLOT.h) : PLOT.w;
    const top = side ? Math.max(10, ...TR.map(t => t.height)) * 1.08 : PLOT.h;
    // skala sama untuk kedua sumbu agar bentuk tajuk tidak terdistorsi
    const k = Math.min(iw / span, ih / top), ox = m.l, oy = m.t + ih, sx = u => ox + u * k, sy = v => oy - v * k;
    ctx.font = `11px ${FONT}`; ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
    hitList = [];
    if (side) {
      const fr = t => ST.axis === 'x' ? { u: t.x, depth: t.y, L: 270, R: 90 } : { u: t.y, depth: -t.x, L: 180, R: 0 };
      const list = TR.map(t => ({ t, f: fr(t) })).sort((a, b) => b.f.depth - a.f.depth), ds = list.map(o => o.f.depth), d0 = Math.min(...ds, 0), d1 = Math.max(...ds, 1);
      for (const { t, f } of list) {
        const near = 1 - (f.depth - d0) / ((d1 - d0) || 1), fade = (1 - near) * .5, cb = crownBase(t), D = Math.max(t.crDepth, .1);
        const tw = Math.max(t.dbh * k * 1.5, 1.2);
        ctx.fillStyle = mix('#6b4a2e', '#ffffff', fade); ctx.fillRect(sx(f.u) - tw / 2, sy(cb + .3), tw, (cb + .3) * k);
        const rl = radiusAt(t.radii, f.L * Math.PI / 180), rr = radiusAt(t.radii, f.R * Math.PI / 180), n = 24;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) { const hh = D * i / n; ctx[i ? 'lineTo' : 'moveTo'](sx(f.u + rr * profileAt(t, hh)), sy(cb + hh)); }
        for (let i = n; i >= 0; i--) { const hh = D * i / n; ctx.lineTo(sx(f.u - rl * profileAt(t, hh)), sy(cb + hh)); }
        ctx.closePath(); const face = mix(color(t.species), '#ffffff', fade); ctx.fillStyle = face; ctx.fill(); ctx.strokeStyle = darken(face, .4); ctx.lineWidth = 1; ctx.stroke();
        hitList.push({ t, x0: sx(f.u - Math.max(rl, rr)), x1: sx(f.u + Math.max(rl, rr)), y0: sy(t.height), y1: sy(0), d: f.depth });
      }
      ctx.strokeStyle = '#000';
    } else {
      const list = [...TR].sort((a, b) => a.height - b.height);
      for (const t of list) {
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) { const b = i / 48 * Math.PI * 2, r = radiusAt(t.radii, b); ctx[i ? 'lineTo' : 'moveTo'](sx(t.x + Math.sin(b) * r), sy(t.y + Math.cos(b) * r)); }
        ctx.closePath(); ctx.globalAlpha = .55; ctx.fillStyle = color(t.species); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = darken(color(t.species), .35); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx(t.x), sy(t.y), Math.max(1.5, t.dbh * k * 2), 0, 7); ctx.fillStyle = '#3b2a1a'; ctx.fill();
        const r = Math.max(...t.radii); hitList.push({ t, x0: sx(t.x - r), x1: sx(t.x + r), y0: sy(t.y + r), y1: sy(t.y - r), d: -t.height });
      }
      ctx.strokeStyle = '#000'; ctx.strokeRect(sx(0) + .5, sy(PLOT.h) + .5, PLOT.w * k, PLOT.h * k);
    }
    // sumbu L + tick ke luar
    ctx.beginPath(); ctx.moveTo(sx(0) + .5, sy(top)); ctx.lineTo(sx(0) + .5, sy(0) + .5); ctx.lineTo(sx(span), sy(0) + .5); ctx.stroke();
    const xs = niceStep(span, Math.max(3, span * k / 70)), ys = niceStep(top, Math.max(3, top * k / 55));
    ctx.textAlign = 'center';
    for (let u = 0; u <= span + 1e-6; u += xs) { const x = Math.round(sx(u)) + .5; ctx.beginPath(); ctx.moveTo(x, sy(0)); ctx.lineTo(x, sy(0) + 4); ctx.stroke(); ctx.fillStyle = '#000'; ctx.fillText(+u.toFixed(1), x, sy(0) + 16); }
    ctx.textAlign = 'right';
    for (let v = 0; v <= top + 1e-6; v += ys) { const y = Math.round(sy(v)) + .5; ctx.beginPath(); ctx.moveTo(sx(0) - 4, y); ctx.lineTo(sx(0), y); ctx.stroke(); ctx.fillText(+v.toFixed(1), sx(0) - 7, y + 4); }
    ctx.font = `11.5px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText(side ? (ST.axis === 'x' ? tt('Jarak sumbu X (m)', 'X distance (m)') : tt('Jarak sumbu Y (m)', 'Y distance (m)')) : 'X (m)', sx(span / 2), sy(0) + 36);
    ctx.save(); ctx.translate(16, sy(top / 2)); ctx.rotate(-Math.PI / 2); ctx.fillText(side ? tt('Tinggi (m)', 'Height (m)') : 'Y (m)', 0, 0); ctx.restore();
  };
  draw(); new ResizeObserver(draw).observe(host);
  cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const h = hitList.filter(o => x >= o.x0 && x <= o.x1 && y >= o.y0 && y <= o.y1).sort((a, b) => a.d - b.d)[0]; tip(e, h && h.t); });
  cv.addEventListener('mouseleave', () => tip(null, null));
}

// ---------- pohon realistis: ez-tree (MIT, Daniel Greenheck) ----------
let EZ = null;
const ezLib = () => (EZ = EZ || import(`https://esm.sh/@dgreenheck/ez-tree@1.1.0?deps=three@${V}`));
const PRESETS = ['Oak Medium', 'Ash Medium', 'Aspen Medium', 'Oak Large', 'Ash Large', 'Aspen Large'];

// ---------- 3D (dari ThreeView BiometTrics) ----------
let LIB = null;
async function lib() {
  if (!LIB) LIB = Promise.all([import(`https://esm.sh/three@${V}`), import(`https://esm.sh/three@${V}/examples/jsm/controls/OrbitControls.js`)]).then(([T, O]) => ({ THREE: T, OrbitControls: O.OrbitControls }));
  return LIB;
}
function leafTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const ctx = c.getContext('2d'), r = rng('leaves');
  ctx.fillStyle = '#8c8c8c'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    const x = r() * 256, y = r() * 256, a = r() * Math.PI * 2, L = 14 + r() * 16, W = L * .42, g = 195 + Math.floor(r() * 60);
    for (const [dx, dy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) {
      ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.quadraticCurveTo(0, -W, L / 2, 0); ctx.quadraticCurveTo(0, W, -L / 2, 0);
      ctx.fillStyle = `rgb(${g},${g},${g})`; ctx.fill(); ctx.strokeStyle = 'rgba(40,40,40,.55)'; ctx.lineWidth = .8; ctx.stroke(); ctx.restore();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function barkTexture(THREE) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const ctx = c.getContext('2d'), r = rng('bark');
  ctx.fillStyle = '#7a5a3c'; ctx.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 70; i++) { const x = r() * 64, w = 1 + r() * 3, y = r() * 256, l = 30 + r() * 120; ctx.fillStyle = `rgba(${40 + r() * 30},${28 + r() * 20},${18 + r() * 12},${.35 + r() * .4})`; ctx.fillRect(x, y, w, l); ctx.fillRect(x, y - 256, w, l); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
}
async function mount3d(host) {
  let L; try { L = await lib(); } catch (e) { host.innerHTML = `<p class="pf-err">${tt('Pustaka 3D gagal dimuat. Periksa koneksi internet.', '3D library failed to load. Check your connection.')}</p>`; return; }
  if (!host.isConnected) return;
  view3d = new Forest3D(host, L, { trees: TR, plot: PLOT, mode: ST.mode, parts: ST.parts, rot: ST.rot, nat: ST.nat, onHover: tip });
}

export class Forest3D {
  constructor(host, { THREE, OrbitControls }, o) {
    Object.assign(this, { host, THREE, o });
    const R = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: !!o.transparent });
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(R.domElement);
    this.scene = new THREE.Scene(); if (!o.transparent) this.scene.background = new THREE.Color(0xffffff);
    this.camera = new THREE.PerspectiveCamera(o.fov || 40, 1, .3, 2000);
    this.controls = new OrbitControls(this.camera, R.domElement); Object.assign(this.controls, { enableDamping: true, dampingFactor: .08, autoRotate: !!o.rot, autoRotateSpeed: o.rotSpeed || .8, enableZoom: o.zoom !== false, maxPolarAngle: Math.PI * .49 });
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a7a, 1.4));
    this.sun = new THREE.DirectionalLight(0xffffff, 1.8); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0005; this.sunA = .8;
    this.scene.add(this.sun, this.sun.target);
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.leafTex = leafTexture(THREE); this.barkTex = barkTexture(THREE); this.mats = new Map();
    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: .9 }); this.trunkTexMat = new THREE.MeshStandardMaterial({ map: this.barkTex, roughness: .9 });
    this.pickMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2();
    this.ground(); this.placeSun(); this.resetCamera(); this.update();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); this.resize();
    const el = R.domElement;
    if (o.onHover) { el.addEventListener('pointermove', e => { if (e.buttons) return o.onHover(null, null); o.onHover(e, this.pick(e)); }); el.addEventListener('pointerleave', () => o.onHover(null, null)); }
    this.vis = true; this.io = new IntersectionObserver(es => { this.vis = es[0].isIntersecting; }); this.io.observe(host);
    const loop = () => { if (this.dead) return; this.raf = requestAnimationFrame(loop); if (!this.vis || document.hidden) return; this.controls.update(); R.render(this.scene, this.camera); };
    loop();
  }
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.controls.dispose(); this.renderer.dispose(); this.renderer.domElement.remove(); }
  resize() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.renderer.setSize(w, h, false); Object.assign(this.renderer.domElement.style, { width: '100%', height: '100%', display: 'block' }); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  W(x, y, z) { const P = this.o.plot; return new this.THREE.Vector3(x - P.w / 2, z, -(y - P.h / 2)); }
  tz(x, y) { return this.o.terr ? this.o.terr(x, y) : 0; }
  ground() {
    const THREE = this.THREE, P = this.o.plot, T = !!this.o.terr, nx = T ? Math.round(P.w) : 1, ny = T ? Math.round(P.h) : 1;
    const g = new THREE.PlaneGeometry(P.w, P.h, nx, ny); g.rotateX(-Math.PI / 2);
    if (T) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, this.tz(a.getX(i) + P.w / 2, -a.getZ(i) + P.h / 2)); g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: this.o.groundColor || 0xd9cfae, roughness: 1, side: THREE.DoubleSide })); m.receiveShadow = true; this.scene.add(m); this.gm = m;
    // garis grid mengikuti permukaan tanah (sampel tiap 1 m)
    const pts = [], st = P.w > 30 && !T ? 5 : 1, L = (x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k < n; k++) { const xa = x0 + (x1 - x0) * k / n, ya = y0 + (y1 - y0) * k / n, xb = x0 + (x1 - x0) * (k + 1) / n, yb = y0 + (y1 - y0) * (k + 1) / n; pts.push(this.W(xa, ya, this.tz(xa, ya) + .03), this.W(xb, yb, this.tz(xb, yb) + .03)); } };
    for (let x = 0; x <= P.w + 1e-6; x += st) L(x, 0, x, P.h);
    for (let y = 0; y <= P.h + 1e-6; y += st) L(0, y, P.w, y);
    this.gl = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: this.o.gridColor || 0xc9bf9c })); this.scene.add(this.gl);
    // sisi blok tanah (seperti potongan tanah di SExI-FS)
    if (T) { let lo = Infinity; for (let x = 0; x <= P.w; x++) for (let y = 0; y <= P.h; y++) lo = Math.min(lo, this.tz(x, y)); lo -= (this.o.soilDepth ?? 1.6);
      const pos = [], side = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k < n; k++) { const xa = x0 + (x1 - x0) * k / n, ya = y0 + (y1 - y0) * k / n, xb = x0 + (x1 - x0) * (k + 1) / n, yb = y0 + (y1 - y0) * (k + 1) / n, A = this.W(xa, ya, this.tz(xa, ya)), B = this.W(xb, yb, this.tz(xb, yb)), C = this.W(xb, yb, lo), D = this.W(xa, ya, lo); pos.push(...A.toArray(), ...D.toArray(), ...B.toArray(), ...B.toArray(), ...D.toArray(), ...C.toArray()); } };
      side(0, 0, P.w, 0); side(P.w, 0, P.w, P.h); side(P.w, P.h, 0, P.h); side(0, P.h, 0, 0);
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.computeVertexNormals();
      this.gs = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x5e4228, roughness: 1, side: THREE.DoubleSide })); this.scene.add(this.gs); }
  }
  placeSun() { const R = Math.max(this.o.plot.w, this.o.plot.h); this.sun.position.set(Math.cos(this.sunA) * R, R * 1.2, Math.sin(this.sunA) * R); const c = this.sun.shadow.camera; c.left = c.bottom = -R * .9; c.right = c.top = R * .9; c.far = R * 4; c.updateProjectionMatrix(); }
  resetCamera() { const top = Math.max(8, ...this.o.trees.map(t => t.height)), R = Math.max(this.o.plot.w, this.o.plot.h, top * 1.25), k = this.o.camK || 1; this.camera.position.set(R * 1.15 * k, R * .7 * k, R * 1.35 * k); this.controls.target.set(0, this.o.targetY ?? top * .42, 0); this.controls.update(); }
  mat(sp) {
    const key = this.o.mode + sp;
    if (!this.mats.has(key)) { const c = new this.THREE.Color(this.o.texFn ? this.o.texFn(sp) : this.o.nat ? natural(sp) : color(sp)); if (this.o.texFn && this.o.mode === 'tex') c.lerp(new this.THREE.Color(0xffffff), .3); this.mats.set(key, new this.THREE.MeshStandardMaterial(this.o.mode === 'tex' ? { color: c, map: this.leafTex, roughness: .9 } : { color: c, roughness: .75 })); }
    return this.mats.get(key);
  }
  crownVerts(t, RINGS = 12, SEG = 24) {
    const depth = Math.max(t.crDepth, .1), v = [];
    for (let r = 0; r <= RINGS; r++) { const hh = depth * r / RINGS, p = r === 0 || r === RINGS ? 0 : profileAt(t, hh); for (let s = 0; s < SEG; s++) { const b = s / SEG * Math.PI * 2, rad = radiusAt(t.radii, b) * p; v.push([Math.sin(b) * rad, hh, -Math.cos(b) * rad]); } }
    return { v, R: RINGS, S: SEG };
  }
  crownGeo(t, cv) {
    const { v, R, S } = cv, pos = [], uv = [], idx = [], depth = Math.max(t.crDepth, .1), avgR = t.radii.reduce((a, b) => a + b, 0) / 8;
    for (let r = 0; r <= R; r++) for (let s = 0; s <= S; s++) { pos.push(...v[r * S + (s % S)]); uv.push(s / S * Math.max(avgR, .5) * 1.6, r / R * depth * .5); }
    for (let r = 0; r < R; r++) for (let s = 0; s < S; s++) { const a = r * (S + 1) + s, b = a + 1, c = a + S + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new this.THREE.BufferGeometry(); g.setAttribute('position', new this.THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new this.THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  async real() {
    const THREE = this.THREE, o = this.o; let M; try { M = await ezLib(); } catch (e) { o.mode = 'tex'; return this.update(); }
    if (this.dead) return; for (const c of [...this.group.children]) this.group.remove(c);
    const sp = [...new Set(o.trees.map(t => t.species))].sort();
    for (const t of o.trees) {
      const tr = new M.Tree(); tr.loadPreset(PRESETS[sp.indexOf(t.species) % PRESETS.length]);
      let h = 0; for (const c of String(t.key)) h = (h * 31 + c.charCodeAt(0)) >>> 0; tr.options.seed = h % 100000;
      tr.options.leaves.tint = new THREE.Color(natural(t.species)).lerp(new THREE.Color(0xffffff), .35).getHex();
      tr.generate();
      const bb = new THREE.Box3().setFromObject(tr), k = t.height / Math.max(bb.max.y - bb.min.y, .01);
      const cw = 2 * t.radii.reduce((x, y) => x + y, 0) / 8, kx = Math.min(k, cw / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z, .01) * 1.15); tr.scale.set(kx, k, kx); tr.position.copy(this.W(t.x, t.y, this.tz(t.x, t.y))); tr.rotation.y = (h % 628) / 100;
      tr.traverse(x => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; x.userData.tree = t; } });
      this.group.add(tr);
    }
  }
  update() {
    if (this.o.mode === 'real') return this.real();
    const THREE = this.THREE, o = this.o, P = o.parts, wire = o.mode === 'wire';
    for (const c of [...this.group.children]) { this.group.remove(c); c.traverse(x => x.geometry && x.geometry.dispose()); }
    const wl = [], wc = [], br = [], ro = [], lv = [], col = new THREE.Color();
    for (const t of o.trees) {
      const base = this.W(t.x, t.y, this.tz(t.x, t.y)), cb = crownBase(t), r = rng(t.key), g = new THREE.Group(); g.position.copy(base);
      const tr = Math.max(t.dbh / 2, .03), th = P.crown ? cb + Math.max(t.crDepth, .1) * .35 : t.height;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(tr * .55, tr, th, 8), o.mode === 'tex' ? this.trunkTexMat : this.trunkMat);
      trunk.position.y = th / 2; trunk.castShadow = true; trunk.userData.tree = t; g.add(trunk);
      const cv = this.crownVerts(t), geo = this.crownGeo(t, cv);
      const crown = new THREE.Mesh(geo, P.crown && !wire ? this.mat(t.species) : this.pickMat); crown.position.y = cb; crown.castShadow = crown.receiveShadow = P.crown && !wire; crown.userData.tree = t; g.add(crown);
      if (P.crown && wire) {
        col.set(o.wireFn ? o.wireFn(t.species) : o.wirePal ? o.wirePal[[...new Set(o.trees.map(x => x.species))].sort().indexOf(t.species) % o.wirePal.length] : o.nat ? natural(t.species) : color(t.species)); const add = (a, b) => { wl.push(base.x + a[0], base.y + cb + a[1], base.z + a[2], base.x + b[0], base.y + cb + b[1], base.z + b[2]); wc.push(col.r, col.g, col.b, col.r, col.g, col.b); };
        const { v, R, S } = cv; for (let ri = 1; ri < R; ri++) for (let s = 0; s < S; s++) add(v[ri * S + s], v[ri * S + (s + 1) % S]); for (let s = 0; s < S; s++) for (let ri = 0; ri < R; ri++) add(v[ri * S + s], v[(ri + 1) * S + s]);
      }
      if (P.branches) { const D = Math.max(t.crDepth, .1), n = 6 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { const h0 = cb + D * (.05 + .6 * i / n), b = r() * Math.PI * 2, hh = Math.min(h0 - cb + D * (.15 + r() * .25), D * .95), reach = radiusAt(t.radii, b) * profileAt(t, hh) * .85; br.push(base.x, base.y + h0, base.z, base.x + Math.sin(b) * reach, base.y + cb + hh, base.z - Math.cos(b) * reach); } }
      if (P.roots) { const zone = Math.min(Math.max(20 * t.dbh, .6), 8); const grow = (x, y, z, a, len, d) => { const nx = x + Math.sin(a) * len, nz = z - Math.cos(a) * len, ny = y - len * (.15 + r() * .25); ro.push(x, y, z, nx, ny, nz); if (d < 3) { const k = 1 + Math.floor(r() * 2); for (let j = 0; j < k; j++) grow(nx, ny, nz, a + (r() - .5) * 1.3, len * (.55 + r() * .2), d + 1); } }; const nR = 4 + Math.floor(r() * 3); for (let i = 0; i < nR; i++) grow(base.x, base.y - .05, base.z, i / nR * Math.PI * 2 + r() * .5, zone * .45, 0); }
      if (P.leaves) { const D = Math.max(t.crDepth, .1), avgR = t.radii.reduce((a, b) => a + b, 0) / 8, n = Math.min(Math.round(avgR * D * 14), 400), c = new THREE.Color(o.nat ? natural(t.species) : color(t.species)); for (let i = 0; i < n; i++) { const hh = D * (.05 + r() * .9), b = r() * Math.PI * 2, rad = radiusAt(t.radii, b) * profileAt(t, hh) * (.75 + r() * .3); lv.push({ x: base.x + Math.sin(b) * rad, y: base.y + cb + hh, z: base.z - Math.cos(b) * rad, rx: r() * 6.28, ry: r() * 6.28, s: .18 + Math.min(avgR, 4) * .05, c: c.clone().offsetHSL(0, 0, (r() - .5) * .12) }); } }
      this.group.add(g);
    }
    const seg = (arr, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return new THREE.LineSegments(g, mat); };
    if (wl.length) { const s = seg(wl, new THREE.LineBasicMaterial({ vertexColors: true })); s.geometry.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); this.group.add(s); }
    if (br.length) this.group.add(seg(br, new THREE.LineBasicMaterial({ color: 0x6b4a2e })));
    if (ro.length) this.group.add(seg(ro, new THREE.LineBasicMaterial({ color: this.o.rootColor || 0x8c6a46 })));
    if (lv.length) {
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32); x.beginPath(); x.moveTo(0, 30); x.quadraticCurveTo(-22, 0, 0, -30); x.quadraticCurveTo(22, 0, 0, 30); x.fillStyle = '#fff'; x.fill();
      const tex = new THREE.CanvasTexture(c), inst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1.6), new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, side: THREE.DoubleSide, roughness: .8 }), lv.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
      lv.forEach((l, i) => { q.setFromEuler(e.set(l.rx, l.ry, 0)); m.compose(p.set(l.x, l.y, l.z), q, s.setScalar(l.s)); inst.setMatrixAt(i, m); inst.setColorAt(i, l.c); }); inst.castShadow = true; this.group.add(inst);
    }
  }
  pick(e) {
    const r = this.renderer.domElement.getBoundingClientRect(); this.ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); this.ray.setFromCamera(this.ptr, this.camera);
    const ms = []; this.group.traverse(x => { if (x.isMesh && x.userData.tree) ms.push(x); }); return this.ray.intersectObjects(ms, false)[0]?.object.userData.tree || null;
  }
}

// ---------- rute ----------
const page = () => (location.hash || '#landing').slice(1).split('/')[0];
function route() { if (page() === 'profil') render(); else if (view3d) { view3d.dispose(); view3d = null; } }
addEventListener('hashchange', () => setTimeout(route, 30));
setTimeout(route, 300);
window.ebProfil = { render, Forest3D, lib, demo, color, natural, prime: T => { COLOR = new Map(); [...new Set(T.map(t => t.species))].sort().forEach(color); } };
