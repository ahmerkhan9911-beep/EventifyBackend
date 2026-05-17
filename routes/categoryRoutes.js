const express = require('express');
const router = express.Router();
const { getAllCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public routes
router.get('/', getAllCategories);

// Admin only routes
router.post('/admin/create', authMiddleware, roleMiddleware(['admin']), createCategory);
router.put('/admin/:id', authMiddleware, roleMiddleware(['admin']), updateCategory);
router.delete('/admin/:id', authMiddleware, roleMiddleware(['admin']), deleteCategory);

module.exports = router;
