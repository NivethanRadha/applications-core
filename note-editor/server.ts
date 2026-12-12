import express from "express";
import { DatabaseSync } from "node:sqlite";

const app = express();
const db = new DatabaseSync("notes.db");
const findNote = db.prepare("SELECT text FROM notes WHERE id = ?");
const updateNote = db.prepare("UPDATE notes SET text = ? WHERE id = 1");

app.get("/api/note", (req, res) => {
  const note = findNote.get(1);

  if (note === undefined) {
    return res.status(404).json({ error: "Note not found" });
  }

  res.json({ text: note.text });
});

app.use(express.json());

app.put("/api/note", (req, res) => {
  const text: unknown = req.body?.text;

  if (typeof text !== "string") {
    return res
      .status(400)
      .json({ error: "Send a text field containing a string" });
  }

  const result = updateNote.run(text);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Note not found" });
  }

  res.json({ text });
});

app.listen(3000, "127.0.0.1", () => {
  console.log("Listening at http://127.0.0.1:3000/api/note");
});
