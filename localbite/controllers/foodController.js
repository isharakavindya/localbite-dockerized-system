const db = require('../config/db');

// @desc    Get all food items (used by customers to view menu)
// @route   GET /api/food
const getAllFood = async (req, res) => {
    try {
        // Simple query without any search/filter logic for now
        const [items] = await db.query('SELECT * FROM FoodItems ORDER BY id DESC');
        res.json({ success: true, count: items.length, data: items });
    } catch (error) {
        console.error('Error fetching food items:', error);
        res.status(500).json({ success: false, message: 'Server error while fetching menu' });
    }
};

// @desc    Add a new food item (Admin only)
// @route   POST /api/food
const addFood = async (req, res) => {
    try {
        const { name, description, price, category, image } = req.body;

        if (!name || !price || !category) {
            return res.status(400).json({ success: false, message: 'Please provide name, price, and category.' });
        }

        const query = 'INSERT INTO FoodItems (name, description, price, category, image) VALUES (?, ?, ?, ?, ?)';
        // Defaulting the image to placeholder if none provided
        const finalImage = image || 'placeholder.jpg';

        const [result] = await db.execute(query, [name, description, price, category, finalImage]);

        res.status(201).json({
            success: true,
            message: 'Food item added successfully.',
            data: { id: result.insertId, name, price, category }
        });
    } catch (error) {
        console.error('Error adding food:', error);
        res.status(500).json({ success: false, message: 'Could not add food item due to server error.' });
    }
};

// @desc    Update a food item (Admin only)
// @route   PUT /api/food/:id
const updateFood = async (req, res) => {
    try {
        const foodId = req.params.id;
        const { name, description, price, category, image } = req.body;

        // Check if the item actually exists
        const [existing] = await db.query('SELECT * FROM FoodItems WHERE id = ?', [foodId]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Food item not found.' });
        }

        const query = `
            UPDATE FoodItems 
            SET name = ?, description = ?, price = ?, category = ?, image = ? 
            WHERE id = ?
        `;

        await db.execute(query, [
            name || existing[0].name,
            description || existing[0].description,
            price || existing[0].price,
            category || existing[0].category,
            image || existing[0].image,
            foodId
        ]);

        res.json({ success: true, message: 'Food item updated successfully.' });
    } catch (error) {
        console.error('Error updating food:', error);
        res.status(500).json({ success: false, message: 'Server error while updating food item.' });
    }
};

// @desc    Delete a food item (Admin only)
// @route   DELETE /api/food/:id
const deleteFood = async (req, res) => {
    try {
        const foodId = req.params.id;

        // This will cascade and delete associated OrderItems because of our DB structure
        const query = 'DELETE FROM FoodItems WHERE id = ?';
        const [result] = await db.execute(query, [foodId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Food item not found.' });
        }

        res.json({ success: true, message: 'Food item removed from menu.' });
    } catch (error) {
        console.error('Error deleting food item:', error);
        res.status(500).json({ success: false, message: 'Could not delete item.' });
    }
};

module.exports = {
    getAllFood,
    addFood,
    updateFood,
    deleteFood
};
