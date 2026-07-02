-- RideWise PostgreSQL schema
-- Tables: users, ride_searches, ride_results

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE ride_searches (
    id           SERIAL PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    pickup       VARCHAR(255) NOT NULL,
    destination  VARCHAR(255) NOT NULL,
    preference   VARCHAR(20) NOT NULL
        CHECK (preference IN ('cheapest', 'fastest', 'balanced')),
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ride_searches_user_id ON ride_searches (user_id);

CREATE TABLE ride_results (
    id                    SERIAL PRIMARY KEY,
    search_id             INTEGER NOT NULL REFERENCES ride_searches (id) ON DELETE CASCADE,
    provider              VARCHAR(50) NOT NULL,
    fare                  NUMERIC(10, 2) NOT NULL,
    eta                   INTEGER NOT NULL,
    rating                NUMERIC(2, 1) NOT NULL,
    availability          BOOLEAN NOT NULL DEFAULT TRUE,
    vehicle_type          VARCHAR(50) NOT NULL,
    recommendation_score  NUMERIC(5, 4) NOT NULL,
    created_at            TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ride_results_search_id ON ride_results (search_id);
