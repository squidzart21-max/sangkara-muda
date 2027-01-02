// Halaman pendaftaran bazar: denah 3D dan formulirnya.
// Untuk mengubah letak lapak atau nomor yang terisi, edit data/bazar.js, bukan file ini.
const BAZAR = (() => {
  const $ = (id) => document.getElementById(id);
  const D = BAZAR_DATA, P = PENGATURAN;
  const tenang = matchMedia("(prefers-reduced-motion: reduce)");
  const W = { krem: "#e9daca", coklat: "#532827", merah: "#9a0202", muda: "#f7f0e8", pasir: "#cdb9a4", zaitun: "#6d6130" };
  const terisi = new Set(D.terisi);
  const khusus = new Map(Object.entries(D.khusus || {}).map(([n, t]) => [Number(n), t])); // lapak dengan pemilik tetap
  const tertutup = (no) => terisi.has(no) || khusus.has(no);
  let pilih = null, adegan = null, terbuka = false;

  /* =================== DENAH 3D =================== */
  function buatAdegan(wadah) {
    const T = THREE;
    const render = new T.WebGLRenderer({ antialias: true, alpha: true });
    // Di HP ketajaman dan bayangan diringankan supaya gerakannya tetap halus
    const ringan = matchMedia("(pointer: coarse)").matches;
    let rasio = Math.min(devicePixelRatio || 1, ringan ? 1.75 : 2);
    render.setPixelRatio(rasio);
    render.shadowMap.enabled = true;
    render.shadowMap.autoUpdate = false;
    render.shadowMap.type = ringan ? T.PCFShadowMap : T.PCFSoftShadowMap;
    wadah.prepend(render.domElement);
    const dunia = new T.Scene();
    const kamera = new T.PerspectiveCamera(32, 1, 0.5, 220);

    dunia.add(new T.HemisphereLight("#fff6ea", "#a98d74", 2.1));
    const surya = new T.DirectionalLight("#fff0dc", 2.3);
    surya.position.set(-24, 36, 14);
    surya.castShadow = true;
    surya.shadow.mapSize.setScalar(ringan ? 1024 : 2048);
    Object.assign(surya.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 110 });
    surya.shadow.bias = -0.0006;
    surya.shadow.normalBias = 0.05;
    dunia.add(surya);

    const bahan = {};
    const cat = (w) => (bahan[w] ||= new T.MeshLambertMaterial({ color: w, side: T.DoubleSide }));
    function benda(geo, mat, x = 0, y = 0, z = 0, induk = dunia, bayang = true) {
      const m = new T.Mesh(geo, typeof mat === "string" ? cat(mat) : mat);
      m.position.set(x, y, z);
      m.castShadow = bayang; m.receiveShadow = true;
      induk.add(m);
      return m;
    }
    const R90 = Math.PI / 2;
    const balok = (l, t, d) => new T.BoxGeometry(l, t, d);

    // Benda yang berdiri seperti lipatan buku pop-up
    const lipatan = [];
    const pegas = (t) => (t <= 0 ? 0 : t >= 1.6 ? 1 : 1 - Math.exp(-4.4 * t) * Math.cos(9 * t));
    const berdiri = (obj, tunda, arah = -1) => { lipatan.push({ obj, tunda, arah }); return obj; };

    /* ---------- Tanah ---------- */
    const JALAN = "#b9a08a", PAVING = "#dcc6a8", ATAP = ["#8c3b2c", W.coklat, "#a8573d", "#6f4a3c"];
    const datar = (l, d, w, x, z, y = 0.02) => benda(balok(l, 0.05, d), w, x, y, z, dunia, false);
    const kartu = new T.Shape();
    { const l = 28, a = -21, b = 32, r = 1.6; // a = tepi depan, b = tepi belakang
      kartu.moveTo(-l + r, a); kartu.lineTo(l - r, a); kartu.quadraticCurveTo(l, a, l, a + r); kartu.lineTo(l, b - r); kartu.quadraticCurveTo(l, b, l - r, b);
      kartu.lineTo(-l + r, b); kartu.quadraticCurveTo(-l, b, -l, b - r); kartu.lineTo(-l, a + r); kartu.quadraticCurveTo(-l, a, -l + r, a); }
    benda(new T.ExtrudeGeometry(kartu, { depth: 0.7, bevelEnabled: false }), "#948651", 0, -0.7, 0, dunia, false).rotation.x = -Math.PI / 2;
    datar(46, 8.4, PAVING, 0, -8);            // pelataran tenda
    datar(7, 21, JALAN, -14.6, -21.4, 0.03);  // jalan kiri
    datar(7, 21, JALAN, 15.4, -21.4, 0.03);   // jalan kanan
    datar(5.4, 20, PAVING, -21.2, 5.4);       // sisi tribun
    datar(3.6, 20, PAVING, 20.2, 5.4);
    // Kanstin merah putih di tepi pelataran
    for (let n = 0; n < 24; n++) if (Math.abs(n - 11.5) > 3.6) benda(balok(1.9, 0.18, 0.22), n % 2 ? W.merah : W.muda, -21.85 + n * 1.9, 0.12, -12.1, dunia, false);

    /* ---------- Lapangan voli: sepanjang deretan 10 tenda ---------- */
    const LX = 17.8, LZ = 6.4, CZ = 2.8;
    datar(LX * 2, LZ * 2, W.zaitun, 0, CZ, 0.06);
    datar(12.4, LZ * 2, "#b9553c", 0, CZ, 0.07);
    const garis = (l, d, x, z, w = W.muda, y = 0.1) => datar(l, d, w, x, z, y);
    const kotakGaris = (hx, hz, w, t, y) => { for (const q of [-1, 1]) { garis(hx * 2 + t, t, 0, CZ + q * hz, w, y); garis(t, hz * 2, q * hx, CZ, w, y); } };
    kotakGaris(16.2, 5.1, W.muda, 0.17, 0.1);
    kotakGaris(11.6, 3.7, "#e0b25a", 0.12, 0.105);
    for (const x of [-6.2, 6.2]) garis(0.17, 10.2, x, CZ);
    for (const x of [-3.4, 3.4]) garis(0.12, 7.4, x, CZ, "#e0b25a", 0.105);
    // Tembok pendek keliling lapangan
    for (const q of [-1, 1]) { benda(balok(LX * 2 + 0.6, 0.42, 0.3), W.krem, 0, 0.21, CZ + q * (LZ + 0.15)); benda(balok(0.3, 0.42, LZ * 2), W.krem, q * (LX + 0.15), 0.21, CZ); }

    const jaringTex = (l, t, warna, tepi) => {
      const c = document.createElement("canvas"); c.width = l * 16; c.height = t * 16; const g = c.getContext("2d");
      g.strokeStyle = warna; g.lineWidth = 2;
      for (let x = 0; x <= c.width; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); }
      for (let y = 0; y <= c.height; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
      if (tepi) { g.fillStyle = tepi; g.fillRect(0, 0, c.width, 11); g.fillRect(0, c.height - 6, c.width, 6); }
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
      return tx;
    };
    const net = new T.Group(); net.position.set(0, 0, CZ); dunia.add(net);
    for (const z of [-5.9, 5.9]) benda(new T.CylinderGeometry(0.12, 0.12, 3.6, 10), W.coklat, 0, 1.8, z, net);
    { const n = benda(new T.PlaneGeometry(11.8, 1.5), new T.MeshBasicMaterial({ map: jaringTex(48, 6, "#f7f0e8", "#f7f0e8"), transparent: true, side: T.DoubleSide }), 0, 2.75, 0, net, false);
      n.rotation.y = R90; n.receiveShadow = false; }
    berdiri(net, 0.25);

    /* ---------- Jaring pembatas dan lampu ---------- */
    function pagar(l, x, z, putar, tunda) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = putar; dunia.add(g);
      const n = Math.round(l / 6);
      for (let q = 0; q <= n; q++) benda(new T.CylinderGeometry(0.07, 0.07, 4.4, 7), "#8a6f5c", -l / 2 + (l * q) / n, 2.2, 0, g, false);
      const m = benda(new T.PlaneGeometry(l, 4), new T.MeshBasicMaterial({ map: jaringTex(Math.min(120, Math.round(l * 2.4)), 10, "#532827"), transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false }), 0, 2.4, 0, g, false);
      m.receiveShadow = false;
      berdiri(g, tunda);
    }
    pagar(37, 0, CZ + LZ + 0.7, 0, 0.35);
    pagar(14, 18.7, CZ, R90, 0.4);
    pagar(14, -18.7, CZ, R90, 0.4);
    for (const [x, z] of [[-18.7, -4.4], [18.7, -4.4], [-18.7, 9.9], [18.7, 9.9]]) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, CZ - z); dunia.add(g);
      benda(new T.CylinderGeometry(0.1, 0.13, 6, 8), W.krem, 0, 3, 0, g);
      benda(balok(1.3, 0.75, 0.25), "#e0a04a", 0, 6.1, 0.15, g).rotation.x = 0.5;
      berdiri(g, 0.5);
    }

    /* ---------- Tribun ---------- */
    const tribun = new T.Group(); tribun.position.set(-20.9, 0, CZ); dunia.add(tribun);
    benda(balok(1.1, 0.55, 12), W.zaitun, 0.7, 0.28, 0, tribun);
    benda(balok(1.1, 1.1, 12), W.zaitun, -0.4, 0.55, 0, tribun);
    benda(balok(0.2, 3, 12.4), W.krem, -1.4, 1.5, 0, tribun);
    benda(balok(3.6, 0.14, 13), W.pasir, 0.1, 3.35, 0, tribun).rotation.z = 0.12;
    for (const z of [-6, 0, 6]) benda(new T.CylinderGeometry(0.07, 0.07, 3.4, 8), W.coklat, 1.5, 1.7, z, tribun);
    berdiri(tribun, 0.4);

    /* ---------- Rumah kampung ---------- */
    const atapGeo = (l, t, d) => new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-l / 2, 0), new T.Vector2(l / 2, 0), new T.Vector2(0, t)]), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
    // l = lebar, t = tinggi dinding, d = panjang ke belakang; pelana menghadap depan
    function rumah({ x, z, l = 4.4, t = 2.6, d = 4.4, putar = 0, dinding = W.krem, atap = W.coklat, tunda = 0, jendela = true, y = 0 }) {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = putar; dunia.add(g);
      const puncak = l * 0.27;
      benda(balok(l, t, d), dinding, 0, t / 2, 0, g);
      benda(atapGeo(l * 0.995, puncak, d), dinding, 0, t, 0, g);
      const miring = Math.atan2(puncak, l / 2), pj = Math.hypot(puncak, l / 2) + 0.55;
      for (const q of [-1, 1]) {
        const a = benda(balok(pj, 0.16, d + 0.9), atap, q * (pj / 2) * Math.cos(miring), t + puncak + 0.1 - (pj / 2) * Math.sin(miring), 0, g);
        a.rotation.z = -q * miring;
      }
      if (jendela) {
        benda(balok(0.95, 1.75, 0.08), W.coklat, -l * 0.24, 0.88, d / 2 + 0.03, g, false);
        benda(balok(1.15, 0.9, 0.08), "#f0b45c", l * 0.2, 1.45, d / 2 + 0.03, g, false);
        benda(balok(l * 0.94, 0.12, 1.5), W.zaitun, 0, 2.2, d / 2 + 0.7, g).rotation.x = 0.16; // kanopi teras
      }
      berdiri(g, tunda);
      return g;
    }
    function toren(induk, x, y, z, warna) {
      benda(new T.CylinderGeometry(0.55, 0.55, 1.15, 16), warna, x, y + 0.58, z, induk);
      benda(new T.SphereGeometry(0.55, 16, 8, 0, Math.PI * 2, 0, R90), warna, x, y + 1.15, z, induk).scale.y = 0.45;
    }
    // Dua rumah besar tepat di belakang tenda
    toren(rumah({ x: -4.6, z: -17.4, l: 10.6, t: 5.2, d: 9, dinding: "#b3aa62", atap: "#6f4a3c", jendela: false, tunda: 0.12 }), 3.4, 6, 1.6, W.muda);
    toren(rumah({ x: 6.1, z: -16.6, l: 9.4, t: 3.6, d: 7.4, dinding: W.krem, atap: "#a07a5f", jendela: false, tunda: 0.18 }), -2.6, 4.7, 1.4, W.muda);
    toren(rumah({ x: 6.4, z: -25.4, l: 8, t: 4.6, d: 6.6, dinding: W.muda, atap: "#a8573d", jendela: false, tunda: 0.08 }), -2.4, 5.6, 1.6, "#d0803a");
    rumah({ x: -4.4, z: -27, l: 9, t: 4.4, d: 6.4, dinding: W.krem, atap: "#8c3b2c", jendela: false, tunda: 0.05 });
    // Deretan rumah di seberang kedua jalan
    [-15.4, -21.4, -27.4].forEach((z, n) => {
      rumah({ x: -22.8, z, l: 5.2, t: 3 + (n % 2) * 0.8, d: 6.4, putar: R90, dinding: n % 2 ? W.krem : W.muda, atap: ATAP[(n + 2) % 4], tunda: 0.2 + n * 0.06 });
      rumah({ x: 23.6, z, l: 5.2, t: 3.4 - (n % 2) * 0.5, d: 6.4, putar: -R90, dinding: n % 2 ? W.muda : W.krem, atap: ATAP[n % 4], tunda: 0.2 + n * 0.06 });
      for (const [x, q] of [[-18.5, 1], [19.3, -1]]) benda(balok(0.18, 0.9, 5), n % 2 ? W.krem : W.muda, x + q * 0.1, 0.45, z, dunia);
    });
    // Atap rumah di dekat pengamat
    toren(rumah({ x: -9.6, z: 16.4, l: 13, t: 1, d: 7.4, dinding: W.krem, atap: "#6f4a3c", jendela: false, tunda: 0.5 }), -4.2, 2.6, -1.4, "#3c1b1a");
    rumah({ x: 5.4, z: 16.8, l: 12, t: 0.9, d: 6.6, dinding: "#8f8748", atap: "#a8573d", jendela: false, tunda: 0.55 });
    rumah({ x: 18.4, z: 16.4, l: 10, t: 0.8, d: 7, dinding: W.muda, atap: "#8c3b2c", jendela: false, tunda: 0.6 });
    // Mobil di jalan kiri
    { const g = new T.Group(); g.position.set(-13.2, 0, -19.5); g.rotation.y = 0.12; dunia.add(g);
      benda(balok(1.7, 0.75, 3.4), "#e0a04a", 0, 0.72, 0, g); benda(balok(1.5, 0.65, 2.1), W.muda, 0, 1.4, -0.2, g);
      for (const x of [-0.85, 0.85]) for (const z of [-1.1, 1.1]) benda(new T.CylinderGeometry(0.34, 0.34, 0.2, 14), "#3c1b1a", x, 0.34, z, g).rotation.z = R90;
      berdiri(g, 0.7); }
    // Tiang listrik
    for (const x of [-10.8, 11.8]) {
      const g = new T.Group(); g.position.set(x, 0, -12.8); dunia.add(g);
      benda(new T.CylinderGeometry(0.1, 0.14, 7.4, 8), W.krem, 0, 3.7, 0, g); benda(balok(1.8, 0.14, 0.14), W.coklat, 0, 6.9, 0, g);
      berdiri(g, 0.45);
    }
    function pohon(x, z, s, tunda) {
      const w = new T.Group(); w.position.set(x, 0, z); dunia.add(w);
      const g = new T.Group(); g.scale.setScalar(s); w.add(g);
      benda(new T.CylinderGeometry(0.14, 0.2, 1.4, 7), W.coklat, 0, 0.7, 0, g);
      for (const [q, y] of [[1.15, 1.9], [0.9, 2.8], [0.6, 3.55]]) benda(new T.IcosahedronGeometry(q, 1), q > 1 ? "#54471d" : W.zaitun, 0, y, 0, g);
      berdiri(w, tunda);
    }
    [[22.6, -7.4, 1.5], [24.6, -4, 1.7], [23, 0.4, 1.3], [24.8, 5.6, 1.6], [23.2, 10.6, 1.3], [-25.4, -8.6, 1.3], [-25.6, 10.8, 1.3], [-1, -13.4, 0.55], [10.9, -13.6, 0.5], [-25.4, 1.5, 1]].forEach(([x, z, s], n) => pohon(x, z, s, 0.3 + n * 0.04));

    /* ---------- Teks di papan ---------- */
    const HURUF = '"Huruf Sangkara", Arial, sans-serif';
    function papan(l, t, isi) {
      const c = document.createElement("canvas"); c.width = l; c.height = t;
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      tex.gambar = (...a) => { const g = c.getContext("2d"); g.clearRect(0, 0, l, t); isi(g, ...a); tex.needsUpdate = true; };
      return tex;
    }
    function tulis(g, teks, x, y, lebar, ukuran) {
      g.textAlign = "center"; g.textBaseline = "middle";
      do g.font = `700 ${ukuran}px ${HURUF}`; while (g.measureText(teks).width > lebar && (ukuran -= 3) > 26);
      while (teks.length > 4 && g.measureText(teks).width > lebar) teks = teks.replace(/…$/, "").slice(0, -1) + "…";
      g.fillText(teks, x, y + ukuran * 0.04);
    }

    /* ---------- Tulisan di pelataran ---------- */
    for (const [t, x, l, h, u] of [["PURI INDAH", 1.9, 19, 2.5, 200], ["Selatan", -14.6, 6, 1.5, 104], ["Utara", 14.6, 6, 1.5, 104]]) {
      const w = u > 150 ? 1536 : 512, hh = Math.round((w * h) / l);
      const tx = papan(w, hh, (g) => { g.fillStyle = u > 150 ? W.merah : W.coklat; tulis(g, t, w / 2, hh / 2, w * 0.96, u); });
      tx.gambar();
      benda(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: tx, transparent: true }), x, 0.09, -5.3, dunia, false).rotation.x = -R90;
    }

    /* ---------- Gerbang acara dan umbul-umbul ---------- */
    const gerbang = new T.Group(); gerbang.position.set(-14.6, 0, -13); dunia.add(gerbang);
    for (const x of [-3.3, 3.3]) { benda(balok(0.42, 5.2, 0.42), W.coklat, x, 2.6, 0, gerbang); benda(new T.SphereGeometry(0.32, 16, 12), W.merah, x, 5.45, 0, gerbang); }
    const texGerbang = papan(1024, 200, (g) => { g.fillStyle = W.merah; g.fillRect(0, 0, 1024, 200); g.fillStyle = "#fff"; tulis(g, D.acara, 512, 102, 950, 100); });
    texGerbang.gambar();
    benda(balok(6.6, 1.3, 0.16), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? new T.MeshLambertMaterial({ map: texGerbang }) : cat(W.merah))), 0, 4.5, 0, gerbang);
    berdiri(gerbang, 0.55, 1);
    const umbul = [];
    function tali(a, b, n) {
      const g = new T.Group(); dunia.add(g);
      const turun = (t) => new T.Vector3().lerpVectors(a, b, t).setY(a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * 0.9);
      const kurva = new T.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => turun(i / 11)));
      benda(new T.TubeGeometry(kurva, 24, 0.025, 4), W.coklat, 0, 0, 0, g, false);
      const s = new T.ShapeGeometry(new T.Shape([new T.Vector2(-0.24, 0), new T.Vector2(0.24, 0), new T.Vector2(0, -0.55)]));
      const arah = Math.atan2(-(b.z - a.z), b.x - a.x);
      for (let i = 1; i < n; i++) {
        const m = benda(s, [W.merah, W.muda, W.coklat][i % 3], 0, 0, 0, g);
        m.position.copy(turun(i / n)); m.rotation.y = arah; umbul.push(m);
      }
      return g;
    }
    const taliSemua = new T.Group(); dunia.add(taliSemua);
    const V = (x, y, z) => new T.Vector3(x, y, z);
    // Dari gerbang ke tiang listrik, lalu ke rumah di seberang jalan kanan
    taliSemua.add(tali(V(-11.3, 5.4, -13), V(0.6, 6.2, -12.4), 18), tali(V(0.6, 6.2, -12.4), V(11.8, 6.4, -12.8), 18), tali(V(11.8, 6.4, -12.8), V(20.4, 4.8, -13), 13));
    berdiri(taliSemua, 0.7);

    /* ---------- Tokoh pemuda dari logo ---------- */
    const tokohSemua = [];
    function tokoh(warna, x, z, putar, induk, s = 1) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = putar; g.scale.setScalar(s); induk.add(g);
      const isi = new T.Group(); g.add(isi);
      benda(new T.SphereGeometry(0.2, 18, 14), warna, 0, 1.42, 0, isi);
      benda(new T.TorusGeometry(0.5, 0.1, 10, 26, Math.PI), warna, 0, 0.5, 0, isi);
      for (const k of [-0.5, 0.5]) benda(new T.CylinderGeometry(0.1, 0.1, 0.42, 10), warna, k, 0.29, 0, isi);
      benda(new T.TorusGeometry(0.21, 0.09, 10, 22), warna, 0, 0.36, 0, isi);
      isi.userData = { fase: tokohSemua.length * 1.7, rayakan: 0 };
      tokohSemua.push(isi);
      return g;
    }
    [[W.merah, -4.4, 1.2, 0.6, 1.45], [W.coklat, 4.6, 0.8, -0.6, 1.45], [W.merah, 9.4, 4.8, -0.5, 1.45], [W.coklat, -9.6, 5, 0.5, 1.45], [W.merah, 11.4, 0.6, -0.5, 1.45], [W.coklat, -11.6, 0.4, 0.5, 1.45],
      [W.coklat, -10.5, -7, 2.8, 0.9], [W.merah, -3.5, -7, 3.4, 0.9], [W.coklat, 3.5, -7, 2.9, 0.9], [W.merah, 10.5, -7, 3.3, 0.9]].forEach(([w, x, z, p, k], i) => berdiri(tokoh(w, x, z, p, dunia, k), 0.9 + i * 0.06));
    [-4.6, -2.8, -0.6, 1.6, 3.6, 5].forEach((z, i) => { tokoh([W.merah, W.muda, W.coklat][i % 3], i % 2 ? 0.7 : -0.4, z, R90, tribun, 0.95).position.y = i % 2 ? 0.55 : 1.1; });
    const bola = benda(new T.SphereGeometry(0.36, 18, 14), W.muda, 0, 2.6, 0.5);

    /* ---------- Tenda ---------- */
    const LB = 3.7, BAGI = 6;
    const [geoA, geoB] = (() => {
      const p = [[], []], h = LB / 2, y0 = 2.35, puncakY = 3.9, rumbai = 0.42;
      for (let sisi = 0; sisi < 4; sisi++) {
        const a = (sisi * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a);
        const titik = (u, y, luar = h) => [u * c + luar * s, y, -u * s + luar * c];
        for (let i = 0; i < BAGI; i++) {
          const u0 = -h + (LB * i) / BAGI, u1 = -h + (LB * (i + 1)) / BAGI, r = p[i % 2];
          // Atap sedikit melengkung: dua ruas dari tepi ke puncak
          const kT = 0.42, yT = y0 + (puncakY - y0) * 0.47;
          const A = titik(u0, y0), B = titik(u1, y0), C = titik(u1 * kT, yT, h * kT), E = titik(u0 * kT, yT, h * kT), O = [0, puncakY, 0];
          r.push(...A, ...B, ...C, ...A, ...C, ...E, ...E, ...C, ...O);
          // Rumbai setengah lingkaran
          const yr = y0 - 0.16, F = titik(u0, yr), G = titik(u1, yr), m = (u0 + u1) / 2, j = (u1 - u0) / 2;
          r.push(...A, ...F, ...G, ...A, ...G, ...B);
          for (let k = 0; k < 8; k++) {
            const t0 = Math.PI * (k / 8), t1 = Math.PI * ((k + 1) / 8);
            r.push(...titik(m, yr), ...titik(m - j * Math.cos(t0), yr - (rumbai - 0.16) * Math.sin(t0)), ...titik(m - j * Math.cos(t1), yr - (rumbai - 0.16) * Math.sin(t1)));
          }
        }
      }
      return p.map((a) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; });
    })();
    const geoTiang = new T.CylinderGeometry(0.06, 0.06, 2.35, 8), geoKena = balok(4, 4.6, 4);
    function dagangan(g, jenis) {
      g.clear();
      const acak = ["#9a0202", "#c98a3d", "#6d6130", "#f7f0e8"];
      if (jenis === "Minuman") for (let i = 0; i < 6; i++) {
        const x = -1.15 + i * 0.46, z = i % 2 ? 0.14 : -0.12;
        benda(new T.CylinderGeometry(0.15, 0.11, 0.42, 14), acak[i % 3], x, 0.21, z, g);
        benda(new T.CylinderGeometry(0.17, 0.17, 0.05, 14), W.muda, x, 0.44, z, g);
        benda(new T.CylinderGeometry(0.02, 0.02, 0.34, 6), W.coklat, x + 0.05, 0.6, z, g).rotation.z = -0.2;
      } else if (jenis === "Barang") for (let i = 0; i < 5; i++) {
        const t = 0.3 + (i % 3) * 0.14;
        benda(balok(0.4, t, 0.38), acak[(i + 1) % 4], -1.1 + i * 0.55, t / 2, i % 2 ? 0.1 : -0.08, g).rotation.y = i * 0.35;
      } else for (let i = 0; i < 4; i++) {
        const x = -1.05 + i * 0.7;
        const m = benda(new T.SphereGeometry(0.29, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), i % 2 ? W.muda : W.merah, x, 0.3, 0, g);
        m.scale.y = 0.95;
        benda(new T.SphereGeometry(0.26, 16, 10), i % 2 ? "#c98a3d" : "#d9a55c", x, 0.28, 0, g).scale.y = 0.62;
      }
    }
    const tenda = D.lapak.map((l, i) => {
      const luar = new T.Group(); luar.position.set(l.x, 0, l.z); luar.userData.skala = 0.88; luar.scale.setScalar(0.88); luar.rotation.y = (l.hadap * Math.PI) / 180; dunia.add(luar);
      const g = new T.Group(); luar.add(g);
      const m1 = new T.MeshLambertMaterial({ color: W.coklat, side: T.DoubleSide }), m2 = new T.MeshLambertMaterial({ color: W.muda, side: T.DoubleSide });
      benda(geoA, m1, 0, 0, 0, g); benda(geoB, m2, 0, 0, 0, g);
      for (const x of [-1.65, 1.65]) for (const z of [-1.65, 1.65]) benda(geoTiang, W.krem, x, 1.17, z, g);
      benda(new T.SphereGeometry(0.13, 12, 10), m1, 0, 3.95, 0, g);
      const kain = benda(balok(3, 0.85, 0.8), m1, 0, 0.43, 1, g);
      kain.scale.x = 1; benda(balok(3.16, 0.09, 0.96), W.muda, 0, 0.9, 1, g);
      const isi = new T.Group(); isi.position.set(0, 0.95, 1); g.add(isi);
      const penjual = tokoh(W.merah, 0, 0.1, 0, g, 1.25); penjual.position.y = 0.42; penjual.visible = false;
      const tex = papan(768, 150, (c, teks, w) => { c.fillStyle = w; c.fillRect(0, 0, 768, 150); c.fillStyle = "#fff"; tulis(c, teks, 384, 78, 700, 88); });
      const depan = new T.MeshLambertMaterial({ map: tex });
      const nama = benda(balok(2.9, 0.57, 0.1), [0, 1, 2, 3, 4, 5].map((k) => (k === 4 ? depan : m1)), 0, 2.32, 1.98, g);
      const texNo = papan(160, 160, (c, no, w, milik) => { c.beginPath(); c.arc(80, 80, 70, 0, 7); c.fillStyle = milik ? W.muda : w; c.fill(); c.lineWidth = milik ? 14 : 8; c.strokeStyle = milik ? W.merah : W.muda; c.stroke(); c.fillStyle = milik ? W.merah : "#fff"; tulis(c, String(no), 80, 81, 110, 88); });
      const pin = new T.Sprite(new T.SpriteMaterial({ map: texNo, depthTest: false, transparent: true })); pin.position.y = 4.85; pin.renderOrder = 5; g.add(pin);
      const kena = new T.Mesh(geoKena, new T.MeshBasicMaterial({ visible: false })); kena.position.y = 2.3; g.add(kena);
      const t = { l, luar, g, m1, m2, isi, penjual, tex, nama, texNo, pin, kena, naik: 0, besar: 1, sentak: 0 };
      kena.userData.tenda = t;
      berdiri(luar, 0.45 + i * 0.09);
      return t;
    });
    /* Benda diam yang warnanya sama digabung jadi satu, supaya kartu grafis tidak menggambar ratusan benda satu per satu */
    function padatkan(induk) {
      const kelompok = new Map();
      for (const m of induk.children) {
        if (!m.isMesh || m.children.length || !m.material.isMeshLambertMaterial || m.material.map || m === bola || umbul.includes(m)) continue;
        const k = m.material.uuid + m.castShadow + m.receiveShadow;
        kelompok.has(k) ? kelompok.get(k).push(m) : kelompok.set(k, [m]);
      }
      for (const isi of kelompok.values()) {
        if (isi.length < 2) continue;
        const g = isi.map((m) => { m.updateMatrix(); return (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); });
        const hasil = new T.BufferGeometry();
        for (const n of ["position", "normal"]) {
          const data = new Float32Array(g.reduce((j, k) => j + k.attributes[n].array.length, 0));
          let di = 0; for (const k of g) { data.set(k.attributes[n].array, di); di += k.attributes[n].array.length; }
          hasil.setAttribute(n, new T.BufferAttribute(data, 3));
        }
        const satu = new T.Mesh(hasil, isi[0].material); satu.castShadow = isi[0].castShadow; satu.receiveShadow = isi[0].receiveShadow;
        isi.forEach((m) => induk.remove(m)); g.forEach((k) => k.dispose()); induk.add(satu);
      }
    }
    { const wadahBenda = []; dunia.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isLight) wadahBenda.push(o); }); wadahBenda.forEach(padatkan); }
    if (ringan) umbul.forEach((m) => (m.castShadow = false));

    // Barang di meja menyesuaikan tulisan jualannya
    const tebak = (t) => /\b(es|teh|kopi|jus|susu|dawet|cendol|wedang|sirup|soda|boba|minum\w*|jamu|thai tea|cokelat|matcha)\b/i.test(t) ? "Minuman"
      : /\b(baju|kaos|hijab|jilbab|sepatu|sandal|tas|topi|mainan|boneka|buku|kerajinan|aksesori\w*|gelang|kalung|tanaman|bunga|lukisan|stiker|batik|pakaian|thrift\w*)\b/i.test(t) ? "Barang" : "Makanan";
    let butuhBayang = true;
    function perbarui(isian) {
      butuhBayang = true;
      for (const t of tenda) {
        const aktif = pilih === t.l.no, milik = khusus.get(t.l.no), penuh = tertutup(t.l.no) && !aktif;
        const w = aktif || milik ? W.merah : penuh ? "#7a6d3c" : W.coklat;
        t.m1.color.set(w);
        t.m2.color.set(milik ? W.coklat : W.muda);
        t.texNo.gambar(t.l.no, w, milik);
        t.tex.gambar(aktif ? isian.jualan || "Lapak " + t.l.no : milik ? milik : penuh ? "Terisi" : "Lapak " + t.l.no, w);
        t.penjual.visible = aktif || penuh;
        const j = aktif ? tebak(isian.jualan) : penuh ? ["Makanan", "Minuman", "Barang"][t.l.no % 3] : "";
        if (t.jenis !== j) { t.jenis = j; j ? dagangan(t.isi, j) : t.isi.clear(); }
      }
    }

    /* ---------- Kamera ---------- */
    const pandang = { x: 0, y: 0.4, z: -1.4, putar: -0.6, angkat: 1, jarak: 74 };
    const UJUNG = Math.max(...D.lapak.map((l) => Math.abs(l.x))) + 2.6;
    let seret = 0, seretTuju = 0;
    let jalur = null; // titik tengah saat menyusuri deretan di layar sempit
    let lebar = 1, tinggi = 1;
    function tujuan() {
      const t = tenda.find((k) => k.l.no === pilih), tan = Math.tan((kamera.fov * Math.PI) / 360), a = lebar / tinggi;
      if (t) return { x: t.l.x, y: 1.95, z: t.l.z, putar: (t.l.hadap * Math.PI) / 180 - Math.sign(t.l.x) * 0.3, angkat: 0.3, jarak: Math.max(3.9 / tan, 3.7 / (tan * a)) };
      // Layar lebar menampilkan semua lapak. Layar sempit menampilkan sebagian, lalu digeser.
      const w = setengah();
      const x = w < UJUNG ? (jalur ?? -(UJUNG - w)) : 0;
      return { x, y: 0, z: w < UJUNG ? -5 : -3.4, putar: w < UJUNG ? 0 : 0.1, angkat: w < UJUNG ? 0.62 : 0.74, jarak: Math.max(9.4 / tan, (w + (w < UJUNG ? 1.4 : 4)) / (tan * a)) };
    }
    const setengah = () => (lebar / tinggi < 1.22 || lebar < 520 ? 9.6 : UJUNG);
    function ukur() {
      const r = wadah.getBoundingClientRect(); // ukuran asli, bukan ukuran saat animasi
      lebar = Math.max(1, wadah.clientWidth || r.width); tinggi = Math.max(1, wadah.clientHeight || r.height);
      render.setSize(lebar, tinggi, false);
      kamera.aspect = lebar / tinggi; kamera.updateProjectionMatrix();
    }
    const pantau = new ResizeObserver(() => { ukur(); if (!jalan) gambar(); });
    pantau.observe(wadah);

    /* ---------- Film di halaman depan: kamera dan lipatan mengikuti gulir ---------- */
    let film = null, umurFilm = 0, umurLalu = -1, dekatLalu = -1;
    const FILM_X = [D.lapak[0].x, D.lapak.at(-1).x];
    const lembut = (t) => t * t * (3 - 2 * t);
    const antara = (q, a, b) => Math.max(0, Math.min(1, (q - a) / (b - a)));
    function poseFilm(q) {
      const tan = Math.tan((kamera.fov * Math.PI) / 360), a = lebar / tinggi, tegak = a < 1;
      // Dari atas: kampung masih rata seperti peta
      const peta = { x: 0, y: 0, z: 1, putar: tegak ? R90 : 0, angkat: 1.5, jarak: tegak ? Math.max(21 / tan, 11 / (tan * a)) : Math.max(11 / tan, 21 / (tan * a)) };
      const jauh = tegak ? { x: 0, y: 1, z: -4, putar: -0.5, angkat: 0.62, jarak: 15.5 / (tan * a) } : { x: 1.5, y: 0.5, z: -3, putar: -0.42, angkat: 0.56, jarak: Math.max(12 / tan, 21.5 / (tan * a)) };
      const t = lembut(antara(q, 0.42, 0.8)) * 0.6 + antara(q, 0.42, 0.8) * 0.4, x = FILM_X[0] + (FILM_X[1] - FILM_X[0]) * t;
      const dekat = { x: x + (tegak ? 0 : 1.2), y: 2.1, z: -8.6, putar: 0.62 - t * 1.24, angkat: 0.17, jarak: Math.min(17, Math.max(10.5, 2.9 / (tan * a))) };
      const akhir = tegak ? { x: 0, y: 0, z: -5, putar: -0.16, angkat: 0.86, jarak: 19.6 / (tan * a) } : { x: -5.5, y: 0, z: -3, putar: 0.16, angkat: 0.7, jarak: Math.max(11.5 / tan, 25 / (tan * a)) };
      const urut = [[0, peta], [0.06, peta], [0.3, jauh], [0.42, dekat], [0.8, dekat], [0.96, akhir], [1, akhir]];
      let n = 0; while (n < urut.length - 2 && q > urut[n + 1][0]) n++;
      const k = lembut(antara(q, urut[n][0], urut[n + 1][0])), A = urut[n][1], B = urut[n + 1][1], hasil = {};
      for (const i in A) hasil[i] = A[i] + (B[i] - A[i]) * k;
      return hasil;
    }

    /* ---------- Sentuhan ---------- */
    const sinar = new T.Raycaster(), ujung = new T.Vector2();
    const el = render.domElement;
    let tekan = null, sorot = null;
    function cari(e) {
      const r = el.getBoundingClientRect();
      ujung.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      sinar.setFromCamera(ujung, kamera);
      return sinar.intersectObjects(tenda.map((t) => t.kena))[0]?.object.userData.tenda || null;
    }
    el.addEventListener("pointerdown", (e) => { tekan = { x: e.clientX, y: e.clientY, awal: seretTuju, jalur: tujuan().x, geser: false }; });
    el.addEventListener("pointermove", (e) => {
      if (tekan && film !== null) { if (Math.hypot(e.clientX - tekan.x, e.clientY - tekan.y) > 8) tekan.geser = true; }
      else if (tekan) {
        const d = e.clientX - tekan.x;
        if (Math.abs(d) > 6 && !tekan.geser) { tekan.geser = true; el.setPointerCapture(e.pointerId); }
        if (tekan.geser && pilih === null && setengah() < UJUNG) { const b = UJUNG - setengah(); jalur = Math.max(-b, Math.min(b, tekan.jalur - (d / lebar) * setengah() * 2.1)); }
        else if (tekan.geser) seretTuju = Math.max(-0.75, Math.min(0.75, tekan.awal - (d / lebar) * 2));
      } else if (e.pointerType === "mouse") { sorot = cari(e); el.style.cursor = sorot && !tertutup(sorot.l.no) ? "pointer" : "grab"; }
    });
    el.addEventListener("pointerup", (e) => {
      if (tekan && !tekan.geser) {
        const t = cari(e);
        if (t && film === null) pilihLapak(t.l.no);
        else if (film > 0.86) { location.hash = "bazar"; if (t && !tertutup(t.l.no)) pilihLapak(t.l.no); } // dari halaman depan
      }
      tekan = null;
    });
    el.addEventListener("pointercancel", () => (tekan = null));
    el.addEventListener("pointerleave", () => (sorot = null));

    /* ---------- Putaran gambar ---------- */
    let hitung = 0, jalan = 0, mulai = 0, lalu = 0, detik = 0;
    const V0 = new T.Vector3();
    function gambar(paksa) {
      const diam = tenang.matches || paksa;
      const umur = diam ? 99 : film !== null ? umurFilm : detik - mulai;
      for (const { obj, tunda, arah } of lipatan) {
        const k = pegas((umur - tunda) * 1.25);
        obj.visible = k > 0.001;
        obj.rotation.order = "YXZ";
        obj.rotation.x = arah * (1 - k) * 1.45;
        obj.scale.y = Math.max(0.02, k) * (obj.userData.skala || 1);
      }
      net.visible &&= film !== null ? film < 0.36 || film > 0.86 : pilih === null; // jangan menutupi tenda
      const dt = diam ? 1 : Math.min(0.05, detik - lalu), h = (c) => (diam ? 1 : 1 - Math.exp(-c * dt));
      const tj = film !== null ? poseFilm(film) : tujuan();
      if (film !== null) {
        umurFilm += (antara(film, 0.05, 0.33) * 2.8 - umurFilm) * h(7);
        // Tenda melompat saat kamera lewat di depannya
        const n = film > 0.4 && film < 0.82 ? tenda.reduce((b, t, i) => (Math.abs(t.l.x - tj.x) < Math.abs(tenda[b].l.x - tj.x) ? i : b), 0) : -1;
        if (n !== dekatLalu) { dekatLalu = n; if (n >= 0) { tenda[n].sentak = detik; tokohSemua.at(0).userData.rayakan = detik; } }
      }
      for (const k in pandang) pandang[k] += (tj[k] - pandang[k]) * h(film !== null ? 7.5 : k === "x" && tekan?.geser ? 14 : 3.4);
      seret += (seretTuju - seret) * h(8);
      const p = pandang.putar + seret, a = pandang.angkat;
      kamera.position.set(pandang.x + Math.sin(p) * Math.cos(a) * pandang.jarak, pandang.y + Math.sin(a) * pandang.jarak, pandang.z + Math.cos(p) * Math.cos(a) * pandang.jarak);
      kamera.lookAt(V0.set(pandang.x, pandang.y, pandang.z));
      for (const t of tenda) {
        const aktif = pilih === t.l.no, kena = sorot === t && !tertutup(t.l.no);
        t.naik += ((kena && !aktif ? 0.45 : 0) - t.naik) * h(10);
        const s = detik - t.sentak, goyang = diam || s > 1.3 ? 0 : Math.exp(-4 * s) * Math.sin(13 * s);
        t.g.position.y = t.naik + Math.max(0, goyang) * 0.9;
        t.g.scale.set(1 - goyang * 0.1, 1 + goyang * 0.2, 1 - goyang * 0.1);
        const b = film !== null ? (film > 0.9 ? (kena ? 3 : 2.5) : 0) : pilih === null ? (kena ? 2.8 : 2.4) : 0;
        t.besar += (b - t.besar) * h(9);
        t.pin.scale.setScalar(Math.max(0.001, t.besar * Math.min(1.3, Math.max(1, 1.5 / (lebar / tinggi)))));
      }
      if (!diam) {
        umbul.forEach((m, i) => (m.rotation.x = Math.sin(detik * 2.2 + i * 0.7) * 0.28));
        for (const o of tokohSemua) {
          const r = detik - o.userData.rayakan < 2.6 ? 1 : 0;
          const f = (detik * (r ? 1.9 : 0.55) + o.userData.fase) % 1, u = r || f < 0.45 ? Math.sin(Math.PI * (r ? f : f / 0.45)) : 0;
          o.position.y = u * (r ? 0.55 : 0.18);
          o.scale.y = 1 - (u < 0.12 && r ? 0.12 : 0);
        }
        const f = (detik * 0.42) % 2, u = f < 1 ? f : 2 - f;
        bola.position.set(-4.4 + u * 9, 2.6 + Math.sin(Math.PI * u) * 3.2, 1.6 - u * 0.4);
        bola.visible = umur > 1.5 && (film !== null || pilih === null);
      }
      lalu = detik;
      // Di HP bayangan hanya dihitung ulang selama kampungnya masih berdiri
      hitung++;
      if (ringan) {
        const berubah = Math.abs(umur - umurLalu) > 0.001 && umur < 4;
        if (butuhBayang || (berubah && hitung % 2 === 0)) { render.shadowMap.needsUpdate = true; butuhBayang = berubah; umurLalu = umur; }
      } else render.shadowMap.needsUpdate = diam || hitung % 3 === 0;
      render.render(dunia, kamera);
    }
    // Kalau perangkatnya tetap berat, ketajaman diturunkan sedikit demi sedikit sampai lancar
    let bingkai = 0, jumlah = 0, rataLalu = 0, tetap = false;
    function jagaLancar(ms) {
      if (tetap || ms > 250 || ++bingkai < 12) return;
      jumlah += ms;
      if (bingkai < 40) return;
      const rata = jumlah / 29; bingkai = jumlah = 0;
      if (rataLalu && rata > rataLalu * 0.93) { tetap = true; return; } // bukan ketajaman penyebabnya
      if (rata < 21 || rasio <= 1) { rataLalu = 0; return; }
      rataLalu = rata; rasio = Math.max(1, rasio * 0.8); render.setPixelRatio(rasio);
    }
    function putaran(ms) { jagaLancar(ms - detik * 1000); detik = ms / 1000; gambar(); jalan = requestAnimationFrame(putaran); }
    ukur();
    return {
      perbarui,
      // Menyiapkan semua warna dan tulisan sebelum terlihat, supaya tidak tersendat saat pertama muncul
      async panaskan() {
        lipatan.forEach((l) => (l.obj.visible = true));
        try { await render.compileAsync(dunia, kamera); } catch {}
        if (jalan) return;
        gambar(true); pandang.jarak = 74; umurFilm = 0; butuhBayang = true;
      },
      hitungGambar: () => render.info.render.calls,
      // Satu kanvas dipakai bergantian oleh halaman depan dan pop-up
      pindah(baru) {
        if (baru === wadah) return;
        pantau.unobserve(wadah); wadah = baru; wadah.prepend(el); pantau.observe(wadah); butuhBayang = true; umurLalu = -1;
        tekan = sorot = null; seret = seretTuju = 0; ukur();
      },
      film(q) { film = q; if (q !== null) { el.style.cursor = q > 0.86 ? "pointer" : ""; if (!jalan) gambar(); } },
      mulai(ulang) { if (jalan) return; detik = lalu = performance.now() / 1000; if (ulang) mulai = detik + 0.05; tenang.matches ? gambar() : (jalan = requestAnimationFrame(putaran)); },
      berhenti() { cancelAnimationFrame(jalan); jalan = bingkai = jumlah = 0; },
      segarkan() { if (!jalan) gambar(); },
      pilih(no) { seretTuju = 0; const t = tenda.find((k) => k.l.no === no); if (t) { t.sentak = detik; const b = Math.max(0, UJUNG - setengah()); jalur = Math.max(-b, Math.min(b, t.l.x)); } if (!jalan) gambar(); },
      rayakan() { tokohSemua.forEach((o) => (o.userData.rayakan = detik)); const t = tenda.find((k) => k.l.no === pilih); if (t) t.sentak = detik; },
      // Membuat gambar/bazar.webp untuk halaman depan
      foto(l, t, jarak) {
        const [a, b] = [lebar, tinggi]; lebar = l; tinggi = t;
        render.setPixelRatio(1); render.setSize(l, t, false); kamera.aspect = l / t; kamera.updateProjectionMatrix();
        tenda.forEach((k) => (k.pin.visible = false)); gambar(true);
        if (jarak) { kamera.position.multiplyScalar(jarak); render.render(dunia, kamera); }
        const u = el.toDataURL("image/png"); tenda.forEach((k) => (k.pin.visible = true)); [lebar, tinggi] = [a, b]; return u;
      },
    };
  }

  function muatThree() {
    if (window.THREE) return Promise.resolve();
    return (muatThree.janji ||= new Promise((ya, tidak) => {
      const s = document.createElement("script");
      s.src = "pustaka/three.min.js"; s.onload = ya;
      s.onerror = () => { muatThree.janji = null; s.remove(); tidak(new Error("three.min.js tidak termuat")); };
      document.head.append(s);
    }));
  }

  /* =================== FORMULIR =================== */
  const form = $("bazar-form"), KUNCI = "sangkara-bazar", KUNCI_PESANAN = "sangkara-bazar-pesanan";
  // Keadaan pendaftaran. Kalau Google Sheets terhubung, isinya diganti dari sana.
  const S = { buka: !!D.buka, tanggal: D.tanggal || "", sewa: D.sewa || 0, batasJam: D.batasJam || 0, memuat: !!P.linkPendaftaran, gagal: false };
  let pesanan = null; // pendaftaran yang sudah jadi, berikut langkah bayarnya
  const rupiah = (n) => "Rp" + Number(n).toLocaleString("id-ID");
  const bersih = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const nilai = (n) => (form.elements[n].value || "").trim();
  const nomor = () => nilai("kontak").replace(/[\s().-]/g, "").replace(/^\+?62/, "0");
  const isian = () => ({ jualan: nilai("jualan") });
  const lapak = (no) => D.lapak.find((l) => l.no === no);

  function simpan() {
    try { sessionStorage.setItem(KUNCI, JSON.stringify({ pilih, nama: nilai("nama"), kontak: nilai("kontak"), jualan: nilai("jualan") })); } catch {}
  }
  function gambarNomor() {
    $("bazar-nomor").innerHTML = D.lapak.map((l) => {
      const milik = khusus.get(l.no), penuh = tertutup(l.no);
      return `<input type="radio" name="lapak" id="lapak-${l.no}" value="${l.no}"${penuh ? " disabled" : ""}${pilih === l.no ? " checked" : ""}><label for="lapak-${l.no}"${milik ? ' class="milik"' : ""}>${l.no}${milik ? `<small>${bersih(milik.split(" ")[0])}</small>` : penuh ? "<small>terisi</small>" : ""}</label>`;
    }).join("");
    $("bazar-khusus").textContent = [...khusus].map(([n, t]) => `Lapak ${n} khusus untuk ${t}.`).join(" ");
  }
  function keterangan() {
    const l = lapak(pilih), umum = D.lapak.filter((k) => !khusus.has(k.no)), sisa = umum.filter((k) => !terisi.has(k.no)).length;
    $("bazar-terpilih").textContent = l ? "Lapak " + l.no : "Pilih lapakmu";
    $("bazar-letak").textContent = l ? l.letak : sisa ? `${sisa} dari ${umum.length} lapak masih kosong.` : "Semua lapak sudah terisi.";
    $("bazar-semua").hidden = !l;
    $("bazar-petunjuk").hidden = !!l;
    $("bazar-kirim").textContent = l ? "Daftar lapak " + l.no : "Daftar bazar";
  }
  function pilihLapak(no) {
    if (no !== null && (tertutup(no) || !lapak(no) || form.hidden)) {
      if (tertutup(no) && !form.hidden) pesan(khusus.has(no) ? `Lapak ${no} khusus untuk ${khusus.get(no)}. Pilih nomor lain.` : `Lapak ${no} sudah terisi. Pilih nomor lain.`);
      return;
    }
    pilih = no;
    pesan("");
    salah($("bazar-nomor"), "");
    const r = no && $("lapak-" + no);
    if (r) r.checked = true; else form.querySelectorAll('[name="lapak"]').forEach((x) => (x.checked = false));
    keterangan();
    adegan?.perbarui(isian());
    adegan?.pilih(no);
    simpan();
  }
  function pesan(t) { $("bazar-pesan").textContent = t; if (t) $("bazar-pesan").scrollIntoView({ block: "nearest" }); }
  function salah(el, teks) {
    const id = "salah-" + el.id;
    $(id)?.remove();
    el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby");
    if (!teks) return true;
    if (el.matches("input")) el.setAttribute("aria-invalid", "true");
    el.setAttribute("aria-describedby", id);
    const p = document.createElement("p"); p.id = id; p.className = "salah"; p.textContent = teks;
    el.after(p);
    return false;
  }
  function periksa() {
    const cek = [
      [$("bazar-nomor"), !pilih && "Pilih nomor lapak di denah atau di sini."],
      [$("b-nama"), nilai("nama").length < 2 && "Tulis nama penanggung jawab lapak."],
      [$("b-kontak"), !/^08\d{7,12}$/.test(nomor()) && "Isi nomor yang diawali 08 atau +62, misalnya 081234567890."],
      [$("b-jualan"), nilai("jualan").length < 2 && "Tulis apa yang kamu jual."],
    ].map(([el, t]) => [el, salah(el, t)]);
    const s = cek.find(([, ok]) => !ok);
    if (s) { const f = s[0].matches("input") ? s[0] : s[0].querySelector("input:not(:disabled)"); f?.focus(); }
    return !s;
  }
  /* ---------- Buka atau tutup ---------- */
  const teksTombol = () => (S.buka ? "Daftar bazar" : "Lihat denah bazar");
  function umumkan() {
    const isi = {
      tombol: teksTombol(),
      kartu: S.buka ? "Pilih lapak" : "Lihat denah",
      kabar: S.buka ? (S.tanggal ? `Pendaftaran dibuka untuk bazar ${S.tanggal}. Pilih sendiri tendamu.` : "Pilih sendiri tendamu di samping lapangan voli Puri Indah.")
        : S.memuat || S.gagal ? "Sepuluh tenda di samping lapangan voli Puri Indah." : "Pendaftaran belum dibuka. Lihat dulu letak lapaknya.",
    };
    document.querySelectorAll("[data-bazar]").forEach((e) => (e.textContent = isi[e.dataset.bazar]));
    const rinci = [S.tanggal && `Bazar ${S.tanggal}`, S.sewa && `Sewa ${rupiah(S.sewa)} per lapak`].filter(Boolean);
    $("bazar-ketentuan").textContent = rinci.length ? rinci.join(". ") + "." : "";
    $("tutup-judul").textContent = S.memuat ? "Memeriksa pendaftaran..." : S.gagal ? "Pendaftaran belum bisa dimuat" : "Pendaftaran belum dibuka";
    $("tutup-teks").textContent = S.memuat ? "Tunggu sebentar." : S.gagal ? "Periksa koneksi internet, lalu muat ulang halaman ini."
      : (S.tanggal ? `Bazar berikutnya ${S.tanggal}. ` : "") + "Jadwal pendaftaran diumumkan di Instagram. Sambil menunggu, lihat dulu letak lapaknya di denah.";
    $("tutup-ig").hidden = S.memuat || S.gagal;
    $("tutup-ig").href = "https://www.instagram.com/" + encodeURIComponent(P.instagram) + "/";
    tampilkan();
  }
  function tampilkan() {
    const siap = S.buka && !S.memuat;
    $("bazar-hasil").hidden = !pesanan;
    form.hidden = !!pesanan || !siap;
    $("bazar-tutup").hidden = !!pesanan || siap;
    if (form.hidden) { $("bazar-semua").hidden = true; $("bazar-petunjuk").hidden = true; } else keterangan();
  }

  /* ---------- Setelah mendaftar: pesan WhatsApp dan pembayaran ---------- */
  // Dengan Google Sheets, data dikirim langsung oleh sistem, jadi pendaftar tidak bisa mengubahnya.
  // Tanpa Sheets, data dikirim dari WhatsApp pendaftar.
  const ringkas = (p) => (p.terkirim ? [
    `Halo, saya ${p.nama}. Ini bukti pembayaran lapak ${p.lapak} ${D.acara}${p.tanggal ? ", " + p.tanggal : ""}.`,
  ] : [
    `Halo, saya ingin memesan lapak di ${D.acara}.`, "",
    p.tanggal && `Bazar: ${p.tanggal}`,
    `Nama: ${p.nama}`,
    `Lapak: nomor ${p.lapak} (${lapak(p.lapak).letak.toLowerCase()})`,
    `Jualan: ${p.jualan}`,
    `WhatsApp: ${p.whatsapp}`,
    p.sewa && `Sewa lapak: ${rupiah(p.sewa)}`, "",
    "Apakah lapaknya masih kosong? Setelah dikonfirmasi, saya kirim bukti pembayarannya di sini.",
  ]).filter((x) => x === "" || x).join("\n").replace(/\n{3,}/g, "\n\n");
  const linkWa = (p) => "https://wa.me/" + encodeURIComponent(p.wa || "") + "?text=" + encodeURIComponent(ringkas(p));
  function waktu(ms) {
    const t = new Date(ms);
    return t.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" }) + " pukul " + t.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }
  function gambarBayar(p) {
    const ada = p.caraBayar.length || p.qris;
    $("hasil-bayar").innerHTML =
      (p.sewa ? `<p class="harga">${rupiah(p.sewa)}</p>` : "") +
      (!p.terkirim ? `<p>Tunggu panitia membalas bahwa lapakmu masih kosong, baru bayar.${S.batasJam ? ` <strong>Batasnya ${S.batasJam} jam setelah balasan itu.</strong>` : ""}</p>` : "") +
      p.caraBayar.map((b) => {
        const no = (b.match(/\d[\d\s.-]{6,}\d/) || [""])[0].replace(/\D/g, "");
        return `<div class="rekening"><span>${bersih(b)}</span>${no ? `<button class="tombol garis" type="button" data-salin="${no}">Salin nomor</button>` : ""}</div>`;
      }).join("") +
      (p.qris ? `<img class="qris" src="${bersih(p.qris)}" alt="Kode QRIS untuk membayar sewa lapak">` : "") +
      (!ada ? `<p>${p.sewa ? "Cara bayarnya" : "Harga sewa dan cara bayarnya"} diberikan panitia lewat WhatsApp.</p>` : "") +
      (p.terkirim && p.batas ? `<p><strong>Bayar paling lambat ${waktu(p.batas)}.</strong> Lewat dari itu, panitia bisa memberikan lapaknya ke orang lain.</p>` : "");
  }
  function gambarPesanan() {
    const p = pesanan;
    $("hasil-judul").textContent = p.terkirim ? `Lapak ${p.lapak} sudah dipesan untukmu` : `Selesaikan pesanan lapak ${p.lapak}`;
    $("hasil-teks").textContent = p.terkirim ? "Datamu sudah masuk ke panitia. Tinggal dua langkah lagi." : "Lapak ini belum dikunci sampai panitia menerima pesanmu.";
    $("langkah-kirim").hidden = p.terkirim;
    $("hasil-wa-bukti").hidden = !p.terkirim;
    $("hasil-wa").href = $("hasil-wa-bukti").href = linkWa(p);
    $("hasil-bukti").textContent = (p.terkirim ? "Lampirkan foto buktinya di chat WhatsApp panitia." : "Kirim di chat WhatsApp yang sama.") + " Lapakmu pasti setelah panitia menerima pembayaran.";
    $("hasil-ubah").hidden = p.terkirim;
    $("hasil-lagi").hidden = !p.terkirim;
    gambarBayar(p);
    tampilkan();
  }
  function tampilHasil(terkirim, dari = {}) {
    pesanan = {
      terkirim, lapak: pilih, nama: nilai("nama"), whatsapp: nomor(), jualan: nilai("jualan"), tanggal: S.tanggal, sewa: S.sewa,
      wa: dari.wa || P.whatsapp, caraBayar: dari.caraBayar?.length ? dari.caraBayar : D.caraBayar || [], qris: D.qris || "",
      batas: S.batasJam ? Date.now() + S.batasJam * 36e5 : 0,
    };
    try { if (terkirim) { sessionStorage.setItem(KUNCI_PESANAN, JSON.stringify(pesanan)); sessionStorage.removeItem(KUNCI); } } catch {}
    gambarPesanan();
    adegan?.rayakan();
    $("hasil-judul").focus();
    const isiPopup = $("popup-isi");
    isiPopup.scrollTop = innerWidth > 860 ? 0 : isiPopup.scrollTop + $("bazar-hasil").getBoundingClientRect().top - isiPopup.getBoundingClientRect().top - 12;
    // Tanpa Sheets, WhatsApp dibuka langsung. Kalau browser menahannya, tombolnya tetap ada di langkah pertama.
    if (!terkirim) window.open(linkWa(pesanan), "_blank", "noopener");
  }
  async function ambilTerisi() {
    if (!P.linkPendaftaran) return;
    S.gagal = false;
    try {
      const d = await (await fetch(P.linkPendaftaran, { signal: AbortSignal.timeout(15000) })).json();
      if (!Array.isArray(d.terisi)) throw new Error("Jawaban dari Sheets tidak dikenali");
      terisi.clear();
      [...D.terisi, ...d.terisi].forEach((n) => terisi.add(Number(n)));
      Object.assign(S, { buka: d.buka === true, tanggal: d.tanggal || "", sewa: Number(d.sewa) || 0, batasJam: Number(d.batasJam) || 0, memuat: false });
      umumkan();
      if (form.hidden) { gambarNomor(); adegan?.segarkan(); return; }
      if (terisi.has(pilih)) { const n = pilih; pilihLapak(null); pesan(`Lapak ${n} baru saja terisi. Pilih nomor lain.`); }
      gambarNomor(); keterangan(); adegan?.perbarui(isian()); adegan?.segarkan();
    } catch (e) {
      console.warn("Status pendaftaran belum bisa dimuat:", e);
      if (S.memuat) { Object.assign(S, { memuat: false, gagal: true, buka: false }); umumkan(); }
    }
  }
  async function kirim() {
    const tombol = $("bazar-kirim");
    tombol.disabled = true; tombol.textContent = "Mengirim...";
    try {
      const j = await (await fetch(P.linkPendaftaran, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ lapak: pilih, nama: nilai("nama"), whatsapp: nomor(), jualan: nilai("jualan"), situs: nilai("situs") }),
        signal: AbortSignal.timeout(25000),
      })).json();
      if (j.kode === "terisi") {
        const n = pilih; terisi.add(n); pilihLapak(null); gambarNomor(); keterangan(); adegan?.perbarui(isian());
        pesan(`Lapak ${n} baru saja diambil orang lain. Pilih nomor lain, data lainmu masih tersimpan.`);
        return;
      }
      if (j.kode === "tutup") { S.buka = false; umumkan(); return; }
      if (!j.ok) throw new Error(j.pesan);
      terisi.add(pilih);
      tampilHasil(true, j);
    } catch (e) {
      console.error("Pendaftaran bazar gagal:", e);
      pesan("Belum ada kepastian datamu terkirim. Periksa koneksi internet, lalu kirim lagi.");
    } finally { tombol.disabled = false; keterangan(); tampilkan(); }
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); if (S.buka && periksa()) P.linkPendaftaran ? kirim() : tampilHasil(false); });
  form.addEventListener("change", (e) => { if (e.target.name === "lapak") pilihLapak(Number(e.target.value)); });
  form.addEventListener("input", (e) => {
    const n = e.target.name;
    if (n === "lapak") return;
    salah(e.target, "");
    if (n === "jualan") { adegan?.perbarui(isian()); adegan?.segarkan(); }
    simpan();
  });
  $("bazar-semua").addEventListener("click", () => pilihLapak(null));
  $("hasil-ubah").addEventListener("click", () => { pesanan = null; tampilkan(); $("b-nama").focus(); });
  $("hasil-lagi").addEventListener("click", () => {
    try { sessionStorage.removeItem(KUNCI_PESANAN); } catch {}
    pesanan = null; pilih = null; form.reset();
    gambarNomor(); tampilkan(); adegan?.perbarui(isian()); adegan?.pilih(null); adegan?.segarkan();
  });
  async function salin(teks, tombol, dariEl) {
    const semula = tombol.dataset.semula ||= tombol.textContent;
    let ok = true;
    try { await navigator.clipboard.writeText(teks); } catch {
      const r = document.createRange(); r.selectNodeContents(dariEl);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      ok = document.execCommand("copy");
    }
    tombol.textContent = ok ? "Tersalin" : "Tekan lama teksnya";
    setTimeout(() => (tombol.textContent = semula), 2600);
  }
  $("hasil-bayar").addEventListener("click", (e) => { const b = e.target.closest("[data-salin]"); if (b) salin(b.dataset.salin, b, b.previousElementSibling); });

  try {
    const d = JSON.parse(sessionStorage.getItem(KUNCI));
    if (d) {
      for (const n of ["nama", "kontak", "jualan"]) form.elements[n].value = d[n] || "";
      if (lapak(d.pilih) && !tertutup(d.pilih)) pilih = d.pilih;
    }
  } catch {}
  try {
    const p = JSON.parse(sessionStorage.getItem(KUNCI_PESANAN));
    if (p && lapak(p.lapak)) { pesanan = p; gambarPesanan(); }
  } catch {}
  gambarNomor(); umumkan(); ambilTerisi();

  /* ---------- Denah 3D di halaman depan ---------- */
  let layar = null, qFilm = 0, tampakFilm = false, memuatFilm = null;
  const siapkanAdegan = async (wadah) => {
    await Promise.all([muatThree(), document.fonts.load('700 40px "Huruf Sangkara"').catch(() => {})]);
    adegan ||= buatAdegan(wadah);
  };
  function putarFilm() {
    if (!adegan || !layar || terbuka) return;
    adegan.pindah(layar);
    adegan.film(qFilm);
    tampakFilm ? adegan.mulai(false) : adegan.berhenti();
  }

  return {
    teksTombol,
    // Dipanggil gerak.js. q = 0 sampai 1 mengikuti gulir, tampak = apakah sedang terlihat.
    film(wadah, q, tampak, muat) {
      layar = wadah; qFilm = q;
      const ganti = tampak !== tampakFilm; tampakFilm = tampak;
      if (!adegan) {
        if (!memuatFilm && (muat || tampak)) memuatFilm = siapkanAdegan(wadah).then(async () => { adegan.perbarui(isian()); if (!terbuka && !tampakFilm) await adegan.panaskan(); layar.classList.add("siap"); putarFilm(); })
          .catch((e) => { console.warn("Denah 3D tidak bisa dibuka:", e); layar.classList.add("gagal"); });
        return;
      }
      if (terbuka) return;
      if (ganti) putarFilm(); else if (tampak) adegan.film(q);
    },
    // Keterangan lapak terdekat saat kamera menyusuri tenda
    lapakDi(t) {
      const l = D.lapak[Math.round(t * (D.lapak.length - 1))];
      return { no: l.no, letak: l.letak, status: khusus.has(l.no) ? "Khusus " + khusus.get(l.no) : terisi.has(l.no) ? "Sudah terisi" : "Masih kosong" };
    },
    async buka(tunda) {
      if (terbuka) return;
      terbuka = true;
      ambilTerisi();
      try {
        await Promise.all([siapkanAdegan($("bazar-denah")), new Promise((r) => setTimeout(r, tunda))]);
        if (!terbuka) return;
        adegan.berhenti();
        adegan.pindah($("bazar-denah"));
        adegan.film(null);
        $("bazar-muat").hidden = true;
        adegan.perbarui(isian());
        adegan.mulai(true);
      } catch (e) {
        console.error("Denah 3D tidak bisa dibuka:", e);
        $("bazar-muat").textContent = "Denah 3D tidak bisa dibuka di perangkat ini. Kamu tetap bisa memilih nomor lapak.";
        $("bazar-petunjuk").hidden = true;
      }
    },
    tutup() {
      terbuka = false;
      adegan?.berhenti();
      putarFilm();
    },
    foto: (...a) => adegan.foto(...a),
  };
})();
