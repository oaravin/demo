-- Athletes table to cache profile information
CREATE TABLE IF NOT EXISTS athletes (
    id BIGINT PRIMARY KEY,
    firstname VARCHAR(255),
    lastname VARCHAR(255),
    profile_img TEXT,
    city VARCHAR(255),
    state VARCHAR(255)
);

-- Activities table to cache recent runs
CREATE TABLE IF NOT EXISTS activities (
    id BIGINT PRIMARY KEY,
    start_date TIMESTAMP,
    name VARCHAR(255),
    distance DOUBLE PRECISION,
    moving_time INTEGER,
    total_elevation_gain DOUBLE PRECISION,
    average_heartrate DOUBLE PRECISION,
    type VARCHAR(50),
    athlete_id BIGINT REFERENCES athletes(id)
);

-- Index for faster activity lookups by athlete
CREATE INDEX IF NOT EXISTS idx_activities_athlete_id ON activities(athlete_id);
