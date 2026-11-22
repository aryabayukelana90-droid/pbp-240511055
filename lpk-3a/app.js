// ===== STATE =====
// Ambil data dari localStorage (jika kosong/rusak, mulai dari array kosong)
let todos = [];
try {
    todos = JSON.parse(localStorage.getItem("todos")) || [];
} catch (err) {
    todos = [];
}

// ===== DOM ELEMENTS =====
const form = document.querySelector("#form-todo");
const input = document.querySelector("#input-todo");
const list = document.querySelector("#list-todo");
const stats = document.querySelector("#stats");
const progress = document.querySelector("#progress");

// ===== FUNCTIONS =====
function simpan() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

// Mencegah teks tugas dibaca sebagai tag HTML (aman dari XSS)
function escapeHTML(teks) {
    return teks
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function render() {
    list.innerHTML = "";

    if (todos.length === 0) {
        list.innerHTML = "<li><span class='teks'>Belum ada tugas. Tambahkan!</span></li>";
        stats.textContent = "0 tugas belum selesai";
        progress.style.width = "0%";
        return;
    }

    todos.forEach((todo) => {
        const li = document.createElement("li");
        if (todo.selesai) li.classList.add("selesai");

        li.innerHTML = `
            <input type="checkbox" ${todo.selesai ? "checked" : ""} data-id="${todo.id}">
            <span class="teks">${escapeHTML(todo.teks)}</span>
            <button class="hapus" data-id="${todo.id}">Hapus</button>
        `;
        list.appendChild(li);
    });

    const belum = todos.filter(t => !t.selesai).length;
    stats.textContent = `${belum} tugas belum selesai`;
    progress.style.width = `${((todos.length - belum) / todos.length) * 100}%`;
}

function tambahTodo(teks) {
    todos.push({
        id: Date.now(),
        teks: teks.trim(),
        selesai: false
    });
    simpan();
    render();
}

function hapusTodo(id) {
    todos = todos.filter(t => t.id !== id);
    simpan();
    render();
}

function toggleSelesai(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.selesai = !todo.selesai;
        simpan();
        render();
    }
}

// ===== EVENTS =====
form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value.trim()) {
        tambahTodo(input.value);
        input.value = "";
        input.focus();
    }
});

list.addEventListener("change", (e) => {
    if (e.target.type === "checkbox") {
        toggleSelesai(Number(e.target.dataset.id));
    }
});

list.addEventListener("click", (e) => {
    if (e.target.classList.contains("hapus")) {
        hapusTodo(Number(e.target.dataset.id));
    }
});

// ===== INIT =====
render();
