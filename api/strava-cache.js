const { neon } = require('@neondatabase/serverless');

// For Vercel, DATABASE_URL should be set in the project settings
const DATABASE_URL = process.env.DATABASE_URL;

module.exports = async (req, res) => {
  // CORS headers - restrict to known domains in production
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (!DATABASE_URL) {
    return res.status(500).json({ error: 'DATABASE_URL is not configured' });
  }

  const sql = neon(DATABASE_URL);

  if (req.method === 'GET') {
    const { athleteId } = req.query;
    if (!athleteId) {
      return res.status(400).json({ error: 'athleteId is required' });
    }

    try {
      const athleteIdNum = parseInt(athleteId);
      const [athlete] = await sql`SELECT * FROM athletes WHERE id = ${athleteIdNum}`;

      if (!athlete) {
        return res.status(404).json({ error: 'Cache miss' });
      }

      const activities = await sql`SELECT * FROM activities WHERE athlete_id = ${athleteIdNum} ORDER BY start_date DESC LIMIT 10`;

      return res.status(200).json({
        athlete,
        activities
      });
    } catch (error) {
      console.error('Database Error:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  if (req.method === 'POST') {
    const { athlete, activities } = req.body;

    if (!athlete || !athlete.id) {
      return res.status(400).json({ error: 'Valid athlete data is required' });
    }

    try {
      // Upsert Athlete
      await sql`
        INSERT INTO athletes (id, firstname, lastname, profile_img, city, state)
        VALUES (${athlete.id}, ${athlete.firstname}, ${athlete.lastname}, ${athlete.profile || athlete.profile_img}, ${athlete.city}, ${athlete.state})
        ON CONFLICT (id) DO UPDATE SET
          firstname = EXCLUDED.firstname,
          lastname = EXCLUDED.lastname,
          profile_img = EXCLUDED.profile_img,
          city = EXCLUDED.city,
          state = EXCLUDED.state
      `;

      // Upsert Activities in parallel for better performance
      if (activities && Array.isArray(activities)) {
        const activityQueries = activities.map(act => sql`
          INSERT INTO activities (id, start_date, name, distance, moving_time, total_elevation_gain, average_heartrate, type, athlete_id)
          VALUES (${act.id}, ${act.start_date}, ${act.name}, ${act.distance}, ${act.moving_time}, ${act.total_elevation_gain}, ${act.average_heartrate}, ${act.type}, ${athlete.id})
          ON CONFLICT (id) DO UPDATE SET
            start_date = EXCLUDED.start_date,
            name = EXCLUDED.name,
            distance = EXCLUDED.distance,
            moving_time = EXCLUDED.moving_time,
            total_elevation_gain = EXCLUDED.total_elevation_gain,
            average_heartrate = EXCLUDED.average_heartrate,
            type = EXCLUDED.type,
            athlete_id = EXCLUDED.athlete_id
        `);

        await Promise.all(activityQueries);
      }

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Database Error:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
};
