import TodoItem from "./TodoItem";

const PESAN_KOSONG = {
  semua: "Belum ada tugas. Tulis tugas pertamamu di kolom atas.",
  aktif: "Tidak ada tugas yang tersisa. Semua sudah selesai.",
  selesai: "Belum ada tugas yang selesai. Centang tugas untuk memindahkannya ke sini.",
};

export default function TodoList({ todos, filter, onHapus, onToggle }) {
  if (todos.length === 0) {
    return <p className="kosong">{PESAN_KOSONG[filter]}</p>;
  }

  return (
    <ul className="list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onHapus={onHapus}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}
