# Day 4 · Bookmark finder

Save a website with a title and URL, then find it by typing part of its title. Follow the code in [React](frontend/main.tsx), [Express](server.ts), and the [SQLite schema](schema.sql).

![Bookmark finder with search and three saved developer resources](preview.png)

## What I learned

### How typing “hub” finds GitHub

1. The input updates `searchTerm`. Because the effect depends on `[searchTerm]`, React runs it again when the text changes.
2. The effect schedules a search with `setTimeout`. Its cleanup calls `clearTimeout` on the previous timer. Typing “hub” with less than 300 ms between letters sends one search after the pause. This is **debouncing**. Cleanup can cancel a waiting timer, but a request already sent can still finish.
3. React uses `encodeURIComponent(searchTerm)` so characters like `&` travel as part of the search text. Vite forwards `GET /api/bookmarks?q=hub` to Express on port 3003.
4. Express reads `req.query.q`. After checking that the value is a string, it passes a pattern to a prepared query.

```ts
const findBookmarks = db.prepare("SELECT * FROM bookmarks WHERE title LIKE ?");
const bookmarks = findBookmarks.all(`%${title}%`);
```

The `?` holds the value supplied by `.all()`. Each `%` matches zero or more characters. SQLite matches `%hub%` to “GitHub” because `LIKE` ignores ASCII case by default. When I clear the search, the pattern becomes `%%` and every title matches. A search with zero matches returns `200 OK` and `[]`.

### Why my page went blank

Day 3 returned an object with an `entries` property. Here, Express sends the array directly with `res.json(bookmarks)`. I tried `data.bookmarks`, which gave me `undefined`. React then crashed while reading `bookmarks.length`.

**Debugging habit:** Open Network → Response. Look at the outermost JSON shape and the exact field names. This API returns `[{ id, title, link }]`, so I use `setBookmarks(data)` and `bookmark.link`. TypeScript allowed the mistake because `response.json()` returned `any`.

### How I kept the old rows after saving

The form sends `title` and `link` in the JSON body of `POST /api/bookmarks`. Express rejects blank values, parses the link with `new URL(link)`, and checks the protocol. A valid URL can still use FTP, so the handler rejects it when **both** comparisons are true.

```ts
url.protocol !== "http:" && url.protocol !== "https:"
```

SQLite assigns the ID. Express uses `lastInsertRowid` to return the saved bookmark with `201 Created`. React reads that response before updating the list.

```tsx
const newBookmark = await response.json();
setBookmarks((prevBookmarks) => [...prevBookmarks, newBookmark]);
```

React supplies the current array as `prevBookmarks`. The spread copies its items into a new array and appends the saved row. I only need one list in state. Refreshing the page checks that SQLite can supply the row again.

## Run locally

Use Node.js 24, npm, and the SQLite CLI. Start both terminals in the repository root.

Install the shared backend and frontend dependencies once.

```sh
npm ci
npm --prefix bookmark-finder/frontend ci
```

Only for a fresh database, run the schema once. It inserts three sample bookmarks and prints the OpenAI match.

```sh
sqlite3 bookmark-finder/bookmarks.db ".read bookmark-finder/schema.sql"
```

In the first terminal, start Express from the folder containing the database.

```sh
cd bookmark-finder
node server.ts
```

In the second terminal, start Vite and open its **Local** URL.

```sh
npm --prefix bookmark-finder/frontend run dev
```

**Try it again:** Save a link, refresh, search for part of its title, then clear the search. In Network → Fetch/XHR, compare typing quickly with pausing for a second between letters.
