// PORTOFOLIO KEGIATAN. Yang terbaru taruh paling atas.
// foto   : simpan di folder gambar/kegiatan. Foto pertama menjadi sampul.
//          Tulis { file: "...", teks: "keterangan" }, atau "nama-file" saja kalau tanpa keterangan.
// fokus  : bagian sampul yang harus terlihat, "mendatar tegak". "50% 0%" = atas, "50% 100%" = bawah.
// video  : boleh dihapus. file = video, poster = gambar sebelum diputar.
// reels  : link reels Instagram, boleh dihapus.
const PORTOFOLIO = [
  {
    id: "titik-temu-desember",
    judul: "Bazar Titik Temu Sangkara, Desember",
    tanggal: "13 Desember 2026",
    bidang: "Bazar",
    foto: [
      { file: "gambar/kegiatan/des-1.webp", teks: "Senam bersama di depan deretan tenda" },
      { file: "gambar/kegiatan/des-2.webp", teks: "Melayani pembeli dari satu tenda ke tenda lain" },
    ],
    fokus: "50% 62%",
    video: { file: "video/rekap-desember.mp4", poster: "video/potong-1.webp" },
    reels: "https://www.instagram.com/reel/DhnQUaMTr1B/",
    isi: [
      "Sembilan stan jajanan berjajar di samping lapangan, dari pecel, cilok, dan dimsum sampai lontong cap go meh. Sangkara Muda ikut berjualan kentang goreng dan es teh.",
      "Sementara tenda ramai pembeli, warga senam bersama di lapangan.",
    ],
  },
  {
    id: "titik-temu-november",
    judul: "Bazar Titik Temu Sangkara, November",
    tanggal: "8 November 2026",
    bidang: "Bazar",
    foto: [
      { file: "gambar/kegiatan/bazar-1.webp", teks: "Payung merah, tanda lapak sedang ramai" },
      { file: "gambar/kegiatan/bazar-2.webp", teks: "Berkumpul di depan lapak es dan teh" },
      { file: "gambar/kegiatan/bazar-3.webp", teks: "Senam pagi sebelum jajan" },
      { file: "gambar/kegiatan/bazar-4.webp", teks: "Jajan dulu, mengobrol kemudian" },
      { file: "gambar/kegiatan/bazar-5.webp", teks: "Membungkus pesanan" },
      { file: "gambar/kegiatan/bazar-6.webp", teks: "Menyiapkan dagangan" },
      { file: "gambar/kegiatan/bazar-7.webp", teks: "Ketemu jajanan favorit" },
      { file: "gambar/kegiatan/bazar-8.webp", teks: "Pemanasan di lapangan" },
      { file: "gambar/kegiatan/bazar-9.webp", teks: "Bertemu di pinggir lapangan" },
    ],
    fokus: "50% 60%",
    reels: "https://www.instagram.com/reel/DfruQXiTDtU/",
    isi: ["Pagi dibuka dengan senam bersama, lalu warga berkeliling mencicipi jajanan buatan tetangga sendiri."],
  },
  {
    id: "lomba-agustusan",
    judul: "Lomba Agustusan, HUT RI ke-81",
    tanggal: "Agustus 2026",
    bidang: "Lomba",
    foto: [
      { file: "gambar/kegiatan/bareng-1.webp", teks: "Foto bersama di depan panggung HUT RI ke-81" },
      { file: "gambar/kegiatan/bareng-2.webp", teks: "Semangat sampai ke ujung jari" },
      { file: "gambar/kegiatan/lomba-1.webp", teks: "Semua menahan napas di lomba memindah sedotan" },
      { file: "gambar/kegiatan/lomba-2.webp", teks: "Menggiring baskom" },
      { file: "gambar/kegiatan/lomba-5.webp", teks: "Lomba makan kerupuk" },
      { file: "gambar/kegiatan/lomba-7.webp", teks: "Penonton merapat ke lapangan" },
      { file: "gambar/kegiatan/lomba-8.webp", teks: "Menunggu aba-aba mulai" },
      { file: "gambar/kegiatan/lomba-6.webp", teks: "Mengatur giliran peserta" },
      { file: "gambar/kegiatan/lomba-3.webp", teks: "Mengisi botol dengan spons air" },
      { file: "gambar/kegiatan/lomba-4.webp", teks: "Panitia menyiapkan lomba berikutnya" },
      { file: "gambar/kegiatan/lomba-9.webp", teks: "Umbul-umbul dan sorakan" },
      { file: "gambar/kegiatan/lomba-10.webp", teks: "Panitia di tepi lapangan" },
      { file: "gambar/kegiatan/lomba-11.webp", teks: "Menonton dari pinggir lapangan" },
    ],
    fokus: "50% 60%",
    isi: ["Memindah sedotan, makan kerupuk, menggiring baskom, spons air, sampai sepak bola bersarung. Sebulan penuh lapangan Puri Indah jadi tempat warga merayakan kemerdekaan."],
  },
  {
    id: "ranu-regulo",
    judul: "Berkemah di Ranu Regulo",
    tanggal: "18-19 Agustus 2026",
    bidang: "Kebersamaan",
    foto: [
      { file: "gambar/kegiatan/regulo-1.webp", teks: "Pagi di tepi Ranu Regulo" },
      { file: "gambar/kegiatan/regulo-2.webp", teks: "Satu foto, semua masuk" },
      { file: "gambar/kegiatan/regulo-3.webp", teks: "Danau di belakang, teman di depan" },
      { file: "gambar/kegiatan/regulo-4.webp", teks: "Cahaya pagi pertama" },
      { file: "gambar/kegiatan/regulo-5.webp", teks: "Jalan setapak menuju danau" },
      { file: "gambar/kegiatan/regulo-6.webp", teks: "Matahari Ranu Regulo" },
    ],
    fokus: "50% 72%",
    isi: ["Mendirikan tenda malam-malam, bangun di tepi danau, lalu memasak bersama. Kami berangkat bareng teman-teman KKN."],
  },
];
