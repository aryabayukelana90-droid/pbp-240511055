/**
 * LKP 4A - RESTful API Sederhana dengan Express (data in-memory)
 * Mata Kuliah : Pemrograman Berbasis Platform
 * Nama        : Arya Bayu Kelana
 * NIM         : 240511055
 * Kelas       : TI24D
 * Prodi       : S1 Teknik Informatika - Universitas Muhammadiyah Cirebon
 */
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Identitas pembuat ----------
const IDENTITAS = {
  nama: "Arya Bayu Kelana",
  nim: "240511055",
  kelas: "TI24D",
  prodi: "S1 Teknik Informatika",
  kampus: "Universitas Muhammadiyah Cirebon",
  matkul: "Pemrograman Berbasis Platform",
  lkp: "LKP 4A - RESTful API Sederhana dengan Express"
};

// ---------- Middleware ----------
app.use(express.json()); // middleware parsing JSON

// Header identitas di setiap response (terlihat di tab Headers Postman)
app.use((req, res, next) => {
  res.set("X-Developer", `${IDENTITAS.nama} (${IDENTITAS.nim}) ${IDENTITAS.kelas}`);
  next();
});

// Logger request: metode, URL, status, durasi
app.use((req, res, next) => {
  const mulai = Date.now();
  res.on("finish", () => {
    const waktu = new Date().toLocaleTimeString("id-ID", { hour12: false });
    console.log(`[${waktu}] ${req.method.padEnd(6)} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - mulai} ms)`);
  });
  next();
});

app.use(express.static(path.join(__dirname, "public"), { index: false }));

// ---------- Data in-memory ----------
let items = [
  { id: 1, nama: "Laptop", harga: 8000000 },
  { id: 2, nama: "Mouse", harga: 150000 }
];
let nextId = 3;

// ---------- Helper ----------
const gagal = (res, status, pesan) => res.status(status).json({ sukses: false, pesan });

// Validasi nilai harga: harus angka, tidak negatif
const hargaValid = (h) => h !== "" && h !== null && Number.isFinite(Number(h)) && Number(h) >= 0;
// Validasi nama: string tidak kosong
const namaValid = (n) => typeof n === "string" && n.trim().length > 0;

// ---------- Route dasar ----------
// Browser -> dashboard HTML, Postman/curl -> JSON
app.get("/", (req, res) => {
  if (req.accepts(["json", "html"]) === "html") {
    return res.sendFile(path.join(__dirname, "public", "index.html"));
  }
  res.json({
    pesan: "Hello Express! API LKP 4A berjalan.",
    identitas: IDENTITAS,
    endpoint: [
      "GET    /api/items",
      "GET    /api/items/:id",
      "POST   /api/items",
      "PUT    /api/items/:id",
      "DELETE /api/items/:id"
    ]
  });
});

app.get("/api/identitas", (req, res) => {
  res.json({ sukses: true, data: IDENTITAS });
});

// ---------- CRUD /api/items ----------
// GET semua (opsional: ?q=kata &min=angka &max=angka &urut=nama|harga &arah=asc|desc)
app.get("/api/items", (req, res) => {
  const { q, min, max, urut, arah } = req.query;
  let hasil = [...items];

  if (q) hasil = hasil.filter(i => i.nama.toLowerCase().includes(String(q).toLowerCase()));
  if (min !== undefined && Number.isFinite(Number(min))) hasil = hasil.filter(i => i.harga >= Number(min));
  if (max !== undefined && Number.isFinite(Number(max))) hasil = hasil.filter(i => i.harga <= Number(max));

  if (urut === "nama" || urut === "harga") {
    const k = arah === "desc" ? -1 : 1;
    hasil.sort((a, b) =>
      urut === "nama" ? a.nama.localeCompare(b.nama) * k : (a.harga - b.harga) * k
    );
  }

  res.json({ sukses: true, jumlah: hasil.length, data: hasil });
});

// GET by id
app.get("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = items.find(i => i.id === id);
  if (!item) return gagal(res, 404, "Item tidak ditemukan");
  res.json({ sukses: true, data: item });
});

// POST
app.post("/api/items", (req, res) => {
  const { nama, harga } = req.body || {};
  if (!nama || harga === undefined) return gagal(res, 400, "nama dan harga wajib diisi");
  if (!namaValid(nama)) return gagal(res, 400, "nama harus berupa teks yang tidak kosong");
  if (!hargaValid(harga)) return gagal(res, 400, "harga harus berupa angka >= 0");

  const baru = { id: nextId++, nama: nama.trim(), harga: Number(harga) };
  items.push(baru);
  res.status(201).json({ sukses: true, data: baru });
});

// PUT
app.put("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = items.find(i => i.id === id);
  if (!item) return gagal(res, 404, "Item tidak ditemukan");

  const { nama, harga } = req.body || {};
  if (nama === undefined && harga === undefined) {
    return gagal(res, 400, "kirim minimal salah satu field: nama atau harga");
  }
  if (nama !== undefined && !namaValid(nama)) return gagal(res, 400, "nama harus berupa teks yang tidak kosong");
  if (harga !== undefined && !hargaValid(harga)) return gagal(res, 400, "harga harus berupa angka >= 0");

  if (nama !== undefined) item.nama = nama.trim();
  if (harga !== undefined) item.harga = Number(harga);
  res.json({ sukses: true, data: item });
});

// DELETE
app.delete("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const exists = items.some(i => i.id === id);
  if (!exists) return gagal(res, 404, "Item tidak ditemukan");
  items = items.filter(i => i.id !== id);
  res.json({ sukses: true, pesan: "Item berhasil dihapus" });
});

// ---------- Penanganan error ----------
// Route tidak dikenal -> 404
app.use((req, res) => gagal(res, 404, `Route ${req.method} ${req.originalUrl} tidak ditemukan`));

// JSON rusak -> 400, error lain -> 500
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return gagal(res, 400, "Body bukan JSON yang valid");
  }
  console.error(err);
  gagal(res, 500, "Terjadi kesalahan pada server");
});

// Ekspor app agar bisa diuji; jalankan server bila file ini dieksekusi langsung
if (require.main === module) {
  app.listen(PORT, () => {
    console.log("=".repeat(52));
    console.log(` ${IDENTITAS.lkp}`);
    console.log(` ${IDENTITAS.nama} | ${IDENTITAS.nim} | ${IDENTITAS.kelas}`);
    console.log("=".repeat(52));
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
