CREATE TABLE reading_entries (
  id INTEGER PRIMARY KEY,
  book_title TEXT NOT NULL,
  pages_read INTEGER NOT NULL CHECK (pages_read > 0)
);

INSERT INTO reading_entries (book_title, pages_read)
VALUES ('The Hobbit', 12), ('The Hobbit', 8);
