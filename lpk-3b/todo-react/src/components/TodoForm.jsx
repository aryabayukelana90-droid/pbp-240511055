import { useState } from "react";

const PILIHAN = [
  { nilai: "rendah", label: "Rendah" },
  { nilai: "sedang", label: "Sedang" },
  { nilai: "tinggi", label: "Tinggi" },
];

export default function TodoForm({ onTambah }) {
  // State lokal: hanya dipakai form ini.
  const [teks, setTeks] = useState("");
  const [prioritas, setPrioritas] = useState("sedang");

  const submit = (e) => {
    e.preventDefault();
    if (teks.trim()) {
      onTambah(teks.trim(), prioritas);
      setTeks("");
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <div className="form-baris">
        <label htmlFor="tugas-baru" className="sr-only">
          Tugas baru
        </label>
        <input
          id="tugas-baru"
          type="text"
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tulis tugas baru..."
          autoComplete="off"
        />
        <button type="submit" disabled={!teks.trim()}>
          Tambah
        </button>
      </div>

      <fieldset className="prioritas">
        <legend>Prioritas</legend>
        {PILIHAN.map((p) => (
          <label key={p.nilai} className={`pilih pilih-${p.nilai}`}>
            <input
              type="radio"
              name="prioritas"
              value={p.nilai}
              checked={prioritas === p.nilai}
              onChange={() => setPrioritas(p.nilai)}
            />
            <span>{p.label}</span>
          </label>
        ))}
      </fieldset>
    </form>
  );
}
