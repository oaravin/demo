# Database Setup

This project uses a Neon (PostgreSQL) database to cache Strava data.

## Prerequisites

1.  A Neon project.
2.  A Vercel project (for deployment).

## Setup

1.  **Create the Table**:
    Run the SQL in `db/schema.sql` in your Neon database using the SQL Editor in the Neon Console or `psql`.

    ```sql
    CREATE TABLE IF NOT EXISTS strava_cache (
        athlete_id BIGINT PRIMARY KEY,
        data JSONB,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ```

2.  **Environment Variables**:
    Set the `DATABASE_URL` environment variable in your Vercel project settings (and locally in `.env` if testing locally).

    ```
    DATABASE_URL=postgres://user:password@host/dbname
    ```

## Caching Logic

The application will:
1.  Check the database for a cache entry for the authenticated athlete.
2.  If an entry exists and is less than 10 minutes old, it serves the cached data.
3.  Otherwise, it fetches fresh data from Strava, updates the cache, and returns the data.
