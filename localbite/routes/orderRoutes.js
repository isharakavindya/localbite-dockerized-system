const express = require('express');
const router = express.Router();
const { placeOrder, getMyOrders, getAllOrders, updateOrderStatus } = require('../controllers/orderController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

// Customer routes
// Need to be logged in to access these
router.post('/', verifyToken, placeOrder);
router.get('/myorders', verifyToken, getMyOrders);

// Admin routes
router.get('/', verifyToken, verifyAdmin, getAllOrders);
router.put('/:id/status', verifyToken, verifyAdmin, updateOrderStatus);

module.exports = router;
