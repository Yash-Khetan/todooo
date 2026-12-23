import { useEffect, useState } from "react";

// Baked in at BUILD time by Vite (not runtime). Rebuild after changing it.
const API = import.meta.env.VITE_API_URL;

async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.status === 204 ? null : res.json();
}

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const run = (fn) => fn().then(() => setError("")).catch((e) => setError(e.message));
  const load = () => run(async () => setTodos(await api("/api/todos")));

  useEffect(() => { load(); }, []);

  const add = (e) => {
    e.preventDefault();
    run(async () => {
      await api("/api/todos", { method: "POST", body: JSON.stringify({ title }) });
      setTitle("");
      await load();
    });
  };
  const toggle = (id) => run(async () => { await api(`/api/todos/${id}`, { method: "PATCH" }); await load(); });
  const remove = (id) => run(async () => { await api(`/api/todos/${id}`, { method: "DELETE" }); await load(); });

  return (
    <main style={{ maxWidth: 480, margin: "40px auto", fontFamily: "system-ui, sans-serif" }}>
      <h1>Todos</h1>
      <form onSubmit={add} style={{ display: "flex", gap: 8 }}>
        <label htmlFor="title" hidden>New todo</label>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?" required style={{ flex: 1, padding: 8 }} />
        <button>Add</button>
      </form>
      {error && <p role="alert" style={{ color: "crimson" }}>Error: {error}</p>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {todos.map((t) => (
          <li key={t.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 0" }}>
            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} aria-label={`Toggle ${t.title}`} />
            <span style={{ flex: 1, textDecoration: t.done ? "line-through" : "none" }}>{t.title}</span>
            <button onClick={() => remove(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
