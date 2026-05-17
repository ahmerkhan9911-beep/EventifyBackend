const { query } = require('../config/db');

const getAllUsers = async (req, res) => {
  try {
    const users = await query(`
      SELECT id, name, email, role, created_at,
             (SELECT COUNT(*) FROM bookings WHERE user_id = users.id) as total_bookings
      FROM users
      ORDER BY created_at DESC
    `);

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const users = await query('SELECT * FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user has bookings
    const bookingsCount = await query('SELECT COUNT(*) as count FROM bookings WHERE user_id = ?', [id]);
    if (bookingsCount[0].count > 0) {
      return res.status(400).json({ message: 'Cannot delete user with existing bookings' });
    }

    // Check if user has created events
    const eventsCount = await query('SELECT COUNT(*) as count FROM events WHERE created_by = ?', [id]);
    if (eventsCount[0].count > 0) {
      return res.status(400).json({ message: 'Cannot delete user with created events' });
    }

    await query('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    // Get total users
    const totalUsers = await query('SELECT COUNT(*) as count FROM users');
    
    // Get total events
    const totalEvents = await query('SELECT COUNT(*) as count FROM events');
    
    // Get total bookings
    const totalBookings = await query('SELECT COUNT(*) as count FROM bookings');
    
    // Get total revenue
    const totalRevenue = await query('SELECT SUM(total_amount) as revenue FROM bookings WHERE status = "confirmed"');
    
    // Get latest bookings
    const latestBookings = await query(`
      SELECT b.*, u.name as user_name, e.title as event_title
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN events e ON b.event_id = e.id
      ORDER BY b.booking_date DESC
      LIMIT 5
    `);
    
    // Get popular events (most bookings)
    const popularEvents = await query(`
      SELECT e.*, COUNT(b.id) as booking_count, SUM(b.total_amount) as revenue
      FROM events e
      LEFT JOIN bookings b ON e.id = b.event_id AND b.status = 'confirmed'
      GROUP BY e.id
      HAVING booking_count > 0
      ORDER BY booking_count DESC
      LIMIT 5
    `);

    // Get monthly revenue (last 6 months)
    const monthlyRevenue = await query(`
      SELECT 
        DATE_FORMAT(booking_date, '%Y-%m') as month,
        SUM(total_amount) as revenue
      FROM bookings 
      WHERE status = 'confirmed' 
        AND booking_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(booking_date, '%Y-%m')
      ORDER BY month
    `);

    res.json({
      stats: {
        totalUsers: totalUsers[0].count,
        totalEvents: totalEvents[0].count,
        totalBookings: totalBookings[0].count,
        totalRevenue: totalRevenue[0].revenue || 0
      },
      latestBookings,
      popularEvents,
      monthlyRevenue
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard stats' });
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  getDashboardStats
};
