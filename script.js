// Mesin website. Untuk mengubah isi, edit file di folder "data", bukan file ini.
{
  // Kecepatan animasi pop-up: 1 = normal, 1.5 = lebih lambat, 0.7 = lebih cepat.
  const TEMPO = 1;

  const $ = (id) => document.getElementById(id);
  const semua = (s, induk = document) => [...induk.querySelectorAll(s)];
  const aman = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const label = (x) => (x.contoh ? '<span class="contoh">Contoh</span>' : "");
  const paragraf = (isi) => [].concat(isi).map((p) => `<p>${aman(p)}</p>`).join("");
  const P = PENGATURAN;
  const linkIg = "https://www.instagram.com/" + encodeURIComponent(P.instagram) + "/";

  /* ---------- Sampul: foto pertama, atau motif dari logo ---------- */
  const lengan = (x, y, l, balik) => `<use href="#tangan-${balik ? "bawah" : "atas"}" x="${x}" y="${y}" width="${l}" height="${l * 0.548}"/>`;
  const orang = (x, y, l) => `<use href="#pemuda" x="${x}" y="${y}" width="${l}" height="${l * 0.98}"/>`;
  const MOTIF = [
    () => [0, 1, 2, 3].map((i) => lengan(-30 + i * 45, 150 - i * 44, 230, false)).join(""),
    () => [0, 1, 2, 3, 4, 5].map((i) => orang((i % 3) * 104 + 1, i < 3 ? 4 : 104, 90)).join(""),
    () => lengan(20, 22, 260, false) + `<g class="merah">${orang(102, 82, 96)}</g>`,
    () => [0, 1, 2, 3].map((i) => lengan((i % 2) * 150 + 2, i < 2 ? 12 : 108, 146, i % 2)).join(""),
  ];
  const fileFoto = (f) => (typeof f === "string" ? f : f.file);
  const teksFoto = (f) => (typeof f === "string" ? "" : f.teks || "");
  function sampul(x) {
    const n = Math.max(0, PORTOFOLIO.indexOf(x)) % 4;
    if (x.foto && x.foto[0]) return `<span class="sampul"><img src="${aman(fileFoto(x.foto[0]))}" alt="" style="object-position:${aman(x.fokus || "50% 50%")}"></span>`;
    return `<span class="sampul motif-${n}"><svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${MOTIF[n]()}</svg></span>`;
  }

  /* ---------- Isi halaman ---------- */
  semua("[data-ig]").forEach((a) => (a.href = linkIg));
  semua("[data-ig-nama]").forEach((e) => (e.textContent = "@" + P.instagram));
  $("kaki-lokasi").textContent = P.lokasi;
  $("sampul-mini").innerHTML = PORTOFOLIO.slice(0, 3).map(sampul).join("");
  if (INFO[0]) {
    $("kabar-judul").textContent = INFO[0].judul;
    $("kabar-ringkas").textContent = INFO[0].ringkas;
    $("kabar-tanggal").textContent = INFO[0].tanggal;
  }

  /* ---------- Momen: sorotan foto ramai-ramai dan jalur foto ---------- */
  const isiMomen = (m) => m.video
    ? `<video src="${aman(m.video)}" poster="${aman(m.poster)}" muted loop playsinline preload="none"></video>`
    : `<img src="${aman(m.foto)}" alt="" style="object-position:${aman(m.fokus || "50% 50%")}">`;
  const jalur = $("momen-jalur");
  $("sorotan").innerHTML = SOROTAN.map((m, i) => `<button type="button" data-momen="${i}">${isiMomen(m)}<span>${aman(m.teks)}</span></button>`).join("");
  jalur.innerHTML = MOMEN.map((m, i) => `<button type="button" data-momen="${SOROTAN.length + i}">${isiMomen(m)}<span>${aman(m.teks)}</span></button>`).join("");
  const diam = matchMedia("(prefers-reduced-motion: reduce)");
  const pantau = new IntersectionObserver((e) => e.forEach(({ target: v, isIntersecting }) => {
    v.muted = true;
    isIntersecting && !diam.matches ? v.play().catch(() => {}) : v.pause();
  }), { threshold: 0.4 });
  semua("video", jalur).forEach((v) => pantau.observe(v));
  // Kartu di tengah jalur maju dan membesar, yang di samping miring ke belakang.
  const kartu = [...jalur.children];
  let antre = 0, aktifJalur = -1;
  function aturKartu() {
    antre = 0;
    const tengah = jalur.scrollLeft + jalur.clientWidth / 2;
    let dekat = 0, jarakMin = Infinity;
    kartu.forEach((k, i) => {
      const d = (k.offsetLeft + k.offsetWidth / 2 - tengah) / k.offsetWidth, j = Math.abs(d), t = Math.max(-1, Math.min(1, d));
      if (j < jarakMin) { jarakMin = j; dekat = i; }
      k.style.zIndex = String(20 - Math.round(j * 2));
      k.style.transform = diam.matches ? "" : `perspective(1000px) translateX(${-t * 7 - (d - t) * 22}%) rotateY(${-t * 30}deg) scale(${1.06 - Math.min(1, j) * 0.2})`;
      k.style.filter = `brightness(${1 - Math.min(1, j) * 0.34})`;
    });
    if (dekat !== aktifJalur) { kartu[aktifJalur]?.classList.remove("aktif"); kartu[dekat].classList.add("aktif"); aktifJalur = dekat; }
  }
  const jadwalKartu = () => { antre ||= requestAnimationFrame(aturKartu); };
  const keKartu = (i, halus = true) => {
    const k = kartu[Math.max(0, Math.min(kartu.length - 1, i))];
    jalur.scrollTo({ left: k.offsetLeft + k.offsetWidth / 2 - jalur.clientWidth / 2, behavior: halus && !diam.matches ? "smooth" : "instant" });
  };
  jalur.addEventListener("scroll", jadwalKartu, { passive: true });
  new ResizeObserver(() => { keKartu(aktifJalur < 0 ? 2 : aktifJalur, false); aturKartu(); }).observe(jalur);
  $("momen-mundur").addEventListener("click", () => keKartu(aktifJalur - 1));
  $("momen-maju").addEventListener("click", () => keKartu(aktifJalur + 1));

  let bidang = "Semua";
  function gambarGaleri() {
    const daftar = ["Semua", ...new Set(PORTOFOLIO.map((x) => x.bidang))];
    $("saring").innerHTML = daftar.map((b) => `<button type="button" aria-pressed="${b === bidang}">${aman(b)}</button>`).join("");
    $("galeri").innerHTML = PORTOFOLIO.filter((x) => bidang === "Semua" || x.bidang === bidang)
      .map((x) => `<a href="#portofolio-${aman(x.id)}">${sampul(x)}<strong>${aman(x.judul)}</strong>${aman(x.tanggal)} ${label(x)}</a>`).join("");
  }
  gambarGaleri();
  $("daftar-info").innerHTML = INFO.map((x) => `<a href="#info-${aman(x.id)}"><span class="kapan">${aman(x.tanggal)}</span><span><strong>${aman(x.judul)}</strong>${aman(x.ringkas)} ${label(x)}</span></a>`).join("");
  $("kontak").innerHTML =
    `<a href="${linkIg}" target="_blank" rel="noopener">Instagram<strong>@${aman(P.instagram)}</strong></a>` +
    (P.whatsapp ? `<a href="https://wa.me/${aman(P.whatsapp)}" target="_blank" rel="noopener">WhatsApp<strong>+${aman(P.whatsapp)}</strong></a>` : "") +
    `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(P.lokasi)}" target="_blank" rel="noopener">Lokasi, buka di Google Maps<strong>${aman(P.lokasi)}</strong></a>`;

  const RINCIAN = {
    portofolio: [PORTOFOLIO, (x) => {
      const foto = x.foto || [];
      const reels = x.reels ? `<a class="tombol tombol-reels" href="${aman(x.reels)}" target="_blank" rel="noopener">Tonton reels di Instagram</a>` : "";
      return `<div class="rinci-foto">${foto.length ? `<button type="button" data-foto="0" aria-label="Perbesar foto 1">${sampul(x)}</button>` : sampul(x)}</div>` +
        `<div class="rinci-cerita${x.video ? " ada-video" : ""}">${x.video ? `<video src="${aman(x.video.file)}" poster="${aman(x.video.poster)}" controls playsinline preload="none" aria-label="Video ${aman(x.judul)}"></video>` : ""}` +
        `<div><p class="kapan">${aman(x.tanggal)} ${label(x)}</p>${paragraf(x.isi)}${reels}</div></div>` +
        (foto.length > 1 ? `<div class="album">${foto.slice(1).map((f, i) => `<button type="button" data-foto="${i + 1}" aria-label="Perbesar foto: ${aman(teksFoto(f) || i + 2)}"><img src="${aman(fileFoto(f))}" alt=""><span>${aman(teksFoto(f))}</span></button>`).join("")}</div>` : "");
    }],
    info: [INFO, (x) => `<p class="kapan">${aman(x.tanggal)} ${label(x)}</p>${paragraf(x.isi)}${x.bazar ? '<a class="tombol merah tombol-bazar" href="#bazar" data-bazar="tombol">${BAZAR.teksTombol()}</a>' : ""}<a class="ajakan-ig" href="${linkIg}" target="_blank" rel="noopener">Kabar selanjutnya di Instagram<strong>@${aman(P.instagram)}</strong></a>`],
  };

  /* ---------- Alat gerak ---------- */
  const tenang = matchMedia("(prefers-reduced-motion: reduce)");
  const HALUS = "cubic-bezier(.22, 1, .36, 1)";
  const LUNCUR = "cubic-bezier(.6, 0, .2, 1)";
  // Gerak pegas: sedikit lewat dari tujuan, lalu kembali, seperti pelukan yang mengencang.
  let PEGAS = "cubic-bezier(.34, 1.5, .5, 1)";
  {
    const titik = Array.from({ length: 41 }, (_, i) => +(1 - Math.exp(-6.2 * (i / 40)) * Math.cos(11 * (i / 40))).toFixed(3));
    titik[40] = 1;
    const e = `linear(${titik.join(",")})`;
    if (CSS.supports("animation-timing-function", e)) PEGAS = e;
  }
  let berjalan = [];
  function gerak(el, langkah, lama, tunda = 0, ease = HALUS) {
    if (!el || tenang.matches) return;
    berjalan.push(el.animate(langkah, { duration: lama * TEMPO, delay: tunda * TEMPO, easing: ease, fill: "both" }));
  }
  const berhenti = () => { berjalan.forEach((a) => a.cancel()); berjalan = []; };
  const selesai = () => Promise.allSettled(berjalan.map((a) => a.finished));

  /* ---------- Pop-up ---------- */
  let penampil = null;  // penampil foto yang sedang terbuka
  const popup = $("popup"), tirai = $("tirai"), panggung = $("panggung"), lembar = $("lembar"), panel = $("panel"), kotakIsi = $("popup-isi");
  const [tAtas, tBawah, tokoh] = [".atas", ".bawah", ".tengah"].map((s) => panggung.querySelector(".rangkul" + s));
  const bagian = semua("[data-popup]");
  let asal = null;      // tombol atau kotak yang diklik
  let menuAktif = "";   // menu yang sedang terbuka
  let kodeAktif = "";
  let giliran = 0;      // membatalkan gerak lama kalau pengunjung klik cepat

  const kotakMenu = (menu) => document.querySelector(".k-" + (menu === "portofolio" ? "porto" : menu));
  const terlihat = (r) => r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  function titikAsal() {
    for (const el of [asal, kotakMenu(menuAktif)]) {
      const r = el && el.isConnected && el.getBoundingClientRect();
      if (r && terlihat(r)) return r;
    }
    return new DOMRect(innerWidth / 2 - 40, innerHeight / 2 - 40, 80, 80);
  }
  const warnaAsal = () => { const k = kotakMenu(menuAktif); return k ? getComputedStyle(k).backgroundColor : "#532827"; };
  // Transform yang membuat kotak "ke" tampak menempati kotak "dari".
  const pindah = (dari, ke) => `translate(${dari.left - ke.left}px, ${dari.top - ke.top}px) scale(${dari.width / ke.width}, ${dari.height / ke.height})`;
  function lingkaran(r) {
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const jauh = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    return [`circle(0px at ${x}px ${y}px)`, `circle(${jauh}px at ${x}px ${y}px)`];
  }

  function isiMasuk(aktif, mulai) {
    const muncul = [{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }];
    semua(".panel-kepala > :not([hidden])", panel).forEach((el, i) => gerak(el, muncul, 520, mulai + i * 50));
    const jenis = aktif.dataset.popup;
    if (jenis === "portofolio") {
      semua("#saring button").forEach((b, i) => gerak(b, [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], 600, mulai + 60 + i * 40, PEGAS));
      galeriMasuk(mulai + 120);
    } else if (jenis === "tentang") {
      gerak(aktif.querySelector(".besar"), muncul, 560, mulai + 60);
      gerak(aktif.querySelector("h3"), muncul, 560, mulai + 120);
      const [merah, coklat] = semua(".arti > div", aktif);
      gerak(merah, [{ clipPath: "inset(100% 0 0)" }, { clipPath: "inset(0)" }], 620, mulai + 180, LUNCUR);
      gerak(coklat, [{ clipPath: "inset(0 0 100%)" }, { clipPath: "inset(0)" }], 620, mulai + 260, LUNCUR);
      gerak(merah.querySelector("svg"), [{ transform: "translateY(70%) scale(.6)" }, { transform: "none" }], 900, mulai + 480, PEGAS);
      gerak(coklat.querySelector("img"), [{ transform: "translateY(-60%) rotate(-14deg)" }, { transform: "none" }], 900, mulai + 540, PEGAS);
    } else if (jenis === "bazar") {
      gerak($("bazar-denah"), [{ clipPath: "inset(48% 0)" }, { clipPath: "inset(0)" }], 620, mulai, LUNCUR);
      semua("#bazar-form > *, #bazar-hasil > *", aktif).forEach((el, i) => gerak(el, muncul, 560, mulai + 80 + i * 70));
    } else {
      const baris = jenis === "rincian" ? $("rincian").children : semua("#daftar-info > a, .ajakan-ig, #kontak > a", aktif);
      [...baris].filter((el) => !el.matches(".rinci-foto")).forEach((el, i) => gerak(el, muncul, 560, mulai + 80 + i * 75));
    }
  }
  function galeriMasuk(mulai) {
    semua("#galeri > a").forEach((a, i) => {
      const s = a.querySelector(".sampul");
      gerak(s, [{ clipPath: i % 2 ? "inset(0 0 100%)" : "inset(100% 0 0)" }, { clipPath: "inset(0)" }], 620, mulai + i * 80, LUNCUR);
      gerak(s.firstElementChild, [{ transform: "scale(1.35)" }, { transform: "none" }], 900, mulai + i * 80);
      gerak(a, [{ opacity: 0 }, { opacity: 1 }], 300, mulai + i * 80);
    });
  }

  function bukaDenganGerak(aktif) {
    if (tenang.matches) return;
    const r = titikAsal(), p = panggung.getBoundingClientRect(), [kecil, besar] = lingkaran(r);
    // 1. Warna latar menyebar dari tempat yang diklik
    gerak(tirai, [{ clipPath: kecil }, { clipPath: besar }], 640, 0, LUNCUR);
    // 2. Kotak menu terbang dan membesar menjadi pop-up
    gerak(lembar, [{ transform: pindah(r, p) }, { transform: "none" }], 620, 0, LUNCUR);
    gerak(lembar, [{ backgroundColor: warnaAsal() }, { backgroundColor: "#f7f0e8" }], 320, 330, "ease-out");
    // 3. Kedua tangan datang dan merangkul
    gerak(tAtas, [{ transform: "translateY(-190%) rotate(-24deg)" }, { transform: "none" }], 950, 400, PEGAS);
    gerak(tBawah, [{ transform: "translateY(190%) rotate(24deg)" }, { transform: "none" }], 950, 460, PEGAS);
    gerak(panggung, [{ scale: "1 1" }, { scale: "1.012 .975", offset: .35 }, { scale: ".997 1.006", offset: .7 }, { scale: "1 1" }], 460, 560, "ease-in-out");
    // 4. Pemuda melompat keluar dari balik panel
    gerak(tokoh, [{ transform: "translateY(115%) scale(1.15, .6)" }, { transform: "none" }], 900, 760, PEGAS);
    gerak(tokoh, [{ opacity: 0 }, { opacity: 1 }], 20, 740, "linear");
    // 5. Isi menyusul satu per satu
    isiMasuk(aktif, 420);
  }

  const hentikanVideo = () => semua("video", popup).forEach((v) => v.pause());
  async function tutupDenganGerak() {
    hentikanVideo();
    penampil?.destroy();
    const nomor = ++giliran;
    if (!tenang.matches) {
      berhenti();
      const r = titikAsal(), p = panggung.getBoundingClientRect(), [kecil, besar] = lingkaran(r);
      gerak(tokoh, [{ transform: "none" }, { transform: "translateY(115%)" }], 180, 0, "ease-in");
      gerak(tokoh, [{ opacity: 1 }, { opacity: 0 }], 10, 170, "linear");
      gerak(tAtas, [{ transform: "none" }, { transform: "translateY(-190%) rotate(18deg)" }], 300, 40, "ease-in");
      gerak(tBawah, [{ transform: "none" }, { transform: "translateY(190%) rotate(-18deg)" }], 300, 40, "ease-in");
      gerak(panel, [{ opacity: 1 }, { opacity: 0 }], 150, 40, "ease-in");
      gerak(lembar, [{ transform: "none", backgroundColor: "#f7f0e8" }, { transform: pindah(r, p), backgroundColor: warnaAsal() }], 420, 130, LUNCUR);
      gerak(lembar, [{ opacity: 1 }, { opacity: 0 }], 110, 460, "linear");
      gerak(tirai, [{ clipPath: besar }, { clipPath: kecil }], 420, 150, LUNCUR);
      await selesai();
      if (nomor !== giliran) return;
    }
    popup.close();
    BAZAR.tutup();
    berhenti();
    menuAktif = kodeAktif = "";
    asal = null;
  }

  function tampilkan() {
    let kode = "";
    try { kode = decodeURIComponent(location.hash.slice(1)); } catch {}
    let induk = kode, rinci = null;
    const pisah = kode.indexOf("-");
    if (pisah > 0) {
      induk = kode.slice(0, pisah);
      if (Object.hasOwn(RINCIAN, induk)) rinci = RINCIAN[induk][0].find((x) => x.id === kode.slice(pisah + 1));
    }
    const aktif = bagian.find((b) => b.dataset.popup === (rinci ? "rincian" : induk));
    if (!aktif || induk === "rincian" || (pisah > 0 && !rinci)) { if (popup.open) tutupDenganGerak(); return; }

    hentikanVideo();
    penampil?.destroy();
    // Catat posisi lama sebelum isi berganti
    giliran++;
    berhenti();
    const sudahBuka = popup.open;
    const lama = sudahBuka && panggung.getBoundingClientRect();
    const dariKode = kodeAktif;
    const cariSampul = (k) => semua("#galeri > a").find((a) => a.getAttribute("href") === "#" + k)?.querySelector(".sampul");
    const sampulLama = !sudahBuka || induk !== "portofolio" ? null : rinci ? cariSampul(kode) : $("rincian").querySelector(".sampul");
    const kotakLama = sampulLama?.getBoundingClientRect();

    menuAktif = induk;
    kodeAktif = kode;
    if (rinci) {
      $("rincian").className = "rinci";
      $("rincian").innerHTML = RINCIAN[induk][1](rinci);
      setTimeout(() => intip(semua(".album button", $("rincian"))), 700);
    }
    const bazar = aktif.dataset.popup === "bazar";
    bagian.forEach((b) => (b.hidden = b !== aktif));
    panggung.classList.toggle("lebar", bazar);
    $("popup-judul").textContent = rinci ? rinci.judul : aktif.dataset.judul;
    $("popup-kembali").hidden = !rinci;
    if (rinci) {
      $("popup-kembali").href = "#" + induk;
      $("popup-kembali").textContent = "Semua " + induk;
    }
    if (!sudahBuka) popup.showModal();
    kotakIsi.scrollTop = 0;
    bazar ? BAZAR.buka(tenang.matches ? 0 : 680 * TEMPO) : BAZAR.tutup();
    const sampulBaru = kotakLama && kotakLama.width ? (rinci ? $("rincian").querySelector(".sampul") : cariSampul(dariKode)) : null;
    if (sampulBaru && !rinci) sampulBaru.scrollIntoView({ block: "nearest" });
    $("popup-judul").focus({ preventScroll: true });

    if (!sudahBuka) return bukaDenganGerak(aktif);
    if (tenang.matches) return;

    // Pindah di dalam pop-up: panel berubah ukuran, tangan ikut, sampul terbang ke tempat barunya
    const baru = panggung.getBoundingClientRect();
    gerak(lembar, [{ transform: pindah(lama, baru) }, { transform: "none" }], 480);
    gerak(tAtas, [{ transform: `translateY(${lama.top - baru.top}px)` }, { transform: "none" }], 480);
    gerak(tBawah, [{ transform: `translateY(${lama.bottom - baru.bottom}px)` }, { transform: "none" }], 480);
    gerak(tokoh, [{ transform: `translateY(${lama.top - baru.top}px)` }, { transform: `translateY(${(lama.top - baru.top) * .3 - 16}px) scale(.94, 1.08)`, offset: .4 }, { transform: "none" }], 560, 0, "ease-in-out");
    if (sampulBaru) {
      const k = sampulBaru.getBoundingClientRect(), skala = kotakLama.width / k.width;
      const dx = kotakLama.left + kotakLama.width / 2 - k.left - k.width / 2, dy = kotakLama.top + kotakLama.height / 2 - k.top - k.height / 2;
      gerak(sampulBaru, [{ transform: `translate(${dx}px, ${dy}px) scale(${skala})`, zIndex: 2 }, { transform: "none", zIndex: 2 }], 560);
      semua(".panel-kepala > :not([hidden]), " + (rinci ? "#rincian > :not(.rinci-foto)" : "#galeri > a, #saring"), panel)
        .filter((el) => !el.contains(sampulBaru))
        .forEach((el, i) => gerak(el, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], 420, 140 + i * 45));
    } else isiMasuk(aktif, 60);
  }

  const tutup = () => location.replace("#beranda");

  /* ---------- Penampil foto: PhotoSwipe (MIT, github.com/dimsemenov/PhotoSwipe) ----------
     Bisa digeser, dicubit, dan diketuk untuk memperbesar. Tangan dari logo merangkul fotonya. */
  const ukuranFoto = new Map();
  const ukur = (src) => {
    if (!ukuranFoto.has(src)) ukuranFoto.set(src, new Promise((ya) => {
      const g = new Image();
      g.onload = () => ya([g.naturalWidth, g.naturalHeight]);
      g.onerror = () => { ukuranFoto.delete(src); ya([1200, 800]); };
      g.src = src;
    }));
    return ukuranFoto.get(src);
  };
  let membuka = false;
  // daftar: [{ src, teks, ke, el }], el = gambar kecil asal foto
  async function bukaFoto(daftar, mulai) {
    if (penampil || membuka) return;
    membuka = true;
    const ukuran = await Promise.all(daftar.map((d) => ukur(d.src)));
    membuka = false;
    const p = (penampil = new PhotoSwipe({
      dataSource: daftar.map((d, i) => ({ src: d.src, width: ukuran[i][0], height: ukuran[i][1], msrc: d.src, element: d.el, thumbCropped: true, alt: d.teks || "Foto kegiatan" })),
      index: mulai,
      appendToEl: popup.open ? popup : document.body,
      bgOpacity: 1, zoom: false, loop: daftar.length > 2,
      showHideAnimationType: tenang.matches ? "fade" : "zoom",
      showAnimationDuration: 420 * TEMPO, hideAnimationDuration: 320 * TEMPO,
      easing: "cubic-bezier(.22, 1, .36, 1)",
      paddingFn: (v) => ({ top: v.x < 700 ? 92 : 84, bottom: v.x < 700 ? 150 : 124, left: v.x < 700 ? 12 : 90, right: v.x < 700 ? 12 : 90 }),
      closeTitle: "Tutup", arrowPrevTitle: "Foto sebelumnya", arrowNextTitle: "Foto berikutnya", errorMsg: "Foto ini tidak bisa dimuat.",
    }));
    p.addFilter("thumbEl", (el, d) => d.element || el);
    let atas, bawah, teks;
    p.on("uiRegister", () => {
      p.ui.registerElement({ name: "peluk-atas", appendTo: "root", html: '<img src="gambar/tangan-atas-krem.svg" alt="">', onInit: (e) => (atas = e) });
      p.ui.registerElement({ name: "peluk-bawah", appendTo: "root", html: '<img src="gambar/tangan-bawah-krem.svg" alt="">', onInit: (e) => (bawah = e) });
      p.ui.registerElement({ name: "keterangan", appendTo: "root", onInit: (e) => { teks = e; } });
    });
    const posisi = () => {
      const sl = p.currSlide;
      if (!sl || !atas) return;
      const z = sl.currZoomLevel || sl.zoomLevels.initial, t = sl.height * z, y = sl.pan.y, pas = z <= sl.zoomLevels.initial * 1.02;
      atas.style.top = y + "px"; bawah.style.top = y + t + "px";
      for (const e of [atas, bawah]) { e.style.left = sl.pan.x + (sl.width * z) / 2 + "px"; e.classList.toggle("lepas", !pas); }
    };
    const rangkul = () => {
      const d = daftar[p.currIndex];
      teks.innerHTML = `<p>${aman(d.teks)}</p>${d.ke && !popup.open ? `<a href="#portofolio-${aman(d.ke)}">Lihat kegiatannya</a>` : ""}`;
      posisi();
      if (tenang.matches) return;
      atas.firstChild.animate([{ transform: "translateY(-170%) rotate(-22deg)" }, { transform: "none" }], { duration: 850 * TEMPO, easing: PEGAS, fill: "backwards" });
      bawah.firstChild.animate([{ transform: "translateY(170%) rotate(22deg)" }, { transform: "none" }], { duration: 850 * TEMPO, easing: PEGAS, fill: "backwards" });
      teks.animate([{ opacity: 0, transform: "translate(-50%, 14px)" }, { opacity: 1, transform: "translate(-50%, 0)" }], { duration: 380 * TEMPO, delay: 120, easing: HALUS, fill: "backwards" });
    };
    p.on("openingAnimationStart", () => p.element.classList.remove("siap"));
    p.on("openingAnimationEnd", () => { p.element.classList.add("siap"); rangkul(); });
    p.on("change", () => { if (p.element.classList.contains("siap")) rangkul(); });
    p.on("zoomPanUpdate", posisi);
    p.on("resize", () => requestAnimationFrame(posisi));
    p.on("close", () => p.element.classList.remove("siap"));
    p.on("destroy", () => { penampil = null; });
    p.on("afterInit", () => p.element.addEventListener("click", (e) => { if (e.target.closest(".pswp__keterangan a")) { asal = daftar[p.currIndex].el; p.destroy(); } }));
    p.init();
  }
  $("rincian").addEventListener("click", (e) => {
    const b = e.target.closest("[data-foto]");
    const x = b && PORTOFOLIO.find((k) => "portofolio-" + k.id === kodeAktif);
    if (x?.foto?.length) bukaFoto(x.foto.map((f, i) => ({ src: fileFoto(f), teks: teksFoto(f), el: $("rincian").querySelector(`[data-foto="${i}"] img`) })), Number(b.dataset.foto));
  });
  const semuaMomen = [...SOROTAN, ...MOMEN];
  document.querySelector(".momen").addEventListener("click", (e) => {
    const b = e.target.closest("[data-momen]");
    if (!b) return;
    const n = Number(b.dataset.momen), m = semuaMomen[n];
    // Di jalur, ketukan pertama pada kartu samping membawanya ke tengah
    if (n >= SOROTAN.length && n - SOROTAN.length !== aktifJalur) return keKartu(n - SOROTAN.length);
    if (m.video) { asal = b; location.hash = "portofolio-" + m.ke; return; }
    const foto = semuaMomen.map((k, i) => ({ ...k, i })).filter((k) => k.foto);
    bukaFoto(foto.map((k) => ({ src: k.foto, teks: k.teks, ke: k.ke, el: document.querySelector(`[data-momen="${k.i}"] img`) })), foto.findIndex((k) => k.i === n));
  });

  /* ---------- Foto berdiri seperti lipatan pop-up saat digulir ---------- */
  const mengintip = new IntersectionObserver((e) => {
    let n = 0;
    for (const { target: t, isIntersecting } of e) {
      if (!isIntersecting) continue;
      mengintip.unobserve(t);
      t.animate([{ opacity: 0, transform: "perspective(900px) translateY(60px) rotateX(-58deg) scale(.86)" }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: "perspective(900px)" }], { duration: 1000 * TEMPO, delay: n++ * 90, easing: PEGAS, fill: "backwards" });
    }
  }, { threshold: 0.12 });
  const intip = (els) => { if (!tenang.matches) els.forEach((t) => mengintip.observe(t)); };
  intip(semua("#sorotan > button"));

  addEventListener("hashchange", tampilkan);
  $("popup-tutup").addEventListener("click", tutup);
  popup.addEventListener("cancel", (e) => { e.preventDefault(); if (penampil) penampil.close(); else tutup(); });
  tirai.addEventListener("click", tutup);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    if (!popup.contains(a)) asal = a;
    if (a.getAttribute("href") === location.hash) tampilkan(); // alamatnya sudah aktif
  }, true);
  $("saring").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    berhenti();
    const lama = panggung.getBoundingClientRect();
    bidang = b.textContent;
    gambarGaleri();
    $("saring").querySelector('[aria-pressed="true"]').focus();
    const baru = panggung.getBoundingClientRect();
    gerak(lembar, [{ transform: pindah(lama, baru) }, { transform: "none" }], 420);
    for (const [el, d] of [[tAtas, lama.top - baru.top], [tokoh, lama.top - baru.top], [tBawah, lama.bottom - baru.bottom]])
      gerak(el, [{ transform: `translateY(${d}px)` }, { transform: "none" }], 420);
    galeriMasuk(0);
  });

  /* ---------- Logo besar: merangkul saat dibuka, lalu mengikuti kursor ---------- */
  const logo = $("logo-besar");
  const [lAtas, lBawah, lTokoh] = [".atas", ".bawah", ".tengah"].map((s) => logo.querySelector(s));
  const main = (el, k, lama, tunda = 0, ease = PEGAS) => tenang.matches || el.animate(k, { duration: lama, delay: tunda, easing: ease, fill: "backwards" });
  main(lAtas, [{ transform: "translateY(-26%) rotate(-16deg)" }, { transform: "none" }], 1300, 100);
  main(lBawah, [{ transform: "translateY(26%) rotate(16deg)" }, { transform: "none" }], 1300, 160);
  main(lTokoh, [{ transform: "scale(0)" }, { transform: "none" }], 1100, 480);
  const peluk = () => {
    main(lAtas, [{ transform: "none" }, { transform: "translateY(5%)", offset: .3 }, { transform: "none" }], 620, 0, "ease-in-out");
    main(lBawah, [{ transform: "none" }, { transform: "translateY(-5%)", offset: .3 }, { transform: "none" }], 620, 0, "ease-in-out");
    main(lTokoh, [{ transform: "none" }, { transform: "scale(1.06, .88)", offset: .3 }, { transform: "translateY(-9%) scale(.96, 1.08)", offset: .6 }, { transform: "none" }], 700, 0, "ease-in-out");
  };
  logo.addEventListener("click", peluk);
  if (matchMedia("(hover: hover)").matches && !tenang.matches) {
    const bidangKursor = document.querySelector(".pembuka");
    for (const el of [lAtas, lBawah, lTokoh]) el.style.transition = "translate .5s cubic-bezier(.22, 1, .36, 1)";
    bidangKursor.addEventListener("pointermove", (e) => {
      const r = logo.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 2));
      const y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / innerHeight * 2));
      lTokoh.style.translate = `${x * 22}px ${y * 18}px`;
      lAtas.style.translate = lBawah.style.translate = `${x * -7}px ${y * -5}px`;
    });
    bidangKursor.addEventListener("pointerleave", () => { for (const el of [lAtas, lBawah, lTokoh]) el.style.translate = "none"; });
  }

  tampilkan();
}
