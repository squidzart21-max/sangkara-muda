// PENDAFTARAN BAZAR.
const BAZAR_DATA = {
  acara: "Titik Temu Sangkara",

  // BUKA ATAU TUTUP PENDAFTARAN. true = dibuka, false = ditutup.
  // Kalau Google Sheets sudah terhubung (lihat PANDUAN.md), semua isian di bagian ini
  // diatur dari tab "Pengaturan" di Sheets, jadi tidak perlu mengubah file ini lagi.
  buka: true,
  tanggal: "Minggu 10 Januari 2027", // tanggal bazar, contoh: "Minggu, 7 Februari 2027"
  sewa: 20000, // harga sewa satu lapak, angka saja, contoh: 50000
  batasJam: 24, // batas bayar dalam jam setelah mendaftar, contoh: 24. Isi 0 kalau tanpa batas.
  // Cara bayar. Satu baris untuk satu rekening atau dompet digital.
  // Contoh: ["BCA 1234567890 a.n. Nama Bendahara", "DANA 081234567890 a.n. Nama Bendahara"]
  caraBayar: [],
  qris: "", // gambar QRIS kalau ada, contoh: "gambar/qris.png"

  // Nomor lapak yang sudah dipesan. Contoh: [2, 7]
  // Kalau Google Sheets sudah terhubung (lihat PANDUAN.md), nomor dari sana ditambahkan otomatis.
  terisi: [],

  // Lapak yang sudah punya pemilik tetap dan tidak bisa dipesan. Tendanya berwarna merah coklat.
  // Lapak 6 milik Sangkara Muda. Kalau tidak ada, tulis: khusus: {},
  khusus: { 6: "Sangkara Muda" },

  // Letak lapak: satu baris lurus di samping lapangan, sepanjang lapangannya. Nomor 1 paling selatan, nomor 10 paling utara.
  // x = selatan (-) ke utara (+), z = menjauh (-) atau mendekat (+) ke lapangan, hadap = arah hadap dalam derajat.
  // Menambah lapak: salin satu baris, lalu ganti nomor dan letaknya.
  lapak: [
    { no: 1, x: -15.75, z: -9, hadap: 0, letak: "Paling selatan" },
    { no: 2, x: -12.25, z: -9, hadap: 0, letak: "Urutan ke-2 dari selatan" },
    { no: 3, x: -8.75, z: -9, hadap: 0, letak: "Urutan ke-3 dari selatan" },
    { no: 4, x: -5.25, z: -9, hadap: 0, letak: "Urutan ke-4 dari selatan" },
    { no: 5, x: -1.75, z: -9, hadap: 0, letak: "Urutan ke-5 dari selatan" },
    { no: 6, x: 1.75, z: -9, hadap: 0, letak: "Urutan ke-6 dari selatan" },
    { no: 7, x: 5.25, z: -9, hadap: 0, letak: "Urutan ke-7 dari selatan" },
    { no: 8, x: 8.75, z: -9, hadap: 0, letak: "Urutan ke-8 dari selatan" },
    { no: 9, x: 12.25, z: -9, hadap: 0, letak: "Urutan ke-9 dari selatan" },
    { no: 10, x: 15.75, z: -9, hadap: 0, letak: "Paling utara" },
  ],
};
