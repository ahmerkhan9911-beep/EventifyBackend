const { query } = require('../config/db');

const getAllEvents = async (req, res) => {
  try {
    const { category, city, date, search } = req.query;
    let sql = `
      SELECT e.*, c.name as category_name, u.name as organizer_name,
             (SELECT COUNT(*) FROM bookings WHERE event_id = e.id) as attendees
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN users u ON e.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (category && category !== 'All') {
      sql += ' AND c.name = ?';
      params.push(category);
    }

    if (city) {
      sql += ' AND e.location LIKE ?';
      params.push(`%${city}%`);
    }

    if (date) {
      sql += ' AND e.event_date >= ?';
      params.push(date);
    }

    if (search) {
      sql += ' AND e.title LIKE ?';
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY e.event_date ASC';

    const events = await query(sql, params);
    res.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error fetching events' });
  }
};

const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const events = await query(`
      SELECT e.*, c.name as category_name, u.name as organizer_name,
             (SELECT COUNT(*) FROM bookings WHERE event_id = e.id) as attendees
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN users u ON e.created_by = u.id
      WHERE e.id = ?
    `, [id]);

    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ event: events[0] });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Server error fetching event' });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, category_id, image, event_date, event_time, location, price, total_seats = 0 } = req.body;
    console.log("Backend received create event request:");
    console.log("Payload:", req.body);
    console.log("User:", req.user);

    if (!title || !description || !category_id || !event_date || !event_time || !location) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const result = await query(
      `INSERT INTO events (title, description, category_id, image, event_date, event_time, location, price, total_seats, available_seats, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, category_id, image, event_date, event_time, location, price || 0, total_seats, total_seats, req.user.id]
    );

    const newEvent = await query('SELECT * FROM events WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: 'Event created successfully',
      event: newEvent[0]
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error creating event' });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category_id, image, event_date, event_time, location, price, total_seats } = req.body;

    // Check if event exists and user has permission
    const events = await query('SELECT * FROM events WHERE id = ?', [id]);
    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Update event
    await query(
      `UPDATE events SET 
       title = ?, description = ?, category_id = ?, image = ?, 
       event_date = ?, event_time = ?, location = ?, price = ?, total_seats = ?,
       updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, description, category_id, image, event_date, event_time, location, price, total_seats, id]
    );

    const updatedEvent = await query('SELECT * FROM events WHERE id = ?', [id]);

    res.json({
      message: 'Event updated successfully',
      event: updatedEvent[0]
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Server error updating event' });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists
    const events = await query('SELECT * FROM events WHERE id = ?', [id]);
    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Delete event (bookings will be deleted due to foreign key constraint)
    await query('DELETE FROM events WHERE id = ?', [id]);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Server error deleting event' });
  }
};

const getSimilarEvents = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get event category
    const events = await query('SELECT category_id FROM events WHERE id = ?', [id]);
    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const categoryId = events[0].category_id;
    
    // Get similar events
    const similarEvents = await query(
      `SELECT e.*, c.name as category_name,
       (SELECT COUNT(*) FROM bookings WHERE event_id = e.id) as attendees
       FROM events e
       LEFT JOIN categories c ON e.category_id = c.id
       WHERE e.category_id = ? AND e.id != ?
       ORDER BY e.event_date ASC
       LIMIT 3`,
      [categoryId, id]
    );

    res.json({ events: similarEvents });
  } catch (error) {
    console.error('Get similar events error:', error);
    res.status(500).json({ message: 'Server error fetching similar events' });
  }
};

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getSimilarEvents
};
