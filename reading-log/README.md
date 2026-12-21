# Day 3 reading log

Record a book title and the number of pages read in each session. SQLite calculates the session count with `COUNT(*)` and the page total with `SUM(pages_read)`.

![Reading log with three sessions totaling 54 pages](preview.png)

## Run locally

Use Node.js 24, npm, and the SQLite CLI. Start both terminals in the repository root.

1. Install the shared API dependencies and the reading log’s frontend dependencies.

   ```sh
   npm ci
   npm --prefix reading-log/frontend ci
   ```

2. Initialize the database once. If you already have `reading-log/readlogs.db`, skip this step. The schema inserts two example sessions totaling 20 pages.

   ```sh
   sqlite3 reading-log/readlogs.db ".read reading-log/schema.sql"
   ```

3. In the first terminal, start Express from the directory containing the database.

   ```sh
   cd reading-log
   node server.ts
   ```

4. In the second terminal, start Vite and open the **Local** URL it prints. Vite forwards requests under `/api` to Express on port 3002.

   ```sh
   npm --prefix reading-log/frontend run dev
   ```

For later sessions, start at step 3. Press **Ctrl+C** in each terminal to stop.

## Challenge I solved

When I saved a session, the new row appeared immediately, but the page total only changed after I refreshed the browser. The list and the summary had separate React state, and my save handler updated only the list.

I added a follow-up `GET /api/reading-entries` after a successful `POST` to load both the entries and the totals from SQLite. I also handled the two requests separately so that if an entry is saved but the totals fail to load, the page tells me to refresh instead of asking me to submit the session again.
