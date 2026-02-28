# LocalBite - Smart Food Ordering Platform

LocalBite is a full-stack food ordering platform built as a university DevOps project. It demonstrates modern web development principles, including user authentication, RESTful APIs, and role-based database access, beautifully packaged in a premium dark-themed UI.

## 🚀 Features

* **User Authentication**: Secure token-based registration and login (JWT & bcrypt).
* **Role-Based Access**: Specialized interfaces for Administrators and Customers.
* **Customer Dashboard**: View menu items, add items to a shopping cart, and place orders securely.
* **Order History**: Customers can view everything they've previously ordered.
* **Admin Dashboard**: Create, update, and manage menu items directly from an admin portal. Control the status of incoming orders (pending -> preparing -> completed).
* **Standalone Database**: Uses SQLite for a completely portable, zero-setup system. No external database servers are required!

## 🛠️ Technology Stack

* **Frontend**: HTML5, Vanilla JavaScript, CSS (Premium custom dark mode & glassmorphism).
* **Backend**: Node.js & Express framework.
* **Database**: SQLite3 perfectly emulated with a pool interface for maximum portability.

## 📦 Easy Installation & Setup

Since this project has been optimized for standalone local execution, setup is lightning fast and takes exactly two commands in your terminal:

1. **Install application dependencies**
   ```bash
   npm install
   ```

2. **Boot the Node.js hot-reload server**
   ```bash
   npm run dev
   ```

That's it! 

The SQLite database will automatically create itself (`localbite.db`), construct the required User and Food tables, and seed them with test data upon the very first boot.

Once it's running, you can access the platform by visiting `http://localhost:3000` via your standard web browser.

## 🔐 Default Test Accounts

**Admin User**:
Email: `admin@localbite.com` | Password: `admin123`

You can also freely create standard customer accounts using the beautifully designed Registration form.

## 📡 Essential API Endpoints

### Authentication
* `POST /api/auth/register` - Create a new user account
* `POST /api/auth/login` - Login to receive an encrypted JWT

### Food Items
* `GET /api/food` - List all active food items on the public menu
* `POST /api/food` - (Admin only) Add a newly sourced food item
* `PUT /api/food/:id` - (Admin only) Edit an existing food item
* `DELETE /api/food/:id` - (Admin only) Remove a food item permanently

### Orders
* `POST /api/orders` - (Token) Submit a new order checkout from the cart
* `GET /api/orders/myorders` - (Token) Retrieve history for the logged-in customer
* `GET /api/orders` - (Admin only) Review all uncompleted and completed network orders
* `PUT /api/orders/:id/status` - (Admin only) Switch order status (e.g., pending -> preparing -> completed).

## 🌍 Environment Variables Note
Check `.env.example`. This file contains the default schema of environmental requirements.
* `JWT_SECRET`: Essential for validating authentication integrity across restarts.
* `PORT`: The local port the Node server operates on. (default: 3000)
