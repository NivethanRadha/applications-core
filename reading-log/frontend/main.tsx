import * as React from "react";
import { createRoot } from "react-dom/client";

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
      setLoadError("Could not load reading entries..");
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
    <div>
      <h1>My reading log</h1>
      {loadError && <p role="alert">{loadError}</p>}
      <ul>
        {readingEntries.map((entry) => (
          <li key={entry.id}>
            {entry.book_title} - {entry.pages_read} pages read
          </li>
        ))}
      </ul>
      {summary && (
        <div>
          <h2>Summary</h2>
          <p>Sessions: {summary.sessions}</p>
          <p>Total Pages: {summary.total_pages}</p>
        </div>
      )}

      <h2>Add a new reading entry</h2>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          void addReadingEntry();
        }}
      >
        <label htmlFor="book-title">Book Title</label>
        <input
          id="book-title"
          value={bookTitle}
          onChange={(event) => setBookTitle(event.currentTarget.value)}
        />
        <label htmlFor="pages-read">Pages Read</label>
        <input
          id="pages-read"
          type="number"
          min={1}
          step={1}
          value={pagesRead}
          onChange={(event) => setPagesRead(event.currentTarget.value)}
        />
        <button type="submit">Add Entry</button>
      </form>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<ReadLog />);
