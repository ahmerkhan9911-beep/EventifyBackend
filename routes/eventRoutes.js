const express = require('express');
const router = express.Router();
const { getAllEvents, getEventById, createEvent, updateEvent, deleteEvent, getSimilarEvents } = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public routes
router.get('/', getAllEvents);
router.get('/:id', getEventById);
router.get('/:id/similar', getSimilarEvents);

// Admin only routes
router.post('/admin/create', authMiddleware, roleMiddleware(['admin']), createEvent);
router.put('/admin/:id', authMiddleware, roleMiddleware(['admin']), updateEvent);
router.delete('/admin/:id', authMiddleware, roleMiddleware(['admin']), deleteEvent);

module.exports = router;
