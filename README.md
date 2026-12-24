# Ninja Math Adventure

Game konversi satuan jarak, berat, dan volume untuk kelas 6 SD. Created by Wiyanto Abu Hanif.

## Menjalankan

Gunakan Node.js 20.19+ atau 22.12+. Jalankan `npm ci`, lalu `npm run dev`. Untuk produksi, jalankan `npm run build` dan unggah **seluruh isi** `dist/` ke satu direktori di hosting statis HTTPS. `npm run preview` menjalankan hasil produksi di localhost.

Semua gambar, font, soal, dan suara ada di aplikasi. Tidak perlu kunci API atau server basis data. Saat versi produksi pertama kali dibuka melalui HTTPS atau localhost, service worker menyimpan game untuk penggunaan offline. Pastikan ada tanda siap dimainkan tanpa internet di **Pengaturan** sebelum memutus koneksi. Di peramban yang mendukungnya, gunakan perintah instal aplikasi atau tambah ke layar utama.

Untuk komputer tanpa jaringan, salin seluruh direktori `dist/` ke komputer itu, lalu buka `dist/index.html` dengan Chrome. Jangan pisahkan file tersebut dari direktori `art/`. Untuk penyimpanan progres yang konsisten di banyak perangkat, gunakan versi HTTPS atau localhost karena kebijakan penyimpanan file lokal bergantung pada peramban.

## Bermain dan mengajar

- Pemain langsung masuk sebagai tamu. Ketuk avatar kiri atas, pilih **Masuk / Ganti Pemain**, lalu gunakan nama panggilan yang berbeda untuk tiap anak. Nama yang sudah ada membuka progres lama. Pilih Ren atau Kira.
- **Belajar** berisi tutorial, simulasi, materi, dan contoh dengan pembahasan. Di bagian Berat tersedia latihan Master Ons. Dalam game ini 1 ons = 100 gram = 1 hektogram.
- Dari **Peta Petualangan**, pilih salah satu wilayah, lalu selesaikan 10 level secara berurutan. Jawaban salah dapat diulang. Level 10 mempertemukan pemain dengan bos wilayah.
- **Pertarungan Ninja** memberi 3 nyawa. Aktifkan perisai setelah mengumpulkan 3 energi. **Bos Final** dapat dibuka dari arena atau peta dan memiliki 15 soal.
- **Tantangan Waktu** menggunakan 10 soal. Setiap jawaban benar bernilai 100 poin ditambah 2 poin per detik penuh yang tersisa. Waktu tidak berjalan saat membaca pembahasan.
- **Evaluasi** menampilkan penguasaan tiap materi serta pembahasan 50 sesi terakhir. Nilai ons juga masuk ke nilai berat, tanpa penghitungan ganda di total. Sesi yang terputus dapat dilanjutkan sejak jawaban pertama. Timer soal aktif tetap mengikuti tenggat asal.
- **Mode Guru** menyediakan pemilihan siswa, hasil dan riwayat, soal yang sering salah, tingkat kesulitan, dan unduhan PDF. Tambahkan soal konversi melalui **Kelola Soal**. Soal dapat dikerjakan lewat **Belajar > Soal Guru**.

Profil bukan akun daring. Semua data dan peringkat hanya ada di localStorage per peramban, perangkat, dan alamat situs. Tidak ada sinkronisasi, kata sandi, atau pembatasan akses guru. Gunakan nama panggilan, bukan data pribadi. Unduh laporan sebelum menghapus data situs atau pindah perangkat.

## Pengujian

- `npx tsc --noEmit` memeriksa TypeScript.
- `npx tsx --test tests/engine.test.ts` menguji pasangan satuan, 30 misi, soal acak, nyawa, perisai, skor, hadiah, dan kelanjutan sesi lokal.
- `npm run build` menghasilkan game produksi. Uji offline dengan membuka pratinjau produksi, menunggu cache siap, lalu memuat ulang ketika jaringan dinonaktifkan.

## Hosting di GitHub Pages

1. Buat repository GitHub baru, misalnya `ninja-math-adventure`.
2. Ekstrak folder proyek ini, lalu unggah seluruh isi folder (termasuk folder tersembunyi `.github`) ke repository.
3. Pastikan branch utama bernama `main` atau `master`. Workflow `.github/workflows/deploy.yml` akan berjalan otomatis setiap ada push.
4. Buka **Settings → Pages**. Pada bagian **Build and deployment**, pilih **GitHub Actions** sebagai source.
5. Tunggu workflow **Deploy Ninja Math Adventure to GitHub Pages** selesai dengan status hijau. URL game akan tampil di bagian deployment atau Settings → Pages.

Konfigurasi Vite menggunakan path relatif (`base: "./"`) agar file hasil build dapat dimuat dari subpath repository GitHub Pages. Jika Anda mengubah nama repository setelah deployment, konfigurasi ini tidak perlu diubah.

### Catatan data dan privasi

Progres pemain disimpan di localStorage pada browser/perangkat yang digunakan. Data tidak otomatis tersinkron ke akun guru atau perangkat lain. Hindari memasukkan data pribadi siswa.
