// Uji otomatis seluruh endpoint CRUD terhadap server yang SEDANG BERJALAN.
//   Terminal 1:  npm run dev
//   Terminal 2:  npm run test:api
// Membutuhkan Node.js 18+ (fetch bawaan).
require("dotenv").config();

const BASE = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const ID_TIDAK_ADA = "64b7f0f0f0f0f0f0f0f0f0f0"; // ObjectId valid tetapi tidak ada di database
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

let lulus = 0;
let gagal = 0;

async function kirim(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = {};
  try {
    json = await res.json();
  } catch {
    /* body kosong */
  }
  return { status: res.status, json };
}

function cek(nama, kondisi, detail = "") {
  if (kondisi) lulus++;
  else gagal++;
  console.log(`${kondisi ? "✅" : "❌"} ${nama}${detail ? `  —  ${detail}` : ""}`);
}

(async () => {
  console.log(`\nLKP 4B — Smoke test API  ·  ${BASE}\n${"─".repeat(60)}`);

  // 0. Server & database
  let health;
  try {
    health = await kirim("GET", "/api/health");
  } catch {
    console.error(`❌ Server tidak dapat dihubungi di ${BASE}. Jalankan "npm run dev" terlebih dahulu.`);
    process.exit(1);
  }
  cek("Koneksi MongoDB terhubung", health.status === 200 && health.json.database === "terhubung",
    `database: ${health.json.database}`);

  // 1. GET semua
  const semua = await kirim("GET", "/api/items");
  cek("GET /api/items → 200 & ada field jumlah", semua.status === 200 && typeof semua.json.jumlah === "number",
    `jumlah: ${semua.json.jumlah}`);

  // 2. POST valid
  const nama = `Item Uji ${Date.now()}`;
  const buat = await kirim("POST", "/api/items", { nama, harga: 123000, kategori: "Uji Coba", stok: 7 });
  const baru = buat.json.data || {};
  cek("POST valid → 201", buat.status === 201 && buat.json.sukses === true);
  cek("_id dibuat otomatis oleh MongoDB (24 hex)", /^[0-9a-f]{24}$/.test(baru._id || ""), baru._id);
  cek("createdAt & updatedAt otomatis ditambahkan", Boolean(baru.createdAt && baru.updatedAt));
  cek("kategori otomatis lowercase", baru.kategori === "uji coba", baru.kategori);

  // 3. POST tidak valid
  const tanpaNama = await kirim("POST", "/api/items", { harga: 1000 });
  cek("POST tanpa nama → 400", tanpaNama.status === 400, tanpaNama.json.pesan);
  const hargaMinus = await kirim("POST", "/api/items", { nama: "Barang X", harga: -5 });
  cek("POST harga negatif → 400", hargaMinus.status === 400, hargaMinus.json.pesan);
  const hargaTeks = await kirim("POST", "/api/items", { nama: "Barang X", harga: "abc" });
  cek("POST harga bukan angka → 400", hargaTeks.status === 400, hargaTeks.json.pesan);

  // 4. GET by id
  const satu = await kirim("GET", `/api/items/${baru._id}`);
  cek("GET by id → 200", satu.status === 200 && satu.json.data && satu.json.data.nama === nama);
  const idRusak = await kirim("GET", "/api/items/bukan-id");
  cek("GET ID tidak valid → 400", idRusak.status === 400, idRusak.json.pesan);
  const tdkAda = await kirim("GET", `/api/items/${ID_TIDAK_ADA}`);
  cek("GET ID valid tapi tidak ada → 404", tdkAda.status === 404, tdkAda.json.pesan);

  // 5. Filter & pencarian
  const cari = await kirim("GET", `/api/items?cari=${encodeURIComponent(nama)}`);
  cek("GET ?cari= menemukan item uji", cari.status === 200 && cari.json.jumlah >= 1);
  const kat = await kirim("GET", "/api/items?kategori=uji%20coba");
  cek("GET ?kategori= memfilter data", kat.status === 200 && kat.json.data.every((i) => i.kategori === "uji coba"));

  // 6. PUT
  await tunggu(50);
  const ubah = await kirim("PUT", `/api/items/${baru._id}`, { harga: 150000 });
  cek("PUT valid → 200 & harga berubah", ubah.status === 200 && ubah.json.data.harga === 150000);
  cek("updatedAt diperbarui otomatis",
    ubah.json.data && new Date(ubah.json.data.updatedAt) > new Date(baru.updatedAt));
  const ubahRusak = await kirim("PUT", `/api/items/${baru._id}`, { harga: -1 });
  cek("PUT harga negatif → 400 (runValidators aktif)", ubahRusak.status === 400, ubahRusak.json.pesan);
  const ubahKosong = await kirim("PUT", `/api/items/${baru._id}`, {});
  cek("PUT tanpa data → 400", ubahKosong.status === 400);
  const ubahTdkAda = await kirim("PUT", `/api/items/${ID_TIDAK_ADA}`, { harga: 1 });
  cek("PUT ID tidak ada → 404", ubahTdkAda.status === 404);

  // 7. DELETE
  const hapus = await kirim("DELETE", `/api/items/${baru._id}`);
  cek("DELETE → 200", hapus.status === 200 && hapus.json.sukses === true);
  const hapusLagi = await kirim("DELETE", `/api/items/${baru._id}`);
  cek("DELETE kedua kali → 404", hapusLagi.status === 404);
  const setelah = await kirim("GET", `/api/items/${baru._id}`);
  cek("Data benar-benar hilang dari database → 404", setelah.status === 404);

  // 8. Endpoint tak dikenal
  const nf = await kirim("GET", "/api/tidak-ada");
  cek("Endpoint tidak dikenal → 404 JSON", nf.status === 404 && nf.json.sukses === false);

  console.log(`${"─".repeat(60)}\nHasil: ${lulus} lulus, ${gagal} gagal`);
  console.log("Catatan: uji persistensi (restart server lalu GET lagi) dilakukan manual — lihat README.\n");
  process.exit(gagal === 0 ? 0 : 1);
})();
