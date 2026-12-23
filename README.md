# Todo App: React + Node.js + Neon Postgres, Dockerized

```
Browser ──> frontend (React, served by nginx :80)
   │
   └──────> backend (Express API :5000) ──> Neon Postgres (cloud)
```

The browser calls the backend directly. That's why `VITE_API_URL` must be a URL
the **user's browser** can reach (localhost locally, the EC2 public IP in prod).

## Structure

```
.
├── backend/            Express API (index.js), Dockerfile, .env
├── frontend/           React (Vite) app, Dockerfile, .env
├── docker-compose.yml  Starts both
├── .gitignore
└── README.md
```

## Environment variables

`backend/.env` (secret, never commit it):
| Var | Example |
|---|---|
| `DATABASE_URL` | `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require` (copy from the Neon dashboard) |
| `PORT` | `5000` |
| `CORS_ORIGIN` | `*` locally, `http://<EC2_IP>` in prod |

`frontend/.env` (public, ends up in the browser JS):
| Var | Example |
|---|---|
| `VITE_API_URL` | `http://localhost:5000` locally, `http://<EC2_IP>:5000` in prod |

`.env.example` files are committed as templates. The real `.env` files are git-ignored.
The table is created automatically on backend startup.

## 1. Run locally without Docker

```bash
cd backend  && npm install && npm run dev     # http://localhost:5000/health
cd frontend && npm install && npm run dev     # http://localhost:5173
```

## 2. Run locally with Docker

```bash
docker compose up --build -d
docker compose logs -f backend
```
Open http://localhost. To stop: `docker compose down`.

Without compose (same thing, by hand):
```bash
docker build -t todo-backend ./backend
docker run -d -p 5000:5000 --env-file backend/.env todo-backend

docker build -t todo-frontend ./frontend
docker run -d -p 80:80 todo-frontend
```

## 3. Deploy to AWS EC2 (Ubuntu)

1. Launch an Ubuntu EC2 instance. In its **Security Group**, allow inbound:
   - 22 (SSH, your IP only), 80 (HTTP), 5000 (API)
2. SSH in and install Docker:
   ```bash
   ssh -i key.pem ubuntu@<EC2_IP>
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker ubuntu && exit   # log back in after this
   ```
3. Get the code onto the server:
   ```bash
   git clone <your-repo-url> app && cd app
   ```
4. Create the env files (they aren't in git):
   ```bash
   cp backend/.env.example backend/.env     # paste your Neon DATABASE_URL, CORS_ORIGIN=http://<EC2_IP>
   cp frontend/.env.example frontend/.env   # VITE_API_URL=http://<EC2_IP>:5000
   ```
5. Start it:
   ```bash
   docker compose up --build -d
   ```
6. Open `http://<EC2_IP>`.

**Changed `VITE_API_URL`?** You must rebuild: `docker compose up --build -d frontend`.
Vite bakes it into the JS at build time.

## API

| Method | Path | Body |
|---|---|---|
| GET | `/health` | |
| GET | `/api/todos` | |
| POST | `/api/todos` | `{ "title": "..." }` |
| PATCH | `/api/todos/:id` | toggles done |
| DELETE | `/api/todos/:id` | |

## Next steps (when you want them)
- Login with JWT (add `JWT_SECRET` to `backend/.env`)
- nginx reverse proxy so the API is served at `/api` on port 80 (closes port 5000, removes CORS)
- HTTPS with a domain + Let's Encrypt
- CI/CD: GitHub Actions to build and deploy on push
