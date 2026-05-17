USE eventify_db;

-- Basic SELECT queries
SELECT * FROM events;
SELECT * FROM events WHERE category_id = 1;
SELECT * FROM events WHERE location LIKE '%Austin%';
SELECT * FROM events ORDER BY event_date ASC;

-- JOIN queries
SELECT b.*, u.name as user_name, e.title as event_title
FROM bookings b
INNER JOIN users u ON b.user_id = u.id
INNER JOIN events e ON b.event_id = e.id;

SELECT e.*, COUNT(b.id) as booking_count
FROM events e
LEFT JOIN bookings b ON e.id = b.event_id
GROUP BY e.id;

SELECT e.*, COUNT(b.id) as booking_count
FROM events e
LEFT JOIN bookings b ON e.id = b.event_id
GROUP BY e.id
HAVING booking_count > 2;

-- Aggregate queries
SELECT COUNT(*) as total_events FROM events;
SELECT SUM(total_amount) as total_revenue FROM bookings WHERE status = 'confirmed';
SELECT AVG(price) as avg_event_price FROM events;
SELECT MIN(price) as min_event_price FROM events;
SELECT MAX(price) as max_event_price FROM events;
SELECT COUNT(*) as total_users FROM users;
SELECT COUNT(*) as total_bookings FROM bookings;

-- Subquery
SELECT e.*, COUNT(b.id) as booking_count
FROM events e
LEFT JOIN bookings b ON e.id = b.event_id
GROUP BY e.id
HAVING booking_count > (SELECT AVG(booking_count) FROM (
    SELECT COUNT(*) as booking_count
    FROM bookings
    GROUP BY event_id
) as avg_bookings);

-- Revenue per event
SELECT e.title, SUM(b.total_amount) as revenue
FROM events e
LEFT JOIN bookings b ON e.id = b.event_id AND b.status = 'confirmed'
GROUP BY e.id
ORDER BY revenue DESC;

-- User booking history
SELECT u.name, u.email, COUNT(b.id) as total_bookings, SUM(b.total_amount) as total_spent
FROM users u
LEFT JOIN bookings b ON u.id = b.user_id AND b.status = 'confirmed'
GROUP BY u.id
ORDER BY total_bookings DESC;

-- Events by category with booking stats
SELECT c.name as category_name, COUNT(e.id) as total_events, 
       COALESCE(SUM(b.total_amount), 0) as total_revenue
FROM categories c
LEFT JOIN events e ON c.id = e.category_id
LEFT JOIN bookings b ON e.id = b.event_id AND b.status = 'confirmed'
GROUP BY c.id
ORDER BY total_revenue DESC;

-- Monthly booking trends
SELECT DATE_FORMAT(booking_date, '%Y-%m') as month, 
       COUNT(*) as total_bookings, 
       SUM(total_amount) as revenue
FROM bookings
WHERE status = 'confirmed'
GROUP BY DATE_FORMAT(booking_date, '%Y-%m')
ORDER BY month;

-- Top performing events
SELECT e.title, e.price, COUNT(b.id) as tickets_sold, 
       SUM(b.total_amount) as total_revenue
FROM events e
LEFT JOIN bookings b ON e.id = b.event_id AND b.status = 'confirmed'
GROUP BY e.id
ORDER BY tickets_sold DESC
LIMIT 10;

-- User demographics
SELECT role, COUNT(*) as count
FROM users
GROUP BY role;

-- Events with available seats
SELECT e.title, e.event_date, e.location, e.available_seats, e.price
FROM events e
WHERE e.event_date >= CURDATE() AND e.available_seats > 0
ORDER BY e.event_date ASC;
