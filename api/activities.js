const { Pool } = require('pg');

// Use environment variable for connection string
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = async (request, response) => {
  try {
    const token = request.headers.authorization;
    if (!token) {
      return response.status(401).json({ error: 'Missing Authorization header' });
    }

    // 1. Fetch from Strava
    let stravaData = [];

    try {
      const stravaRes = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=10&type=Run', {
        headers: { 'Authorization': token }
      });

      if (stravaRes.ok) {
        stravaData = await stravaRes.json();
      } else {
        const errorText = await stravaRes.text();
        console.warn('Strava fetch failed:', stravaRes.status, errorText);
      }
    } catch (e) {
      console.error('Network error fetching from Strava:', e);
    }

    const client = await pool.connect();

    try {
        // 2. Sync to Neon if we got data
        if (stravaData.length > 0) {
            await client.query('BEGIN');
            for (const activity of stravaData) {
                if (activity.type !== 'Run') continue;

                const query = `
                    INSERT INTO activities (
                        id, start_date, name, distance, moving_time,
                        total_elevation_gain, average_heartrate, type
                    )
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    ON CONFLICT (id) DO UPDATE SET
                        start_date = EXCLUDED.start_date,
                        name = EXCLUDED.name,
                        distance = EXCLUDED.distance,
                        moving_time = EXCLUDED.moving_time,
                        total_elevation_gain = EXCLUDED.total_elevation_gain,
                        average_heartrate = EXCLUDED.average_heartrate,
                        type = EXCLUDED.type
                `;
                const values = [
                    activity.id,
                    activity.start_date,
                    activity.name,
                    activity.distance,
                    activity.moving_time,
                    activity.total_elevation_gain,
                    activity.average_heartrate || null,
                    activity.type
                ];
                await client.query(query, values);
            }
            await client.query('COMMIT');
        }

        // 3. Read from Neon
        const res = await client.query(`
            SELECT
                id, start_date, name, distance, moving_time,
                total_elevation_gain, average_heartrate, type
            FROM activities
            WHERE type = 'Run'
            ORDER BY start_date DESC
            LIMIT 10
        `);
        return response.status(200).json(res.rows);

    } catch (e) {
        await client.query('ROLLBACK');
        console.error('Database operation failed:', e);
        throw e;
    } finally {
        client.release();
    }

  } catch (error) {
    console.error('Server error:', error);
    return response.status(500).json({ error: 'Internal Server Error' });
  }
};
