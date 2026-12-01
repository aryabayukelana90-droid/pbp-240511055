// Mengisi koleksi Item dengan data contoh.
//   npm run seed          → isi hanya jika koleksi masih kosong
//   npm run seed:reset    → hapus semua data lalu isi ulang
require("dotenv").config();
const mongoose = require("mongoose");
const Item = require("../models/Item");

const contoh = [
  { nama: "Laptop", harga: 8000000, kategori: "elektronik", stok: 5 },
  { nama: "Mouse", harga: 150000, kategori: "elektronik", stok: 40 },
  { nama: "Keyboard", harga: 300000, kategori: "elektronik", stok: 25 },
  { nama: "Flashdisk 64GB", harga: 85000, kategori: "elektronik", stok: 30 },
  { nama: "Buku Catatan", harga: 25000, kategori: "alat tulis", stok: 120 },
  { nama: "Pulpen Gel", harga: 5000, kategori: "alat tulis", stok: 300 },
  { nama: "Tas Ransel", harga: 175000, kategori: "aksesoris", stok: 15 },
];

(async () => {
  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI belum diatur di .env");
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    const reset = process.argv.includes("--reset");

    if (reset) {
      const { deletedCount } = await Item.deleteMany({});
      console.log(`🗑️  ${deletedCount} data lama dihapus`);
    } else if ((await Item.countDocuments()) > 0) {
      console.log("ℹ️  Koleksi sudah berisi data — seed dilewati (pakai --reset untuk mengisi ulang).");
      return;
    }

    const hasil = await Item.insertMany(contoh);
    console.log(`✅ ${hasil.length} data contoh berhasil ditambahkan ke koleksi "items"`);
  } catch (err) {
    console.error("❌ Seed gagal:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
})();
