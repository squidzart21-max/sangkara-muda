// Gerak halaman depan: petak lapangan, denah 3D yang mengikuti gulir, meja foto, dan menu kartu.
// Untuk mengganti foto atau kalimat, edit data/momen.js, bukan file ini.
{
  const $ = (id) => document.getElementById(id);
  const diam = matchMedia("(prefers-reduced-motion: reduce)");
  const jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const halus = (t) => (t < .5 ? 4 * t ** 3 : 1 - ((-2 * t + 2) ** 3) / 2);
  const campur = (a, b, t) => a + (b - a) * t;
  const { aman, bukaFoto, keKegiatan } = SANGKARA;
  const popup = $("popup");
  // Gaya hanya ditulis kalau nilainya berubah, supaya browser tidak bekerja sia-sia
  const gaya = (el, n, v) => { const g = (el._g ||= {}); if (g[n] !== v) el.style[n] = g[n] = v; };
  // Foto kecil untuk meja dan kartu. Kalau belum dibuat, foto aslinya yang dipakai.
  const kecil = (f) => f.replace(/([^/]+)$/, "kecil/$1");
  const letak = { y: -1 }; // posisi tiap bagian, diukur sekali saat ukuran layar berubah

  /* ================= 1. Lapangan: sepuluh petak, lalu denah 3D ================= */
  const bagian = $("lapangan"), layar = $("layar"), layarBazar = $("layar-bazar");
  const BABAK = 4, FILM = 3.6; // panjang gulir untuk petak dan untuk denah 3D
  const LAPANG = (i) => (i < 3 || i > 6 ? "#6b6129" : "#c0502f"), LINTAS = (i) => (i % 2 ? "#9a0202" : "#cdb9a4");
  $("kata-foto1").textContent = LAPANGAN[0].teks;
  $("kata-foto2").textContent = LAPANGAN[1].teks;
  // Petak, garis, pemain, dan bola digambar di satu kanvas supaya ringan di HP
  const kanvas = document.createElement("canvas"); kanvas.id = "petak"; layarBazar.after(kanvas);
  const c2 = kanvas.getContext("2d");
  const pemuda = new Path2D([...document.querySelectorAll("#pemuda path")].map((p) => p.getAttribute("d")).join(" "));
  const fotoLayar = LAPANGAN.map((f) => { const g = new Image(); g.src = f.foto; const k = { g, f, pas: null }; g.decode().then(() => potongFoto(k)).catch(() => {}); return k; });
  // Foto dipotong sekali seukuran layar, lalu tinggal ditempel
  function potongFoto(k) {
    if (!k.g.naturalWidth || W < 2) return;
    const a = Math.max(W / k.g.naturalWidth, H / k.g.naturalHeight), [fx, fy] = k.f.fokus.split(" ").map((n) => parseFloat(n) / 100);
    const pas = document.createElement("canvas"); pas.width = Math.ceil(W * DP); pas.height = Math.ceil(H * DP);
    const g = pas.getContext("2d"), lw = k.g.naturalWidth * a, lh = k.g.naturalHeight * a;
    g.imageSmoothingQuality = "high"; g.scale(DP, DP); g.drawImage(k.g, (W - lw) * fx, (H - lh) * fy, lw, lh); k.pas = pas;
  }
  const CEPAT = Array.from({ length: 10 }, (_, i) => .72 + ((i * 7) % 10) * .031);
  const kata = [...layar.querySelectorAll(".kata")];
  let DP = 1, GARIS = [];
    let W = 1, H = 1, baris = false, T = [], L = {};
  function ukurLayar() {
    if (layar.clientWidth === W && layar.clientHeight === H) return;
    W = layar.clientWidth; H = layar.clientHeight; DP = Math.min(devicePixelRatio || 1, 2);
    kanvas.width = Math.round(W * DP); kanvas.height = Math.round(H * DP);
    baris = W / H < 1.02;
    const lw = baris ? Math.min(W * .74, H * .34) : Math.min(W * .9, H * 1.42), lh = baris ? lw * 1.85 : lw * .44;
    L = { x: (W - lw) / 2, y: Math.max(H * .94 - lh, H * .25), w: lw, h: lh };
    const at = H * (baris ? .25 : .32), g = baris ? 6 : 10;
    T = [
      (i) => (baris ? { x: L.x, y: L.y + (L.h * i) / 10, w: L.w, h: L.h / 10 + .6 } : { x: L.x + (L.w * i) / 10, y: L.y, w: L.w / 10 + .6, h: L.h }),
      (i) => (baris ? { x: 0, y: (H * i) / 10, w: W, h: H / 10 + .8 } : { x: (W * i) / 10, y: 0, w: W / 10 + .8, h: H }),
      (i) => { if (baris) { const t = (H - at - 8) / 10; return { x: 0, y: at + t * i, w: W, h: t - g }; } const t = (W - 2 * g) / 10; return { x: g + t * i, y: at, w: t - g, h: H - at }; },
    ];
    T[3] = T[1];
    // Petak terbuka seperti tirai: yang ganjil dan genap ke arah berlawanan
    T[4] = (i) => { const k = T[1](i), a = i % 2 ? 1.04 : -1.04; return baris ? { ...k, x: W * a } : { ...k, y: H * a }; };
    const b = baris ? 3 : 4; GARIS = baris
      ? [[0, 0, L.w, b], [0, L.h - b, L.w, b], [0, 0, b, L.h], [L.w - b, 0, b, L.h], [-10, L.h / 2 - b / 2, L.w + 20, b], [0, L.h * .3, L.w, b], [0, L.h * .7, L.w, b]]
      : [[0, 0, L.w, b], [0, L.h - b, L.w, b], [0, 0, b, L.h], [L.w - b, 0, b, L.h], [L.w / 2 - b / 2, -12, b, L.h + 24], [L.w * .3, 0, b, L.h], [L.w * .7, 0, b, L.h]];
    fotoLayar.forEach(potongFoto);
  }
  const MAIN = [[.1, .3], [.13, .74], [.24, .5], [.4, .24], [.42, .76], [.6, .3], [.6, .72], [.77, .5], [.88, .28], [.88, .74]];
  const tampil = (el, o) => { gaya(el, "opacity", o.toFixed(3)); gaya(el, "visibility", o > .01 ? "visible" : "hidden"); };
  const papanLapak = $("papan-lapak"), papanAjak = $("papan-ajak");
  let pos = -1, noLalu = 0;
  const kabut = $("kabut");
  function lukisPetak(ms, ba, t, ss) {
    const c = c2, px = (v) => Math.round(v * DP) / DP;
    c.setTransform(DP, 0, 0, DP, 0, 0); c.clearRect(0, 0, W, H);
    const lari = jepit((ss - 1.72) / .72), pemain = [];
    for (let i = 0; i < 10; i++) {
      const e = halus(jepit(t * 1.55 - (ba % 2 ? 9 - i : i) * .061)), A = T[ba](i), B = T[ba + 1](i), a = i % 2;
      const x = px(campur(A.x, B.x, e)), y = px(campur(A.y, B.y, e)), w = px(campur(A.w, B.w, e)), h = px(campur(A.h, B.h, e));
      if (ba < 3) { c.fillStyle = ba === 0 ? LAPANG(i) : LINTAS(i); c.fillRect(x, y, w, h); }
      // Foto diam di tempat dan petak menjadi jendelanya. Di babak tirai, foto ikut terbawa.
      [1, 3].forEach((n, k) => {
        const m = ba === n - 1 ? e : ba === n ? (n === 3 ? 1 : 1 - e) : 0, foto = fotoLayar[k].pas;
        if (m < .002 || !foto) return;
        const rw = baris ? px(w * m) : w, rh = baris ? h : px(h * m), rx = baris && a ? x + w - rw : x, ry = !baris && a ? y + h - rh : y;
        const sx = Math.max(0, ba === 3 ? rx - x + A.x : rx), sy = Math.max(0, ba === 3 ? ry - y + A.y : ry), sw = Math.min(rw, W - sx), sh = Math.min(rh, H - sy);
        if (sw > 0 && sh > 0) c.drawImage(foto, sx * DP, sy * DP, sw * DP, sh * DP, rx, ry, sw, sh);
      });
      // Pemuda dari logo: bermain voli, lalu berlomba
      const voli = ba === 0, besar = ba === 0 ? 1 - e : ba === 1 ? e : ba === 2 ? 1 - e : 0;
      if (besar < .01) continue;
      let ox, oy, loncat;
      if (voli) { const [u, v] = MAIN[i]; ox = L.x + (baris ? v : u) * L.w; oy = L.y + (baris ? u : v) * L.h; loncat = Math.max(0, Math.sin(ms / 420 + i * 1.9)) * 7; }
      else {
        const k = T[2](i), f = jepit(lari * CEPAT[i] * 1.2);
        if (baris) { ox = campur(34, W - 34, f); oy = k.y + k.h / 2; } else { ox = k.x + k.w / 2; oy = campur(H - 50, k.y + 44, f); }
        loncat = Math.abs(Math.sin(lari * 26 + i)) * 9 * (lari > 0 && lari < 1);
      }
      pemain.push([ox, oy - loncat, besar * (baris ? .8 : Math.min(1.9, W / 800)) * 40 / 588, voli ? (i < 5 ? "#f7f0e8" : "#2f1514") : a ? "#f7f0e8" : "#532827"]);
    }
    const g = ba === 0 ? 1 - jepit(t * 3) : 0;
    if (g > 0) {
      c.fillStyle = "#f7f0e8";
      GARIS.forEach(([x, y, w, h], i) => {
        const tegak = h > w, lw = tegak ? w : w * g, lh = tegak ? h * g : h;
        c.fillRect(L.x + x + (i % 2 ? w - lw : 0), L.y + y + (i % 2 ? h - lh : 0), lw, lh);
      });
    }
    for (const [x, y, k, w] of pemain) { c.setTransform(DP * k, 0, 0, DP * k, DP * (x - 294 * k), DP * (y - 288 * k)); c.fillStyle = w; c.fill(pemuda, "evenodd"); }
    if (g > 0) {
      const f = (ms / 1500) % 2, m = f < 1 ? f : 2 - f, a = .22 + m * .56, ly = .5 + Math.sin(ms / 2600) * .2, naik = Math.sin(Math.PI * m) * Math.min(90, H * .11);
      const [x, y, k] = baris ? [L.x + ly * L.w + naik * .5, L.y + a * L.h, g * (1 + naik / 140)] : [L.x + a * L.w, L.y + ly * L.h - naik, g * (1 + naik / 200)];
      c.setTransform(DP * k, 0, 0, DP * k, DP * x, DP * y);
      for (const [w, r, o] of [["#cdb9a4", 9, 0], ["#f7f0e8", 7.6, -1.2]]) { c.fillStyle = w; c.beginPath(); c.arc(o, o, r, 0, 7); c.fill(); }
    }
  }
  function lukisLayar(ms, dt) {
    const maju = diam.matches ? 1 : jepit((letak.y + letak.lekat - letak.lapangan) / (letak.lapanganT - H));
    const tuju = maju * (BABAK + FILM);
    pos = pos < 0 || diam.matches ? tuju : pos + (tuju - pos) * (1 - Math.exp(-dt / 105));
    if (Math.abs(tuju - pos) < .0004) pos = tuju;
    const ss = Math.min(4, pos), ba = Math.min(3, Math.floor(ss)), t = ba === 3 ? jepit((ss - 3.3) / .7) : jepit((ss - ba - .3) / .55), s = ba + t;
    const q = jepit((pos - 3.55) / (BABAK + FILM - 3.55 - .12));

    const dekat = letak.y + innerHeight * 1.2 > letak.lapangan && letak.y < letak.lapangan + letak.lapanganT;
    BAZAR.film(layarBazar, q, dekat && pos > 3.2 && !popup.open, pos > 2.4 && dekat);
    gaya(layar, "backgroundColor", s < 1 ? "#e9daca" : "#532827");
    gaya(layarBazar, "visibility", s >= 3 ? "visible" : "hidden");
    gaya(kanvas, "visibility", s >= 4 ? "hidden" : "visible");
    if (s < 4) lukisPetak(ms, ba, t, ss);
    kata.forEach((k, i) => {
      const o = jepit(1 - (Math.abs(s - i) - .06) * 3.4) * (i ? 1 : jepit((masukLayar - .45) / .55));
      tampil(k, jepit(o * 3)); gaya(k, "transform", `translateY(${((i - s) * 46 * (o > 0)).toFixed(1)}px)`); berdiri(katanya[i], diam.matches ? 1 : o);
    });
    tampil(kabut, Math.max(jepit(1 - Math.abs(s - 1) * 3), jepit(1 - Math.abs(s - 3) * 4)));

    // Papan keterangan di atas denah 3D
    tampil(papanLapak, Math.min(jepit((q - .41) * 30), jepit((.815 - q) * 30)));
    if (q > .4 && q < .83) {
      const n = jepit((q - .42) / .38), k = BAZAR.lapakDi(n * n * (3 - 2 * n) * .6 + n * .4);
      if (k.no !== noLalu) {
        noLalu = k.no; $("papan-no").textContent = "Lapak " + k.no; $("papan-status").textContent = k.status;
        if (!diam.matches) $("papan-no").animate([{ transform: "translateY(60%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    }
    const ajak = jepit((q - .9) * 14);
    tampil(papanAjak, ajak); berdiri(kataAjak, diam.matches ? 1 : ajak);
    gaya(papanAjak, "transform", W > 860 ? `translate(${(1 - ajak) * -40}px,-50%)` : `translateY(${(1 - ajak) * 40}px)`);
  }

  /* ================= 2. Meja foto ================= */
  const meja = $("meja");
  const kegiatan = (ke) => PORTOFOLIO.find((p) => p.id === ke);
  const FOTO = [...SOROTAN.map((m) => ({ ...m, utama: true })), ...MOMEN].map((m) => ({ ...m, bidang: kegiatan(m.ke)?.bidang || "Lainnya" }));
  const KELOMPOK = [...new Set(FOTO.map((m) => m.bidang))];
  // Letak awal di meja: bagian dari lebar, tinggi, dan kemiringan
  const SEBAR = [[.5, .5, -3], [.2, .36, 5], [.8, .38, -5], [.1, .66, -9], [.68, .76, 9], [.3, .76, 6], [.92, .66, 10], [.38, .2, -5], [.63, .2, 6], [.06, .3, 8], [.5, .84, 3], [.94, .28, -7], [.17, .86, -6], [.82, .86, 5], [.5, .16, 4]];
  const judul = KELOMPOK.map((t) => { const e = document.createElement("div"); e.className = "kelompok"; e.textContent = t; meja.append(e); return e; });
  let MW = 1, MH = 1, rapi = false, z = 40;
  const cetak = FOTO.map((m, i) => {
    const el = document.createElement("button"); el.type = "button"; el.className = "cetak";
    el.setAttribute("aria-label", (m.video ? "Buka kegiatan: " : "Perbesar foto: ") + m.teks);
    el.innerHTML = m.video ? `<video src="${aman(m.video)}" poster="${aman(m.poster)}" muted loop playsinline preload="none"></video>` : `<img src="${aman(kecil(m.foto))}" alt="" loading="lazy" decoding="async">`;
    el.style.zIndex = m.utama ? 30 - i : i; meja.append(el);
    const c = { el, m, i, a: m.video ? .5625 : 1.5, k: KELOMPOK.indexOf(m.bidang), x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0, tuju: null, mulai: Infinity };
    const g = el.firstChild, baca = () => { const w = g.naturalWidth || g.videoWidth, h = g.naturalHeight || g.videoHeight; if (w && h) { c.a = w / h; ukurMeja(); } };
    if (!m.video) g.addEventListener("error", () => { if (!g.src.endsWith(m.foto)) g.src = m.foto; }, { once: true });
    if (!m.video) g.complete ? setTimeout(baca) : g.addEventListener("load", baca);
    return c;
  });
  // Saat dirapikan, tiap kegiatan menjadi satu deret dengan tinggi yang sama
  let susunan = [];
  function susunRapi() {
    const atas = 84, bawah = 22, tepi = MW > 760 ? 56 : 18, jeda = MW > 760 ? 12 : 7, blok = (MH - atas - bawah) / KELOMPOK.length, kepala = 36;
    susunan = [];
    KELOMPOK.forEach((_, k) => {
      const isi = cetak.filter((c) => c.k === k), lebar = MW - tepi * 2;
      let pilih = null;
      for (let n = 1; n <= 3; n++) {
        const per = Math.ceil(isi.length / n), deret = Array.from({ length: n }, (_, q) => isi.slice(q * per, q * per + per)).filter((d) => d.length);
        const t = Math.min((blok - kepala - 10 - jeda * (deret.length - 1)) / deret.length, ...deret.map((d) => (lebar - jeda * (d.length - 1)) / d.reduce((j, c) => j + c.a, 0)));
        if (!pilih || t > pilih.t) pilih = { t, deret };
      }
      const y0 = atas + blok * k;
      judul[k].style.left = tepi + "px"; judul[k].style.top = y0 + "px";
      pilih.deret.forEach((d, q) => { let x = tepi; d.forEach((c) => { const w = pilih.t * c.a; susunan[c.i] = { x: x + w / 2, y: y0 + kepala + q * (pilih.t + jeda) + pilih.t / 2, r: 0, s: w / c.w }; x += w + jeda; }); });
    });
  }
  const sasaran = (c) => { if (rapi) return susunan[c.i]; const [u, v, r] = SEBAR[c.i % SEBAR.length]; return { x: u * MW, y: 70 + v * (MH - 90), r, s: 1 }; };
  function ukurMeja() {
    MW = meja.clientWidth; MH = meja.clientHeight;
    const dasar = Math.min(MW * .27, MH * .29, 270);
    cetak.forEach((c) => { c.w = dasar * Math.sqrt(c.a) * (c.m.utama ? (c.i ? 1.2 : 1.55) : 1); c.h = c.w / c.a; c.el.style.width = c.w + "px"; c.el.style.height = c.h + "px"; });
    susunRapi();
    cetak.forEach((c) => { if (c.mulai < Infinity && (c.tuju || rapi)) c.tuju = sasaran(c); });
  }
  $("rapikan").addEventListener("click", (e) => {
    rapi = !rapi; meja.classList.toggle("rapi", rapi); e.currentTarget.textContent = rapi ? "Sebar lagi" : "Rapikan";
    cetak.forEach((c) => setTimeout(() => (c.tuju = sasaran(c)), diam.matches ? 0 : c.i * 26));
  });
  let pegang = null;
  cetak.forEach((c) => {
    c.el.addEventListener("pointerdown", (e) => { if (e.button) return; const k = meja.getBoundingClientRect(); pegang = { c, id: e.pointerId, px: e.clientX, py: e.clientY, ox: e.clientX - k.left - c.x, oy: e.clientY - k.top - c.y, t: e.timeStamp, jauh: 0 }; });
    c.el.addEventListener("pointermove", (e) => {
      const p = pegang; if (!p || p.c !== c || e.pointerId !== p.id) return;
      const dx = e.clientX - p.px, dy = e.clientY - p.py, dt = Math.max(8, e.timeStamp - p.t);
      p.jauh += Math.hypot(dx, dy); p.px = e.clientX; p.py = e.clientY;
      if (p.jauh < 7) return;
      if (!p.geser) { p.geser = true; c.tuju = null; c.el.setPointerCapture(p.id); c.el.style.zIndex = ++z; c.el.classList.add("angkat"); }
      c.x += dx; c.y += dy;
      // Foto berputar mengikuti titik yang dipegang, seperti kertas di meja
      const putar = ((p.ox * dy - p.oy * dx) / (c.w * c.w)) * 34;
      c.r += putar; c.vr = putar * (16 / dt) * .8;
      c.vx = campur(c.vx, (dx / dt) * 16, .5); c.vy = campur(c.vy, (dy / dt) * 16, .5); p.t = e.timeStamp;
    });
    const lepas = (e) => {
      if (pegang?.c !== c) return;
      if (pegang.geser) { c.el.classList.remove("angkat"); c.baruGeser = true; setTimeout(() => (c.baruGeser = false), 60); if (e.timeStamp - pegang.t > 90) c.vx = c.vy = c.vr = 0; if (rapi) c.tuju = sasaran(c); }
      pegang = null;
    };
    c.el.addEventListener("pointerup", lepas); c.el.addEventListener("pointercancel", lepas);
    c.el.addEventListener("click", () => {
      if (c.baruGeser) return;
      if (c.m.video) return keKegiatan(c.el, c.m.ke);
      const foto = cetak.filter((k) => k.m.foto);
      bukaFoto(foto.map((k) => ({ src: k.m.foto, teks: k.m.teks, ke: k.m.ke, rasio: k.a, el: k.el.firstChild })), foto.indexOf(c));
    });
  });
  let sisa = 0;
  function gerakMeja(ms, dt) {
    sisa = Math.min(50, sisa + dt); // langkah tetap, jadi sama cepatnya di layar 60 maupun 120 Hz
    const langkah = Math.floor(sisa / 16.6); sisa -= langkah * 16.6;
    for (const c of cetak) {
      if (ms < c.mulai) { gaya(c.el, "visibility", "hidden"); continue; }
      gaya(c.el, "visibility", "visible");
      for (let l = 0; l < langkah; l++)
      if (c.tuju) {
        if (diam.matches) Object.assign(c, c.tuju, { vx: 0, vy: 0, vr: 0, vs: 0 });
        else for (const [n, v] of [["x", "vx"], ["y", "vy"], ["r", "vr"], ["s", "vs"]]) { c[v] = (c[v] + (c.tuju[n] - c[n]) * .05) * .74; c[n] += c[v]; }
      } else if (pegang?.c !== c) {
        c.x += c.vx; c.y += c.vy; c.r += c.vr; c.vx *= .94; c.vy *= .94; c.vr *= .93;
        if (c.x < 20 || c.x > MW - 20) { c.vx *= -.55; c.x = jepit(c.x, 20, MW - 20); }
        if (c.y < 40 || c.y > MH - 40) { c.vy *= -.55; c.y = jepit(c.y, 40, MH - 40); }
      }
      gaya(c.el, "transform", `translate3d(${(c.x - c.w / 2).toFixed(1)}px,${(c.y - c.h / 2).toFixed(1)}px,0) rotate(${c.r.toFixed(2)}deg) scale(${(c.s * (pegang?.c === c && pegang.geser ? 1.05 : 1)).toFixed(3)})`);
    }
  }

  /* ================= 3. Menu: kartu dalam genggaman ================= */
  const gg = $("genggam"), remi = [...gg.querySelectorAll(".remi")], tangan = $("genggam-tangan"), tombolMenu = $("menu-buka");
  { const f = (SOROTAN[2] || SOROTAN[0]).foto, g = $("remi-foto"); g.onerror = () => { g.onerror = null; g.src = f; }; g.src = kecil(f); }
  let sorot = -1, bentang = false;
  function tataKartu() {
    const w = gg.clientWidth, h = gg.clientHeight, tegak = w < h, sudut = 11, rad = Math.PI / 180;
    const kw = tegak ? Math.min(w * .43, h * .33) : Math.min(w * .172, h * .36), kh = kw * 1.42;
    const R = Math.max(kw * 1.3, (Math.min(w * (tegak ? .86 : .9), h * 1.8) - kw) / 2 / Math.sin(2 * sudut * rad)), tw = Math.min(w * 1.02, h * 1.12);
    gg.classList.toggle("tegak", tegak); gg.style.setProperty("--kw", kw + "px");
    tangan.style.width = tw + "px"; tangan.style.marginLeft = -tw / 2 + "px";
    tangan.style.transform = !bentang ? "translateY(105%)" : tegak ? `translateY(${-Math.max(0, h * .5 - kh * .46 - tw * .34)}px)` : "translateY(58%)";
    remi.forEach((l, i) => {
      let a = bentang ? (i - 2) * sudut : 0;
      if (sorot >= 0 && sorot !== i) a += Math.sign(i - sorot) * 2.6;
      const naik = sorot === i ? kh * .1 : 0, y = h * (tegak ? -.05 : .01) + R - Math.cos(a * rad) * (R + naik) + (bentang ? 0 : h);
      l.style.width = kw + "px"; l.style.height = kh + "px"; l.style.margin = `${-kh / 2}px 0 0 ${-kw / 2}px`; l.style.zIndex = 10 + i;
      l.style.transform = `translate(${Math.sin(a * rad) * (R + naik)}px,${y}px) rotate(${a}deg)`;
    });
  }
  const bukaMenu = () => {
    gg.classList.add("melayang"); gg.style.transform = ""; document.body.style.overflow = "hidden"; tombolMenu.setAttribute("aria-expanded", "true");
    gg.setAttribute("role", "dialog"); gg.setAttribute("aria-modal", "true");
    bentang = false; remi.concat(tangan).forEach((e) => (e.style.transition = "none")); tataKartu(); gg.offsetWidth;
    remi.concat(tangan).forEach((e) => (e.style.transition = "")); bentang = true; tataKartu(); berdiri(kataMenu, 1);
    if (!diam.matches) kataMenu.forEach((k, i) => k.animate([{ transform: "perspective(700px) translateY(.5em) rotateX(-88deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 620, delay: 120 + i * 80, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
    $("menu-tutup").focus({ preventScroll: true });
  };
  const tutupMenu = (fokus) => {
    if (!gg.classList.contains("melayang")) return;
    gg.classList.remove("melayang"); document.body.style.overflow = ""; tombolMenu.setAttribute("aria-expanded", "false");
    gg.removeAttribute("role"); gg.removeAttribute("aria-modal"); sorot = -1; tataKartu();
    gerakan.y = -1; // lipatan gulir dihitung ulang
    if (fokus) tombolMenu.focus({ preventScroll: true });
  };
  tombolMenu.addEventListener("click", bukaMenu);
  $("menu-tutup").addEventListener("click", () => tutupMenu(true));
  addEventListener("keydown", (e) => {
    if (!gg.classList.contains("melayang") || popup.open) return;
    if (e.key === "Escape") tutupMenu(true);
    if (e.key === "Tab") { const d = [$("menu-tutup"), ...remi], n = d.indexOf(document.activeElement); e.preventDefault(); d[(n + (e.shiftKey ? d.length - 1 : 1)) % d.length].focus(); }
  });
  remi.forEach((l, i) => {
    const pilih = (n) => { sorot = n; tataKartu(); };
    l.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pilih(i));
    l.addEventListener("pointerleave", () => pilih(-1));
    l.addEventListener("focus", () => l.matches(":focus-visible") && pilih(i));
    l.addEventListener("blur", () => pilih(-1));
    l.addEventListener("click", () => setTimeout(() => tutupMenu(false), 720)); // setelah pop-up menutupi layar
  });

  /* ================= 4. Efek gulir: halaman dan judul berdiri seperti buku pop-up ================= */
  // Judul dipecah per kata (atau per huruf) supaya bisa berdiri bergantian
  const pecah = (el, huruf) => {
    const isi = huruf ? [...el.textContent] : el.textContent.split(" ");
    el.replaceChildren(...isi.flatMap((t, i) => {
      const k = document.createElement("span"); k.className = "lipat"; k.textContent = t === " " ? "\u00a0" : t;
      return huruf || !i ? [k] : [" ", k];
    }));
    return [...el.children];
  };
  const berdiri = (bagian2, u) => {
    if (bagian2.u === u) return;
    bagian2.u = u;
    const n = bagian2.length, beda = Math.min(.18, .6 / n), lama = 1 - beda * (n - 1);
    bagian2.forEach((k, i) => {
      const t = jepit((u - i * beda) / lama), e = 1 - (1 - t) ** 3;
      k.style.transform = e < 1 ? `perspective(700px) translateY(${(1 - e) * .5}em) rotateX(${(e - 1) * 88}deg)` : "";
      k.style.opacity = jepit(t * 3);
    });
  };
  const katanya = kata.map((k) => pecah(k.querySelector("h2")));
  const hurufMeja = pecah(meja.querySelector(".meja-judul"), true), kataMenu = pecah(gg.querySelector("h2")), kataAjak = pecah(papanAjak.querySelector("h2"));
  const pembuka = document.querySelector(".pembuka"), teksPembuka = pembuka.querySelector(".pembuka-teks");
  const [tAtas, tTengah, tBawah] = [".atas", ".tengah", ".bawah"].map((n) => $("logo-besar").querySelector(n));
  const kepala = document.querySelector(".kepala"), bolaGulir = document.createElement("i");
  bolaGulir.className = "bola-gulir"; kepala.append(bolaGulir);
  const atasnya = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
  // Seberapa jauh sebuah bagian sudah masuk layar: 0 baru menyentuh bawah layar, 1 sudah berdiri penuh
  const masuknya = (atas, y) => jepit((y + letak.layar - atas) / (letak.layar * .82));
  // Browser baru menjalankan lipatannya sendiri lewat CSS (lihat "Efek gulir" di style.css), jauh lebih halus di HP
  const LEWAT_CSS = CSS.supports("animation-timeline: view()") && CSS.supports("animation-range: entry 0% entry 82svh");
  const lipat = (el, p) => { if (LEWAT_CSS) return; const e = 1 - (1 - p) ** 2; el.style.transform = p < 1 ? `perspective(1300px) rotateX(${(1 - e) * 58}deg) scale(${.9 + .1 * e})` : ""; };
  const gerakan = { y: -1, putar: 0, lompat: 0, v: 0 };
  let masukLayar = 1;
  function efekGulir() {
    const y = letak.y, beda = gerakan.y < 0 ? 0 : y - gerakan.y;
    // Bola voli menggelinding di tepi header, melompat kalau gulirannya cepat
    const ujung = jepit(y / Math.max(1, letak.akhir)), ruang = letak.kepala;
    if (!diam.matches) {
      if (Math.abs(beda) > 60 && gerakan.lompat === 0) gerakan.v = 3.4;
      gerakan.lompat = Math.max(0, gerakan.lompat + gerakan.v); gerakan.v = gerakan.lompat ? gerakan.v - .34 : 0;
    }
    gaya(bolaGulir, "transform", `translate3d(${(ujung * ruang).toFixed(1)}px,${-gerakan.lompat.toFixed(1)}px,0) rotate(${diam.matches ? 0 : ((ujung * ruang) / 9).toFixed(2)}rad)`);
    if (y === gerakan.y) return;
    gerakan.y = y;
    if (diam.matches) {
      [layar, meja, gg, teksPembuka].forEach((e) => (e.style.transform = e.style.opacity = "")); masukLayar = 1;
      [tAtas, tTengah, tBawah].forEach((e) => (e.style.translate = ""));
      [hurufMeja, kataMenu].forEach((k) => berdiri(k, 1)); return;
    }
    // Pembuka: tangan di logo membuka dan melepas pemudanya ke lapangan
    const keluar = jepit(y / (letak.pembuka * .9));
    if (!LEWAT_CSS) {
    tAtas.style.translate = `0 ${-keluar * 16}%`; tBawah.style.translate = `0 ${keluar * 16}%`; tTengah.style.translate = `0 ${keluar * 95}%`;
    teksPembuka.style.transform = keluar ? `translateY(${keluar * 70}px)` : "";
    }
    masukLayar = masuknya(letak.lapangan, y); lipat(layar, masukLayar);
    const m = masuknya(letak.meja, y); lipat(meja, m); berdiri(hurufMeja, jepit((m - .35) / .65));
    if (!gg.classList.contains("melayang")) { const g = masuknya(letak.menu, y); lipat(gg, g); berdiri(kataMenu, jepit((g - .4) / .6)); }
  }

  /* ================= Putaran ================= */
  const mata = new IntersectionObserver((es) => es.forEach(({ target, isIntersecting }) => {
    if (target === meja && isIntersecting && cetak[0]?.mulai === Infinity) {
      const n = performance.now();
      cetak.forEach((c) => { c.x = MW / 2; c.y = MH + c.h; c.r = (c.i % 2 ? 1 : -1) * 40; c.tuju = sasaran(c); c.mulai = diam.matches ? 0 : n + 200 + (cetak.length - c.i) * 80; });
    }
    if (target === gg && isIntersecting && !bentang) { bentang = true; tataKartu(); }
    if (target.tagName === "VIDEO") isIntersecting && !diam.matches ? target.play().catch(() => {}) : target.pause();
  }), { threshold: .3 });
  mata.observe(meja); mata.observe(gg);
  meja.querySelectorAll("video").forEach((v) => { v.muted = true; mata.observe(v); });
  let msLalu = 0;
  function putaran(ms) {
    const dt = Math.min(60, ms - msLalu || 16); msLalu = ms; letak.y = scrollY;
    efekGulir();
    const y = letak.y, h = innerHeight;
    lukisLayar.aktif = y + h * 1.2 > letak.lapangan && y < letak.lapangan + letak.lapanganT;
    if (lukisLayar.aktif || lukisLayar.lalu) lukisLayar(ms, dt);
    lukisLayar.lalu = lukisLayar.aktif;
    if (y + h > letak.meja && y < letak.meja + MH) gerakMeja(ms, dt);
    requestAnimationFrame(putaran);
  }
  let ukuranLalu = "";
  const semua = () => {
    // Bilah alamat HP yang muncul dan hilang tidak perlu mengukur ulang semuanya
    const kini = [innerWidth, document.body.scrollHeight, layar.clientHeight, meja.clientHeight, diam.matches].join();
    if (kini === ukuranLalu) return;
    bagian.classList.toggle("diam", diam.matches); ukurLayar(); ukurMeja(); tataKartu();
    Object.assign(letak, { lapangan: atasnya(bagian), lapanganT: bagian.offsetHeight, lekat: parseFloat(getComputedStyle(layar).top), meja: atasnya(meja), menu: atasnya(gg.parentElement), pembuka: pembuka.offsetHeight, kepala: kepala.clientWidth - 64, layar: layar.clientHeight + kepala.offsetHeight + 16, akhir: document.documentElement.scrollHeight - innerHeight });
    gerakan.y = -1; ukuranLalu = [innerWidth, document.body.scrollHeight, layar.clientHeight, meja.clientHeight, diam.matches].join();
  };
  // Denah 3D disiapkan saat halaman sedang santai, bukan saat orang menggulir
  let gulirAkhir = 0; addEventListener("scroll", () => (gulirAkhir = performance.now()), { passive: true });
  const santai = () => { if (performance.now() - gulirAkhir < 350) return setTimeout(santai, 200); BAZAR.film(layarBazar, 0, false, true); };
  if (!navigator.connection?.saveData) addEventListener("load", () => setTimeout(santai, 900));
  new ResizeObserver(semua).observe(document.body);
  addEventListener("resize", semua); diam.addEventListener("change", semua); semua();
  requestAnimationFrame(putaran);
}
