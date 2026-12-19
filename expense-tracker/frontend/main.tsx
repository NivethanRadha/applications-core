import * as React from "react";
import { createRoot } from "react-dom/client";

type Expense = {
  id: number;
  category: string;
  description: string;
  amount: number;
};
function ExpenseTracker() {
  const [expenseTracker, setExpenseTracker] = React.useState<Expense[]>([]);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [message, setMessage] = React.useState("");
  const [category, setCategory] = React.useState<string>("");
  const [description, setDescription] = React.useState<string>("");
  const [amount, setAmount] = React.useState<number>(0);

  React.useEffect(() => {
    async function getAllExpense() {
      const response = await fetch("/api/expense");
      if (!response.ok) {
        throw new Error(`Could not load expenses (HTTP ${response.status})`);
      }
      const rows: Expense[] = await response.json();
      setExpenseTracker(rows);
      setMessage(rows.length === 0 ? "No expense tracked" : "");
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
    resetForm();
    const getAllRows = await fetch("/api/expense");
    if (!getAllRows.ok) {
      throw new Error(`Could not load expense (HTTP ${getAllRows.status})`);
    }
    const allRows: Expense[] = await getAllRows.json();
    setExpenseTracker(allRows);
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
    resetForm();
    const getResponse = await fetch("/api/expense");
    if (!getResponse.ok) {
      throw new Error(`Could not load expense (HTTP ${getResponse.status})`);
    }
    const getAllRows: Expense[] = await getResponse.json();
    setExpenseTracker(getAllRows);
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
    const getResponse = await fetch("/api/expense");
    if (!getResponse.ok) {
      throw new Error(`Could not load expense (HTTP ${getResponse.status})`);
    }
    const getAllRows: Expense[] = await getResponse.json();
    setExpenseTracker(getAllRows);
  }
  function resetForm() {
    setEditingId(null);
    setCategory("");
    setDescription("");
    setAmount(0);
  }
  return (
    <main>
      <h1> My Expense</h1>
      <output>{message}</output>
      <section>
        <form
          onSubmit={(event) => {
            event.preventDefault();

            if (editingId === null) {
              void addExpense(category, description, amount);
            } else {
              void updateExpense(editingId, category, description, amount);
            }
          }}
        >
          <label>
            Category
            <input
              placeholder="Enter Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </label>
          <label>
            Description
            <input
              placeholder="Enter Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <label>
            Amount
            <input
              placeholder="Enter Amount"
              value={amount}
              onChange={(event) => setAmount(Number(event.target.value))}
            />
          </label>
          <button type="submit">
            {editingId === null ? "Add Expense" : "Update Expense"}
          </button>
        </form>
      </section>
      <section>
        {expenseTracker.length > 0 && (
          <table>
            <caption>Expense List</caption>
            <tbody>
              {expenseTracker.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.category}</td>
                  <td>{expense.description}</td>
                  <td>{expense.amount}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(expense.id);
                        setCategory(expense.category);
                        setDescription(expense.description);
                        setAmount(expense.amount);
                      }}
                    >
                      Edit
                    </button>
                    <button onClick={() => removeExpense(expense.id)}>
                      {" "}
                      Remove Expense
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<ExpenseTracker />);
