const express = require('express');
const router = express.Router();
const { getAllUsers, deleteUser, getDashboardStats } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Admin only routes
router.get('/admin/all', authMiddleware, roleMiddleware(['admin']), getAllUsers);
router.delete('/admin/:id', authMiddleware, roleMiddleware(['admin']), deleteUser);
router.get('/admin/dashboard/stats', authMiddleware, roleMiddleware(['admin']), getDashboardStats);

module.exports = router;
