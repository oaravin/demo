CREATE TABLE IF NOT EXISTS strava_cache (
    athlete_id BIGINT PRIMARY KEY,
    profile_data JSONB NOT NULL,
    activities_data JSONB NOT NULL,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
