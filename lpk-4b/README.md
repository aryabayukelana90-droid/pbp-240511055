# 📦 Inventaris Item API — LKP 4B

**Integrasi API dengan MongoDB Atlas** · Express.js + Mongoose + MongoDB Atlas

| | |
|---|---|
| **Nama** | Arya Bayu Kelana |
| **NIM** | 240511055 |
| **Kelas** | TI24D |
| **Program Studi** | S1 Teknik Informatika, Fakultas Teknik |
| **Kampus** | Universitas Muhammadiyah Cirebon |
| **Mata Kuliah** | Pemrograman Berbasis Platform |
| **Praktikum** | Pertemuan 7 — Integrasi Database (MongoDB) · LKP 4B |

---

## ✨ Ringkasan

Project ini adalah pengembangan **LKP 4A** (REST API dengan array in-memory) menjadi API yang menyimpan data **permanen di MongoDB Atlas** menggunakan **Mongoose**. Semua ketentuan LKP 4B dipenuhi, ditambah beberapa pengembangan:

| Ketentuan modul | Status | Keterangan |
|---|:---:|---|
| Koneksi ke MongoDB Atlas lewat `.env` | ✅ | Server baru berjalan **setelah** koneksi berhasil; gagal → pesan jelas + `exit(1)` |
| Schema & Model dengan validasi | ✅ | `models/Item.js` — `required`, `min`, `default`, `timestamps` |
| CRUD lengkap & persisten | ✅ | GET all, GET by id, POST, PUT, DELETE |
| Error handling (`try-catch`, status code tepat) | ✅ | 200 / 201 / 400 / 404 / 500 |
| `.env` tidak di-commit | ✅ | Ada di `.gitignore`; disediakan `.env.example` |
| Dokumentasi & screenshot | ✅ | README ini + folder `docs/screenshots/` |

**Pengembangan tambahan (modifikasi):**

- 🎨 **Dashboard web** di `http://localhost:3000` — tambah / edit / hapus / cari / filter item, lengkap dengan panel *respons API terakhir* (bukti status code).
- 🧩 Field tambahan **`stok`** (bilangan bulat ≥ 0) dan normalisasi `kategori` (huruf kecil, tanpa spasi berlebih).
- 🔎 Query pada `GET /api/items`: `?kategori=`, `?cari=`, `?urut=`.
- 🛡️ **Whitelist field** pada POST/PUT (mencegah *mass-assignment*, mis. client mengirim `_id`) dan validasi format ObjectId (`400 ID tidak valid`).
- ❤️ `GET /api/health` (status koneksi database) dan `GET /api` (info API + identitas).
- 🧪 Script **smoke test otomatis** (`npm run test:api`), **seed data** (`npm run seed`), dan **koleksi Postman** siap impor.

---

## 🗂️ Struktur Project

```text
lpk-4b/
├── .env                      ← dibuat sendiri dari .env.example (TIDAK di-commit)
├── .env.example
├── .gitignore
├── package.json
├── server.js                 ← entry point: koneksi Mongoose + Express
├── identitas.js              ← identitas mahasiswa & metadata proyek
├── models/
│   └── Item.js               ← schema & model Mongoose
├── routes/
│   └── items.js              ← endpoint CRUD
├── utils/
│   └── helpers.js            ← pick, isValidId, formatError, dll.
├── public/
│   └── index.html            ← dashboard web
├── scripts/
│   ├── seed.js               ← isi data contoh
│   └── smoke-test.js         ← uji otomatis semua endpoint
├── postman/
│   └── LKP4B_Inventaris_Item.postman_collection.json
└── docs/
    └── screenshots/          ← letakkan screenshot di sini
```

---

## 🚀 Cara Menjalankan

### 1. Setup MongoDB Atlas

1. Daftar di <https://www.mongodb.com/cloud/atlas>.
2. Buat cluster **Free Tier (M0)**.
3. **Database Access** → buat *database user* & password.
4. **Network Access** → *Add IP Address* → `0.0.0.0/0` (hanya untuk development).
5. **Connect → Drivers** → salin *connection string* dan tambahkan nama database `pbp_db`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pbp_db`

> Jika password mengandung karakter khusus (`@ : / ? # %`), lakukan *URL-encode* dulu (mis. `@` → `%40`).

### 2. Install & konfigurasi

```bash
cd lpk-4b
npm install
cp .env.example .env      # Windows (CMD): copy .env.example .env
```

Buka `.env`, isi `MONGODB_URI` dengan connection string Atlas Anda.

### 3. Jalankan

```bash
npm run dev               # mode development (nodemon)
# atau
npm start
```

Jika berhasil, terminal menampilkan:

```text
✅ MongoDB terhubung
──────────────────────────────────────────────────────────
  Inventaris Item API · LKP 4B
  Arya Bayu Kelana · NIM 240511055 · TI24D
  Universitas Muhammadiyah Cirebon
──────────────────────────────────────────────────────────
🚀 Server : http://localhost:3000
🧪 API    : http://localhost:3000/api/items
```

Opsional — isi data contoh: `npm run seed` (atau `npm run seed:reset` untuk mengisi ulang dari nol).

---

## 📚 Dokumentasi Endpoint

Base URL: `http://localhost:3000`

| Method | Endpoint | Fungsi | Status |
|---|---|---|---|
| GET | `/api/items` | Ambil semua item | 200 |
| GET | `/api/items/:id` | Ambil satu item | 200 · 400 · 404 |
| POST | `/api/items` | Tambah item | 201 · 400 |
| PUT | `/api/items/:id` | Ubah item | 200 · 400 · 404 |
| DELETE | `/api/items/:id` | Hapus item | 200 · 400 · 404 |
| GET | `/api/health` | Status koneksi database | 200 · 503 |
| GET | `/api` | Info API & identitas | 200 |

**Query pada `GET /api/items`:** `kategori` (mis. `elektronik`), `cari` (potongan nama, tidak peka huruf besar/kecil), `urut` (`terbaru` · `terlama` · `termurah` · `termahal` · `nama`).
Contoh: `/api/items?kategori=elektronik&urut=termurah`

### Model `Item`

| Field | Tipe | Aturan |
|---|---|---|
| `nama` | String | wajib, 2–100 karakter, di-*trim* |
| `harga` | Number | wajib, `min: 0` |
| `kategori` | String | default `"umum"`, otomatis huruf kecil |
| `stok` | Number | default `0`, bilangan bulat, `min: 0` |
| `_id` | ObjectId | dibuat otomatis oleh MongoDB |
| `createdAt`, `updatedAt` | Date | dibuat otomatis (`timestamps: true`) |

### Contoh request & response

**POST** `/api/items` → **201 Created**

```json
// Request body
{ "nama": "Keyboard Mekanik", "harga": 300000, "kategori": "Elektronik", "stok": 10 }

// Response
{
  "sukses": true,
  "data": {
    "_id": "6650f1c2a1b2c3d4e5f6a7b8",
    "nama": "Keyboard Mekanik",
    "harga": 300000,
    "kategori": "elektronik",
    "stok": 10,
    "createdAt": "2026-11-29T05:10:00.000Z",
    "updatedAt": "2026-11-29T05:10:00.000Z",
    "__v": 0
  }
}
```

**PUT** `/api/items/:id` dengan body `{ "harga": 7500000 }` → **200 OK** (hanya field yang dikirim yang berubah; `updatedAt` ikut diperbarui).

**Contoh respons error**

| Kasus | Status | Respons |
|---|:---:|---|
| POST tanpa `nama` | 400 | `{ "sukses": false, "pesan": "Nama wajib diisi" }` |
| `harga` negatif | 400 | `{ "sukses": false, "pesan": "Harga tidak boleh negatif" }` |
| ID bukan ObjectId | 400 | `{ "sukses": false, "pesan": "ID tidak valid" }` |
| ID valid, data tidak ada | 404 | `{ "sukses": false, "pesan": "Tidak ditemukan" }` |
| JSON body rusak | 400 | `{ "sukses": false, "pesan": "Format JSON tidak valid" }` |

---

## 🧪 Pengujian

### A. Otomatis (smoke test)

Dengan server berjalan di terminal 1, jalankan di terminal 2:

```bash
npm run test:api
```

Script menguji koneksi, 5 operasi CRUD, validasi (400), data tidak ada (404), `_id` otomatis, `createdAt`/`updatedAt`, dan filter.

### B. Manual dengan Postman (5 screenshot wajib)

1. Impor `postman/LKP4B_Inventaris_Item.postman_collection.json`.
2. Jalankan folder **A** secara berurutan (variabel `{{itemId}}` terisi otomatis).
3. Ambil screenshot tiap request lalu simpan dengan nama berikut.

### C. Uji persistensi (poin utama LKP 4B)

1. Tambahkan data lewat POST.
2. Hentikan server (`Ctrl + C`) lalu jalankan lagi (`npm run dev`).
3. `GET /api/items` → data **tetap ada**. ✅

---

## 📸 Bukti Pengujian

| # | Bukti | Berkas |
|---|---|---|
| 1 | GET semua item | `docs/screenshots/01-get-all.png` |
| 2 | POST tambah item (201) | `docs/screenshots/02-post.png` |
| 3 | GET item by id | `docs/screenshots/03-get-by-id.png` |
| 4 | PUT ubah item | `docs/screenshots/04-put.png` |
| 5 | DELETE hapus item | `docs/screenshots/05-delete.png` |
| 6 | Error: POST tanpa nama (400) | `docs/screenshots/06-error-post-tanpa-nama-400.png` |
| 7 | Error: GET ID tidak valid (400) | `docs/screenshots/07-error-id-tidak-valid-400.png` |
| 8 | Error: GET ID valid tapi tidak ada (404) | `docs/screenshots/08-error-id-tidak-ada-404.png` |
| 9 | Dashboard web terhubung ke MongoDB Atlas | `docs/screenshots/09-dashboard-web.png` |

![GET all](docs/screenshots/01-get-all.png)
![POST](docs/screenshots/02-post.png)
![GET by id](docs/screenshots/03-get-by-id.png)
![PUT](docs/screenshots/04-put.png)
![DELETE](docs/screenshots/05-delete.png)
![POST tanpa nama (400)](docs/screenshots/06-error-post-tanpa-nama-400.png)
![GET ID tidak valid (400)](docs/screenshots/07-error-id-tidak-valid-400.png)
![GET ID tidak ada (404)](docs/screenshots/08-error-id-tidak-ada-404.png)
![Dashboard web](docs/screenshots/09-dashboard-web.png)

---

## 📤 Commit ke GitHub

```bash
git add lpk-4b/
git status                 # pastikan .env TIDAK ikut
git commit -m "LKP 4B: REST API Express + MongoDB Atlas (Arya Bayu Kelana - 240511055 - TI24D)"
git push
```

---

## 🛠️ Troubleshooting

| Masalah | Solusi |
|---|---|
| `Gagal koneksi MongoDB: ... ENOTFOUND` | Cek `MONGODB_URI` — nama cluster salah atau tidak ada internet. |
| `bad auth : Authentication failed` | User/password salah di `.env`; encode karakter khusus pada password. |
| `Server selection timed out` | Whitelist IP belum diatur — tambahkan `0.0.0.0/0` di **Network Access** Atlas. |
| `MONGODB_URI belum diatur` | File `.env` belum dibuat (`cp .env.example .env`). |
| Port 3000 sudah dipakai | Ubah `PORT` di `.env`. |

---

## 🔒 Catatan Keamanan

- `.env` berisi kredensial database → **jangan** di-commit atau dibagikan.
- `0.0.0.0/0` di Atlas hanya untuk keperluan belajar; untuk produksi batasi ke IP tertentu.

---

<sub>Dikerjakan oleh **Arya Bayu Kelana** · NIM 240511055 · TI24D · Teknik Informatika · Universitas Muhammadiyah Cirebon</sub>
