CREATE TABLE expenses (
    id INTEGER PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    amount DECIMAL(10, 2) NOT NULL
);

INSERT INTO expenses (amount, category, description) VALUES
(50.00, 'Food', 'Lunch at restaurant'),
(20.00, 'Transport', 'Taxi fare'),
(100.00, 'Shopping', 'New shoes'),
(15.00, 'Entertainment', 'Movie ticket'),
(200.00, 'Rent', 'Monthly rent payment');

SELECT * FROM expenses;