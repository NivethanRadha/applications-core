import * as React from "react";
import { createRoot } from "react-dom/client";

import "./expenses.css";

const euros = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

type Expense = {
  id: number;
  category: string;
  description: string;
  amount: number;
};

type Summaries = {
  categories: number;
  total: number | null;
};

function ExpenseTracker() {
  const [expenseTracker, setExpenseTracker] = React.useState<Expense[]>([]);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [message, setMessage] = React.useState("");
  const [category, setCategory] = React.useState<string>("");
  const [description, setDescription] = React.useState<string>("");
  const [amount, setAmount] = React.useState("");
  const descriptionInput = React.useRef<HTMLInputElement>(null);
  const [summary, setSummary] = React.useState<Summaries | null>(null);

  React.useEffect(() => {
    async function getAllExpense() {
      const response = await fetch("/api/expense");
      if (!response.ok) {
        throw new Error(`Could not load expenses (HTTP ${response.status})`);
      }
      const rows = await response.json();
      setExpenseTracker(rows.list_expense);
      setSummary(rows.summary);
      setMessage("");
    }
    getAllExpense().catch((error: Error) => setMessage(error.message));
  }, []);
  async function addExpense(
    category: string,
    description: string,
    amount: number,
  ) {
    const addResponse = await fetch(`/api/expense`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, description, amount }),
    });
    if (!addResponse.ok) {
      setMessage(`Could not add expense (HTTP ${addResponse.status}).`);
      return;
    }
    await resetForm();
  }

  async function updateExpense(
    id: number,
    category: string,
    description: string,
    amount: number,
  ) {
    const updateResponse = await fetch(`/api/expense/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, description, amount }),
    });
    if (!updateResponse.ok) {
      setMessage(`Could not update expense (HTTP ${updateResponse.status}).`);
      return;
    }
    await resetForm();
  }

  async function removeExpense(id: number) {
    const removeResponse = await fetch(`/api/expense/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!removeResponse.ok) {
      setMessage(`Could not remove expense (HTTP ${removeResponse.status}).`);
      return;
    }
    await resetForm();
  }
  function clearForm() {
    setEditingId(null);
    setCategory("");
    setDescription("");
    setAmount("");
    setMessage("");
  }

  async function resetForm() {
    clearForm();

    const getResponse = await fetch("/api/expense");
    if (!getResponse.ok) {
      throw new Error(`Could not load expense (HTTP ${getResponse.status})`);
    }
    const getAllRows = await getResponse.json();
    setExpenseTracker(getAllRows.list_expense);
    setSummary(getAllRows.summary);
  }

  return (
    <main>
      <header>
        <h1>Expense tracker</h1>
        {summary && (
          <div className="total">
            <span>Total spent</span>
            <strong>{euros.format(summary.total ?? 0)}</strong>
          </div>
        )}
      </header>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          const save = editingId === null
            ? addExpense(category, description, Number(amount))
            : updateExpense(editingId, category, description, Number(amount));
          save.catch(() => setMessage("Check the list after refreshing before trying again."));
        }}
      >
        <label>
          Description
          <input
            ref={descriptionInput}
            placeholder="e.g. Train ticket"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <label>
          Category
          <input
            required
            placeholder="e.g. Travel"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
        </label>
        <label>
          Amount (€)
          <input
            required
            type="number"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <button className="primary" type="submit">
          {editingId === null ? "Add expense" : "Save changes"}
        </button>
        {editingId !== null && (
          <button type="button" onClick={clearForm}>Cancel</button>
        )}
      </form>
      <output>{message}</output>

      <section>
        <h2>Expenses {summary && <span>({summary.categories})</span>}</h2>
        {!summary && !message && <p>Loading expenses…</p>}
        {summary && !expenseTracker.length && <p>Add your first expense above.</p>}
        <ul>
          {expenseTracker.map((expense) => (
            <li key={expense.id} className={editingId === expense.id ? "editing" : ""}>
              <div>
                <strong>{expense.description || expense.category}</strong>
                {expense.description && <small>{expense.category}</small>}
              </div>
              <strong>{euros.format(expense.amount)}</strong>
              <div className="actions">
                <button onClick={() => {
                  setEditingId(expense.id);
                  setCategory(expense.category);
                  setDescription(expense.description ?? "");
                  setAmount(String(expense.amount));
                  descriptionInput.current?.focus();
                }}>Edit</button>
                <button className="delete" onClick={() => {
                  void removeExpense(expense.id).catch(() => setMessage("Refresh to check the deletion."));
                }}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<ExpenseTracker />);
