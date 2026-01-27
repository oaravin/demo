-- Schema for Strava Cache

CREATE TABLE IF NOT EXISTS athletes (
    id BIGINT PRIMARY KEY,
    firstname VARCHAR(255),
    lastname VARCHAR(255),
    profile_img TEXT,
    city VARCHAR(255),
    state VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS activities (
    id BIGINT PRIMARY KEY,
    start_date TIMESTAMP,
    name VARCHAR(255),
    distance DOUBLE PRECISION,
    moving_time INTEGER,
    total_elevation_gain DOUBLE PRECISION,
    average_heartrate DOUBLE PRECISION,
    type VARCHAR(50)
);
