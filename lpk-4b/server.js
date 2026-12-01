require("dotenv").config();
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const identitas = require("./identitas");
const itemsRouter = require("./routes/items");

const app = express();
app.use(express.json());

// Logger sederhana untuk request /api (membantu saat screenshot & debugging)
app.use((req, res, next) => {
  const mulai = Date.now();
  res.on("finish", () => {
    if (req.originalUrl.startsWith("/api") && req.originalUrl !== "/api/health") {
      console.log(
        `${req.method.padEnd(6)} ${req.originalUrl}  →  ${res.statusCode}  (${Date.now() - mulai} ms)`
      );
    }
  });
  next();
});

// Dashboard web (public/index.html) untuk mencoba API secara visual
app.use(express.static(path.join(__dirname, "public")));

// Info API + identitas
app.get("/api", (req, res) => {
  res.json({
    sukses: true,
    aplikasi: identitas.proyek,
    versi: identitas.versi,
    praktikum: `${identitas.lkp} — ${identitas.judul}`,
    mahasiswa: {
      nama: identitas.nama,
      nim: identitas.nim,
      kelas: identitas.kelas,
      prodi: identitas.prodi,
      kampus: identitas.kampus,
    },
    endpoint: {
      "GET    /api/items": "Ambil semua item (opsional ?kategori= &cari= &urut=)",
      "GET    /api/items/:id": "Ambil satu item",
      "POST   /api/items": "Tambah item",
      "PUT    /api/items/:id": "Ubah item",
      "DELETE /api/items/:id": "Hapus item",
      "GET    /api/health": "Status koneksi database",
    },
  });
});

// Health check — status koneksi MongoDB
app.get("/api/health", (req, res) => {
  const status = ["terputus", "terhubung", "menghubungkan", "memutus"];
  const state = mongoose.connection.readyState;
  res.status(state === 1 ? 200 : 503).json({
    sukses: state === 1,
    database: status[state],
    namaDatabase: mongoose.connection.name || null,
    uptimeDetik: Math.round(process.uptime()),
  });
});

app.use("/api/items", itemsRouter);

// Endpoint /api/* yang tidak ada → 404 JSON
app.use("/api", (req, res) => {
  res.status(404).json({
    sukses: false,
    pesan: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// Penanganan error global (mis. JSON body rusak)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ sukses: false, pesan: "Format JSON tidak valid" });
  }
  console.error("Error tak terduga:", err);
  res.status(500).json({ sukses: false, pesan: "Terjadi kesalahan pada server" });
});

// ─────────────────────────────────────────────────────────────
// Koneksi database → baru jalankan server
// ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI belum diatur.");
  console.error("   Salin .env.example menjadi .env, lalu isi connection string MongoDB Atlas.");
  process.exit(1);
}

let server;

mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log("✅ MongoDB terhubung");
    server = app.listen(PORT, () => {
      const garis = "─".repeat(58);
      console.log(garis);
      console.log(`  ${identitas.proyek} · ${identitas.lkp}`);
      console.log(`  ${identitas.nama} · NIM ${identitas.nim} · ${identitas.kelas}`);
      console.log(`  ${identitas.kampus}`);
      console.log(garis);
      console.log(`🚀 Server : http://localhost:${PORT}`);
      console.log(`🧪 API    : http://localhost:${PORT}/api/items`);
      console.log(garis);
    });
  })
  .catch((err) => {
    console.error("❌ Gagal koneksi MongoDB:", err.message);
    console.error("   Periksa: (1) MONGODB_URI di .env, (2) user & password, (3) Network Access 0.0.0.0/0 di Atlas.");
    process.exit(1);
  });

mongoose.connection.on("disconnected", () => console.warn("⚠️  MongoDB terputus"));
mongoose.connection.on("reconnected", () => console.log("🔄 MongoDB tersambung kembali"));

// Tutup dengan rapi saat Ctrl+C
process.on("SIGINT", async () => {
  console.log("\nMenutup server...");
  if (server) server.close();
  await mongoose.connection.close();
  process.exit(0);
});
