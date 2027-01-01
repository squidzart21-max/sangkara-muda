// INFO DAN PENGUMUMAN. Yang paling atas tampil di halaman depan.
// Menambah info: salin satu blok { ... }, tempel di paling atas, lalu ubah isinya.
// id harus unik, huruf kecil, tanpa spasi. id menjadi link: #info-titik-temu
const INFO = [
  {
    id: "titik-temu",
    judul: "Titik Temu Sangkara",
    tanggal: "Segera hadir",
    ringkas: "Bazar makanan dan minuman serta olahraga di lapangan voli Puri Indah.",
    isi: [
      "Setelah bazar 8 November dan 13 Desember 2026, Titik Temu Sangkara akan hadir lagi di lapangan voli Puri Indah. Satu tempat untuk jajan, berolahraga, dan bertemu tetangga.",
      "Tanggalnya akan diumumkan di sini dan di Instagram Sangkara Muda.",
    ],
    bazar: true, // menampilkan tombol Daftar bazar
  },
  {
    id: "rapat-anggota",
    judul: "Rapat anggota",
    tanggal: "Tanggal menyusul",
    ringkas: "Tempat untuk menyampaikan usulan kegiatan.",
    isi: ["Tulis waktu, tempat, dan hal yang akan dibahas di sini."],
    contoh: true, // hapus baris ini kalau isinya sudah asli
  },
];
