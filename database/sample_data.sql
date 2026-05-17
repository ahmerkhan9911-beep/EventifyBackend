USE eventify_db;

-- Insert categories
INSERT INTO categories (name, description) VALUES
('Music', 'Live concerts, festivals, and musical performances'),
('Tech', 'Technology conferences, workshops, and meetups'),
('Art', 'Art exhibitions, gallery openings, and creative workshops'),
('Sports', 'Sports events, tournaments, and fitness activities'),
('Food', 'Food festivals, cooking classes, and culinary experiences'),
('Workshops', 'Educational workshops and skill-building sessions');

-- Insert users (1 admin, 3 regular users)
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@eventify.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'), -- password: password
('John Doe', 'john@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
('Jane Smith', 'jane@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
('Mike Johnson', 'mike@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user');

-- Insert events
INSERT INTO events (title, description, category_id, image, event_date, event_time, location, price, total_seats, available_seats, created_by) VALUES
('Summer Sound Festival 2026', 'Three days, four stages, and over 40 artists. Summer Sound Festival returns for its biggest year yet, featuring headliners from indie, electronic and hip-hop. Camping, gourmet food trucks and immersive art installations included.', 1, 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800', '2026-07-12', '16:00:00', 'Riverside Park, Austin, TX', 89.00, 500, 376, 1),
('DevCon 2026 — The Future of Web', 'Two days of talks, workshops and hands-on labs with the engineers building the next generation of the web. Network with 5,000+ developers from around the world.', 2, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', '2026-09-22', '09:00:00', 'Moscone Center, San Francisco, CA', 299.00, 200, 148, 1),
('Modern Masters — Gallery Opening', 'An exclusive evening featuring 30 contemporary artists from across the globe. Champagne reception, artist talks and limited-edition prints available.', 3, 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=800', '2026-06-05', '19:00:00', 'The Lumen Gallery, New York, NY', 35.00, 100, 52, 1),
('Champions Night — Football Final', 'The biggest night in club football. Witness history under the lights with premium seating, pre-match entertainment and post-match fan zones.', 4, 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=800', '2026-05-30', '20:30:00', 'Allianz Arena, Munich, DE', 145.00, 1000, 250, 1),
('Vintage Wine & Dine Experience', 'A seven-course tasting menu paired with rare vintages, hosted by Michelin-starred chef Léa Marchand. Includes a guided cellar tour.', 5, 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=800', '2026-08-14', '18:30:00', 'Château Belmonde, Bordeaux, FR', 220.00, 50, 20, 1),
('Product Design Sprint Workshop', 'An intensive one-day sprint covering research, ideation, prototyping and testing. Walk away with a working prototype and a senior mentor\'s feedback.', 6, 'https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=800', '2026-06-21', '10:00:00', 'Loft 42 Studio, London, UK', 120.00, 30, 6, 1),
('Umer Wedding', 'An intensive one-day sprintsearch, ideation, prototyping and testing. Walk away with a working prototype and a senior mentor\'s feedback.', 6, 'https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=800', '2026-06-21', '10:00:00', 'Loft 42 Studio, London, UK', 120.00, 30, 6, 1);

-- Insert sample bookings
INSERT INTO bookings (user_id, event_id, quantity, total_amount, status) VALUES
(2, 1, 2, 178.00, 'confirmed'),  -- John booked 2 tickets to Summer Sound Festival
(2, 3, 1, 35.00, 'confirmed'),   -- John booked 1 ticket to Gallery Opening
(3, 2, 1, 299.00, 'confirmed'),  -- Jane booked 1 ticket to DevCon
(3, 5, 2, 440.00, 'confirmed'),  -- Jane booked 2 tickets to Wine & Dine
(4, 4, 1, 145.00, 'confirmed'),  -- Mike booked 1 ticket to Football Final
(4, 6, 1, 120.00, 'pending');    -- Mike booked 1 ticket to Design Workshop (pending)

-- Update available seats for events based on bookings
UPDATE events SET available_seats = available_seats - 2 WHERE id = 1;  -- Summer Sound Festival
UPDATE events SET available_seats = available_seats - 1 WHERE id = 3;  -- Gallery Opening
UPDATE events SET available_seats = available_seats - 1 WHERE id = 2;  -- DevCon
UPDATE events SET available_seats = available_seats - 2 WHERE id = 5;  -- Wine & Dine
UPDATE events SET available_seats = available_seats - 1 WHERE id = 4;  -- Football Final
UPDATE events SET available_seats = available_seats - 1 WHERE id = 6;  -- Design Workshop
