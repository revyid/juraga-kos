# Juragan Kos v1.0 Release — Panduan Deploy Vercel + Supabase

## 1. Siapkan Supabase
1. Buat project baru di Supabase.
2. Buka **Authentication → Providers → Email**, pastikan **Email & Password** aktif.
3. Buka **SQL Editor**, tempel seluruh isi `supabase/schema.sql`, lalu jalankan.
4. Salin `Project URL`, `anon public key`, dan `service_role key` dari **Project Settings → API**.

## 2. Konfigurasi Klien Frontend
Buka `index.html`, lalu isi `window.JK_CONFIG` di bagian atas `<script>`:
```js
window.JK_CONFIG = {
  supabaseUrl: "https://YOUR_PROJECT.supabase.co",
  supabaseAnonKey: "YOUR_ANON_KEY",
  apiBase: "/api"
};
```
(Jika dibiarkan kosong, game otomatis berjalan di **Mode Akun Lokal** sehingga tetap 100% bisa dimainkan offline dan diuji tanpa server.)

## 3. Deploy ke Vercel
1. Unggah folder proyek ini ke repository GitHub atau jalankan `vercel` via CLI.
2. Tambahkan Environment Variables di Vercel sesuai `.env.example`:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Deploy. Semua endpoint `/api/auth/bootstrap`, `/api/save/sync`, `/api/friends/invite`, `/api/visit/action`, dan `/api/mailbox/claim` langsung aktif otomatis.
