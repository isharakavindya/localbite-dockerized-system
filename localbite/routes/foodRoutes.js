const express = require('express');
const router = express.Router();
const { getAllFood, addFood, updateFood, deleteFood } = require('../controllers/foodController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

// Public route to view the menu
router.get('/', getAllFood);

// Admin-protected routes for managing food items
router.post('/', verifyToken, verifyAdmin, addFood);
router.put('/:id', verifyToken, verifyAdmin, updateFood);
router.delete('/:id', verifyToken, verifyAdmin, deleteFood);

module.exports = router;
