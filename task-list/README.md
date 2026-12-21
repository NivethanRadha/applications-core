# Day 2 task list

Add a task, list saved tasks, and mark one complete by its ID. React calls an Express API on port 3001, and SQLite keeps the tasks between sessions.

![Task list with one completed task and two open tasks](preview.png)

## Run locally

Use Node.js 24, npm, and the SQLite CLI. Start both terminals in the repository root.

1. Install dependencies and initialize the database. The API uses Express from the root package. Applying the schema again preserves existing tasks.

   ```sh
   npm ci
   npm --prefix task-list/frontend ci
   sqlite3 task-list/tasks.db ".read task-list/schema.sql"
   ```

2. In the first terminal, start the API from the directory containing `tasks.db`.

   ```sh
   cd task-list
   node server.ts
   ```

3. In the second terminal, start Vite.

   ```sh
   cd task-list/frontend
   npm exec vite
   ```

Open the **Local** URL printed by Vite. Add two tasks, mark one complete, and refresh to check that both tasks kept their status. Press **Ctrl+C** in each terminal to stop. On later runs, start at step 2.
