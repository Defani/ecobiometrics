// ===== EcoBiometrics: proyek bernama, layar awal (backstage), simpan otomatis, Google Drive =====
// Proyek disimpan di perangkat (IndexedDB) dan, bila pengguna masuk dengan akun Google,
// di Google Drive pengguna sendiri (folder "EcoBiometrics", cakupan drive.file).
(() => {
  'use strict';
  // Isi dengan OAuth Client ID (jenis "Web application") dari Google Cloud Console.
  // Asal JavaScript yang diizinkan: https://ecobiometrics.vercel.app (dan http://localhost:8765 untuk uji).
  const GOOGLE_CLIENT_ID = (window.EB_CONFIG && window.EB_CONFIG.googleClientId) || window.EB_GOOGLE_CLIENT_ID || '';
  const SCOPE = 'https://www.googleapis.com/auth/drive.file openid email profile';
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = m => (typeof toast === 'function' ? toast(m) : console.log(m));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };

  // ---------- serialisasi (Set ↔ array) ----------
  const enc = o => JSON.stringify(o, (k, v) => v instanceof Set ? { __set: [...v] } : v instanceof Map ? { __map: [...v] } : v);
  const dec = s => JSON.parse(s, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? (v.__set ? new Set(v.__set) : v.__map ? new Map(v.__map) : v) : v);
  function snapshot() {
    if (BOOK.sheets[BOOK.cur]) BOOK.sheets[BOOK.cur].st = shSnap();
    const sheets = BOOK.sheets.map(s => ({ title: s.title, st: s.st }));
    const rows = sheets.reduce((a, s) => a + (s.st?.rows?.length || 0), 0);
    return { v: 1, app: 'EcoBiometrics', P: { ...P }, book: { cur: BOOK.cur, sheets }, meta: { rows, sheets: sheets.length, names: sheets.map(s => s.title) } };
  }
  function restore(d) {
    if (!d || !d.book || !d.book.sheets) throw new Error(tt('Berkas proyek tidak dikenali.', 'Unrecognised project file.'));
    Object.assign(P, d.P || {}); ls.set('eb-proj', JSON.stringify(P));
    S.wb = null; const sel = document.getElementById('sheet'); if (sel) sel.hidden = true;
    BOOK = { sheets: d.book.sheets, cur: Math.min(d.book.cur || 0, d.book.sheets.length - 1) };
    if (BOOK.sheets.length) shRestore(BOOK.sheets[BOOK.cur].st);
    if (typeof renderCurrent === 'function') renderCurrent();
    if (typeof shBar === 'function') shBar();
  }

  // ---------- penyimpanan perangkat (IndexedDB) ----------
  const IDB = (() => {
    let dbp = null;
    const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('eb-projects', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const x = d.transaction('p', mode), st = x.objectStore('p'); const q = fn(st); x.oncomplete = () => res(q && q.result); x.onerror = () => rej(x.error); }); };
    return {
      list: async () => ((await tx('readonly', s => s.getAll())) || []).map(p => ({ id: p.id, name: p.name, modified: p.modified, created: p.created, meta: p.meta, where: 'local' })),
      get: id => tx('readonly', s => s.get(id)),
      put: p => tx('readwrite', s => s.put(p)),
      del: id => tx('readwrite', s => s.delete(id)),
    };
  })();

  // ---------- Google Drive ----------
  const GD = (() => {
    let token = null, exp = 0, user = null, folder = null, tc = null, gisP = null;
    try { const s = JSON.parse(sessionStorage.getItem('eb-gd') || 'null'); if (s && s.exp > Date.now() + 60e3) ({ token, exp, user } = s); } catch (e) { }
    const keep = () => { try { sessionStorage.setItem('eb-gd', JSON.stringify({ token, exp, user })); } catch (e) { } };
    const loadGis = () => gisP || (gisP = new Promise((res, rej) => { if (window.google?.accounts?.oauth2) return res(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = res; s.onerror = () => rej(new Error(tt('Layanan masuk Google tidak dapat dimuat.', 'Could not load Google sign-in.'))); document.head.appendChild(s); }));
    async function signIn(silent) {
      // Supabase Auth: token Drive berasal dari login Google (provider_token)
      if (window.ebAuth?.configured) { const a = ebAuth.driveToken; if (a) { token = a; exp = Date.now() + 50 * 60e3; user = ebAuth.user; return; } if (silent) throw new Error(tt('Hubungkan Google Drive terlebih dahulu (menu Akun).', 'Connect Google Drive first (Account menu).')); await ebAuth.connectDrive(); return new Promise(() => { }); }
      if (!GOOGLE_CLIENT_ID) throw new Error('noclient');
      await loadGis();
      return new Promise((res, rej) => {
        tc = google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID, scope: SCOPE,
          callback: async r => { if (r.error) return rej(new Error(r.error)); token = r.access_token; exp = Date.now() + (r.expires_in || 3600) * 1000; try { user = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + token } })).json(); } catch (e) { user = null; } keep(); ls.set('eb-gd-hint', user?.email || '1'); res(user); },
          error_callback: e => rej(new Error(e?.type || 'popup'))
        });
        tc.requestAccessToken({ prompt: silent ? '' : 'select_account', hint: ls.get('eb-gd-hint') || undefined });
      });
    }
    function signOut() { try { window.ebAuth?.signOut(); } catch (e) { } if (token && window.google?.accounts?.oauth2) try { google.accounts.oauth2.revoke(token); } catch (e) { } token = null; exp = 0; user = null; folder = null; try { sessionStorage.removeItem('eb-gd'); } catch (e) { } ls.del('eb-gd-hint'); }
    const ok = () => { const a = window.ebAuth?.driveToken; if (a && a !== token) { token = a; exp = Date.now() + 50 * 60e3; } return token && exp > Date.now() + 30e3; };
    async function api(path, opt = {}) {
      if (!ok()) await signIn(true);
      const r = await fetch(path.startsWith('http') ? path : 'https://www.googleapis.com/drive/v3/' + path, { ...opt, headers: { Authorization: 'Bearer ' + token, ...(opt.headers || {}) } });
      if (r.status === 401) { token = null; throw new Error(tt('Sesi Google berakhir, silakan masuk lagi.', 'Google session expired, please sign in again.')); }
      if (!r.ok) throw new Error('Drive ' + r.status + ': ' + (await r.text()).slice(0, 160));
      return r;
    }
    async function ensureFolder() {
      if (folder) return folder;
      const q = encodeURIComponent("appProperties has { key='eb' and value='root' } and trashed=false and mimeType='application/vnd.google-apps.folder'");
      const f = (await (await api(`files?q=${q}&fields=files(id)&spaces=drive`)).json()).files || [];
      if (f.length) return (folder = f[0].id);
      const c = await (await api('files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'EcoBiometrics', mimeType: 'application/vnd.google-apps.folder', appProperties: { eb: 'root' } }) })).json();
      return (folder = c.id);
    }
    async function list() {
      const q = encodeURIComponent("appProperties has { key='eb' and value='proj' } and trashed=false");
      const f = (await (await api(`files?q=${q}&orderBy=modifiedTime desc&pageSize=100&fields=files(id,name,modifiedTime,createdTime,size,appProperties)&spaces=drive`)).json()).files || [];
      return f.map(x => ({ id: x.id, name: x.name.replace(/\.ebproj\.json$/i, ''), modified: Date.parse(x.modifiedTime), created: Date.parse(x.createdTime), size: +x.size || 0, meta: { rows: +(x.appProperties?.rows || 0), sheets: +(x.appProperties?.sheets || 0) }, where: 'drive' }));
    }
    async function save(id, name, data) {
      const meta = { name: name + '.ebproj.json', mimeType: 'application/json', appProperties: { eb: 'proj', rows: String(data.meta.rows), sheets: String(data.meta.sheets) } };
      if (!id) meta.parents = [await ensureFolder()];
      const b = 'ebb' + uid(), body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${enc(data)}\r\n--${b}--`;
      const r = await api(`https://www.googleapis.com/upload/drive/v3/files${id ? '/' + id : ''}?uploadType=multipart&fields=id`, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body });
      return (await r.json()).id;
    }
    const load = async id => dec(await (await api(`files/${id}?alt=media`)).text());
    const rename = (id, name) => api(`files/${id}?fields=id`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name + '.ebproj.json' }) });
    const trash = id => api(`files/${id}?fields=id`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) });
    return { signIn, signOut, list, save, load, rename, trash, get user() { if (window.ebAuth?.configured) return ebAuth.user; return ok() ? user : (token ? user : null); }, get on() { return window.ebAuth?.configured ? !!ebAuth.driveToken : !!token; }, get configured() { return !!GOOGLE_CLIENT_ID || !!window.ebAuth?.configured; } };
  })();

  // ---------- proyek aktif dan simpan otomatis ----------

  // ---------- Proyek akun (Supabase, tabel public.projects, dilindungi RLS per pengguna) ----------
  const CL = (() => {
    const c = () => { const x = window.ebAuth?.client; if (!x || !window.ebAuth.session) throw new Error(tt('Masuk ke akun terlebih dahulu.', 'Sign in first.')); return x.from('projects'); };
    const chk = r => { if (r.error) throw new Error(r.error.message); return r.data; };
    return {
      get on() { return !!(window.ebAuth?.session && window.ebAuth?.client); },
      list: async () => (chk(await c().select('id,name,meta,created_at,modified_at').order('modified_at', { ascending: false }).limit(200)) || []).map(x => ({ id: x.id, name: x.name, modified: Date.parse(x.modified_at), created: Date.parse(x.created_at), meta: x.meta || {}, where: 'cloud' })),
      save: async (id, name, data) => { const row = { name, meta: data.meta, data: enc(data), modified_at: new Date().toISOString() }; if (id) { chk(await c().update(row).eq('id', id)); return id; } return chk(await c().insert(row).select('id').single()).id; },
      load: async id => dec(chk(await c().select('data').eq('id', id).single()).data),
      rename: async (id, name) => chk(await c().update({ name, modified_at: new Date().toISOString() }).eq('id', id)),
      trash: async id => chk(await c().delete().eq('id', id)),
    };
  })();
  const BK = w => w === 'drive' ? GD : w === 'cloud' ? CL : null;
  let CUR = null; // { id, name, where }
  try { CUR = JSON.parse(ls.get('eb-cur') || 'null'); } catch (e) { CUR = null; }
  let lastSig = '', saving = false, status = 'idle';
  const keepCur = () => CUR ? ls.set('eb-cur', JSON.stringify(CUR)) : ls.del('eb-cur');
  async function saveNow(quiet) {
    if (!CUR || saving) return; const d = snapshot(); if (!d.book.sheets.length) return;
    const s = enc(d); if (s === lastSig && quiet) return;
    saving = true; setStatus('saving');
    try {
      const now = Date.now();
      if (BK(CUR.where)) { CUR.id = await BK(CUR.where).save(CUR.id, CUR.name, d); }
      else { const old = await IDB.get(CUR.id); await IDB.put({ id: CUR.id, name: CUR.name, created: old?.created || now, modified: now, meta: d.meta, data: s }); }
      lastSig = s; keepCur(); setStatus('saved'); if (!quiet) say(tt(`Proyek "${CUR.name}" disimpan.`, `Project "${CUR.name}" saved.`));
    } catch (e) { setStatus('error'); say(tt('Gagal menyimpan: ', 'Save failed: ') + e.message); }
    saving = false;
  }
  setInterval(() => { if (CUR && document.visibilityState === 'visible') saveNow(true); }, 15000);
  window.addEventListener('beforeunload', () => { if (CUR && CUR.where === 'local') saveNow(true); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && CUR) { e.preventDefault(); saveNow(false); } });

  async function openProject(p) {
    try {
      setStatus('saving');
      const d = BK(p.where) ? await BK(p.where).load(p.id) : dec((await IDB.get(p.id)).data);
      restore(d); CUR = { id: p.id, name: p.name, where: p.where }; keepCur(); lastSig = enc(snapshot()); setStatus('saved');
      hideStart(); if (typeof go === 'function') go('data');
      say(tt(`Proyek "${p.name}" dibuka.`, `Project "${p.name}" opened.`));
    } catch (e) { setStatus('error'); say(tt('Gagal membuka proyek: ', 'Could not open project: ') + e.message); }
  }
  async function createProject(name, where, build) {
    build(); CUR = { id: BK(where) ? null : uid(), name, where }; lastSig = ''; await saveNow(true); keepCur();
    hideStart(); if (typeof go === 'function') go('data'); say(tt(`Proyek "${name}" dibuat.`, `Project "${name}" created.`));
  }

  // ---------- templat ----------
  const LOC = ['Kode Plot', 'Zona', 'Lereng', 'Lintang', 'Bujur', 'Elevasi (m)', 'Tanggal', 'Pengamat'];
  const SPP = ['Nama Lokal', 'Nama Ilmiah', 'Famili'];
  const PROF = ['Posisi X (m)', 'Posisi Y (m)', 'Tajuk x− (m)', 'Tajuk x+ (m)', 'Tajuk y− (m)', 'Tajuk y+ (m)'];
  const STAGES = [
    { k: 'Pohon', size: '20 x 20 m', cols: ['No', ...LOC, ...SPP, 'Tingkat', 'Ukuran Subplot', 'Jumlah', 'Keliling (cm)', 'Diameter (cm)', 'Tinggi Bebas Cabang (m)', 'Tinggi (m)', ...PROF, 'Keterangan'] },
    { k: 'Tiang', size: '10 x 10 m', cols: ['No', ...LOC, ...SPP, 'Tingkat', 'Ukuran Subplot', 'Jumlah', 'Keliling (cm)', 'Diameter (cm)', 'Tinggi Bebas Cabang (m)', 'Tinggi (m)', ...PROF, 'Keterangan'] },
    { k: 'Pancang', size: '5 x 5 m', cols: ['No', ...LOC, ...SPP, 'Tingkat', 'Ukuran Subplot', 'Jumlah', 'Diameter (cm)', 'Tinggi (m)', 'Keterangan'] },
    { k: 'Semai', size: '2 x 2 m', cols: ['No', ...LOC, ...SPP, 'Tingkat', 'Ukuran Subplot', 'Jumlah', 'Tinggi (m)', 'Keterangan'] },
  ];
  const MANG = [
    { k: 'Pohon', size: '10 x 10 m', cols: ['No', ...LOC, ...SPP, 'Tingkat', 'Ukuran Subplot', 'Jumlah', 'Keliling (cm)', 'Diameter (cm)', 'Tinggi (m)', ...PROF, 'Salinitas (‰)', 'Substrat', 'Keterangan'] },
    { k: 'Pancang', size: '5 x 5 m', cols: ['No', ...LOC, ...SPP, 'Tingkat', 'Ukuran Subplot', 'Jumlah', 'Diameter (cm)', 'Tinggi (m)', 'Salinitas (‰)', 'Keterangan'] },
    { k: 'Semai', size: '2 x 2 m', cols: ['No', ...LOC, ...SPP, 'Tingkat', 'Ukuran Subplot', 'Jumlah', 'Tinggi (m)', 'Keterangan'] },
  ];
  function sheetAoa(def, n = 15) {
    const iT = def.cols.indexOf('Tingkat'), iU = def.cols.indexOf('Ukuran Subplot'), iN = def.cols.indexOf('Jumlah');
    const rows = Array.from({ length: n }, (_, i) => def.cols.map((c, j) => j === 0 ? i + 1 : j === iT ? def.k : j === iU ? def.size : j === iN ? 1 : ''));
    return [def.cols, ...rows];
  }
  function buildBook(defs) {
    BOOKING = true; const sheets = [];
    const NUM = /\((m|cm|‰|%)\)|^(No|Jumlah|Lintang|Bujur)$/;
    defs.forEach(d => { loadTable(sheetAoa(d), d.k); S.wb = null; S.types = S.hdr.map((h, i) => NUM.test(h) ? 'num' : S.types[i]); sheets.push({ title: d.k, st: shSnap() }); });
    BOOKING = false; BOOK = { sheets, cur: 0 }; shRestore(sheets[0].st); renderCurrent(); shBar();
  }
  const TPL = () => [
    { id: 'veg', ic: 'forest', n: tt('Inventarisasi vegetasi', 'Vegetation inventory'), d: tt('Lembar Pohon, Tiang, Pancang, Semai berurutan. Pohon dan tiang dengan kolom profil hutan (X, Y, tajuk x−/x+, y−/y+).', 'Tree, Pole, Sapling, Seedling sheets in order. Trees and poles with forest-profile columns (X, Y, crown x−/x+, y−/y+).'), build: () => buildBook(STAGES), art: 'veg' },
    { id: 'mang', ic: 'water', n: tt('Inventarisasi mangrove', 'Mangrove inventory'), d: tt('Pohon 10×10 m, Pancang 5×5 m, Semai 2×2 m, dengan salinitas dan substrat.', 'Tree 10×10 m, Sapling 5×5 m, Seedling 2×2 m, with salinity and substrate.'), build: () => buildBook(MANG), art: 'mang' },
    { id: 'blank', ic: 'note_add', n: tt('Proyek kosong', 'Blank project'), d: tt('Satu lembar kosong; isi atau tempel data sendiri.', 'One empty sheet; type or paste your own data.'), build: () => buildBook([{ k: tt('Lembar1', 'Sheet1'), size: '', cols: ['No', 'Kode Plot', 'Nama Ilmiah', 'Jumlah', 'Diameter (cm)', 'Tinggi (m)'] }]), art: 'blank' },
    { id: 'demo', ic: 'menu_book', n: tt('Dari data tutorial', 'From tutorial data'), d: tt('40 plot hutan pegunungan rekaan; semua contoh di ebook memakai data ini.', '40 fictional montane plots; every ebook example uses this data.'), build: null, art: 'demo' },
  ];
  const ART = {
    veg: `<svg viewBox="0 0 160 90"><defs><linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7f3df"/><stop offset="1" stop-color="#cfe6c0"/></linearGradient></defs><rect width="160" height="90" fill="url(#gv)"/><path d="M0 74h160v16H0z" fill="#9cc58a"/><g fill="#3f7d3a"><circle cx="34" cy="34" r="17"/><rect x="31" y="44" width="6" height="32" fill="#7a5230"/><circle cx="70" cy="44" r="12"/><rect x="68" y="52" width="4" height="24" fill="#7a5230"/><circle cx="100" cy="54" r="8"/><rect x="99" y="58" width="3" height="18" fill="#7a5230"/><circle cx="132" cy="64" r="5"/><rect x="131" y="66" width="2" height="10" fill="#7a5230"/></g><g fill="#fff" font-family="system-ui,sans-serif" font-size="6.5" font-weight="700" text-anchor="middle"><text x="34" y="85">Pohon</text><text x="70" y="85">Tiang</text><text x="100.5" y="85">Pancang</text><text x="132" y="85">Semai</text></g><path d="M14 18h60M14 18v4M74 18v4" stroke="#2f5d34" stroke-width="1.2" fill="none"/><text x="30" y="15" font-size="7" fill="#2f5d34" font-family="system-ui">x− · x+</text></svg>`,
    mang: `<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#e3f1f4"/><path d="M0 62q20-6 40 0t40 0 40 0 40 0v28H0z" fill="#9fcfdb"/><g stroke="#6b4a2b" stroke-width="2" fill="none"><path d="M40 46v14M40 52q-8 4-12 12M40 52q8 4 12 12M40 56q-4 4-6 10M40 56q4 4 6 10"/><path d="M104 42v18M104 50q-10 5-14 14M104 50q10 5 14 14M104 54q-5 5-7 12M104 54q5 5 7 12"/></g><g fill="#2f7d5b"><ellipse cx="40" cy="38" rx="18" ry="11"/><ellipse cx="104" cy="34" rx="22" ry="13"/></g><circle cx="136" cy="18" r="8" fill="#f5c76b"/></svg>`,
    blank: `<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#f1f3f1"/><rect x="44" y="12" width="72" height="66" rx="3" fill="#fff" stroke="#cfd6cf"/><g stroke="#e1e6e1">${[24, 34, 44, 54, 64].map(y => `<path d="M44 ${y}h72"/>`).join('')}<path d="M62 12v66M80 12v66M98 12v66"/></g><circle cx="116" cy="74" r="11" fill="#3f7d3a"/><path d="M116 68v12M110 74h12" stroke="#fff" stroke-width="2.4"/></svg>`,
    demo: `<svg viewBox="0 0 160 90"><defs><linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f5d34"/><stop offset="1" stop-color="#4f8f47"/></linearGradient></defs><rect width="160" height="90" fill="url(#gd)"/><path d="M0 70l30-28 22 18 30-34 30 30 20-14 28 22v26H0z" fill="#ffffff22"/><rect x="18" y="16" width="52" height="60" rx="3" fill="#fff"/><g fill="#cfe6c0"><rect x="24" y="24" width="40" height="5"/><rect x="24" y="34" width="30" height="4"/><rect x="24" y="42" width="36" height="4"/><rect x="24" y="50" width="26" height="4"/></g><g fill="#f3d29a"><rect x="86" y="52" width="10" height="20"/><rect x="100" y="40" width="10" height="32"/><rect x="114" y="30" width="10" height="42"/><rect x="128" y="46" width="10" height="26"/></g></svg>`,
  };

  // ---------- layar awal (backstage) ----------
  let el = null, VIEW = 'home', FILTER = 'all', Q = '';
  const ago = ms => { if (!ms) return ''; const s = (Date.now() - ms) / 1000; if (s < 60) return tt('baru saja', 'just now'); if (s < 3600) return tt(`${Math.round(s / 60)} menit lalu`, `${Math.round(s / 60)} min ago`); if (s < 86400) return tt(`${Math.round(s / 3600)} jam lalu`, `${Math.round(s / 3600)} h ago`); return new Date(ms).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const greet = () => { const h = new Date().getHours(); return h < 11 ? tt('Selamat pagi', 'Good morning') : h < 15 ? tt('Selamat siang', 'Good afternoon') : h < 19 ? tt('Selamat sore', 'Good evening') : tt('Selamat malam', 'Good evening'); };
  let CACHE = { local: [], drive: [], cloud: [], err: '' };
  async function refresh() {
    CACHE.local = await IDB.list().catch(() => []);
    CACHE.err = '';
    if (CL.on) { try { CACHE.cloud = await CL.list(); } catch (e) { CACHE.cloud = []; CACHE.err = e.message; } } else CACHE.cloud = [];
    if (GD.on) { try { CACHE.drive = await GD.list(); } catch (e) { CACHE.drive = []; CACHE.err = e.message; } } else CACHE.drive = [];
    draw();
  }
  function showStart(view) {
    if (window.ebAuth && !ebAuth.requireLogin()) return;
    if (!el) { el = document.createElement('div'); el.id = 'ebStart'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tt('Beranda proyek', 'Project home')); document.body.appendChild(el); bind(); }
    VIEW = view || 'home'; el.hidden = false; document.body.classList.add('eb-start-open'); draw(); refresh();
  }
  function hideStart() { if (el) { el.hidden = true; document.body.classList.remove('eb-start-open'); } }
  const acct = () => GD.user;
  function rowsHTML() {
    let L = [...CACHE.cloud, ...CACHE.local, ...CACHE.drive];
    if (FILTER !== 'all') L = L.filter(p => p.where === FILTER);
    if (Q) L = L.filter(p => p.name.toLowerCase().includes(Q));
    L.sort((a, b) => (b.modified || 0) - (a.modified || 0));
    if (!L.length) return `<div class="ebs-empty"><span class="ms">folder_open</span><b>${Q ? tt('Tidak ada proyek yang cocok.', 'No matching projects.') : tt('Belum ada proyek.', 'No projects yet.')}</b><span>${tt('Mulai dari salah satu templat di atas, atau buka berkas Excel/CSV.', 'Start from one of the templates above, or open an Excel/CSV file.')}</span></div>`;
    return `<table class="ebs-tbl"><thead><tr><th>${tt('Nama', 'Name')}</th><th>${tt('Lokasi', 'Location')}</th><th>${tt('Isi', 'Contents')}</th><th>${tt('Diubah', 'Modified')}</th><th></th></tr></thead><tbody>${L.map(p => `<tr data-open="${E(p.where)}:${E(p.id)}" tabindex="0" class="${CUR && CUR.id === p.id ? 'cur' : ''}">
      <td><span class="ebs-fi ${p.where}"><span class="ms">${p.where === 'drive' ? 'add_to_drive' : p.where === 'cloud' ? 'cloud' : 'description'}</span></span><b>${E(p.name)}</b>${CUR && CUR.id === p.id ? `<i class="ebs-now">${tt('terbuka', 'open')}</i>` : ''}</td>
      <td>${p.where === 'drive' ? 'Google Drive' : p.where === 'cloud' ? tt('Akun', 'Account') : tt('Perangkat ini', 'This device')}</td>
      <td>${p.meta ? `${p.meta.sheets || 0} ${tt('lembar', 'sheets')} · ${(p.meta.rows || 0).toLocaleString()} ${tt('baris', 'rows')}` : ''}</td>
      <td>${ago(p.modified)}</td>
      <td class="ebs-act"><button data-ren="${E(p.where)}:${E(p.id)}" title="${tt('Ganti nama', 'Rename')}"><span class="ms">edit</span></button><button data-del="${E(p.where)}:${E(p.id)}" title="${tt('Hapus', 'Delete')}"><span class="ms">delete</span></button></td></tr>`).join('')}</tbody></table>`;
  }
  const GH = '<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M8 0C3.6 0 0 3.6 0 8c0 3.5 2.3 6.5 5.5 7.6.4.1.5-.2.5-.4v-1.4c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.7 7.7 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 16 8c0-4.4-3.6-8-8-8z"/></svg>';
  function acctHTML(big) {
    const u = acct(), A = window.ebAuth?.configured;
    if (u) {
      const drive = A && ebAuth.providers.google ? (GD.on ? `<span class="ebs-ok"><span class="ms">cloud_done</span>${tt('Google Drive terhubung', 'Google Drive connected')}</span>` : `<button class="btn" data-drive><span class="ms">add_to_drive</span>${tt('Hubungkan Google Drive', 'Connect Google Drive')}</button>`) : '';
      return `<div class="ebs-acct ${big ? 'big' : ''}">${u.picture ? `<img src="${E(u.picture)}" alt="" referrerpolicy="no-referrer">` : `<span class="ebs-av">${E((u.name || u.email || '?')[0])}</span>`}<div><b>${E(u.name || '')}</b><small>${E(u.email || '')}${u.provider ? ' · ' + E({ github: 'GitHub', google: 'Google', email: 'Email' }[u.provider] || u.provider) : ''}</small></div>${big ? `<button class="btn" data-out>${tt('Keluar', 'Sign out')}</button>` : ''}</div>${big ? `<div class="ebs-drv">${drive}</div>` : ''}`;
    }
    const g = `<button class="ebs-g" data-in="google"><span class="ms">account_circle</span><span>${tt('Masuk dengan Google', 'Sign in with Google')}</span></button>`;
    return A ? `<div class="ebs-logins">${ebAuth.providers.google ? g : ''}${ebAuth.providers.github ? '' : '<!--'}<button class="ebs-g" data-in="github">${GH}<span>${tt('Masuk dengan GitHub', 'Sign in with GitHub')}</span></button>${ebAuth.providers.github ? '' : '-->'}<p class="ebs-small">${tt('Masuk dengan Google sekaligus memberi izin menyimpan proyek di Google Drive Anda (hanya berkas yang dibuat EcoBiometrics).', 'Signing in with Google also lets EcoBiometrics save projects to your Google Drive (only files it creates).')}</p></div>` : g;
  }
  function draw() {
    if (!el || el.hidden) return;
    const u = acct(), nm = u?.given_name || u?.name?.split(' ')[0] || '';
    const nav = [['home', 'home', tt('Beranda', 'Home')], ['new', 'note_add', tt('Baru', 'New')], ['open', 'folder_open', tt('Buka', 'Open')], ['acct', 'account_circle', tt('Akun', 'Account')]];
    const tiles = TPL().map(x => `<button class="ebs-tile" data-tpl="${x.id}"><span class="ebs-art">${window.ebIcons?.has(x.art) ? ebIcons.card(x.art, 160, 90, 66) : ART[x.art]}</span><b>${x.n}</b><small>${x.d}</small></button>`).join('');
    const files = `<div class="ebs-files"><label class="ebs-file"><span class="ms">upload_file</span>${tt('Buka berkas Excel / CSV…', 'Open Excel / CSV file…')}<input type="file" accept=".csv,.tsv,.txt,.xlsx,.xls" data-file hidden></label><label class="ebs-file"><span class="ms">data_object</span>${tt('Buka berkas proyek (.ebproj.json)…', 'Open project file (.ebproj.json)…')}<input type="file" accept=".json" data-pfile hidden></label><button class="ebs-file" data-samp><span class="ms">download</span>${tt('Unduh sampel data', 'Download sample data')}</button></div>`;
    const recent = `<div class="ebs-rh"><h3>${tt('Proyek terbaru', 'Recent projects')}</h3><div class="ebs-seg">${[['all', tt('Semua', 'All')], ...(CL.on ? [['cloud', tt('Akun', 'Account')]] : []), ['local', tt('Perangkat', 'Device')], ...(GD.on ? [['drive', 'Google Drive']] : [])].map(([k, l]) => `<button data-flt="${k}" class="${FILTER === k ? 'on' : ''}">${l}</button>`).join('')}</div><label class="ebs-q"><span class="ms">search</span><input data-q placeholder="${tt('Cari proyek', 'Search projects')}" value="${E(Q)}"></label></div>${CACHE.err ? `<p class="ebs-err">${E(CACHE.err)}</p>` : ''}<div class="ebs-list">${rowsHTML()}</div>`;
    const driveNote = !GD.on ? `<div class="ebs-note"><span class="ms">cloud_off</span><div><b>${tt('Simpan ke Google Drive', 'Save to Google Drive')}</b><span>${GD.configured ? tt('Masuk dengan akun Google agar proyek tersimpan di Drive Anda sendiri dan bisa dibuka dari perangkat lain. EcoBiometrics hanya dapat melihat berkas yang dibuatnya.', 'Sign in with Google to keep projects in your own Drive and open them on other devices. EcoBiometrics can only see files it created.') : tt('Login Google belum diaktifkan di situs ini. Proyek tetap tersimpan di perangkat ini.', 'Google sign-in is not enabled on this site yet. Projects are still saved on this device.')}</span></div>${GD.configured ? acctHTML() : ''}</div>` : '';
    let main = '';
    if (VIEW === 'home') main = `<h1>${greet()}${nm ? ', ' + E(nm) : ''}</h1><h3>${tt('Mulai proyek baru', 'Start a new project')}</h3><div class="ebs-tiles">${tiles}</div>${files}${driveNote}${recent}`;
    else if (VIEW === 'new') main = `<h1>${tt('Proyek baru', 'New project')}</h1><p class="ebs-lead">${tt('Pilih templat. Lembar disusun sesuai prosedur lapangan: Pohon → Tiang → Pancang → Semai.', 'Choose a template. Sheets follow the field procedure: Tree → Pole → Sapling → Seedling.')}</p><div class="ebs-tiles">${tiles}</div>${files}`;
    else if (VIEW === 'open') main = `<h1>${tt('Buka', 'Open')}</h1>${files}${driveNote}${recent}`;
    else main = `<h1>${tt('Akun', 'Account')}</h1>${GD.configured ? acctHTML(true) : `<p class="ebs-lead">${tt('Login Google belum diaktifkan di situs ini.', 'Google sign-in is not enabled on this site yet.')}</p>`}<div class="ebs-info"><p><b>${tt('Di mana proyek disimpan?', 'Where are projects stored?')}</b></p><ul><li>${tt('<b>Perangkat ini</b>: di peramban (IndexedDB). Hilang bila data situs dihapus.', '<b>This device</b>: in the browser (IndexedDB). Lost if site data is cleared.')}</li><li>${tt('<b>Google Drive</b>: berkas <code>.ebproj.json</code> di folder <i>EcoBiometrics</i> pada Drive Anda. Tidak ada server EcoBiometrics yang menyimpan data.', '<b>Google Drive</b>: <code>.ebproj.json</code> files in an <i>EcoBiometrics</i> folder in your Drive. No EcoBiometrics server stores your data.')}</li></ul></div>`;
    el.innerHTML = `<aside class="ebs-nav"><button class="ebs-back" data-close title="${tt('Kembali ke aplikasi', 'Back to the app')}"><span class="ms">arrow_back</span></button><div class="ebs-brand"><img src="logo.svg" alt=""><span>EcoBiometrics</span></div>${nav.map(([k, ic, l]) => `<button class="ebs-ni ${VIEW === k ? 'on' : ''}" data-view="${k}"><span class="ms">${ic}</span>${l}</button>`).join('')}<span class="sp"></span>${CUR ? `<button class="ebs-ni" data-save><span class="ms">save</span>${tt('Simpan', 'Save')}</button>` : ''}<button class="ebs-ni" data-close><span class="ms">close</span>${tt('Tutup', 'Close')}</button></aside><main class="ebs-main">${main}</main>`;
  }
  function find(key) { const [w, id] = key.split(':'); return [...CACHE.cloud, ...CACHE.local, ...CACHE.drive].find(p => p.where === w && String(p.id) === id); }
  function askName(title, def) {
    return new Promise(res => {
      const m = document.createElement('div'); m.className = 'modal ebs-ask'; const drv = GD.on || CL.on;
      m.innerHTML = `<div class="mbox" role="dialog"><header><h2>${title}</h2></header><div class="ebs-askb"><label>${tt('Nama proyek', 'Project name')}<input class="in" data-n value="${E(def)}" maxlength="120"></label>${drv ? `<label>${tt('Simpan di', 'Save to')}<select class="in" data-w>${CL.on ? `<option value="cloud">${tt('Akun saya (bisa dibuka di perangkat lain)', 'My account (open on any device)')}</option>` : ''}${GD.on ? '<option value="drive">Google Drive</option>' : ''}<option value="local">${tt('Perangkat ini', 'This device')}</option></select></label>` : ''}</div><footer><button class="btn" data-x>${tt('Batal', 'Cancel')}</button><button class="btn p" data-ok>${tt('Buat', 'Create')}</button></footer></div>`;
      document.body.appendChild(m); const inp = m.querySelector('[data-n]'); inp.focus(); inp.select();
      const done = v => { m.remove(); res(v); };
      m.querySelector('[data-x]').onclick = () => done(null);
      m.querySelector('[data-ok]').onclick = () => { const n = inp.value.trim(); if (!n) return inp.focus(); done({ name: n, where: m.querySelector('[data-w]')?.value || 'local' }); };
      inp.onkeydown = e => { if (e.key === 'Enter') m.querySelector('[data-ok]').click(); if (e.key === 'Escape') done(null); };
    });
  }
  async function startTpl(id) {
    const x = TPL().find(t => t.id === id); if (!x) return;
    const r = await askName(x.n, id === 'demo' ? tt('Latihan data tutorial', 'Tutorial data practice') : tt('Proyek tanpa judul', 'Untitled project')); if (!r) return;
    if (x.build) return createProject(r.name, r.where, x.build);
    // data tutorial: muat dari berkas lalu simpan sebagai proyek
    try {
      const buf = await (await fetch('data/tutorial/data_tutorial_ciremai.xlsx')).arrayBuffer();
      await createProject(r.name, r.where, () => { S.wb = XLSX.read(buf, { type: 'array', cellDates: true }); loadSheet('Vegetasi', 'data_tutorial_ciremai.xlsx'); });
    } catch (e) { say(e.message); }
  }
  async function fromFile(f) {
    const r = await askName(tt('Proyek dari berkas', 'Project from file'), f.name.replace(/\.[^.]+$/, '')); if (!r) return;
    const buf = await f.arrayBuffer();
    await createProject(r.name, r.where, () => {
      if (/\.xlsx?$/i.test(f.name)) { S.wb = XLSX.read(buf, { type: 'array', cellDates: true }); loadSheet(S.wb.SheetNames[0], f.name); }
      else { S.wb = null; loadTable(parseCSV(new TextDecoder().decode(buf)), f.name); }
    });
  }
  async function fromProjFile(f) {
    try { const d = dec(await f.text()); const r = await askName(tt('Impor proyek', 'Import project'), f.name.replace(/\.ebproj\.json$|\.json$/i, '')); if (!r) return; await createProject(r.name, r.where, () => restore(d)); }
    catch (e) { say(tt('Berkas proyek tidak valid: ', 'Invalid project file: ') + e.message); }
  }
  async function signIn(prov) {
    if (window.ebAuth?.configured) { try { await ebAuth.signIn(prov || 'google'); } catch (e) { say(tt('Gagal masuk: ', 'Sign-in failed: ') + e.message); } return; }
    if (!GD.configured) return say(tt('Login Google belum diaktifkan di situs ini.', 'Google sign-in is not enabled on this site yet.'));
    try { await GD.signIn(false); say(tt('Masuk sebagai ', 'Signed in as ') + (GD.user?.email || '')); refresh(); chip(); }
    catch (e) { if (e.message !== 'popup_closed') say(tt('Gagal masuk: ', 'Sign-in failed: ') + e.message); }
  }
  function bind() {
    el.addEventListener('click', async e => {
      const b = e.target.closest('button,tr[data-open]'); if (!b) return;
      if (b.matches('[data-close]')) return hideStart();
      if (b.dataset.view) { VIEW = b.dataset.view; return draw(); }
      if (b.dataset.tpl) return startTpl(b.dataset.tpl);
      if (b.dataset.flt) { FILTER = b.dataset.flt; return draw(); }
      if (b.matches('[data-in]')) return signIn(b.dataset.in);
      if (b.matches('[data-drive]')) { try { await window.ebAuth.connectDrive(); } catch (er) { say(er.message); } return; }
      if (b.matches('[data-out]')) { GD.signOut(); if (CUR?.where === 'drive') { CUR = null; keepCur(); } refresh(); chip(); return; }
      if (b.matches('[data-save]')) return saveNow(false);
      if (b.matches('[data-samp]')) return window.sampleCat?.open();
      if (b.dataset.ren) { e.stopPropagation(); const p = find(b.dataset.ren); if (!p) return; const n = prompt(tt('Nama baru proyek:', 'New project name:'), p.name); if (!n || !n.trim() || n.trim() === p.name) return; await renameP(p, n.trim()); return; }
      if (b.dataset.del) { e.stopPropagation(); const p = find(b.dataset.del); if (!p) return; if (!confirm(p.where === 'drive' ? tt(`Pindahkan "${p.name}" ke Sampah Google Drive? Masih bisa dipulihkan dari Sampah selama 30 hari.`, `Move "${p.name}" to Google Drive Trash? It can be restored from Trash for 30 days.`) : p.where === 'cloud' ? tt(`Hapus "${p.name}" dari akun Anda? Tindakan ini tidak dapat dibatalkan.`, `Delete "${p.name}" from your account? This cannot be undone.`) : tt(`Hapus "${p.name}" dari perangkat ini? Tindakan ini tidak dapat dibatalkan.`, `Delete "${p.name}" from this device? This cannot be undone.`))) return; try { BK(p.where) ? await BK(p.where).trash(p.id) : await IDB.del(p.id); if (CUR && CUR.id === p.id) { CUR = null; keepCur(); chip(); } refresh(); } catch (er) { say(er.message); } return; }
      if (b.dataset.open) { const p = find(b.dataset.open); if (p) openProject(p); }
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr[data-open]')) e.target.click(); if (e.key === 'Escape') hideStart(); });
    el.addEventListener('input', e => { if (e.target.matches('[data-q]')) { Q = e.target.value.toLowerCase().trim(); el.querySelector('.ebs-list').innerHTML = rowsHTML(); } });
    el.addEventListener('change', e => { const f = e.target.files?.[0]; if (!f) return; if (e.target.matches('[data-file]')) fromFile(f); else if (e.target.matches('[data-pfile]')) fromProjFile(f); e.target.value = ''; });
  }
  async function renameP(p, n) {
    try {
      if (BK(p.where)) await BK(p.where).rename(p.id, n); else { const r = await IDB.get(p.id); r.name = n; r.modified = Date.now(); await IDB.put(r); }
      if (CUR && CUR.id === p.id) { CUR.name = n; keepCur(); chip(); }
      say(tt(`Proyek diganti nama menjadi "${n}".`, `Project renamed to "${n}".`)); refresh();
    } catch (e) { say(e.message); }
  }

  // ---------- chip proyek di bilah atas ----------
  let chipEl = null;
  function setStatus(s) { status = s; chip(); }
  function chip() {
    const top = document.querySelector('header.top'); if (!top) return;
    if (!document.getElementById('ebNew')) { const nb = document.createElement('button'); nb.id = 'ebNew'; nb.type = 'button'; nb.className = 'ebnew'; nb.innerHTML = `<span class="ms">add</span><span>${tt('Proyek baru', 'New project')}</span>`; nb.title = tt('Buat proyek baru', 'Create a new project'); nb.onclick = () => showStart('new'); const anchor = document.getElementById('bProj'); anchor ? anchor.parentNode.insertBefore(nb, anchor) : top.appendChild(nb); }
    if (!chipEl) { chipEl = document.createElement('button'); chipEl.id = 'ebProjChip'; chipEl.type = 'button'; const anchor = document.getElementById('bProj'); anchor ? anchor.parentNode.insertBefore(chipEl, anchor) : top.appendChild(chipEl); chipEl.onclick = () => showStart(CUR ? 'open' : 'home'); chipEl.ondblclick = async e => { e.preventDefault(); if (!CUR) return; const n = prompt(tt('Nama proyek:', 'Project name:'), CUR.name); if (n && n.trim() && n.trim() !== CUR.name) { const p = { ...CUR }; if (p.id) await renameP(p, n.trim()); } }; }
    // tombol akun di header: masuk dengan akun Google / avatar bila sudah masuk
    let ac = document.getElementById('ebAcct'); if (!ac) { ac = document.createElement('button'); ac.id = 'ebAcct'; ac.type = 'button'; ac.className = 'ebacct'; chipEl.after(ac); ac.onclick = () => showStart('acct'); }
    const u = GD.user; ac.title = u ? (u.email || '') : tt('Masuk dengan akun Google untuk menyimpan proyek di Drive', 'Sign in with a Google account to save projects to Drive');
    ac.innerHTML = u ? (u.picture ? `<img src="${E(u.picture)}" alt="" referrerpolicy="no-referrer">` : `<span class="ebacct-av">${E((u.name || u.email || '?')[0])}</span>`) + `<span>${E(u.given_name || (u.name || '').split(' ')[0] || tt('Akun', 'Account'))}</span>` : `<span class="ms">account_circle</span><span>${tt('Masuk', 'Sign in')}</span>`;
    const ic = !CUR ? 'folder_open' : status === 'saving' ? 'sync' : status === 'error' ? 'error' : CUR.where === 'drive' || CUR.where === 'cloud' ? 'cloud_done' : 'save';
    const st = !CUR ? '' : status === 'saving' ? tt('Menyimpan…', 'Saving…') : status === 'error' ? tt('Gagal menyimpan', 'Save failed') : CUR.where === 'drive' ? tt('Tersimpan di Drive', 'Saved to Drive') : CUR.where === 'cloud' ? tt('Tersimpan di akun', 'Saved to account') : tt('Tersimpan di perangkat', 'Saved on device');
    chipEl.className = 'ebpc' + (status === 'error' ? ' err' : '');
    chipEl.title = CUR ? `${CUR.name} · ${st}\n${tt('Klik: beranda proyek · Klik dua kali: ganti nama', 'Click: project home · Double-click: rename')}` : tt('Beranda proyek: buat atau buka proyek', 'Project home: create or open a project');
    chipEl.innerHTML = `<span class="ms">${ic}</span><span class="ebpc-n">${CUR ? E(CUR.name) : tt('Proyek', 'Projects')}</span>`;
  }

  // ---------- kaitan ke aplikasi ----------
  function hook() {
    const bS = document.getElementById('bStart'); if (bS) bS.onclick = () => showStart('home');
    document.querySelectorAll('[data-ebstart]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); showStart(b.dataset.ebstart || 'home'); }));
    chip(); window.ebAuth?.on(() => { chip(); if (el && !el.hidden) { draw(); refresh(); } });
    // pulihkan proyek terakhir bila lembar yang ada hanya lembar kosong bawaan
    const blank = () => !BOOK.sheets.length || (BOOK.sheets.length === 1 && !(S.rows || []).some(r => (r.v || []).some(v => v !== '' && v != null)));
    if (CUR && CUR.where === 'local' && !new URLSearchParams(location.search).get('data')) {
      const tryRestore = n => IDB.get(CUR.id).then(r => {
        if (!r) { CUR = null; keepCur(); chip(); return; }
        if (blank()) { try { restore(dec(r.data)); lastSig = r.data; setStatus('saved'); } catch (e) { console.warn(e); } }
        // aplikasi kadang membuat lembar kosong setelah kita: periksa lagi sebentar kemudian
        if (n > 0) setTimeout(() => { if (blank()) tryRestore(n - 1); }, 1200);
      }).catch(() => { });
      setTimeout(() => tryRestore(3), 300);
    }
    if (CUR && CUR.where === 'drive' && !GD.on) { CUR = null; keepCur(); chip(); }
    // proyek akun: buka lagi proyek terakhir setelah sesi login siap
    let cloudTried = false;
    window.ebAuth?.on(sess => {
      if (!sess) { if (CUR?.where === 'cloud') { CUR = null; keepCur(); chip(); } return; }
      if (cloudTried || !CUR || CUR.where !== 'cloud' || !CUR.id) return; cloudTried = true;
      setTimeout(async () => { if (!blank()) return; try { const d = await CL.load(CUR.id); restore(d); lastSig = enc(snapshot()); setStatus('saved'); } catch (e) { console.warn(e); } }, 600);
    });
  }
  window.ebProj = { open: showStart, close: hideStart, save: () => saveNow(false), get current() { return CUR; }, drive: GD, _snapshot: snapshot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
