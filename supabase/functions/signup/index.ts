// Pendaftaran akun EcoBiometrics dengan nama pengguna + kata sandi, tanpa konfirmasi email.
// Akun dibuat sebagai pengguna Supabase Auth yang langsung terkonfirmasi; klien lalu masuk dengan signInWithPassword.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const DOMAIN = "pengguna.ecobiometrics.app";
const ORIGINS = ["https://ecobiometrics.vercel.app", "http://127.0.0.1:8765", "http://localhost:8765"];
const cors = (o: string | null) => ({
  "Access-Control-Allow-Origin": o && (ORIGINS.includes(o) || /^https:\/\/ecobiometrics-[a-z0-9-]+\.vercel\.app$/.test(o)) ? o : ORIGINS[0],
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});

Deno.serve(async (req: Request) => {
  const h = { ...cors(req.headers.get("origin")), "Content-Type": "application/json" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return out(405, { error: "method" });
  let b: { username?: string; password?: string; name?: string };
  try { b = await req.json(); } catch { return out(400, { error: "json" }); }
  const id = String(b.username || "").trim().toLowerCase();
  const password = String(b.password || "");
  const name = String(b.name || "").trim().slice(0, 80);
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(id);
  if (!isEmail && !/^[a-z0-9][a-z0-9._-]{2,29}$/.test(id)) return out(400, { error: "username" });
  if (password.length < 6 || password.length > 128) return out(400, { error: "password" });
  const email = isEmail ? id : `${id}@${DOMAIN}`;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { username: isEmail ? null : id, full_name: name || (isEmail ? "" : id) } });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) return out(409, { error: "taken" });
    return out(400, { error: "create", message: error.message });
  }
  return out(200, { ok: true, email });
});
