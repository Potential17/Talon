<div align="center">

# ⚡ TaskFlow

**A full-stack task management platform with an Express 5 REST API, OpenAPI docs, rate limiting, and a dark-mode Ant Design Kanban dashboard.**

[![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?style=flat-square&logo=node.js&logoColor=white)](./backend)
[![React](https://img.shields.io/badge/React-19%20%2B%20Vite%208-61DAFB?style=flat-square&logo=react&logoColor=black)](./frontend)
[![Ant Design](https://img.shields.io/badge/UI-Ant%20Design%206-0170FE?style=flat-square&logo=antdesign&logoColor=white)](./frontend)
[![Swagger](https://img.shields.io/badge/API%20Docs-OpenAPI%203.0-85EA2D?style=flat-square&logo=swagger&logoColor=black)](http://localhost:5000/api-docs)

</div>

---

## ✨ Highlights

| Layer | Capabilities |
| :--- | :--- |
| **Backend API** | Full CRUD (`GET`, `POST`, `PUT`, `DELETE`), 3-stage workflow (`pending`, `in_progress`, `completed`), category tags (`work`, `personal`, `bug`, `feature`, `epic`), filtering (`status`, `priority`, `tag`, `search`), live stats (`/stats`), bulk clear completed |
| **Hardening** | IP rate limiting (`100 req / 15m` global, `30 req / 15m` writes), `10kb` JSON body limit, strict ID/type/tag validation, JSON 404/500 handlers |
| **API Docs** | Interactive Swagger UI at `/api-docs` generated from `@openapi` JSDoc specs |
| **Frontend UI** | Dark-mode workspace, customizable accent **Color Palette Picker** (presets + custom hex persisted in `localStorage`), drag-and-drop **Kanban Board** & **Table** views, KPI stats cards, color-coded tags, due dates with overdue alerts, debounced search |

---

## 🏗️ Architecture

```
NewProject/
├── backend/
│   ├── config/
│   │   ├── db.js              # MySQL2 pool config (prepared for DB phase)
│   │   ├── rateLimiter.js     # Global & write-route rate limiters
│   │   └── swagger.js         # OpenAPI 3.0 specification
│   ├── controllers/
│   │   └── taskController.js  # Validation, business logic & in-memory store
│   ├── models/
│   │   └── taskModel.js       # Data layer placeholder
│   ├── routes/
│   │   └── taskRoutes.js      # Express routes + Swagger JSDoc annotations
│   ├── .env.example           # Environment template
│   └── server.js              # App bootstrap, middleware, CORS & error handlers
└── frontend/
    ├── index.html             # Inter font & root mount
    └── src/
        ├── components/        # Reusable UI (Navbar, KanbanBoard, TaskTable, StatsCards, FilterBar, CreateTaskCard, EditTaskModal)
        ├── constants/         # Shared configs, colors, tags & presets
        ├── hooks/             # Custom hooks (useTasks, useDebounce)
        ├── utils/             # Date & color helpers
        ├── App.jsx            # Root dark-mode layout & dynamic theme orchestrator
        └── main.jsx           # React entry point
```

---

## 🚀 Quick Start

### 1. Backend (`http://localhost:5000`)

```bash
cd backend
npm install
cp .env.example .env   # Adjust PORT if needed
npm run dev            # Development (nodemon) | npm start (production)
```

### 2. Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

> **Swagger UI:** Open [`http://localhost:5000/api-docs`](http://localhost:5000/api-docs) while the backend is running to inspect schemas and execute live requests.

---

## 📡 API Reference

| Method | Endpoint | Description | Rate Limit |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Health check & docs pointer | Global (`100 / 15m`) |
| `GET` | `/api/tasks` | List tasks (`?status=`, `?priority=`, `?tag=`, `?search=`) | Global (`100 / 15m`) |
| `GET` | `/api/tasks/stats` | Total, to-do, in-progress, completed, high-priority & completion rate | Global (`100 / 15m`) |
| `GET` | `/api/tasks/:id` | Fetch single task by positive integer ID | Global (`100 / 15m`) |
| `POST` | `/api/tasks` | Create task (`title` required; `description`, `priority`, `status`, `tags`, `due_date` optional) | Write (`30 / 15m`) |
| `PUT` | `/api/tasks/:id` | Update one or more task fields | Write (`30 / 15m`) |
| `DELETE` | `/api/tasks/completed` | Bulk-delete all completed tasks | Write (`30 / 15m`) |
| `DELETE` | `/api/tasks/:id` | Delete task by ID | Write (`30 / 15m`) |

---

## ⚙️ Environment Variables

Defined in `backend/.env` (see [`.env.example`](./backend/.env.example)):

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=task_manager
```

> **Note:** Tasks are currently stored in memory and reset when the backend restarts. `config/db.js` and `models/taskModel.js` are scaffolded for future MySQL integration.
