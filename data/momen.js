// MOMEN di halaman depan: foto lapangan dan meja foto.
// ke = id kegiatan di data/portofolio.js.

// Dua foto penuh yang muncul dari petak lapangan saat halaman depan digulir.
const LAPANGAN = [
  { foto: "gambar/kegiatan/bareng-1.webp", fokus: "50% 62%", teks: "Agustus, semua berkumpul di sini" },
  { foto: "gambar/kegiatan/bazar-1.webp", fokus: "50% 50%", teks: "Lalu datang hari bazar" },
];

// Foto ramai-ramai yang ditaruh paling atas dan paling besar di meja foto.
const SOROTAN = [
  { foto: "gambar/kegiatan/bareng-1.webp", fokus: "50% 60%", teks: "Foto bersama di HUT RI ke-81", ke: "lomba-agustusan" },
  { foto: "gambar/kegiatan/regulo-1.webp", fokus: "50% 78%", teks: "Pagi di tepi Ranu Regulo", ke: "ranu-regulo" },
  { foto: "gambar/kegiatan/regulo-2.webp", fokus: "60% 40%", teks: "Satu foto, semua masuk", ke: "ranu-regulo" },
];

// Foto lain di meja. Isi "foto" untuk gambar, atau "video" untuk potongan video tanpa suara.
const MOMEN = [
  { foto: "gambar/kegiatan/bareng-2.webp", fokus: "50% 40%", teks: "Semangat sampai ke ujung jari", ke: "lomba-agustusan" },
  { foto: "gambar/kegiatan/lomba-1.webp", fokus: "50% 70%", teks: "Semua menahan napas", ke: "lomba-agustusan" },
  { foto: "gambar/kegiatan/regulo-3.webp", fokus: "50% 50%", teks: "Danau di belakang, teman di depan", ke: "ranu-regulo" },
  { foto: "gambar/kegiatan/bazar-1.webp", fokus: "42% 50%", teks: "Lapak sedang ramai", ke: "titik-temu-november" },
  { foto: "gambar/kegiatan/lomba-3.webp", fokus: "50% 80%", teks: "Mengisi botol dengan spons", ke: "lomba-agustusan" },
  { video: "video/potong-3.mp4", poster: "video/potong-3.webp", teks: "Stan Sangkara Muda", ke: "titik-temu-desember" },
  { foto: "gambar/kegiatan/regulo-4.webp", fokus: "42% 50%", teks: "Cahaya pagi pertama", ke: "ranu-regulo" },
  { foto: "gambar/kegiatan/bazar-2.webp", fokus: "62% 50%", teks: "Di depan lapak es dan teh", ke: "titik-temu-november" },
  { foto: "gambar/kegiatan/lomba-4.webp", fokus: "50% 85%", teks: "Panitia menyiapkan lomba berikutnya", ke: "lomba-agustusan" },
  { foto: "gambar/kegiatan/regulo-5.webp", fokus: "50% 70%", teks: "Jalan setapak menuju danau", ke: "ranu-regulo" },
  { video: "video/potong-1.mp4", poster: "video/potong-1.webp", teks: "Yuk, keliling bazar", ke: "titik-temu-desember" },
  { foto: "gambar/kegiatan/bazar-4.webp", fokus: "56% 50%", teks: "Jajan dulu, mengobrol kemudian", ke: "titik-temu-november" },
];
