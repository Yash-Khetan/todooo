import express from "express";
import cors from "cors";
import pg from "pg";

const { DATABASE_URL, PORT = 5000, CORS_ORIGIN = "*" } = process.env;
if (!DATABASE_URL) throw new Error("DATABASE_URL is not set");

// Neon URLs include ?sslmode=require, pg picks that up automatically.
const db = new pg.Pool({ connectionString: DATABASE_URL });

await db.query(`
  CREATE TABLE IF NOT EXISTS todos (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`);

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get("/health", async (_req, res) => {
  await db.query("SELECT 1");
  res.json({ status: "ok" });
});

app.get("/api/todos", async (_req, res) => {
  const { rows } = await db.query("SELECT * FROM todos ORDER BY id DESC");
  res.json(rows);
});

app.post("/api/todos", async (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) return res.status(400).json({ error: "title is required" });
  const { rows } = await db.query("INSERT INTO todos (title) VALUES ($1) RETURNING *", [title]);
  res.status(201).json(rows[0]);
});

app.patch("/api/todos/:id", async (req, res) => {
  const { rows } = await db.query(
    "UPDATE todos SET done = NOT done WHERE id = $1 RETURNING *",
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: "not found" });
  res.json(rows[0]);
});

app.delete("/api/todos/:id", async (req, res) => {
  await db.query("DELETE FROM todos WHERE id = $1", [req.params.id]);
  res.status(204).end();
});

// Express 5 forwards async errors here.
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
