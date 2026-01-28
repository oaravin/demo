const { Pool } = require('@neondatabase/serverless');

module.exports = async (req, res) => {
    const { token } = req.query;

    if (!token) {
        return res.status(400).json({ error: 'Missing access token' });
    }

    try {
        // 1. Fetch Athlete Profile
        const profileRes = await fetch('https://www.strava.com/api/v3/athlete', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!profileRes.ok) {
            const msg = await profileRes.text();
            console.error('Strava Profile Error:', msg);
            return res.status(profileRes.status).json({ error: 'Failed to fetch profile' });
        }

        const athlete = await profileRes.json();
        const athleteId = athlete.id;

        // 2. Connect to Neon
        // Note: DATABASE_URL must be set in Vercel Environment Variables
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });

        // 3. Check Cache
        // We use a simple cache validity of 10 minutes
        const { rows } = await pool.query('SELECT * FROM strava_cache WHERE athlete_id = $1', [athleteId]);

        const now = new Date();
        const cacheDuration = 10 * 60 * 1000; // 10 minutes

        if (rows.length > 0) {
            const cached = rows[0];
            const lastUpdated = new Date(cached.last_updated);

            if (now - lastUpdated < cacheDuration) {
                await pool.end();
                return res.json({
                    athlete: cached.profile_data,
                    activities: cached.activities_data,
                    source: 'cache'
                });
            }
        }

        // 4. Fetch Activities
        const activitiesRes = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=30&type=Run', {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!activitiesRes.ok) {
            await pool.end();
            return res.status(activitiesRes.status).json({ error: 'Failed to fetch activities' });
        }

        const activities = await activitiesRes.json();

        // 5. Update Cache
        // We store the raw JSON.
        await pool.query(`
            INSERT INTO strava_cache (athlete_id, profile_data, activities_data, last_updated)
            VALUES ($1, $2, $3, NOW())
            ON CONFLICT (athlete_id)
            DO UPDATE SET
                profile_data = $2,
                activities_data = $3,
                last_updated = NOW()
        `, [athleteId, JSON.stringify(athlete), JSON.stringify(activities)]);

        await pool.end();

        return res.json({
            athlete: athlete,
            activities: activities,
            source: 'api'
        });

    } catch (error) {
        console.error('API Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};
