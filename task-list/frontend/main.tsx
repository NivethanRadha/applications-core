import * as React from "react";
import { createRoot } from "react-dom/client";

import "./tasks.css";

type Task = {
  id: number;
  title: string;
  completed: 0 | 1;
};

function TaskList() {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [message, setMessage] = React.useState("Loading tasks...");
  const [title, setTitle] = React.useState("");

  React.useEffect(() => {
    async function loadTasks() {
      const response = await fetch("/api/tasks");
      if (!response.ok) {
        throw new Error(`Could not load tasks (HTTP ${response.status})`);
      }
      const rows: Task[] = await response.json();
      setTasks(rows);
      setMessage(rows.length === 0 ? "No tasks yet." : "");
    }
    loadTasks().catch((error: Error) => setMessage(error.message));
  }, []);

  async function addTask() {
    const newTitle = title.trim();
    if (newTitle === "") {
      setMessage("Enter a task title.");
      return;
    }
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (!response.ok) {
        setMessage(`Could not add task (HTTP ${response.status}).`);
        return;
      }
      const createdTask: Task = await response.json();
      setTasks((currentTasks) => [...currentTasks, createdTask]);
      setTitle("");
      setMessage("");
    } catch {
      setMessage("Could not reach the task API.");
    }
  }

  async function completeTask(id: number) {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: true }),
      });

      if (!response.ok) {
        setMessage(`Could not complete task (HTTP ${response.status}).`);
        return;
      }

      const updatedTask: Task = await response.json();
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        ),
      );
      setMessage("");
    } catch {
      setMessage("Could not reach the task API.");
    }
  }

  return (
    <main>
      <h1>My tasks</h1>
      <form onSubmit={(event) => {
        event.preventDefault();
        void addTask();
      }}>
        <label htmlFor="task-title">New task</label>
        <div className="entry">
          <input id="task-title" value={title} required
            onChange={(event) => setTitle(event.currentTarget.value)} />
          <button type="submit">Add task</button>
        </div>
      </form>

      <output>{message}</output>
      <ul aria-label="Tasks">
        {tasks.map((task) => (
          <li key={task.id}>
            <span className={task.completed ? "finished" : undefined}>{task.title}</span>
            {task.completed ? (
              <span className="status">✓ Complete</span>
            ) : (
              <button className="complete" type="button"
                aria-label={`Mark ${task.title} complete`}
                onClick={() => completeTask(task.id)}>
                Mark complete
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<TaskList />);
