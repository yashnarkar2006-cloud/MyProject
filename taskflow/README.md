# TaskFlow – Task Management & Assignment App

React + Vite + Tailwind frontend, Node + Express + MongoDB backend, JWT auth.
Built in phases. **Phase 1** (UI + dashboard) and **Phase 2** (backend, auth, tasks) are done.

## 1. Requirements

- Node.js 20.19+ (22 or newer recommended). Check with `node -v`.
- A MongoDB database. Easiest: a free MongoDB Atlas cluster (steps below).

## 2. Set up MongoDB Atlas (free)

1. Create an account at https://www.mongodb.com/cloud/atlas and create a free **M0** cluster.
2. **Database Access** → Add Database User → choose a username and password (avoid `@ : /` in the password). Give it "Read and write to any database".
3. **Network Access** → Add IP Address → "Allow access from anywhere" (`0.0.0.0/0`) for development, or add your own IP.
4. **Database** → Connect → Drivers → copy the connection string. It looks like
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
5. Insert the database name `taskflow` before the `?`, and replace USER and PASSWORD:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/taskflow?retryWrites=true&w=majority`

Using a local MongoDB instead? Use `MONGO_URI=mongodb://127.0.0.1:27017/taskflow`.

## 3. Run the backend

```bash
cd server
npm install
cp .env.example .env        # then edit .env: set MONGO_URI and JWT_SECRET
npm run dev                 # API on http://localhost:5000
```

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

You should see `MongoDB connected` and `API running on http://localhost:5000`.
Check it: open http://localhost:5000/api/health

## 4. Run the frontend (second terminal)

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

The dev server forwards `/api` calls to the backend, so no extra configuration is needed.

## 5. Try it

1. Open http://localhost:5173 and **Register**. The **first account becomes the admin**; later accounts are members.
2. Register a second account in a private/incognito window to act as a teammate.
3. As admin: create a task and assign it to the teammate. As the teammate: you'll see it under My Tasks and in the notification bell (the bell refreshes every 30 seconds in this phase; live updates come with Socket.IO in Phase 3).
4. The teammate changes the status; the admin gets a notification. Completing the task notifies the creator.
5. Forgot password: the reset link is printed in the **backend terminal** (no email service yet). Open it in the browser.

## 6. Roles

| Action | Admin | Manager | Member |
| --- | --- | --- | --- |
| View all tasks and team | yes | yes | yes |
| Create tasks for themselves | yes | yes | yes |
| Assign tasks to others | yes | yes | no |
| Edit any task | yes | yes | only tasks they created |
| Change status | yes | yes | tasks assigned to them or created by them |
| Delete a task | any | only their own | only their own |
| Change roles, add/remove users (API) | yes | no | no |

## 7. Tests

```bash
cd server
npm test
```

- `guards.test.js` (no database needed): validation and authentication guards.
- `flow.test.js`: full end-to-end flow (register, assign, notify, permissions, delete). It starts an in-memory MongoDB, which needs to download a MongoDB binary on first run. If that is not possible, point it at a database instead: `TEST_MONGO_URI=mongodb://127.0.0.1:27017/taskflow_test npm test` (the test database is wiped).

## 8. Project structure

```
taskflow/
├── client/src/
│   ├── api/ services/        axios client + one service per resource
│   ├── context/              Theme, Auth, Task, Notification
│   ├── components/           common, layout, tasks, dashboard, notifications
│   ├── hooks/ layouts/ pages/ utils/
└── server/
    ├── config/ models/ controllers/ routes/ middleware/ utils/ tests/
    └── app.js server.js
```

## 9. API summary (all under /api, JWT in `Authorization: Bearer <token>`)

- `POST /auth/register`, `POST /auth/login`, `GET|PATCH /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token`
- `GET|POST /tasks`, `GET|PATCH|DELETE /tasks/:id`  (filters: status, priority, category, assignedTo, assignedBy, search, overdue)
- `GET /users`; admin only: `POST /users`, `PATCH /users/:id/role`, `DELETE /users/:id`
- `GET|DELETE /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `DELETE /notifications/:id`
- `GET /activities`

## 10. Status

| Feature | Status |
| --- | --- |
| Responsive UI, dark mode, sidebar/navbar, protected routes | Done |
| Register, login, logout, forgot/reset password (JWT + bcrypt hashing) | Done |
| Task CRUD, assignment, priorities, categories, statuses, filters, details | Done |
| Reminder preferences stored per task (1 day / 12 h / 1 h / custom) | Done (delivery in Phase 3) |
| Notifications on assign, status change, completion + bell, history | Done (30 s polling) |
| Dashboard analytics on real data (Recharts) | Done |
| node-cron reminder + overdue scheduler, Socket.IO live updates, browser notifications | Phase 3 |
| Calendar (month/week), Team management UI, Settings/profile | Phase 3 |

Note: password hashing uses `bcryptjs` (the pure-JavaScript implementation of the bcrypt algorithm) so installs work on any machine without compiling native code.
