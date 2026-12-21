import express from "express";
import { DatabaseSync } from "node:sqlite";

const app = express();
const db = new DatabaseSync("expenses.db");

const listExpense = db.prepare("SELECT * FROM expenses ORDER BY id");
const createExpense = db.prepare(
  "INSERT INTO expenses (category, description, amount) VALUES (?, ?, ?) RETURNING *",
);
const updateExpense = db.prepare(
  "UPDATE expenses SET category=?, description=?,amount=? WHERE id=? RETURNING id, category, description, amount",
);
const removeExpense = db.prepare("DELETE FROM expenses WHERE id = ?");

const getSummary = db.prepare(
  "SELECT COUNT(*) as categories, SUM(amount) as total from expenses ",
);

app.get("/api/expense", (req, res) => {
  const list_expense = listExpense.all();
  const summary = getSummary.get();
  return res.json({ list_expense, summary });
});

app.use(express.json());

app.post("/api/expense", (req, res) => {
  const category: unknown = req.body?.category;
  const description: unknown = req.body?.description;
  const amount: unknown = req.body?.amount;

  if (
    typeof category !== "string" ||
    typeof description !== "string" ||
    typeof amount !== "number"
  ) {
    return res.status(400).json({ error: "Bad request" });
  }
  const result = createExpense.get(category.trim(), description.trim(), amount);
  res.status(201).json(result);
});

app.patch("/api/expense/:id", (req, res) => {
  const id = Number(req.params.id);
  const category: unknown = req.body?.category;
  const amount: unknown = req.body?.amount;
  const description: unknown = req.body?.description;

  if (
    typeof category !== "string" ||
    typeof description !== "string" ||
    typeof amount !== "number"
  ) {
    return res.status(404).json({ error: "Bad Request" });
  }
  const result = updateExpense.get(category, description, amount, id);
  res.json(result);
});

app.delete("/api/expense/:id", (req, res) => {
  const id = Number(req.params.id);
  const result = removeExpense.get(id);
  res.status(200).json(result);
});

app.listen(3004, "127.0.0.1", () => {
  console.log("Listening to http://127.0.0.1:3004/api/expense");
});
