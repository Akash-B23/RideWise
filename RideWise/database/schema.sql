-- RideWise PostgreSQL schema
-- Tables: users, ride_searches, ride_results, historical_rides

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE ride_searches (
    id                     SERIAL PRIMARY KEY,
    user_id                INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    pickup                 VARCHAR(255) NOT NULL,
    destination            VARCHAR(255) NOT NULL,
    preference             VARCHAR(20) NOT NULL
        CHECK (preference IN ('cheapest', 'fastest', 'balanced', 'best_value')),
    pickup_zone            VARCHAR(50),
    drop_zone              VARCHAR(50),
    distance_km            NUMERIC(8, 2),
    duration_min           INTEGER,
    hour_of_day            INTEGER CHECK (hour_of_day BETWEEN 0 AND 23),
    day_of_week            VARCHAR(3),
    is_peak                BOOLEAN,
    is_weekend             BOOLEAN,
    demand                 NUMERIC(5, 4),
    traffic                NUMERIC(5, 4),
    route_source           VARCHAR(40),
    pickup_lat             NUMERIC(9, 6),
    pickup_lng             NUMERIC(9, 6),
    destination_lat        NUMERIC(9, 6),
    destination_lng        NUMERIC(9, 6),
    recommended_result_id  INTEGER,
    created_at             TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ride_searches_user_id ON ride_searches (user_id);

CREATE TABLE ride_results (
    id                            SERIAL PRIMARY KEY,
    search_id                     INTEGER NOT NULL REFERENCES ride_searches (id) ON DELETE CASCADE,
    provider                      VARCHAR(50) NOT NULL,
    fare                          NUMERIC(10, 2) NOT NULL,
    eta                           INTEGER NOT NULL,
    rating                        NUMERIC(2, 1) NOT NULL,
    availability                  BOOLEAN NOT NULL DEFAULT TRUE,
    vehicle_type                  VARCHAR(50) NOT NULL,
    recommendation_score          NUMERIC(5, 4) NOT NULL,
    predicted_fare                NUMERIC(10, 2),
    predicted_eta                 INTEGER,
    surge                         NUMERIC(5, 3),
    rank                          INTEGER,
    ranking_fare                  NUMERIC(10, 2),
    ranking_eta                   INTEGER,
    fare_prediction_error         NUMERIC(6, 4),
    eta_prediction_error          NUMERIC(6, 4),
    prediction_confidence         NUMERIC(5, 4),
    prediction_used_for_ranking   BOOLEAN NOT NULL DEFAULT FALSE,
    pareto_optimal                BOOLEAN NOT NULL DEFAULT FALSE,
    is_cheapest                   BOOLEAN NOT NULL DEFAULT FALSE,
    is_fastest                    BOOLEAN NOT NULL DEFAULT FALSE,
    is_best_value                 BOOLEAN NOT NULL DEFAULT FALSE,
    is_recommended                BOOLEAN NOT NULL DEFAULT FALSE,
    created_at                    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ride_results_search_id ON ride_results (search_id);

ALTER TABLE ride_searches
    ADD CONSTRAINT fk_ride_searches_recommended_result
    FOREIGN KEY (recommended_result_id) REFERENCES ride_results (id) ON DELETE SET NULL;

-- Training-reference data only (not queried by the live Express app)
CREATE TABLE historical_rides (
    id            SERIAL PRIMARY KEY,
    provider      VARCHAR(50) NOT NULL,
    pickup_zone   VARCHAR(100) NOT NULL,
    drop_zone     VARCHAR(100) NOT NULL,
    distance_km   NUMERIC(8, 2) NOT NULL,
    hour_of_day   INTEGER NOT NULL CHECK (hour_of_day BETWEEN 0 AND 23),
    day_of_week   VARCHAR(3) NOT NULL,
    actual_fare   NUMERIC(10, 2) NOT NULL,
    actual_eta    INTEGER NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
