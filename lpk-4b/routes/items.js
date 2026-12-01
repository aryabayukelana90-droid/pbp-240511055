const express = require("express");
const router = express.Router();
const Item = require("../models/Item");
const { pick, escapeRegex, isValidId, formatError, statusFor } = require("../utils/helpers");

// Field yang boleh dikirim client
const FIELDS = ["nama", "harga", "kategori", "stok"];

// Pilihan pengurutan untuk ?urut=
const URUTAN = {
  terbaru: { createdAt: -1 },
  terlama: { createdAt: 1 },
  termurah: { harga: 1 },
  termahal: { harga: -1 },
  nama: { nama: 1 },
};

// ─────────────────────────────────────────────────────────────
// GET all  →  /api/items?kategori=elektronik&cari=lap&urut=termurah
// ─────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const filter = {};
    // String(...) memastikan query bertipe teks (cegah NoSQL injection ?kategori[$ne]=x)
    if (req.query.kategori) {
      filter.kategori = String(req.query.kategori).trim().toLowerCase();
    }
    if (req.query.cari) {
      filter.nama = { $regex: escapeRegex(String(req.query.cari).trim()), $options: "i" };
    }
    const urut = URUTAN[req.query.urut] || URUTAN.terbaru;

    const items = await Item.find(filter).sort(urut);
    res.json({ sukses: true, jumlah: items.length, data: items });
  } catch (err) {
    res.status(500).json({ sukses: false, pesan: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// GET by id
// ─────────────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ sukses: false, pesan: "ID tidak valid" });
  }
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ sukses: false, pesan: "Tidak ditemukan" });
    res.json({ sukses: true, data: item });
  } catch (err) {
    res.status(500).json({ sukses: false, pesan: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// POST
// ─────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const item = await Item.create(pick(req.body, FIELDS));
    res.status(201).json({ sukses: true, data: item });
  } catch (err) {
    res.status(statusFor(err)).json({ sukses: false, pesan: formatError(err) });
  }
});

// ─────────────────────────────────────────────────────────────
// PUT
// ─────────────────────────────────────────────────────────────
router.put("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ sukses: false, pesan: "ID tidak valid" });
  }
  const data = pick(req.body, FIELDS);
  if (Object.keys(data).length === 0) {
    return res.status(400).json({
      sukses: false,
      pesan: "Tidak ada data yang diperbarui (kirim minimal salah satu: nama, harga, kategori, stok)",
    });
  }
  try {
    const item = await Item.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ sukses: false, pesan: "Tidak ditemukan" });
    res.json({ sukses: true, data: item });
  } catch (err) {
    res.status(statusFor(err)).json({ sukses: false, pesan: formatError(err) });
  }
});

// ─────────────────────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ sukses: false, pesan: "ID tidak valid" });
  }
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ sukses: false, pesan: "Tidak ditemukan" });
    res.json({ sukses: true, pesan: "Berhasil dihapus", data: item });
  } catch (err) {
    res.status(500).json({ sukses: false, pesan: err.message });
  }
});

module.exports = router;
