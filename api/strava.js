const { Pool } = require('@neondatabase/serverless');

module.exports = async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: 'Missing Authorization Header' });
    }

    const accessToken = authHeader.split(' ')[1];
    if (!accessToken) {
        return res.status(401).json({ error: 'Invalid Authorization Header' });
    }

    let pool;
    try {
        // 1. Fetch Profile to get ID
        const profileRes = await fetch('https://www.strava.com/api/v3/athlete', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });

        if (!profileRes.ok) {
            const err = await profileRes.json();
            return res.status(profileRes.status).json({ error: 'Failed to fetch profile', details: err });
        }

        const athlete = await profileRes.json();
        const athleteId = athlete.id;

        // 2. Connect to DB
        if (!process.env.DATABASE_URL) {
            console.warn("DATABASE_URL not set. Skipping cache.");
            // If DB not configured, fall back to direct fetch (or fail depending on requirements)
            // But requirement is "The database shall cache". I'll assume it will be set.
            // But to avoid crashing if user forgets, I'll return fetched data without caching.
             const activitiesRes = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=10&type=Run', {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (!activitiesRes.ok) {
                const err = await activitiesRes.json();
                return res.status(activitiesRes.status).json({ error: 'Failed to fetch activities', details: err });
            }
            const activities = await activitiesRes.json();
            return res.status(200).json({ athlete, activities });
        }

        pool = new Pool({ connectionString: process.env.DATABASE_URL });

        // 3. Check Cache
        const cacheQuery = 'SELECT data, updated_at FROM strava_cache WHERE athlete_id = $1';
        const { rows } = await pool.query(cacheQuery, [athleteId]);

        if (rows.length > 0) {
            const cached = rows[0];
            const age = Date.now() - new Date(cached.updated_at).getTime();
            // 10 minutes cache
            if (age < 10 * 60 * 1000) {
                await pool.end();
                return res.status(200).json(cached.data);
            }
        }

        // 4. Fetch Activities if not cached or stale
        const activitiesRes = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=10&type=Run', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });

        if (!activitiesRes.ok) {
            await pool.end();
            const err = await activitiesRes.json();
            return res.status(activitiesRes.status).json({ error: 'Failed to fetch activities', details: err });
        }

        const activities = await activitiesRes.json();

        const data = {
            athlete: athlete,
            activities: activities
        };

        // 5. Update Cache
        const upsertQuery = `
            INSERT INTO strava_cache (athlete_id, data, updated_at)
            VALUES ($1, $2, NOW())
            ON CONFLICT (athlete_id)
            DO UPDATE SET data = $2, updated_at = NOW()
        `;
        await pool.query(upsertQuery, [athleteId, JSON.stringify(data)]);
        await pool.end();

        return res.status(200).json(data);

    } catch (error) {
        console.error('API Error:', error);
        if (pool) await pool.end(); // Ensure pool is closed on error
        return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
};
