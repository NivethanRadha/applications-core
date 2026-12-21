PRAGMA foreign_keys = ON;

CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    category_id INTEGER NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

INSERT INTO categories(id, name)
    VALUES (1, 'Electronics'), (2, 'Kitchen');

INSERT INTO products(id, name, price_cents, category_id)
    VALUES(1, 'Laptop', 100000, 1), (2, 'Tumbler', 2500, 2), (3, 'Mobile', 60000, 1);
