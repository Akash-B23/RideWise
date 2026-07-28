-- RideWise sample seed data
-- Run after schema.sql: psql -U username -d ridewise -f database/seed.sql

-- Passwords are placeholder bcrypt hashes (plaintext equivalent: "password123")
INSERT INTO users (name, email, password) VALUES
    ('Akash B', 'akash@example.com', '$2b$10$placeholderhashakash000000000000000000000000000'),
    ('Priya S', 'priya@example.com', '$2b$10$placeholderhashpriya00000000000000000000000000');

-- Search 1: Akash — Anna Nagar → T Nagar (balanced)
INSERT INTO ride_searches (user_id, pickup, destination, preference) VALUES
    (1, 'Anna Nagar', 'T Nagar', 'balanced');

INSERT INTO ride_results (search_id, provider, fare, eta, rating, availability, vehicle_type, recommendation_score, predicted_fare, predicted_eta) VALUES
    (1, 'uber',   220.00,  3, 4.8, TRUE,  'Sedan',       0.7825, 225.50,  4),
    (1, 'ola',    180.00, 10, 4.5, TRUE,  'Mini',        0.6510, 178.00,  9),
    (1, 'rapido', 195.00,  5, 4.7, TRUE,  'Bike',        0.8410, 190.25,  6);

-- Search 2: Priya — Adyar → Chennai Airport (cheapest)
INSERT INTO ride_searches (user_id, pickup, destination, preference) VALUES
    (2, 'Adyar', 'Chennai Airport', 'cheapest');

INSERT INTO ride_results (search_id, provider, fare, eta, rating, availability, vehicle_type, recommendation_score, predicted_fare, predicted_eta) VALUES
    (2, 'uber',   450.00, 25, 4.6, TRUE,  'Sedan',       0.5200, 455.00, 26),
    (2, 'ola',    380.00, 30, 4.4, TRUE,  'Mini',        0.7100, 375.50, 28),
    (2, 'rapido', 290.00, 45, 4.3, FALSE, 'Bike',        0.4800, 288.00, 44);

-- Search 3: Akash — Velachery → Marina Beach (fastest)
INSERT INTO ride_searches (user_id, pickup, destination, preference) VALUES
    (1, 'Velachery', 'Marina Beach', 'fastest');

INSERT INTO ride_results (search_id, provider, fare, eta, rating, availability, vehicle_type, recommendation_score, predicted_fare, predicted_eta) VALUES
    (3, 'uber',   165.00,  4, 4.9, TRUE,  'Go',          0.8950, 168.00,  5),
    (3, 'ola',    150.00,  8, 4.5, TRUE,  'Mini',        0.7200, 148.50,  7),
    (3, 'rapido', 120.00, 12, 4.6, TRUE,  'Bike',        0.6800, 122.00, 11);

-- Sample historical rides (training-reference only)
INSERT INTO historical_rides (provider, pickup_zone, drop_zone, distance_km, hour_of_day, day_of_week, actual_fare, actual_eta) VALUES
    ('uber',   'koramangala', 'indiranagar', 6.50, 18, 'Fri', 210.00, 18),
    ('ola',    'koramangala', 'indiranagar', 6.50, 18, 'Fri', 185.00, 22),
    ('rapido', 'koramangala', 'indiranagar', 6.50, 18, 'Fri', 95.00,  14),
    ('uber',   'whitefield',  'mg_road',    14.20,  9, 'Mon', 380.00, 42),
    ('ola',    'whitefield',  'mg_road',    14.20,  9, 'Mon', 340.00, 48);
