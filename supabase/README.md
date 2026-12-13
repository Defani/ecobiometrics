# Supabase (proyek vulgdtjyeyekjppbnmwu)

- `functions/signup`: Edge Function untuk membuat akun nama pengguna + kata sandi tanpa konfirmasi email (verify_jwt = false; validasi input di dalam fungsi).
- Tabel `public.projects`: proyek per pengguna, RLS hanya pemilik (`auth.uid() = user_id`).
