import express from "express";
import { DatabaseSync } from "node:sqlite";

const app = express();
const db = new DatabaseSync("readlogs.db");

const listEntries = db.prepare(
  "SELECT * FROM reading_entries ORDER BY id DESC",
);
const createEntry = db.prepare(
  "INSERT INTO reading_entries (book_title, pages_read) VALUES (?, ?) RETURNING *",
);
const summarizeEntries = db.prepare(
  "SELECT COUNT(*) AS sessions, COALESCE(SUM(pages_read), 0) AS total_pages FROM reading_entries",
);

app.get("/api/reading-entries", (req, res) => {
  const entries = listEntries.all();
  const summary = summarizeEntries.get();
  res.json({ entries, summary });
});

app.use(express.json());

app.post("/api/reading-entries", (req, res) => {
  const bookTitle: unknown = req.body?.bookTitle;
  const pagesRead: unknown = req.body?.pagesRead;

  if (typeof bookTitle !== "string" || bookTitle.trim() === "") {
    return res.status(400).json({ error: "Enter a non-empty book title." });
  }

  if (
    typeof pagesRead !== "number" ||
    !Number.isSafeInteger(pagesRead) ||
    pagesRead < 1
  ) {
    return res
      .status(400)
      .json({ error: "Enter a positive whole number of pages." });
  }

  const entry = createEntry.get(bookTitle.trim(), pagesRead);
  res.status(201).json(entry);
});

app.listen(3002, "127.0.0.1", () => {
  console.log("Listening at http://127.0.0.1:3002/api/reading-entries");
});
