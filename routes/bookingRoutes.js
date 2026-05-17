const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getAllBookings, updateBookingStatus, deleteBooking } = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Protected routes
router.post('/', authMiddleware, createBooking);
router.get('/my-bookings', authMiddleware, getMyBookings);
router.delete('/:id', authMiddleware, deleteBooking);

// Admin only routes
router.get('/admin/all', authMiddleware, roleMiddleware(['admin']), getAllBookings);
router.put('/admin/:id/status', authMiddleware, roleMiddleware(['admin']), updateBookingStatus);

module.exports = router;
