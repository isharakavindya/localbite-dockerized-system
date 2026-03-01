CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'customer',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS FoodItems (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    image TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS OrderItems (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    food_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES Orders(id) ON DELETE CASCADE,
    FOREIGN KEY (food_id) REFERENCES FoodItems(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO Users (email, name, password, role) VALUES (
    'admin@localbite.com', 
    'System Admin', 
    '$2a$10$DaO7T0UmtcAY2f.Fib6gO.mm/lFNQK.HGtOKzM6sytIKYRKcp7TEr6', 
    'admin'
);

INSERT OR IGNORE INTO FoodItems (name, description, price, category, image) VALUES 
('Classic Burger', 'Juicy beef patty with lettuce, tomato, and cheese.', 8.99, 'Burgers', 'burger.jpg'),
('Margherita Pizza', 'Traditional Italian pizza with fresh tomatoes and mozzarella.', 12.50, 'Pizza', 'pizza.jpg'),
('Caesar Salad', 'Crispy romaine lettuce, croutons, and parmesan cheese.', 6.75, 'Salads', 'salad.jpg'),
('Spicy Chicken Wings', '8 pieces of crispy chicken wings in our secret spicy sauce.', 9.20, 'Sides', 'wings.jpg');
