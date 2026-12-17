import * as React from "react";
import { createRoot } from "react-dom/client";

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
      <div>
        <h1>Bookmarks Finder</h1>
        <section>
          <h2>Add Bookmark</h2>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            placeholder="Link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <button
            onClick={async () => {
              void bookMarkEntry(title, link);
            }}
          >
            Add Bookmark
          </button>
        </section>
      </div>
      <div>
        <h2>Search Bookmarks</h2>
        <input
          type="text"
          placeholder="Search bookmarks by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button onClick={() => setSearchTerm("")}>Clear</button>
      </div>
      <div>
        {loading && <p>Loading...</p>}
        {bookmarks.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>URL</th>
              </tr>
            </thead>
            <tbody>
              {bookmarks.map((bookmark) => (
                <tr key={bookmark.id}>
                  <td>{bookmark.title}</td>
                  <td>
                    <a
                      href={bookmark.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {bookmark.link}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {bookmarks.length === 0 && !error && <p>No bookmarks found.</p>}
        {error && <p>{error}</p>}
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<BookmarksFinder />);
