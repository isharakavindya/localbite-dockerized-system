const db = require('../config/db');

// @desc    Place a new order (Customer)
// @route   POST /api/orders
const placeOrder = async (req, res) => {
    // Start a MySQL transaction because we update multiple tables (Orders and OrderItems)
    const connection = await db.getConnection();

    try {
        const { items, total_amount } = req.body;
        const userId = req.user.id; // from JWT token

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Your cart is empty!' });
        }

        await connection.beginTransaction();

        // 1. Insert into Orders table first
        const [orderResult] = await connection.execute(
            'INSERT INTO Orders (user_id, total_amount, status) VALUES (?, ?, ?)',
            [userId, total_amount, 'pending']
        );
        const orderId = orderResult.insertId;

        // 2. Insert all items into OrderItems
        // We prepare a big query to insert all records at once for performance
        let orderItemsQuery = 'INSERT INTO OrderItems (order_id, food_id, quantity) VALUES ';
        let orderItemsValues = [];

        for (let i = 0; i < items.length; i++) {
            orderItemsQuery += '(?, ?, ?)';
            if (i < items.length - 1) orderItemsQuery += ', ';

            orderItemsValues.push(orderId, items[i].food_id, items[i].quantity);
        }

        await connection.execute(orderItemsQuery, orderItemsValues);

        // Commit all changes to DB
        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Order placed successfully! We are preparing your food.',
            orderId: orderId
        });

    } catch (error) {
        // Rollback just in case something fails mid-way
        console.error('Order placement failed:', error);
        await connection.rollback();
        res.status(500).json({ success: false, message: 'Could not absolute place your order. Try again later.' });
    } finally {
        connection.release();
    }
};

// @desc    Get order history for a specific customer
// @route   GET /api/orders/myorders
const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.id;

        const [orders] = await db.execute(
            'SELECT * FROM Orders WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );

        res.json({ success: true, count: orders.length, data: orders });
    } catch (error) {
        console.error('Error fetching order history:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @desc    Get all orders across system (Admin only)
// @route   GET /api/orders
const getAllOrders = async (req, res) => {
    try {
        const query = `
            SELECT o.id, o.total_amount, o.status, o.created_at, u.name as customer_name 
            FROM Orders o 
            JOIN Users u ON o.user_id = u.id 
            ORDER BY o.created_at DESC
        `;
        const [allOrders] = await db.query(query);

        res.json({ success: true, data: allOrders });
    } catch (error) {
        console.error('Error loading all orders:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        const validStatuses = ['pending', 'preparing', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status update.' });
        }

        const [result] = await db.execute(
            'UPDATE Orders SET status = ? WHERE id = ?',
            [status, orderId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        res.json({ success: true, message: `Order status updated to ${status}.` });
    } catch (error) {
        console.error('Error updating status:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = {
    placeOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus
};
