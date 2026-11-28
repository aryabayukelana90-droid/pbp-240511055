/**
 * Smoke test otomatis LKP 4A - menjalankan server sementara lalu menguji semua endpoint.
 * Jalankan: npm test
 * Arya Bayu Kelana - 240511055 - TI24D
 */
const app = require("../server");

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  let lulus = 0, total = 0;

  const uji = async (nama, method, url, body, statusHarapan, cek) => {
    total++;
    const opt = { method, headers: { "Content-Type": "application/json" } };
    if (body !== undefined) opt.body = typeof body === "string" ? body : JSON.stringify(body);
    const res = await fetch(base + url, opt);
    const data = await res.json();
    const ok = res.status === statusHarapan && (!cek || cek(data));
    if (ok) lulus++;
    console.log(`${ok ? "✔ LULUS" : "✘ GAGAL"}  [${res.status}] ${method.padEnd(6)} ${url.padEnd(24)} ${nama}`);
    if (!ok) console.log("         respons:", JSON.stringify(data));
  };

  console.log("\n=== Pengujian LKP 4A | Arya Bayu Kelana | 240511055 | TI24D ===\n");
  await uji("GET semua", "GET", "/api/items", undefined, 200, d => d.sukses && d.data.length === 2);
  await uji("GET by id", "GET", "/api/items/1", undefined, 200, d => d.data.nama === "Laptop");
  await uji("POST item baru", "POST", "/api/items", { nama: "Keyboard", harga: 300000 }, 201, d => d.data.id === 3);
  await uji("PUT ubah harga", "PUT", "/api/items/1", { harga: 7500000 }, 200, d => d.data.harga === 7500000);
  await uji("DELETE item 2", "DELETE", "/api/items/2", undefined, 200, d => d.sukses);

  await uji("GET id tidak ada -> 404", "GET", "/api/items/999", undefined, 404, d => !d.sukses);
  await uji("PUT id tidak ada -> 404", "PUT", "/api/items/999", { harga: 1 }, 404);
  await uji("DELETE id tidak ada -> 404", "DELETE", "/api/items/999", undefined, 404);
  await uji("POST tanpa harga -> 400", "POST", "/api/items", { nama: "X" }, 400);
  await uji("POST harga bukan angka -> 400", "POST", "/api/items", { nama: "X", harga: "abc" }, 400);
  await uji("PUT body kosong -> 400", "PUT", "/api/items/1", {}, 400);
  await uji("POST JSON rusak -> 400", "POST", "/api/items", "{rusak", 400);
  await uji("Route asing -> 404", "GET", "/tidak-ada", undefined, 404);
  await uji("Filter ?q=key", "GET", "/api/items?q=key", undefined, 200, d => d.jumlah === 1);
  await uji("Urut harga desc", "GET", "/api/items?urut=harga&arah=desc", undefined, 200, d => d.data[0].harga >= d.data[1].harga);

  console.log(`\nHasil: ${lulus}/${total} pengujian lulus\n`);
  server.close();
  process.exit(lulus === total ? 0 : 1);
});
