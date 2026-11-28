# To-Do List React (LKP 3B)

**Mata kuliah:** Pemrograman Berbasis Platform
**Praktikum:** LKP 3B, Pertemuan 5: React Fundamentals
**Judul:** Konversi To-Do List ke React

| | |
|---|---|
| Nama | Arya Bayu Kelana |
| NIM | 240511055 |
| Kelas | TI24D |
| Program Studi | S1 Teknik Informatika, Universitas Muhammadiyah Cirebon |

## Cara menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:5173

Build produksi: `npm run build` lalu `npm run preview`.

## Struktur komponen

```text
src/
├── App.jsx                  state global (todos, filter), load/simpan localStorage
├── App.css
├── main.jsx
├── data/identitas.js        data identitas mahasiswa
├── assets/foto-arya.jpg     foto profil di kartu identitas
└── components/
    ├── ProfilCard.jsx       kartu identitas
    ├── TodoForm.jsx         form tambah tugas (state lokal: teks, prioritas)
    ├── TodoStats.jsx        jumlah tugas belum selesai + progres
    ├── TodoFilter.jsx       filter Semua / Belum selesai / Selesai + hapus yang selesai
    ├── TodoList.jsx         daftar tugas + pesan kosong
    └── TodoItem.jsx         satu tugas (checkbox, prioritas, tanggal, hapus)
```

## Pemetaan ke rubrik penilaian

| Kriteria | Bobot | Pemenuhan |
|---|---|---|
| Struktur komponen | 25 | 6 komponen terpisah di `src/components/` (minimal 4) |
| Penggunaan props | 20 | `App` mengirim `todos`, `filter`, `onTambah`, `onHapus`, `onToggle`, `onUbah`, `onHapusSelesai` ke child; `TodoList` meneruskan ke `TodoItem` |
| useState | 20 | Lokal: `teks`, `prioritas` di `TodoForm`. Global: `todos`, `filter`, `dimuat` di `App` |
| useEffect + localStorage | 20 | Effect 1 memuat data saat mount, effect 2 menyimpan saat `todos` berubah, data bertahan setelah refresh |
| UI dan kualitas kode | 15 | Responsif, fokus keyboard terlihat, tanpa console error, build berhasil |

## Tambahan di luar modul

- Kartu identitas mahasiswa lengkap dengan foto (nama, NIM, kelas) dengan data terpusat di `src/data/identitas.js`
- Prioritas tugas (Rendah, Sedang, Tinggi) dan tanggal dibuat
- Filter tugas dan tombol "Hapus yang selesai"
- Progress bar tugas selesai
- Tampilan responsif untuk HP dan dukungan `prefers-reduced-motion`
