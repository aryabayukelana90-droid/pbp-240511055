export default function TodoStats({ todos }) {
  const total = todos.length;
  const selesai = todos.filter((t) => t.selesai).length;
  const belum = total - selesai;
  const persen = total === 0 ? 0 : Math.round((selesai / total) * 100);

  return (
    <section className="stats" aria-label="Ringkasan tugas">
      <p className="stats-belum" aria-live="polite">
        <span className="stats-angka">{belum}</span> tugas belum selesai
      </p>

      <div
        className="bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={persen}
        aria-label="Progres tugas selesai"
      >
        <div className="bar-isi" style={{ width: `${persen}%` }} />
      </div>

      <p className="stats-detail">
        {selesai} dari {total} selesai ({persen}%)
      </p>
    </section>
  );
}
