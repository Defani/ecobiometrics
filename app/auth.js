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
  let sb = null, session = null, ready = null, prov = { google: false, github: false };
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
    const pv = fetch(CFG.supabaseUrl + '/auth/v1/settings', { headers: { apikey: CFG.supabaseKey } }).then(r => r.json()).then(d => { prov = { google: !!d.external?.google, github: !!d.external?.github }; }).catch(() => { });
    ready = pv.then(() => import('https://esm.sh/@supabase/supabase-js@2')).then(({ createClient }) => {
      sb = createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
      sb.auth.onAuthStateChange((ev, s) => { session = s; if (s) keepTok(s); if (ev === 'SIGNED_OUT') { try { sessionStorage.removeItem(KEY); } catch (e) { } } emit(); });
      return sb.auth.getSession().then(({ data }) => { session = data.session; if (session) keepTok(session); emit(); return sb; });
    }).catch(e => { console.warn('Supabase gagal dimuat', e); return null; });
    return ready;
  }

  const user = () => { const u = session?.user; if (!u) return null; const m = u.user_metadata || {}; return { id: u.id, email: u.email, name: m.full_name || m.name || m.user_name || u.email, given_name: (m.full_name || m.name || m.user_name || '').split(' ')[0], picture: m.avatar_url || m.picture || '', provider: u.app_metadata?.provider, providers: u.app_metadata?.providers || [] }; };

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
  async function signOut() { const c = await init(); try { sessionStorage.removeItem(KEY); } catch (e) { } if (c) await c.auth.signOut(); session = null; emit(); }


  // ---------- layar masuk wajib: aplikasi hanya bisa dipakai setelah login ----------
  const tt = (id, en) => (typeof t === 'function' ? t(id, en) : id);
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const bypass = () => LOCAL && /[?&]nologin\b/.test(location.search);
  const hasStored = () => { try { return Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k)); } catch (e) { return false; } };
  const GHI = '<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M8 0C3.6 0 0 3.6 0 8c0 3.5 2.3 6.5 5.5 7.6.4.1.5-.2.5-.4v-1.4c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.7 7.7 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 16 8c0-4.4-3.6-8-8-8z"/></svg>';
  let gate = null;
  function drawGate() {
    if (!gate) { gate = document.createElement('div'); gate.id = 'ebGate'; document.body.appendChild(gate); gate.addEventListener('click', async e => { const b = e.target.closest('[data-gin]'); if (!b) return; b.disabled = true; try { await signIn(b.dataset.gin); } catch (er) { b.disabled = false; const m = gate.querySelector('.ge'); if (m) m.textContent = tt('Gagal masuk: ', 'Sign-in failed: ') + (er.message || er); } }); }
    gate.innerHTML = `<div class="gb" role="dialog" aria-label="${tt('Masuk', 'Sign in')}"><div class="gl"><img src="logo.svg" alt="">EcoBiometrics</div><h1>${tt('Masuk untuk melanjutkan', 'Sign in to continue')}</h1><p>${tt('Gunakan akun Google atau GitHub. Proyek Anda tersimpan di perangkat ini dan, bila memakai Google, di Google Drive Anda sendiri.', 'Use your Google or GitHub account. Your projects are kept on this device and, with Google, in your own Google Drive.')}</p><button class="ebs-g" data-gin="google"><span class="ms">account_circle</span><span>${tt('Masuk dengan Google', 'Sign in with Google')}</span></button><button class="ebs-g" data-gin="github">${GHI}<span>${tt('Masuk dengan GitHub', 'Sign in with GitHub')}</span></button><div class="ge"></div><small>${tt('EcoBiometrics hanya dapat melihat berkas Drive yang dibuatnya sendiri.', 'EcoBiometrics can only see Drive files it created.')}</small></div>`;
  }
  function syncGate() {
    if (!window.ebAuth?.configured || bypass()) { if (gate) gate.hidden = true; return; }
    const need = !session && !(ready === null && hasStored());
    if (need) { drawGate(); gate.querySelectorAll('[data-gin]').forEach(b => { b.hidden = !prov[b.dataset.gin]; }); gate.hidden = false; document.documentElement.style.overflow = 'hidden'; }
    else if (gate) { gate.hidden = true; document.documentElement.style.overflow = ''; }
  }

  window.ebAuth = {
    init, signIn, syncGate, signOut, connectDrive,
    get configured() { return !!(CFG.supabaseUrl && CFG.supabaseKey) && (prov.google || prov.github); },
    get providers() { return { ...prov }; },
    get session() { return session; },
    get user() { return user(); },
    get driveToken() { return tok(); },
    get client() { return sb; },
    on: f => { subs.add(f); return () => subs.delete(f); },
  };
  subs.add(() => syncGate());
  const boot = () => { init().then(syncGate); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
