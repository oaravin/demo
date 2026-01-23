const pool = require('./db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const activities = req.body;

  if (!Array.isArray(activities)) {
    return res.status(400).json({ error: 'Invalid payload: expected array of activities' });
  }

  try {
    const client = await pool.connect();

    try {
      // Ensure table exists
      await client.query(`
        CREATE TABLE IF NOT EXISTS activities (
          id BIGINT PRIMARY KEY,
          start_date TIMESTAMP,
          name TEXT,
          distance FLOAT,
          moving_time INT,
          total_elevation_gain FLOAT,
          average_heartrate FLOAT,
          type TEXT
        );
      `);

      // Upsert activities
      const queries = activities.map(activity => {
          return client.query(`
            INSERT INTO activities (id, start_date, name, distance, moving_time, total_elevation_gain, average_heartrate, type)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (id) DO UPDATE SET
              start_date = EXCLUDED.start_date,
              name = EXCLUDED.name,
              distance = EXCLUDED.distance,
              moving_time = EXCLUDED.moving_time,
              total_elevation_gain = EXCLUDED.total_elevation_gain,
              average_heartrate = EXCLUDED.average_heartrate,
              type = EXCLUDED.type
          `, [
            activity.id,
            activity.start_date,
            activity.name,
            activity.distance,
            activity.moving_time,
            activity.total_elevation_gain,
            activity.average_heartrate || null,
            activity.type
          ]);
      });

      await Promise.all(queries);

      res.status(200).json({ message: 'Activities synced successfully', count: activities.length });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Sync error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
