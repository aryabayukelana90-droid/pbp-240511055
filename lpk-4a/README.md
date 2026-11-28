# LKP 4A — RESTful API Sederhana dengan Express.js

| | |
|---|---|
| **Nama** | Arya Bayu Kelana |
| **NIM** | 240511055 |
| **Kelas** | TI24D |
| **Program Studi** | S1 Teknik Informatika — Universitas Muhammadiyah Cirebon |
| **Mata Kuliah** | Pemrograman Berbasis Platform |
| **Pertemuan** | 6 — Back-End dengan Express.js |

REST API dengan operasi CRUD (Create, Read, Update, Delete) yang menyimpan data pada **array in-memory**
(data hilang saat server di-restart). Dilengkapi dashboard web dan API tester bawaan.

## Cara Menjalankan

```bash
npm install          # pasang express & nodemon
npm run dev          # mode pengembangan (nodemon), atau: npm start
npm test             # smoke test otomatis 15 skenario
```

Server berjalan di **http://localhost:3000**
- Buka di **browser** → dashboard (profil, tabel CRUD, API tester)
- Akses lewat **Postman/curl** → respons JSON

## Struktur Proyek

```
lpk-4a/
├── server.js                 # server Express + seluruh endpoint
├── package.json              # script start & dev
├── public/
│   ├── index.html            # dashboard + API tester
│   └── foto.jpg
├── postman/
│   └── LKP-4A.postman_collection.json   # import ke Postman
├── test/smoke.js             # pengujian otomatis
├── screenshots/              # 5 screenshot Postman
└── README.md
```

## Dokumentasi Endpoint

Format respons: `{ "sukses": true|false, "data": ..., "pesan": "..." }`

| Method | Endpoint | Fungsi | Status sukses |
|---|---|---|---|
| GET | `/api/items` | Ambil semua data | 200 |
| GET | `/api/items/:id` | Ambil 1 data | 200 |
| POST | `/api/items` | Tambah data | 201 |
| PUT | `/api/items/:id` | Ubah data (parsial) | 200 |
| DELETE | `/api/items/:id` | Hapus data | 200 |
| GET | `/api/identitas` | Identitas pembuat *(tambahan)* | 200 |

### Query opsional pada `GET /api/items` *(tambahan)*

| Parameter | Contoh | Keterangan |
|---|---|---|
| `q` | `?q=lap` | cari nama (tidak peka huruf besar/kecil) |
| `min`, `max` | `?min=100000&max=9000000` | rentang harga |
| `urut` | `?urut=harga` / `?urut=nama` | urutkan |
| `arah` | `?urut=harga&arah=desc` | arah urutan |

### Contoh Request & Response

**GET `/api/items`**
```json
{ "sukses": true, "jumlah": 2, "data": [
  { "id": 1, "nama": "Laptop", "harga": 8000000 },
  { "id": 2, "nama": "Mouse",  "harga": 150000 } ] }
```

**POST `/api/items`** — `Content-Type: application/json`
```json
{ "nama": "Keyboard", "harga": 300000 }
```
→ `201 Created`
```json
{ "sukses": true, "data": { "id": 3, "nama": "Keyboard", "harga": 300000 } }
```

**PUT `/api/items/1`**
```json
{ "harga": 7500000 }
```
→ `200 OK` `{ "sukses": true, "data": { "id": 1, "nama": "Laptop", "harga": 7500000 } }`

**DELETE `/api/items/2`** → `200 OK` `{ "sukses": true, "pesan": "Item berhasil dihapus" }`

### Validasi & Status Code

| Kondisi | Status | Pesan |
|---|---|---|
| Item dengan `id` tidak ada (GET/PUT/DELETE) | **404** | Item tidak ditemukan |
| POST tanpa `nama` atau `harga` | **400** | nama dan harga wajib diisi |
| `nama` bukan teks / kosong | **400** | nama harus berupa teks yang tidak kosong |
| `harga` bukan angka atau negatif | **400** | harga harus berupa angka >= 0 |
| PUT tanpa field apa pun | **400** | kirim minimal salah satu field |
| Body bukan JSON valid | **400** | Body bukan JSON yang valid |
| Route tidak dikenal | **404** | Route ... tidak ditemukan |
| Error tak terduga | **500** | Terjadi kesalahan pada server |

## Pengujian Postman

Seluruh request diuji dengan Postman pada `http://localhost:3000` secara berurutan (a → e).

| No | Request | Status | Screenshot |
|---|---|---|---|
| 1 | GET `/api/items` | 200 OK | ![GET semua](screenshots/01-get-semua.png) |
| 2 | GET `/api/items/1` | 200 OK | ![GET by id](screenshots/02-get-by-id.png) |
| 3 | POST `/api/items` | 201 Created | ![POST](screenshots/03-post.png) |
| 4 | PUT `/api/items/1` | 200 OK | ![PUT](screenshots/04-put.png) |
| 5 | DELETE `/api/items/2` | 200 OK | ![DELETE](screenshots/05-delete.png) |

Koleksi Postman siap impor tersedia di `postman/LKP-4A.postman_collection.json`.

## Modifikasi / Fitur Tambahan (di luar modul)

- Identitas pembuat di banner server, endpoint `/`, `/api/identitas`, dan header `X-Developer`
- Dashboard web bertema maroon + API tester bawaan (browser → dashboard, Postman → JSON)
- Validasi lebih ketat (tipe & nilai `harga`, `nama` kosong, JSON rusak)
- Handler 404 untuk route asing dan error handler (400/500)
- Logger request (method, URL, status, durasi)
- Filter, pencarian, dan pengurutan pada GET semua
- Smoke test otomatis & koleksi Postman siap impor

## Commit

```bash
git add lpk-4a/
git commit -m "LKP 4A: REST API Express dengan CRUD in-memory"
git push
```
