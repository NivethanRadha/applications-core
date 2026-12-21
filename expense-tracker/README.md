# Day 5 · Expense tracker

This was my first app with all four CRUD operations. I used one React form to add and edit expenses, then refreshed the list and total after each change.

![Expense tracker with three expenses totaling €51.50](preview.png)

## What I learned

### How one form handles two operations

In [the React component](frontend/main.tsx), clicking **Edit** copies the selected row’s category, description, and amount into the inputs. A separate state variable remembers which row I picked.

```tsx
const [editingId, setEditingId] = React.useState<number | null>(null);
```

With `editingId === null`, submitting creates a new expense. With `editingId === 2`, it updates row 2, even if I change every field. **Cancel** clears the form and returns to add mode without sending a request.

| Action | Request | What SQLite does |
| --- | --- | --- |
| Create | `POST /api/expense` | Inserts a row and assigns its ID |
| Read | `GET /api/expense` | Lists rows and calculates the summary |
| Update | `PATCH /api/expense/:id` | Updates the row matching `WHERE id = ?` |
| Delete | `DELETE /api/expense/:id` | Removes the row matching that ID |

In [Express](server.ts), `req.params.id` identifies the row. The edit form sends all three values in `req.body`. The amount stays a string while I type so I can clear the field. I convert it with `Number(amount)` when submitting.

### Why the list disappeared after saving

After I added totals, the GET response changed from an array to an object. The first page load read the new shape correctly, but the refresh inside `resetForm()` still put the entire object into the list state. That object had no `.length`, so React skipped the list.

I fixed the refresh by reading both parts of the same response.

```tsx
const getAllRows = await getResponse.json();
setExpenseTracker(getAllRows.list_expense);
setSummary(getAllRows.summary);
```

**Debugging habit:** When a page works on refresh but breaks after a click, compare how both code paths read the same API response. Check the JSON in the browser’s Network panel before changing the JSX.

### How the total works

The API uses `COUNT(*) AS categories` and `SUM(amount) AS total`. Despite the alias, `categories` counts expenses. Two purchases in Food count as two rows. With an empty table, SQLite returns `null` for the sum, so the UI uses `summary.total ?? 0` and formats the result as euros.

## Run locally

Use Node.js 24, npm, and the SQLite CLI. Start both terminals in the repository root.

1. Install the shared API dependencies and the frontend dependencies.

   ```sh
   npm ci
   npm --prefix expense-tracker/frontend ci
   ```

2. **For a fresh database only**, run the [schema](schema.sql) once. It creates five sample expenses totaling €385.00. Skip this step if you already have `expense-tracker/expenses.db`.

   ```sh
   sqlite3 expense-tracker/expenses.db ".read expense-tracker/schema.sql"
   ```

3. In the first terminal, start Express from the folder containing the database.

   ```sh
   cd expense-tracker
   node --watch server.ts
   ```

4. In the second terminal, start Vite and open the **Local** URL it prints.

   ```sh
   npm --prefix expense-tracker/frontend run dev
   ```

Start at step 3 on later runs. Press **Ctrl+C** in each terminal to stop.

**Try the full flow.** Note the starting total. Add a €5 expense, edit it to €7, then delete it. The total should rise by €5, rise by another €2, and return to the starting amount. Refresh to verify the result persisted.

### When Express says “Cannot POST”

I once added a POST route while an older server process was still running. This command showed which methods the running API recognized.

```sh
curl -i -X OPTIONS http://127.0.0.1:3004/api/expense
```

Check the `Allow` header for `POST`. If it’s missing, check the route spelling and restart the API. Using `node --watch` restarts it automatically when I save the server file.
