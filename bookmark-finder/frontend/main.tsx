import * as React from "react";
import { createRoot } from "react-dom/client";

import "./bookmarks.css";

type BookmarkEntry = {
  id: number;
  title: string;
  link: string;
};

function BookmarksFinder() {
  const [bookmarks, setBookmarks] = React.useState<BookmarkEntry[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [searchTerm, setSearchTerm] = React.useState<string>("");
  const [loading, setLoading] = React.useState<boolean>(false);
  const [title, setTitle] = React.useState<string>("");
  const [link, setLink] = React.useState<string>("");

  React.useEffect(() => {
    async function fetchBookmarks() {
      setLoading(true);
      try {
        const response = await fetch(
          "/api/bookmarks?q=" + encodeURIComponent(searchTerm),
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        // setBookmarks(data);
        setBookmarks(data);
      } catch (err) {
        setError("Failed to load bookmarks.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    const timer = setTimeout(() => {
      void fetchBookmarks();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm]);
  async function bookMarkEntry(title: string, link: string) {
    try {
      const response = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, link }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add bookmark.");
      }
      const newBookmark = await response.json();
      setBookmarks((prevBookmarks) => [...prevBookmarks, newBookmark]);
      setTitle("");
      setLink("");
    } catch (err) {
      setError((err as Error).message);
      console.error(err);
    }
  }
  return (
    <main>
      <h1>Bookmark finder</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void bookMarkEntry(title, link);
        }}
      >
        <label>
          Title
          <input
            required
            placeholder="React documentation"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label>
          Website URL
          <input
            required
            type="url"
            placeholder="https://react.dev"
            value={link}
            onChange={(event) => setLink(event.target.value)}
          />
        </label>
        <button type="submit">Add bookmark</button>
      </form>
      {error && <p role="alert">{error}</p>}

      <section aria-labelledby="saved-heading">
        <h2 id="saved-heading">Saved bookmarks</h2>
        <div className="search">
          <input
            aria-label="Search bookmarks by title"
            placeholder="Search by title…"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <button disabled={!searchTerm} onClick={() => setSearchTerm("")}>
            Clear
          </button>
        </div>
        {loading && <p role="status">Searching…</p>}
        <ul>
          {bookmarks.map((bookmark) => (
            <li key={bookmark.id}>
              <a href={bookmark.link} target="_blank" rel="noopener noreferrer">
                <span>
                  <strong>{bookmark.title}</strong>
                  <small>{bookmark.link}</small>
                </span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
        {!loading && !bookmarks.length && !error && (
          <p>{searchTerm ? "No bookmarks found." : "Add a bookmark to get started."}</p>
        )}
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<BookmarksFinder />);
