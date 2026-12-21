import express from "express";
import { DatabaseSync } from "node:sqlite";

const app = express();
const db = new DatabaseSync("inventory.db");
db.exec("PRAGMA foreign_keys = ON");

const getCategories = db.prepare("SELECT * from categories;");
const createCategory = db.prepare(
  "INSERT INTO categories (name) VALUES (?) RETURNING *;",
);

const findCategory = db.prepare("SELECT id from categories where name = ?");

const productQuery =
  "SELECT p.id, p.name, p.price_cents, p.category_id, c.name AS category FROM products AS p INNER JOIN categories AS c ON p.category_id = c.id";
const getProducts = db.prepare(productQuery);
const fetchProduct = db.prepare(`${productQuery} WHERE c.id = ?`);

app.get("/api/categories", (req, res) => {
  const categories = getCategories.all();
  return res.json(categories);
});

app.get("/api/products", (req, res) => {
  const categoryId = req.query.categoryId;

  if (categoryId === undefined) {
    return res.json(getProducts.all());
  }

  const id = Number(categoryId);

  if (typeof categoryId !== "string" || !Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid category ID" });
  }

  return res.json(fetchProduct.all(id));
});

app.use(express.json());

app.post("/api/categories", (req, res) => {
  const categoryName = req.body?.name;

  if (typeof categoryName !== "string" || categoryName.trim() === "") {
    return res.status(400).json({ error: "Provide a category name." });
  }

  const checkCategory = findCategory.get(categoryName);
  if (checkCategory) {
    return res.status(409).json({ error: "Product already exists." });
  }

  const addCategory = createCategory.get(categoryName);
  return res.status(201).json(addCategory);
});

app.listen(3005, "127.0.0.1", () => {
  console.log("Listening to : http://127.0.0.1:3005/api");
});
