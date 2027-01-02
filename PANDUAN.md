# Panduan website Sangkara Muda

## Membuka di VS Code
1. Ekstrak file zip.
2. Di VS Code, pilih **File > Open Folder**, lalu pilih folder `sangkara-muda`.
3. Pasang ekstensi **Live Server**, klik kanan `index.html`, lalu pilih **Open with Live Server**.

## Yang diubah untuk mengisi website

| Ingin mengubah | Buka file |
|---|---|
| Nomor WhatsApp penanggung jawab bazar, Instagram, lokasi | `data/pengaturan.js` |
| Pengumuman | `data/info.js` |
| Portofolio kegiatan | `data/portofolio.js` |
| Foto lapangan dan meja foto di halaman depan | `data/momen.js` |
| Teks halaman depan, Tentang | `index.html` |
| Buka atau tutup pendaftaran, harga sewa, cara bayar | tab **Pengaturan** di Google Sheets, atau `data/bazar.js` kalau belum terhubung |
| Letak lapak | `data/bazar.js` |
| Lengkung sudut | `--sudut` di awal `style.css` |
| Warna | bagian `:root` di `style.css` |
| Kecepatan animasi pop-up | `TEMPO` di `script.js` (1 = normal, 1.5 = lebih lambat) |

### Menambah portofolio
1. Simpan foto di folder `gambar/kegiatan`, misalnya `gambar/kegiatan/voli-1.jpg`. Kecilkan dulu ke lebar sekitar 1600 px agar website tetap ringan.
2. Buka `data/portofolio.js`, salin satu blok `{ ... },`, lalu tempel di paling atas.
3. Ganti `id`, judul, tanggal, bidang, foto, dan isinya. Hapus baris `video` dan `reels` kalau tidak ada.
4. Untuk video, simpan di folder `video`. Usahakan di bawah 15 MB. GitHub menolak file di atas 100 MB.

Isi folder `data` selalu diambil yang terbaru setiap website dibuka. Foto yang diganti dengan nama file sama bisa terlambat muncul sekitar 10 menit, jadi lebih aman memakai nama baru.

Kalau halaman mendadak kosong, biasanya ada koma atau tanda kutip yang terhapus. VS Code menandainya dengan garis merah.

## Foto
- Dua foto penuh yang muncul dari petak lapangan diatur di `LAPANGAN`. Foto terbesar di meja foto diatur di `SOROTAN`, foto lainnya di `MOMEN`. Ketiganya ada di `data/momen.js`.
- Gerak halaman depan (petak, denah 3D saat digulir, meja foto, kartu menu) ada di `gerak.js`. File ini tidak perlu diubah saat mengganti isi.
- Filter film sudah menyatu di semua foto. Foto baru perlu diberi filter dulu supaya senada.
- Penampil foto memakai PhotoSwipe (lisensi MIT): https://github.com/dimsemenov/PhotoSwipe

## Pendaftaran bazar
Ada dua cara kerja:
- **Tanpa Google Sheets.** WhatsApp pendaftar terbuka dengan pesan yang sudah terisi, lalu pendaftar menekan kirim. Karena dikirim dari WhatsApp-nya sendiri, isi pesannya masih bisa diubah.
- **Dengan Google Sheets.** Data langsung masuk ke Sheets dan dikabarkan ke panitia oleh sistem. Pendaftar tidak bisa mengubahnya. WhatsApp hanya dipakai untuk mengirim bukti bayar.

### Menghubungkan Google Sheets (satu kali saja)
1. Masuk ke akun Google organisasi, lalu buat Google Sheets baru.
2. Pilih **Ekstensi > Apps Script**. Hapus isinya, tempel seluruh isi `pendaftaran/Kode.gs`, lalu simpan.
3. Di atas kode, pilih fungsi **siapkan**, klik **Run**, lalu setujui izinnya. Tab **Pengaturan** dan **Pendaftar** muncul di Sheets.
4. Klik **Deploy > New deployment**, lalu pilih jenis **Web app**.
5. Isi **Execute as: Me** dan **Who has access: Anyone**, lalu klik **Deploy**.
6. Salin link yang berakhiran `/exec` ke `linkPendaftaran` di `data/pengaturan.js`.
7. Isi tab **Pengaturan**, pilih **BUKA**, lalu coba daftar sekali. Setelah itu ubah statusnya menjadi **Batal**.

### WhatsApp otomatis ke penanggung jawab
Perlu Google Sheets yang sudah terhubung dan satu layanan pengirim. Nama dan nomor pendaftar ikut melewati layanan itu.
- **CallMeBot**: gratis, untuk pemakaian pribadi, dan hanya mengirim ke nomor yang mendaftar. Dari HP penanggung jawab, ikuti langkah di https://www.callmebot.com/blog/free-api-whatsapp-messages/ lalu isi kuncinya di **Kunci CallMeBot**.
- **Fonnte**: perlu nomor WhatsApp lain sebagai pengirim. Daftar di https://fonnte.com lalu isi tokennya di **Token Fonnte**.

Setelah diisi, jalankan fungsi **cobaKabar** di Apps Script. Di tab **Pendaftar**, kolom **Kabar ke panitia** menunjukkan apakah kabarnya terkirim. Kunci dan token bersifat rahasia: simpan hanya di Sheets, jangan di GitHub.

### Setiap ada bazar baru
Semua dilakukan di tab **Pengaturan**, bisa dari aplikasi Google Sheets di HP.
1. Naikkan **Bazar ke**. Semua lapak kosong lagi, data bazar lama tetap tersimpan.
2. Ganti tanggal, harga sewa, cara bayar, dan nomor penanggung jawabnya.
3. Pilih **BUKA**. Setelah penuh atau waktunya habis, pilih **TUTUP**.

Kalau acaranya hanya diundur, cukup ganti tanggalnya. Jangan naikkan **Bazar ke**, karena pesanan yang ada tidak akan dihitung lagi.

### Mengurus pembayaran
Di tab **Pendaftar**, ubah **Status** menjadi **Lunas** setelah uangnya benar-benar masuk ke rekening, bukan hanya dari foto bukti. Kalau tidak jadi membayar, pilih **Batal** dan lapaknya kosong lagi. Kolom **Chat pendaftar** membuka WhatsApp dengan pesan pengingat yang sudah terisi.

Spreadsheet itu berisi data pribadi, jadi bagikan hanya ke panitia.
Kalau `Kode.gs` diubah, buka **Deploy > Manage deployments**, klik edit, lalu pilih versi baru.

### Tanpa Google Sheets
Isi `buka`, `tanggal`, `sewa`, dan `caraBayar` di `data/bazar.js`, serta nomor WhatsApp di `data/pengaturan.js`. Lapak yang sudah dipesan ditulis sendiri di `terisi`, misalnya `terisi: [2, 7],`. Cara ini bisa membuat dua orang memilih lapak yang sama, jadi pendaftar diminta menunggu balasan panitia sebelum membayar.

Setelah website online, file ini bisa diubah dari HP: buka repo di github.com, pilih `data/bazar.js`, ketuk ikon pensil, ubah isinya, lalu **Commit changes**. Website ikut berubah dalam beberapa menit.
- Membuka atau menutup pendaftaran: `buka: true,` atau `buka: false,`
- Menandai lapak yang sudah dipesan: `terisi: [2, 7],`
- Lapak milik sendiri yang tidak bisa dipesan: `khusus: { 6: "Sangkara Muda" },`
- Bazar baru: kosongkan lagi menjadi `terisi: [],` lalu ganti `tanggal`

## Meng-online-kan dengan GitHub Pages
1. Buat repo baru, lalu unggah **isi** folder ini sehingga `index.html` berada di halaman utama repo.
2. Buka **Settings > Pages**, pilih branch `main` dan folder `/ (root)`, lalu simpan.

## Membagikan pop-up tertentu
Tambahkan nama menu di akhir alamat website: `#tentang`, `#portofolio`, `#info`, `#bazar`, atau `#kontak`.
Satu kegiatan juga punya link sendiri, misalnya `#portofolio-ranu-regulo`.

- Folder `gambar/kegiatan/kecil` berisi versi kecil tiap foto (sisi terpanjang 900 piksel, nama sama) supaya halaman ringan di HP. Foto baru tetap tampil tanpa versi kecil, hanya sedikit lebih berat.
