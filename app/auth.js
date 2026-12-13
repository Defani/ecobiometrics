// ===== Login akun lewat Supabase Auth: Google, GitHub, dan izin Google Drive =====
// Konfigurasi publik (aman di peramban): URL proyek dan publishable key Supabase.
// Penyedia Google & GitHub diaktifkan di dasbor Supabase: Authentication -> Sign In / Providers.
(() => {
  'use strict';
  const CFG = Object.assign({
    supabaseUrl: 'https://vulgdtjyeyekjppbnmwu.supabase.co',
    supabaseKey: 'sb_publishable_4qjFO1Agyb5iuRjOgblYwg_WDeXIsUi', // kunci publik (publishable), aman di peramban
  }, window.EB_CONFIG || {});
  const DRIVE = 'https://www.googleapis.com/auth/drive.file';
  const KEY = 'eb-gtok';
  let sb = null, session = null, ready = null, prov = { google: false, github: false, email: false, auto: false }, recovery = false;
  const subs = new Set();
  const emit = () => subs.forEach(f => { try { f(session); } catch (e) { console.warn(e); } });
  const redirect = () => location.origin + location.pathname + location.search;

  // token Google (provider_token) hanya diberikan sekali saat login; simpan sementara di sesi tab
  const keepTok = s => { if (!s?.provider_token) return; let want = false; try { want = !!sessionStorage.getItem('eb-want-drive'); } catch (e) { } if (!want && s.user?.app_metadata?.provider !== 'google') return; try { sessionStorage.setItem(KEY, JSON.stringify({ t: s.provider_token, exp: Date.now() + 55 * 60e3 })); sessionStorage.removeItem('eb-want-drive'); } catch (e) { } };
  const tok = () => { try { const o = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return o && o.exp > Date.now() ? o.t : null; } catch (e) { return null; } };

  function init() {
    if (ready) return ready;
    if (!CFG.supabaseUrl || !CFG.supabaseKey) return (ready = Promise.resolve(null));
    // hanya penyedia yang benar-benar aktif di Supabase yang dipakai
    const pv = fetch(CFG.supabaseUrl + '/auth/v1/settings', { headers: { apikey: CFG.supabaseKey } }).then(r => r.json()).then(d => { prov = { google: !!d.external?.google, github: !!d.external?.github, email: !!d.external?.email && !d.disable_signup_email, auto: !!d.mailer_autoconfirm }; }).catch(() => { });
    ready = pv.then(() => import('https://esm.sh/@supabase/supabase-js@2')).then(({ createClient }) => {
      sb = createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
      sb.auth.onAuthStateChange((ev, s) => { session = s; if (ev === 'PASSWORD_RECOVERY') recovery = true; if (s) keepTok(s); if (ev === 'SIGNED_OUT') { try { sessionStorage.removeItem(KEY); } catch (e) { } } emit(); });
      return sb.auth.getSession().then(({ data }) => { session = data.session; if (session) keepTok(session); emit(); return sb; });
    }).catch(e => { console.warn('Supabase gagal dimuat', e); return null; });
    return ready;
  }

  const user = () => { const u = session?.user; if (!u) return null; const m = u.user_metadata || {}; return { id: u.id, email: /@pengguna\.ecobiometrics\.app$/.test(u.email || '') ? (m.username || u.email.split('@')[0]) : u.email, name: m.full_name || m.name || m.user_name || u.email, given_name: (m.full_name || m.name || m.user_name || '').split(' ')[0], picture: m.avatar_url || m.picture || '', provider: u.app_metadata?.provider, providers: u.app_metadata?.providers || [] }; };

  async function signIn(provider, withDrive) {
    const c = await init(); if (!c) throw new Error('noconfig');
    const o = { redirectTo: redirect() };
    if (provider === 'google') { o.scopes = withDrive === false ? 'openid email profile' : DRIVE; o.queryParams = { access_type: 'offline', prompt: 'consent' }; try { sessionStorage.setItem('eb-want-drive', '1'); } catch (e) { } }
    const { error } = await c.auth.signInWithOAuth({ provider, options: o }); if (error) throw error;
  }
  // pengguna GitHub: tautkan identitas Google untuk izin Drive; bila tautan manual belum aktif, masuk ulang dengan Google
  async function connectDrive() {
    const c = await init(); if (!c) throw new Error('noconfig');
    try { sessionStorage.setItem('eb-want-drive', '1'); } catch (e) { }
    const opt = { redirectTo: redirect(), scopes: DRIVE, queryParams: { access_type: 'offline', prompt: 'consent' } };
    if (session && !(user()?.providers || []).includes('google') && c.auth.linkIdentity) { const { error } = await c.auth.linkIdentity({ provider: 'google', options: opt }); if (!error) return; console.warn(error); }
    const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: opt }); if (error) throw error;
  }
  // ---------- akun email + kata sandi ----------
  // akun nama pengguna + kata sandi: dibuat lewat Edge Function "signup" (langsung aktif, tanpa konfirmasi email)
  const UDOM = 'pengguna.ecobiometrics.app';
  const idToEmail = id => { id = String(id || '').trim().toLowerCase(); return id.includes('@') ? id : `${id}@${UDOM}`; };
  async function emailUp(id, password, name) {
    const c = await init(); if (!c) throw new Error('noconfig');
    const r = await fetch(CFG.supabaseUrl + '/functions/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseKey }, body: JSON.stringify({ username: String(id || '').trim(), password, name }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error({ taken: 'already registered', username: 'bad username', password: 'Password should be at least 6' }[d.error] || d.message || ('signup ' + r.status));
    const { error } = await c.auth.signInWithPassword({ email: d.email, password }); if (error) throw error;
    return { confirm: false };
  }
  async function emailIn(id, password) { const c = await init(); if (!c) throw new Error('noconfig'); const { error } = await c.auth.signInWithPassword({ email: idToEmail(id), password }); if (error) throw error; }
  async function resetPw(email) { const c = await init(); if (!c) throw new Error('noconfig'); const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: redirect() }); if (error) throw error; }
  async function newPw(password) { const c = await init(); const { error } = await c.auth.updateUser({ password }); if (error) throw error; recovery = false; emit(); }
  async function signOut() { const c = await init(); try { sessionStorage.removeItem(KEY); } catch (e) { } if (c) await c.auth.signOut(); session = null; emit(); }


  // ---------- layar masuk wajib: aplikasi hanya bisa dipakai setelah login ----------
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const bypass = () => LOCAL && /[?&]nologin\b/.test(location.search);
  const hasStored = () => { try { return Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k)); } catch (e) { return false; } };
  const GHI = '<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M8 0C3.6 0 0 3.6 0 8c0 3.5 2.3 6.5 5.5 7.6.4.1.5-.2.5-.4v-1.4c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.7 7.7 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 16 8c0-4.4-3.6-8-8-8z"/></svg>';
  let gate = null, MODE = 'in';
  const errTx = m => {
    m = String(m || '');
    if (/Invalid login credentials/i.test(m)) return tt('Nama pengguna atau kata sandi salah.', 'Wrong username or password.');
    if (/Email not confirmed/i.test(m)) return tt('Email belum dikonfirmasi. Buka tautan di email Anda.', 'Email not confirmed. Open the link in your inbox.');
    if (/already registered|already been registered/i.test(m)) return tt('Nama pengguna atau email ini sudah dipakai. Pilih yang lain atau masuk.', 'This username or email is taken. Choose another or sign in.');
    if (/Password should be at least/i.test(m)) return tt('Kata sandi minimal 6 karakter.', 'Password must be at least 6 characters.');
    if (/bad username/i.test(m)) return tt('Nama pengguna 3-30 karakter: huruf kecil, angka, titik, garis bawah, atau tanda hubung.', 'Username must be 3-30 characters: lowercase letters, digits, dot, underscore or hyphen.');
    if (/rate limit|too many/i.test(m)) return tt('Terlalu banyak percobaan. Coba lagi beberapa menit lagi.', 'Too many attempts. Try again in a few minutes.');
    return m;
  };
  function drawGate() {
    if (!gate) {
      gate = document.createElement('div'); gate.id = 'ebGate'; document.body.appendChild(gate);
      gate.addEventListener('click', async e => {
        if (e.target.closest('[data-back]')) { e.preventDefault(); FORCE = false; document.getElementById('ebStart')?.hidden !== undefined && window.ebProj?.close?.(); location.hash = 'landing'; return syncGate(); }
        const m = e.target.closest('[data-mode]'); if (m) { e.preventDefault(); MODE = m.dataset.mode; return drawGate(); }
        const b = e.target.closest('[data-gin]'); if (!b) return;
        b.disabled = true; try { await signIn(b.dataset.gin); } catch (er) { b.disabled = false; msg(errTx(er.message), 1); }
      });
      gate.addEventListener('submit', async e => {
        e.preventDefault(); const f = e.target, v = k => (f.elements[k]?.value || '').trim(), btn = f.querySelector('button[type=submit]'); btn.disabled = true; msg('');
        try {
          if (MODE === 'in') await emailIn(v('email'), f.elements.pw.value);
          else if (MODE === 'up') { if (f.elements.pw.value !== f.elements.pw2.value) throw new Error(tt('Kata sandi tidak sama.', 'Passwords do not match.')); const r = await emailUp(v('email'), f.elements.pw.value, v('name')); if (r.confirm) { MODE = 'in'; drawGate(); msg(tt('Akun dibuat. Buka tautan konfirmasi di email Anda, lalu masuk.', 'Account created. Open the confirmation link in your email, then sign in.')); return; } }
          else if (MODE === 'reset') { await resetPw(v('email')); msg(tt('Tautan untuk mengatur ulang kata sandi sudah dikirim ke email Anda.', 'A password reset link has been sent to your email.')); }
          else if (MODE === 'new') { if (f.elements.pw.value !== f.elements.pw2.value) throw new Error(tt('Kata sandi tidak sama.', 'Passwords do not match.')); await newPw(f.elements.pw.value); }
        } catch (er) { msg(errTx(er.message), 1); }
        btn.disabled = false;
      });
    }
    const M = recovery ? 'new' : MODE;
    const H = { in: tt('Masuk ke EcoBiometrics', 'Sign in to EcoBiometrics'), up: tt('Buat akun', 'Create an account'), reset: tt('Lupa kata sandi', 'Forgot password'), new: tt('Atur kata sandi baru', 'Set a new password') }[M];
    const P = { in: tt('Masuk untuk membuka dan menyimpan proyek Anda.', 'Sign in to open and save your projects.'), up: tt('Gratis, cukup nama pengguna dan kata sandi. Proyek Anda tersimpan di akun dan bisa dibuka dari perangkat mana pun.', 'Free, just a username and password. Your projects are kept in your account and open from any device.'), reset: tt('Hanya untuk akun yang didaftarkan dengan email. Akun nama pengguna tidak dapat dipulihkan, jadi simpan kata sandi Anda baik-baik.', 'Only for accounts registered with an email. Username accounts cannot be recovered, so keep your password safe.'), new: tt('Masukkan kata sandi baru untuk akun Anda.', 'Enter a new password for your account.') }[M];
    const fld = (n, l, ty, ac, extra = '') => `<label class="gf"><span>${l}</span><input class="in" name="${n}" type="${ty}" autocomplete="${ac}" required ${extra}></label>`;
    const form = !prov.email ? '' : `<form class="gform" novalidate>${M === 'up' ? fld('name', tt('Nama', 'Name'), 'text', 'name', 'maxlength="80"') : ''}${M === 'reset' ? fld('email', 'Email', 'email', 'email') : M !== 'new' ? fld('email', M === 'up' ? tt('Nama pengguna', 'Username') : tt('Nama pengguna atau email', 'Username or email'), 'text', 'username', 'autocapitalize="none" spellcheck="false" maxlength="120"') : ''}${M !== 'reset' ? fld('pw', tt('Kata sandi', 'Password'), 'password', M === 'in' ? 'current-password' : 'new-password', 'minlength="6"') : ''}${M === 'up' || M === 'new' ? fld('pw2', tt('Ulangi kata sandi', 'Repeat password'), 'password', 'new-password', 'minlength="6"') : ''}
      ${M === 'in' ? `<a href="#" class="glink gfp" data-mode="reset">${tt('Lupa kata sandi?', 'Forgot password?')}</a>` : ''}
      <button type="submit" class="btn p gsub">${{ in: tt('Masuk', 'Sign in'), up: tt('Buat akun', 'Create account'), reset: tt('Kirim tautan', 'Send link'), new: tt('Simpan kata sandi', 'Save password') }[M]}</button></form>`;
    const oauth = (M === 'in' || M === 'up') && (prov.google || prov.github) ? `${prov.email ? `<div class="gor"><span>${tt('atau', 'or')}</span></div>` : ''}${prov.google ? `<button class="ebs-g" data-gin="google"><span class="ms">account_circle</span><span>${tt('Lanjut dengan Google', 'Continue with Google')}</span></button>` : ''}${prov.github ? `<button class="ebs-g" data-gin="github">${GHI}<span>${tt('Lanjut dengan GitHub', 'Continue with GitHub')}</span></button>` : ''}` : '';
    const sw = M === 'in' ? `${tt('Belum punya akun?', 'No account yet?')} <a href="#" class="glink" data-mode="up">${tt('Buat akun', 'Create one')}</a>` : M === 'new' ? '' : `${tt('Sudah punya akun?', 'Already have an account?')} <a href="#" class="glink" data-mode="in">${tt('Masuk', 'Sign in')}</a>`;
    gate.innerHTML = `<div class="gb" role="dialog" aria-label="${H}"><div class="gl"><img src="logo.svg" alt="">EcoBiometrics</div><h1>${H}</h1><p>${P}</p>${form}${oauth}<div class="ge" role="status"></div><a href="#landing" class="glink gback" data-back>${tt('Kembali ke beranda', 'Back to home')}</a>${sw && prov.email ? `<div class="gsw">${sw}</div>` : ''}</div>`;
    gate.querySelector('input')?.focus();
  }
  const msg = (m, bad) => { const el = gate?.querySelector('.ge'); if (el) { el.textContent = m || ''; el.classList.toggle('bad', !!bad); } };
  // halaman umum (tanpa login): beranda/landing dan Belajar (tutorial, modul). Halaman kerja butuh login.
  const PUBLIC = ['', 'landing', 'belajar'];
  const pageNow = () => (location.hash.slice(1).split(/[/?&]/)[0] || '').toLowerCase();
  let FORCE = false;
  function requireLogin() { if (session || !window.ebAuth?.configured || bypass()) return true; FORCE = true; syncGate(); return false; }
  function syncGate() {
    if (!window.ebAuth?.configured || bypass()) { if (gate) gate.hidden = true; return; }
    const need = recovery || (!session && !(ready === null && hasStored()) && (FORCE || !PUBLIC.includes(pageNow())));
    if (need) { if (!gate || gate.hidden) drawGate(); gate.hidden = false; document.documentElement.style.overflow = 'hidden'; }
    else if (gate) { gate.hidden = true; document.documentElement.style.overflow = ''; }
  }

  window.ebAuth = {
    init, signIn, syncGate, requireLogin, emailIn, emailUp, resetPw, signOut, connectDrive,
    get configured() { return !!(CFG.supabaseUrl && CFG.supabaseKey) && (prov.email || prov.google || prov.github); },
    get providers() { return { ...prov }; },
    get session() { return session; },
    get user() { return user(); },
    get driveToken() { return tok(); },
    get client() { return sb; },
    on: f => { subs.add(f); return () => subs.delete(f); },
  };
  subs.add(() => syncGate());
  addEventListener('hashchange', () => { FORCE = false; syncGate(); });
  const boot = () => { init().then(syncGate); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
