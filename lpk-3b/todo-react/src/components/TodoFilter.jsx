const TAB = [
  { id: "semua", label: "Semua" },
  { id: "aktif", label: "Belum selesai" },
  { id: "selesai", label: "Selesai" },
];

export default function TodoFilter({ filter, onUbah, todos, onHapusSelesai }) {
  const jumlah = {
    semua: todos.length,
    aktif: todos.filter((t) => !t.selesai).length,
    selesai: todos.filter((t) => t.selesai).length,
  };

  return (
    <div className="filter">
      <div className="tab" role="group" aria-label="Filter tugas">
        {TAB.map((t) => (
          <button
            key={t.id}
            type="button"
            className={filter === t.id ? "tab-btn aktif" : "tab-btn"}
            aria-pressed={filter === t.id}
            onClick={() => onUbah(t.id)}
          >
            {t.label}
            <span className="tab-jumlah">{jumlah[t.id]}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="bersihkan"
        onClick={onHapusSelesai}
        disabled={jumlah.selesai === 0}
      >
        Hapus yang selesai
      </button>
    </div>
  );
}
