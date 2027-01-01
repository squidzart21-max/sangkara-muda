// Tempel kode ini di Google Sheets: menu Ekstensi > Apps Script. Langkahnya ada di PANDUAN.md.
// Sesudah ditempel, jalankan fungsi "siapkan" satu kali. Dua tab dibuat otomatis:
//   Pengaturan : buka atau tutup pendaftaran, tanggal, harga, cara bayar, nomor penanggung jawab
//   Pendaftar  : semua pendaftar dari semua bazar
const JUMLAH_LAPAK = 10; // samakan dengan data/bazar.js
const KOLOM = ["Waktu", "Bazar ke", "Lapak", "Nama", "WhatsApp", "Jualan", "Sewa", "Status", "Chat pendaftar", "Kabar ke panitia"];
const ISIAN = [
  ["Pendaftaran", "TUTUP", "Pilih BUKA untuk membuka pendaftaran, TUTUP untuk menutupnya."],
  ["Bazar ke", 1, "Naikkan angkanya untuk bazar berikutnya. Semua lapak langsung kosong lagi, data lama tetap tersimpan."],
  ["Tanggal bazar", "", "Contoh: 7/2/2027 atau Minggu, 7 Februari 2027. Boleh diganti kapan saja kalau acaranya diundur."],
  ["Harga sewa", 20000, "Angka saja, contoh: 50000"],
  ["Batas bayar (jam)", 24, "Contoh: 24. Kosongkan kalau tanpa batas."],
  ["Cara bayar", "", "Contoh: BCA 1234567890 a.n. Nama Bendahara. Untuk lebih dari satu, tulis di baris baru dalam sel yang sama."],
  ["WhatsApp penanggung jawab", "082139679330", "Nomor yang menerima pesan pendaftar, contoh: 081234567890"],
  ["Email pemberitahuan", "", "Boleh kosong. Setiap ada pendaftar, email ini langsung mendapat kabar."],
  ["Kunci CallMeBot", "", "Pilihan 1 untuk WhatsApp otomatis ke penanggung jawab. Cara mendapatkannya ada di PANDUAN.md."],
  ["Token Fonnte", "", "Pilihan 2 untuk WhatsApp otomatis. Isi salah satu saja."],
];

// Website hanya menerima keadaan bazar dan nomor lapak yang terisi, bukan data pendaftar.
function doGet() {
  const a = bacaPengaturan();
  return balas({ buka: a.buka, tanggal: a.tanggal, sewa: a.sewa, batasJam: a.batasJam, terisi: lapakTerisi(sheetPendaftar(), a.ke) });
}

function doPost(e) {
  const kunci = LockService.getScriptLock();
  let a, d, no, sheet, baris;
  try {
    kunci.waitLock(15000); // dua orang tidak bisa mengambil lapak yang sama bersamaan
    d = JSON.parse(e.postData.contents);
    if (d.situs) return balas({ ok: true }); // robot spam: abaikan
    a = bacaPengaturan();
    if (!a.buka) return balas({ ok: false, kode: "tutup" });
    no = Number(d.lapak);
    if (!Number.isInteger(no) || no < 1 || no > JUMLAH_LAPAK || !d.nama || !d.jualan || !/^08\d{7,12}$/.test(d.whatsapp))
      return balas({ ok: false, pesan: "Data belum lengkap" });
    d.nama = String(d.nama).slice(0, 80); d.jualan = String(d.jualan).slice(0, 80);
    sheet = sheetPendaftar();
    if (lapakTerisi(sheet, a.ke).indexOf(no) !== -1) return balas({ ok: false, kode: "terisi" });
    sheet.appendRow([new Date(), a.ke, no, teks(d.nama), teks(d.whatsapp), teks(d.jualan), a.sewa || "", "Menunggu bayar", linkChat(a, d, no), ""]);
    baris = sheet.getLastRow();
    SpreadsheetApp.flush();
  } catch (err) {
    return balas({ ok: false, pesan: String(err) });
  } finally {
    kunci.releaseLock();
  }
  sheet.getRange(baris, 10).setValue(kabari(a, d, no));
  return balas({ ok: true, wa: a.wa, caraBayar: a.caraBayar });
}

// Jalankan satu kali dari Apps Script untuk membuat kedua tab.
function siapkan() {
  sheetPengaturan();
  sheetPendaftar();
}

function sheetPengaturan() {
  const buku = SpreadsheetApp.getActiveSpreadsheet();
  let s = buku.getSheetByName("Pengaturan");
  if (s) return s;
  s = buku.insertSheet("Pengaturan");
  s.getRange(6, 2, 5, 1).setNumberFormat("@"); // nomor rekening, WhatsApp, dan kunci disimpan sebagai teks
  s.getRange(1, 1, ISIAN.length, 3).setValues(ISIAN);
  s.getRange(1, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["BUKA", "TUTUP"], true).build());
  s.getRange(1, 1, ISIAN.length, 1).setFontWeight("bold");
  s.getRange(1, 2, ISIAN.length, 2).setWrap(true);
  s.getRange(1, 2, ISIAN.length, 1).setBackground("#e9daca").setHorizontalAlignment("left");
  s.setColumnWidth(1, 210); s.setColumnWidth(2, 300); s.setColumnWidth(3, 460);
  return s;
}

function sheetPendaftar() {
  const buku = SpreadsheetApp.getActiveSpreadsheet();
  let s = buku.getSheetByName("Pendaftar");
  if (s) return s;
  s = buku.insertSheet("Pendaftar");
  s.appendRow(KOLOM);
  s.setFrozenRows(1);
  s.getRange(2, 8, 900, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["Menunggu bayar", "Lunas", "Batal"], true).build());
  return s;
}

function bacaPengaturan() {
  const isi = {};
  sheetPengaturan().getDataRange().getValues().forEach((b) => { isi[String(b[0]).trim()] = b[1]; });
  const angka = (x) => Number(String(x).replace(/\D/g, "")) || 0;
  // "50.000" kadang dibaca Sheets sebagai 50, jadi harga di bawah 1000 dianggap ribuan
  const sewa = angka(isi["Harga sewa"]);
  const email = String(isi["Email pemberitahuan"] || "").trim();
  return {
    buka: String(isi["Pendaftaran"]).trim().toUpperCase() === "BUKA",
    ke: angka(isi["Bazar ke"]) || 1,
    tanggal: tulisTanggal(isi["Tanggal bazar"]),
    sewa: sewa > 0 && sewa < 1000 ? sewa * 1000 : sewa,
    batasJam: Number(isi["Batas bayar (jam)"]) || 0,
    caraBayar: String(isi["Cara bayar"] || "").split("\n").map((t) => t.trim()).filter(Boolean),
    wa: nomor62(isi["WhatsApp penanggung jawab"]),
    email: email,
    callmebot: String(isi["Kunci CallMeBot"] || "").trim(),
    fonnte: String(isi["Token Fonnte"] || "").trim(),
  };
}

function tulisTanggal(x) {
  if (!(x instanceof Date)) return String(x || "").trim();
  const zona = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  const b = Utilities.formatDate(x, zona, "u d M yyyy").split(" ");
  const hari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return hari[b[0] - 1] + ", " + b[1] + " " + bulan[b[2] - 1] + " " + b[3];
}

function nomor62(x) {
  const n = String(x || "").replace(/\D/g, "");
  return !n ? "" : n.indexOf("62") === 0 ? n : "62" + n.replace(/^0/, "");
}

// Baris berstatus "Batal" tidak dihitung, jadi lapaknya kosong lagi.
function lapakTerisi(sheet, ke) {
  return sheet.getDataRange().getValues().slice(1)
    .filter((b) => b[2] !== "" && Number(b[1]) === ke && String(b[7]).trim().toLowerCase() !== "batal")
    .map((b) => Number(b[2]));
}

// Link untuk membalas atau mengingatkan pendaftar. Pesannya sudah terisi.
function linkChat(a, d, no) {
  const pesan = ["Halo " + d.nama + ", terima kasih sudah memesan lapak " + no + " di Titik Temu Sangkara" + (a.tanggal ? " " + a.tanggal : "") + ".",
    a.sewa ? "Sewa lapaknya Rp" + String(a.sewa).replace(/\B(?=(\d{3})+$)/g, ".") + "." : "",
    a.caraBayar.length ? "Pembayaran ke:\n" + a.caraBayar.join("\n") : "",
    "Setelah membayar, kirim buktinya di chat ini ya."].filter(Boolean).join("\n");
  return "https://wa.me/" + nomor62(d.whatsapp) + "?text=" + encodeURIComponent(pesan);
}

// Mengabari panitia langsung dari sistem, jadi pendaftar tidak bisa mengubah isinya.
// Kabar yang gagal tidak membatalkan pendaftaran: datanya sudah tersimpan di tab Pendaftar.
function kabari(a, d, no) {
  const isi = ["Pendaftaran baru Titik Temu Sangkara", a.tanggal ? "Bazar: " + a.tanggal : "", "Nama: " + d.nama, "Lapak: " + no,
    "Jualan: " + d.jualan, "WhatsApp: " + d.whatsapp, a.sewa ? "Sewa: Rp" + String(a.sewa).replace(/\B(?=(\d{3})+$)/g, ".") : ""].filter(Boolean).join("\n");
  const hasil = [];
  const coba = (nama, kirim) => {
    try { hasil.push(nama + (kirim() ? " terkirim" : " GAGAL")); } catch (err) { hasil.push(nama + " GAGAL"); console.warn(nama + ": " + err); }
  };
  if (a.wa && a.callmebot) coba("WhatsApp", () => UrlFetchApp.fetch("https://api.callmebot.com/whatsapp.php?phone=" + a.wa +
    "&text=" + encodeURIComponent(isi) + "&apikey=" + encodeURIComponent(a.callmebot), { muteHttpExceptions: true }).getResponseCode() === 200);
  else if (a.wa && a.fonnte) coba("WhatsApp", () => JSON.parse(UrlFetchApp.fetch("https://api.fonnte.com/send", {
    method: "post", headers: { Authorization: a.fonnte }, payload: { target: a.wa, message: isi }, muteHttpExceptions: true }).getContentText()).status === true);
  if (a.email) coba("Email", () => { MailApp.sendEmail(a.email, "Lapak " + no + " dipesan " + d.nama, isi + "\n\nChat pendaftar:\n" + linkChat(a, d, no)); return true; });
  return hasil.join(", ") || "Lihat di Sheets";
}

// Coba dari Apps Script setelah mengisi kunci: pesan contoh masuk ke WhatsApp penanggung jawab.
function cobaKabar() {
  const a = bacaPengaturan();
  console.log(kabari(a, { nama: "Percobaan", jualan: "Percobaan", whatsapp: "081234567890" }, 1));
}

// Tanda petik di depan membuat Sheets menyimpannya sebagai teks: angka 0 tidak hilang dan rumus tidak jalan.
function teks(x) {
  return "'" + String(x == null ? "" : x).slice(0, 200);
}

function balas(isi) {
  return ContentService.createTextOutput(JSON.stringify(isi)).setMimeType(ContentService.MimeType.JSON);
}
