# Day 1 note editor

Edit a single note, save it, and reload the page to retrieve it. React calls an Express API on port 3000, and SQLite stores the text.

![Note editor with a saved weekend plan and character count](preview.png)

## Run locally

You’ll need Node.js 24, npm, and the SQLite command-line tool (`sqlite3`). Start both terminals in the repository root. The root npm package provides Express for both apps.

1. In the first terminal, install the dependencies and initialize the database. This creates an empty note on the first run and preserves any existing note.

   ```sh
   npm ci
   npm --prefix note-editor/frontend ci
   sqlite3 note-editor/notes.db ".read note-editor/schema.sql"
   ```

2. Start the API from the `note-editor` folder and leave it running.

   ```sh
   cd note-editor
   node server.ts
   ```

3. In the second terminal, start the frontend.

   ```sh
   npm --prefix note-editor/frontend run dev
   ```

4. Open the **Local** URL printed by Vite. Type a note, click **Save**, and refresh the page to see the saved text.

Press **Ctrl+C** in each terminal to stop the app. For later sessions, start at step 2.
