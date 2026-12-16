CREATE TABLE bookmarks (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    link TEXT NOT NULL
);

INSERT INTO bookmarks (title, link) VALUES
('OpenAI', 'https://www.openai.com'),
('GitHub', 'https://github.com'),
('Stack Overflow', 'https://stackoverflow.com');

SELECT * FROM bookmarks WHERE title LIKE '%OpenAI%';
