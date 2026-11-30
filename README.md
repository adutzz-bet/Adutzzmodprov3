# AdutzzModpro V3

Website katalog aplikasi Android dengan frontend HTML/CSS/JavaScript, backend Node.js + Express, dan database PostgreSQL.

## Fitur
- Cari dan filter katalog
- Tautan ke sumber resmi / proyek open-source / MOD yang memiliki izin
- Admin menambahkan katalog melalui kunci rahasia
- PostgreSQL untuk penyimpanan permanen
- Health check: `/api/health`

## Deploy di Render dari HP Android
1. Ekstrak ZIP ini.
2. Upload seluruh isi folder ke repository GitHub (bukan ZIP-nya saja).
3. Buka https://dashboard.render.com/ lalu login dengan GitHub.
4. Pilih **New +** -> **PostgreSQL**. Buat database baru.
5. Catat **Internal Database URL** dari halaman database.
6. Pilih **New +** -> **Web Service**, hubungkan repository GitHub.
7. Isi:
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
8. Pada Environment Variables tambahkan:
   - `DATABASE_URL` = Internal Database URL dari PostgreSQL Render
   - `ADMIN_KEY` = buat kunci rahasia panjang milik sendiri (jangan dibagikan)
   - `NODE_VERSION` = `20`
9. Klik **Create Web Service** dan tunggu status Live.
10. Buka URL `https://nama-service.onrender.com`.
11. Tes `https://nama-service.onrender.com/api/health`. Hasil normal memuat `"ok":true` dan `"database":true`.

## Menambahkan aplikasi
Buka website -> tombol Admin -> masukkan `ADMIN_KEY` -> isi data aplikasi -> Simpan. URL harus HTTPS/HTTP dan menuju sumber yang memang resmi/berizin.

## Catatan penting
- Katalog awal adalah contoh, bukan seluruh isi Play Store.
- Tidak ada cara legal/aman untuk mengubah otomatis semua aplikasi Play Store menjadi MOD. Tambahkan hanya aplikasi yang kamu miliki atau yang memberi izin modifikasi dan distribusi.
- Database PostgreSQL diperlukan agar entri admin tersimpan permanen. Tanpa `DATABASE_URL`, aplikasi hanya menampilkan data contoh.
- Jangan masukkan `ADMIN_KEY` ke kode frontend atau membagikannya kepada pengguna.
- Render free web services dapat tidur saat tidak aktif; kunjungan pertama setelah tidur mungkin perlu menunggu.
