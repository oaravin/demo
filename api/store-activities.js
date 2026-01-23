const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Vercel requires this configuration for serverless functions
  // to connect to Neon databases.
  ssl: {
    rejectUnauthorized: false
  }
});

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  try {
    const activities = req.body;
    if (!activities || !Array.isArray(activities)) {
      return res.status(400).send('Bad Request: Expected an array of activities.');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const queryText = `
        INSERT INTO activities (id, start_date, name, distance, moving_time, total_elevation_gain, average_heartrate, type)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO NOTHING;
      `;

      for (const act of activities) {
        const values = [
          act.id,
          act.start_date,
          act.name,
          act.distance,
          act.moving_time,
          act.total_elevation_gain,
          act.average_heartrate,
          act.type
        ];
        await client.query(queryText, values);
      }

      await client.query('COMMIT');
      res.status(200).send('Activities stored successfully.');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error storing activities:', error);
    res.status(500).send('Error storing activities in the database.');
  }
};
