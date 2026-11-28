import { useState, useEffect } from "react";
import ProfilCard from "./components/ProfilCard";
import TodoForm from "./components/TodoForm";
import TodoStats from "./components/TodoStats";
import TodoFilter from "./components/TodoFilter";
import TodoList from "./components/TodoList";
import "./App.css";

const KUNCI_STORAGE = "todos";

// Membaca localStorage dengan aman: data rusak atau bukan array diabaikan.
function bacaTersimpan() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI_STORAGE));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default function App() {
  // State global: dimiliki App, dibagikan ke child lewat props.
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("semua");
  const [dimuat, setDimuat] = useState(false);

  // Load dari localStorage saat mount (sesuai Langkah 3 modul).
  // Sinkronisasi dengan sistem eksternal (localStorage), jadi setState di sini disengaja.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodos(bacaTersimpan());
    setDimuat(true);
  }, []);

  // Simpan ke localStorage saat todos berubah.
  // Dilewati sebelum data selesai dimuat agar data lama tidak tertimpa array kosong
  // (penting karena React StrictMode menjalankan effect dua kali saat development).
  useEffect(() => {
    if (!dimuat) return;
    localStorage.setItem(KUNCI_STORAGE, JSON.stringify(todos));
  }, [todos, dimuat]);

  const tambah = (teks, prioritas) => {
    setTodos([
      ...todos,
      { id: Date.now(), teks, prioritas, selesai: false, dibuat: Date.now() },
    ]);
  };

  const hapus = (id) => {
    setTodos(todos.filter((t) => t.id !== id));
  };

  const toggle = (id) => {
    setTodos(
      todos.map((t) => (t.id === id ? { ...t, selesai: !t.selesai } : t)),
    );
  };

  const hapusSelesai = () => {
    setTodos(todos.filter((t) => !t.selesai));
  };

  const tampil = todos.filter((t) => {
    if (filter === "aktif") return !t.selesai;
    if (filter === "selesai") return t.selesai;
    return true;
  });

  return (
    <div className="app">
      <aside className="sisi">
        <ProfilCard />
        <TodoStats todos={todos} />
      </aside>

      <main className="utama">
        <header className="kepala">
          <h1>To-Do List React</h1>
          <p>Catat tugas kuliah, centang kalau sudah selesai. Data tetap ada setelah halaman di-refresh.</p>
        </header>

        <TodoForm onTambah={tambah} />

        <TodoFilter
          filter={filter}
          onUbah={setFilter}
          todos={todos}
          onHapusSelesai={hapusSelesai}
        />

        <TodoList
          todos={tampil}
          filter={filter}
          onHapus={hapus}
          onToggle={toggle}
        />
      </main>
    </div>
  );
}
