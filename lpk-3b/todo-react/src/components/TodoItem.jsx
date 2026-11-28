const LABEL = { rendah: "Rendah", sedang: "Sedang", tinggi: "Tinggi" };

function formatTanggal(ms) {
  return new Date(ms).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

export default function TodoItem({ todo, onHapus, onToggle }) {
  const kelas = ["item", `p-${todo.prioritas || "sedang"}`];
  if (todo.selesai) kelas.push("selesai");

  return (
    <li className={kelas.join(" ")}>
      <input
        type="checkbox"
        id={`todo-${todo.id}`}
        checked={todo.selesai}
        onChange={() => onToggle(todo.id)}
      />
      <label htmlFor={`todo-${todo.id}`} className="teks">
        {todo.teks}
      </label>
      <span className="meta">
        <span className="badge">{LABEL[todo.prioritas] || "Sedang"}</span>
        {todo.dibuat && <span className="tgl">{formatTanggal(todo.dibuat)}</span>}
      </span>
      <button
        type="button"
        className="hapus"
        onClick={() => onHapus(todo.id)}
        aria-label={`Hapus tugas: ${todo.teks}`}
      >
        Hapus
      </button>
    </li>
  );
}
