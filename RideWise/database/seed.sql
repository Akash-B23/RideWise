-- RideWise sample seed data
-- Run after schema.sql: psql -U username -d ridewise -f database/seed.sql

-- Passwords are placeholder bcrypt hashes (plaintext equivalent: "password123")
INSERT INTO users (name, email, password) VALUES
    ('Akash B', 'akash@example.com', '$2b$10$placeholderhashakash000000000000000000000000000'),
    ('Priya S', 'priya@example.com', '$2b$10$placeholderhashpriya00000000000000000000000000');

-- Search 1: Akash — Anna Nagar → T Nagar (balanced)
INSERT INTO ride_searches (user_id, pickup, destination, preference) VALUES
    (1, 'Anna Nagar', 'T Nagar', 'balanced');

INSERT INTO ride_results (search_id, provider, fare, eta, rating, availability, vehicle_type, recommendation_score) VALUES
    (1, 'uber',   220.00,  3, 4.8, TRUE,  'Sedan',       0.7825),
    (1, 'ola',    180.00, 10, 4.5, TRUE,  'Mini',        0.6510),
    (1, 'rapido', 195.00,  5, 4.7, TRUE,  'Bike',        0.8410);

-- Search 2: Priya — Adyar → Chennai Airport (cheapest)
INSERT INTO ride_searches (user_id, pickup, destination, preference) VALUES
    (2, 'Adyar', 'Chennai Airport', 'cheapest');

INSERT INTO ride_results (search_id, provider, fare, eta, rating, availability, vehicle_type, recommendation_score) VALUES
    (2, 'uber',   450.00, 25, 4.6, TRUE,  'Sedan',       0.5200),
    (2, 'ola',    380.00, 30, 4.4, TRUE,  'Mini',        0.7100),
    (2, 'rapido', 290.00, 45, 4.3, FALSE, 'Bike',        0.4800);

-- Search 3: Akash — Velachery → Marina Beach (fastest)
INSERT INTO ride_searches (user_id, pickup, destination, preference) VALUES
    (1, 'Velachery', 'Marina Beach', 'fastest');

INSERT INTO ride_results (search_id, provider, fare, eta, rating, availability, vehicle_type, recommendation_score) VALUES
    (3, 'uber',   165.00,  4, 4.9, TRUE,  'Go',          0.8950),
    (3, 'ola',    150.00,  8, 4.5, TRUE,  'Mini',        0.7200),
    (3, 'rapido', 120.00, 12, 4.6, TRUE,  'Bike',        0.6800);
