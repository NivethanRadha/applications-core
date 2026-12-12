# Full-stack application practice

This repository is for learning full-stack TypeScript by building small applications one step at a time.

The first app is a single-note editor. A React frontend built with Vite loads and saves the note through an Express REST API running on Node.js. SQLite stores the text so it can be reopened later.

Day 2 is a [task list](task-list/README.md) for adding, listing, and completing tasks.

## Run the Day 1 note editor locally

You’ll need Node.js 24, npm, and the SQLite command-line tool (`sqlite3`). Open two terminals in the repository root (the folder containing `server.ts`).

1. In the first terminal, install the dependencies and initialize the database. This creates an empty note on the first run and preserves any existing note.

   ```sh
   npm ci
   npm --prefix frontend ci
   sqlite3 notes.db ".read schema.sql"
   ```

2. Start the API and leave it running.

   ```sh
   node server.ts
   ```

3. In the second terminal, start the frontend.

   ```sh
   npm --prefix frontend run dev
   ```

4. Open the **Local** URL printed by Vite. Type a note, click **Save**, and refresh the page to see the saved text.

Press **Ctrl+C** in each terminal to stop the app. For later sessions, start at step 2.
