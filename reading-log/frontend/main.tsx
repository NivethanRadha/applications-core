import * as React from "react";
import { createRoot } from "react-dom/client";

import "./reading-log.css";

type ReadingEntry = {
  id: number;
  book_title: string;
  pages_read: number;
};

type ReadingSummary = {
  sessions: number;
  total_pages: number;
};

function ReadLog() {
  const [readingEntries, setReadingEntries] = React.useState<ReadingEntry[]>(
    [],
  );
  const [loadError, setLoadError] = React.useState("");
  const [summary, setSummary] = React.useState<ReadingSummary | null>(null);
  const [bookTitle, setBookTitle] = React.useState("");
  const [pagesRead, setPagesRead] = React.useState("");

  React.useEffect(() => {
    async function loadReadingEntries() {
      const response = await fetch("/api/reading-entries");
      if (!response.ok) {
        throw new Error(
          `Could not load reading entries (HTTP ${response.status})`,
        );
      }
      const rows = await response.json();
      setReadingEntries(rows.entries);
      setSummary(rows.summary);
    }
    loadReadingEntries().catch((error: unknown) => {
      console.error(error);
      setLoadError("Could not load reading entries.");
    });
  }, []);

  async function addReadingEntry() {
    const newBookTitle = bookTitle.trim();
    const newPagesRead = Number(pagesRead);
    if (newBookTitle === "") {
      setLoadError("Enter a book title.");
      return;
    }
    if (isNaN(newPagesRead) || newPagesRead <= 0) {
      setLoadError("Enter a valid number of pages.");
      return;
    }
    try {
      const response = await fetch("/api/reading-entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookTitle: newBookTitle,
          pagesRead: newPagesRead,
        }),
      });
      if (!response.ok) {
        setLoadError(`Could not add reading entry (HTTP ${response.status}).`);
        return;
      }
      const createdEntry: ReadingEntry = await response.json();
      setReadingEntries((currentEntries) => [createdEntry, ...currentEntries]);
    } catch {
      setLoadError(
        "Could not confirm the save. Refresh the page before retrying.",
      );
      return;
    }
    setBookTitle("");
    setPagesRead("");
    setLoadError("");
    try {
      // Update the summary after adding a new entry
      const summaryResponse = await fetch("/api/reading-entries");
      if (!summaryResponse.ok) {
        throw new Error(`Refresh failed (HTTP ${summaryResponse.status})`);
      }
      const summaryData = await summaryResponse.json();
      setReadingEntries(summaryData.entries);
      setSummary(summaryData.summary);
    } catch {
      setSummary(null);
      setLoadError("Entry saved. Refresh the page to reload the totals.");
    }
  }

  return (
    <main>
      <header>
        <h1>My reading log</h1>
        {summary && (
          <dl aria-label="Reading totals">
            <div>
              <dt>Sessions</dt>
              <dd>{summary.sessions}</dd>
            </div>
            <div>
              <dt>Pages read</dt>
              <dd>{summary.total_pages}</dd>
            </div>
          </dl>
        )}
      </header>

      <section className="entry-panel" aria-labelledby="entry-heading">
        <h2 id="entry-heading">Log a session</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void addReadingEntry();
          }}
        >
          <label>
            Book title
            <input
              required
              value={bookTitle}
              onChange={(event) => setBookTitle(event.currentTarget.value)}
            />
          </label>
          <label>
            Pages read
            <input
              required
              type="number"
              min={1}
              step={1}
              value={pagesRead}
              onChange={(event) => setPagesRead(event.currentTarget.value)}
            />
          </label>
          <button type="submit">Save session</button>
        </form>
        {loadError && <p role="alert">{loadError}</p>}
      </section>

      <section aria-labelledby="history-heading">
        <h2 id="history-heading">Reading history</h2>
        {summary && readingEntries.length === 0 && (
          <p>Your saved sessions will appear here.</p>
        )}
        {readingEntries.length > 0 && (
          <table aria-labelledby="history-heading">
            <thead>
              <tr>
                <th scope="col">Book title</th>
                <th scope="col">Pages read</th>
              </tr>
            </thead>
            <tbody>
              {readingEntries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.book_title}</td>
                  <td>{entry.pages_read}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<ReadLog />);
