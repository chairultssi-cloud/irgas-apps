# IRGAS – tahap persiapan migrasi Supabase

## Status penting

Paket ini **belum memindahkan seluruh runtime aplikasi dari Firebase**. Source asli IRGAS masih memakai Firebase Authentication dan Firestore di `src/context/AppContext.tsx`, `src/firebase.ts`, dan `src/components/PendingApprovalScreen.tsx`. Live chat/presence juga masih memakai endpoint Express SSE. Jangan hapus konfigurasi Firebase atau mematikan project Firebase dulu.

Yang ditambahkan pada paket ini:
- `src/lib/supabase.ts`: browser client menggunakan URL dan publishable/anon key.
- `supabase/migrations/001_irgas_documents.sql`: tabel dokumen JSONB untuk menampung koleksi Firestore tanpa memaksakan perubahan struktur data.
- `scripts/import-local-data-to-supabase.mjs`: impor snapshot lokal `data/app_data.json` dan `data/chat_messages.json`.
- `.env.local`: konfigurasi publik Supabase dari pemilik project (publishable key aman untuk browser; akses tetap harus dikunci RLS).

## 1. Buat tabel Supabase

1. Buka Supabase Dashboard → SQL Editor.
2. Buka file `supabase/migrations/001_irgas_documents.sql`.
3. Salin seluruh SQL ke SQL Editor lalu jalankan.
4. Pastikan tabel `public.irgas_documents` muncul di Table Editor.

Kebijakan awal hanya memberi SELECT kepada user yang sudah login. INSERT/UPDATE/DELETE dari browser sengaja belum dibuka. Migrasi role/permission dan kebijakan RLS spesifik harus diselesaikan sebelum aplikasi diarahkan ke tabel ini.

## 2. Impor snapshot lokal

Snapshot lokal bukan jaminan data Firebase terbaru. Data live Firestore harus diekspor tersendiri dari Firebase sebelum cutover.

1. Install dependencies: `npm install` (atau gunakan package manager project).
2. Ambil **Secret key / service_role key** dari Supabase Dashboard → Project Settings → API Keys. Jangan kirim key ini ke chat, jangan masukkan ke `.env` dengan prefix `VITE_`, jangan commit, dan jangan pernah menaruhnya di frontend.
3. Di terminal lokal, set environment variable:

   ```bash
   # macOS/Linux
   export SUPABASE_URL="https://csnouljvcgtsklkysojb.supabase.co"
   export SUPABASE_SERVICE_ROLE_KEY="PASTE_SECRET_KEY_DI_TERMINAL_LOKAL"
   npm run migrate:import-local
   ```

   PowerShell:

   ```powershell
   $env:SUPABASE_URL="https://csnouljvcgtsklkysojb.supabase.co"
   $env:SUPABASE_SERVICE_ROLE_KEY="PASTE_SECRET_KEY_DI_TERMINAL_LOKAL"
   npm run migrate:import-local
   ```

4. Script mengimpor data lokal ke `irgas_documents` dengan upsert. Field `password` dan variasi penamaan password dihapus dari semua objek sebelum dikirim.
5. Verifikasi jumlah baris dan beberapa dokumen di Table Editor.

## 3. Batasan data akun

Firebase Authentication UID tidak otomatis menjadi Supabase Auth UUID. Password dari profil Firestore juga tidak dapat dipindahkan dengan cara menyalin field. Script sengaja menghapus password dan hanya menyimpan metadata profil sebagai dokumen. Rencana cutover akun perlu salah satu dari:
- pengguna melakukan reset password / aktivasi ulang di Supabase Auth; atau
- migrasi terkontrol menggunakan Firebase Auth export dan Admin API yang sesuai, dengan penanganan hash/password yang benar.

Google OAuth juga harus dikonfigurasi terpisah di Supabase Auth → Providers → Google dan Google Cloud OAuth redirect URLs.

## 4. Bagian yang belum diubah

- Login email/password dan Google masih menggunakan Firebase Auth.
- CRUD koleksi di AppContext masih menggunakan Firestore SDK.
- Pending approval masih membaca Firestore.
- Storage foto/base64 belum dipindahkan ke Supabase Storage.
- Chat/presence masih menggunakan Express SSE + penyimpanan lokal/Firestore backup.
- Aturan akses per role belum dipetakan ke RLS Supabase.

Karena itu, jangan deploy dengan anggapan Firebase sudah tidak diperlukan. Tahap berikutnya adalah refactor terukur untuk Auth, repository CRUD, Storage, Realtime chat/presence, dan RLS, kemudian pengujian tiap modul.

## 5. Jalankan aplikasi

Konfigurasi `.env.local` hanya memasang client Supabase; saat ini belum mengalihkan seluruh fitur aplikasi. Jalankan `npm run dev` untuk memeriksa aplikasi sebelum melanjutkan refactor. Firebase tetap diperlukan sampai tahap cutover final.
