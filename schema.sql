CREATE TABLE activities (
    id BIGINT PRIMARY KEY,
    start_date TIMESTAMP,
    name VARCHAR(255),
    distance FLOAT,
    moving_time INT,
    total_elevation_gain FLOAT,
    average_heartrate FLOAT,
    type VARCHAR(50)
);
