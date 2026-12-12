import express from "express";
import { DatabaseSync } from "node:sqlite";

const app = express();
const db = new DatabaseSync("tasks.db");

const listTasks = db.prepare("SELECT * FROM tasks ORDER BY id");
const createTask = db.prepare(
  "INSERT INTO tasks (title) VALUES (?) RETURNING *",
);
const completeTask = db.prepare(
  "UPDATE tasks SET completed = 1 WHERE id = ? RETURNING id, title, completed",
);

app.get("/api/tasks", (req, res) => {
  const tasks = listTasks.all();
  res.json(tasks);
});

app.use(express.json());

app.post("/api/tasks", (req, res) => {
  const title: unknown = req.body?.title;

  if (typeof title !== "string") {
    return res
      .status(400)
      .json({ error: "Send a title field containing a string" });
  }
  const task = createTask.get(title.trim());
  res.status(201).json(task);
});

app.patch("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Use a positive integer task ID." });
  }

  if (req.body?.completed !== true) {
    return res.status(400).json({ error: "Send completed as true." });
  }

  const task = completeTask.get(id);

  if (task === undefined) {
    return res.status(404).json({ error: "Task not found." });
  }

  res.json(task);
});

app.listen(3001, "127.0.0.1", () => {
  console.log("Listening at http://127.0.0.1:3001/api/tasks");
});
