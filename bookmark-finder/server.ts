import Express from "express";
import { DatabaseSync } from "node:sqlite";

const app = Express();
const db = new DatabaseSync("bookmarks.db");

const findBookmarks = db.prepare("SELECT * from bookmarks WHERE title LIKE ?");
const insertBookmark = db.prepare(
  "INSERT INTO bookmarks (title, link) VALUES (?, ?)",
);

app.get("/api/bookmarks", (req, res) => {
  const title: unknown = req.query?.q ?? "";
  if (typeof title !== "string") {
    return res
      .status(400)
      .json({ error: "Send a valid title query parameter" });
  }

  const bookmarks = findBookmarks.all(`%${title}%`);

  res.json(bookmarks);
});

app.use(Express.json());

app.post("/api/bookmarks", (req, res) => {
  const title: unknown = req.body?.title;
  const link: unknown = req.body?.link;

  if (
    typeof title !== "string" ||
    title.trim() === "" ||
    typeof link !== "string" ||
    link.trim() === ""
  ) {
    return res.status(400).json({ error: "Provide a title and link." });
  }

  try {
    const url = new URL(link);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return res
        .status(400)
        .json({ error: "Only HTTP and HTTPS are allowed." });
    }
  } catch {
    return res.status(400).json({ error: "Send a valid link." });
  }

  const result = insertBookmark.run(title.trim(), link.trim());

  res.status(201).json({
    id: result.lastInsertRowid,
    title: title.trim(),
    link: link.trim(),
  });
});

app.listen(3003, "localhost", () => {
  console.log("Listening at http://localhost:3003/api/bookmarks");
});
