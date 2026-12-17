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
  //   const [removeExpense, setRemoveExpense] = React.useState("");
  const [message, setMessage] = React.useState("");

  React.useEffect(() => {
    async function getAllExpense() {
      const response = await fetch("/api/expense");
      if (!response.ok) {
        throw new Error(`Could not load tasks (HTTP ${response.status})`);
      }
      const rows: Expense[] = await response.json();
      setExpenseTracker(rows);
      setMessage(rows.length === 0 ? "No expense tracked" : "");
    }
    getAllExpense().catch((error: Error) => setMessage(error.message));
  }, []);

  async function removeExpense(id: number) {
    const removeResponse = await fetch(`/api/expense/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!removeResponse.ok) {
      setMessage(`Could not complete task (HTTP ${removeResponse.status}).`);
    }
    const getResponse = await fetch("/api/expense");
    if (!getResponse.ok) {
      throw new Error(`Could not load tasks (HTTP ${getResponse.status})`);
    }
    const getAllRows: Expense[] = await getResponse.json();
    setExpenseTracker(getAllRows);
  }
  return (
    <main>
      <h1> My Expense</h1>
      <section>
        {expenseTracker.length > 0 && (
          <table>
            <thead>Expense List</thead>
            <tbody>
              {expenseTracker.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.category}</td>
                  <td>{expense.description}</td>
                  <td>{expense.amount}</td>
                  <td>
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
