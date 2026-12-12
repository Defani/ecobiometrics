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
  let sb = null, session = null, ready = null;
  const subs = new Set();
  const emit = () => subs.forEach(f => { try { f(session); } catch (e) { console.warn(e); } });
  const redirect = () => location.origin + location.pathname + location.search;

  // token Google (provider_token) hanya diberikan sekali saat login; simpan sementara di sesi tab
  const keepTok = s => { if (!s?.provider_token) return; let want = false; try { want = !!sessionStorage.getItem('eb-want-drive'); } catch (e) { } if (!want && s.user?.app_metadata?.provider !== 'google') return; try { sessionStorage.setItem(KEY, JSON.stringify({ t: s.provider_token, exp: Date.now() + 55 * 60e3 })); sessionStorage.removeItem('eb-want-drive'); } catch (e) { } };
  const tok = () => { try { const o = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return o && o.exp > Date.now() ? o.t : null; } catch (e) { return null; } };

  function init() {
    if (ready) return ready;
    if (!CFG.supabaseUrl || !CFG.supabaseKey) return (ready = Promise.resolve(null));
    ready = import('https://esm.sh/@supabase/supabase-js@2').then(({ createClient }) => {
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

  window.ebAuth = {
    init, signIn, signOut, connectDrive,
    get configured() { return !!(CFG.supabaseUrl && CFG.supabaseKey); },
    get session() { return session; },
    get user() { return user(); },
    get driveToken() { return tok(); },
    get client() { return sb; },
    on: f => { subs.add(f); return () => subs.delete(f); },
  };
  init();
})();
