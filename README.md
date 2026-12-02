# Portal Digital & Aplikasi PWA RW 08 Pondok Kopi

Aplikasi web dan **Progressive Web App (PWA)** terpadu untuk tingkat RW (dapat diinstal di **Android** dan **iOS**), menggabungkan empat pilar utama:
1. **Portal Informasi Publik & Profil RW:** Visi misi, sejarah, wilayah RT, tata tertib, berita/pengumuman/agenda, struktur kepengurusan lengkap (Pengurus RW, Ketua RT, Karang Taruna, PKK, Posyandu, DKM, Tim Security), serta Kontak Darurat *one-tap call/WhatsApp* (tersedia saat offline).
2. **Layanan Administrasi Mandiri & Pengaduan:** Pengajuan surat pengantar online (lampiran KTP/KK disimpan privat) dan laporan/aspirasi warga (wajib daftar & login akun warga).
3. **Transparansi Keuangan:** Ringkasan saldo kas, perbandingan pemasukan vs pengeluaran, buku kas umum dengan filter bulan/jenis, dan bukti nota.
4. **Pemberdayaan Komunitas:** Direktori UMKM & jasa warga dengan pendaftaran mandiri dan moderasi Admin.

Dilengkapi **Panel Admin (`/admin`)** dengan autentikasi dan fitur **CRUD lengkap** untuk seluruh modul + Audit Log.

---

## Panduan Setup & Menjalankan Aplikasi

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Setup Database & Storage di Supabase
1. Buat project gratis di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** di dashboard Supabase, lalu jalankan isi file:
   - `supabase/schema.sql` (membuat tabel, trigger, RLS policies, serta bucket `public-assets` dan `private-documents`).
   - `supabase/seed.sql` (mengisi data awal RW 08 Pondok Kopi).
3. Salin `.env.example` menjadi `.env.local` dan isi kredensial project Supabase Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

### 3. Membuat Akun Admin Pertama
1. Jalankan aplikasi (`npm run dev`), lalu daftar akun melalui halaman `/register` (atau buat user dari **Authentication -> Users** di Supabase).
2. Di **SQL Editor** Supabase, jadikan akun tersebut sebagai `admin`:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'email-admin@contoh.com';
   ```
3. Login di `/login` dan buka `/admin`.

### 4. Menjalankan Mode Pengembangan & Build Produksi
```bash
npm run dev
```
Buka `http://localhost:3000`.

Untuk build produksi:
```bash
npm run build
npm run start
```

### 5. Catatan Instalasi PWA (Android & iOS)
- Deploy ke hosting HTTPS (misalnya **Vercel**) agar Service Worker dan instalasi PWA aktif penuh di smartphone.
- **Android (Chrome/Edge):** Banner instalasi akan muncul otomatis atau melalui menu browser *"Install app"*.
- **iOS (Safari iPhone/iPad):** Ketuk ikon **Share** di Safari -> pilih **Add to Home Screen (Tambah ke Layar Utama)**.
