const { query } = require('../config/db');

const createBooking = async (req, res) => {
  try {
    const { event_id, quantity = 1 } = req.body;
    const user_id = req.user.id;

    if (!event_id) {
      return res.status(400).json({ message: 'Event ID is required' });
    }

    // Check if event exists and has available seats
    const events = await query('SELECT * FROM events WHERE id = ?', [event_id]);
    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const event = events[0];
    if (event.available_seats < quantity) {
      return res.status(400).json({ message: 'Not enough available seats' });
    }

    // Calculate total amount
    const total_amount = event.price * quantity;

    // Create booking
    const result = await query(
      'INSERT INTO bookings (user_id, event_id, quantity, total_amount, status) VALUES (?, ?, ?, ?, ?)',
      [user_id, event_id, quantity, total_amount, 'confirmed']
    );

    // Update available seats
    await query(
      'UPDATE events SET available_seats = available_seats - ? WHERE id = ?',
      [quantity, event_id]
    );

    // Get booking details
    const booking = await query(`
      SELECT b.*, e.title as event_title, e.event_date, e.event_time, e.location as event_location
      FROM bookings b
      LEFT JOIN events e ON b.event_id = e.id
      WHERE b.id = ?
    `, [result.insertId]);

    res.status(201).json({
      message: 'Booking created successfully',
      booking: booking[0]
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error creating booking' });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const user_id = req.user.id;

    const bookings = await query(`
      SELECT b.*, e.title as event_title, e.event_date, e.event_time,
             e.location as event_location, e.image as event_image, c.name as category_name
      FROM bookings b
      LEFT JOIN events e ON b.event_id = e.id
      LEFT JOIN categories c ON e.category_id = c.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `, [user_id]);

    res.json({ bookings });
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await query(`
      SELECT b.*, u.name as user_name, u.email as user_email,
             e.title as event_title, e.event_date, e.event_time, e.location as event_location
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN events e ON b.event_id = e.id
      ORDER BY b.booking_date DESC
    `);

    res.json({ bookings });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Check if booking exists
    const bookings = await query('SELECT * FROM bookings WHERE id = ?', [id]);
    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // If cancelling, restore seats
    if (status === 'cancelled' && bookings[0].status !== 'cancelled') {
      await query(
        'UPDATE events SET available_seats = available_seats + ? WHERE id = ?',
        [bookings[0].quantity, bookings[0].event_id]
      );
    }

    // If confirming from cancelled, deduct seats
    if (status === 'confirmed' && bookings[0].status === 'cancelled') {
      await query(
        'UPDATE events SET available_seats = available_seats - ? WHERE id = ?',
        [bookings[0].quantity, bookings[0].event_id]
      );
    }

    await query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);

    const updatedBooking = await query('SELECT * FROM bookings WHERE id = ?', [id]);

    res.json({
      message: 'Booking status updated successfully',
      booking: updatedBooking[0]
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error updating booking status' });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    // Check if booking exists and belongs to user
    const bookings = await query('SELECT * FROM bookings WHERE id = ? AND user_id = ?', [id, user_id]);
    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookings[0];

    // Restore seats if booking was confirmed
    if (booking.status === 'confirmed') {
      await query(
        'UPDATE events SET available_seats = available_seats + ? WHERE id = ?',
        [booking.quantity, booking.event_id]
      );
    }

    // Delete booking
    await query('DELETE FROM bookings WHERE id = ?', [id]);

    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({ message: 'Server error deleting booking' });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
  deleteBooking
};
