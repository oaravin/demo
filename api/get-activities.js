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
  try {
    const { rows } = await pool.query('SELECT * FROM activities ORDER BY start_date DESC');
    res.status(200).json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error fetching activities from the database');
  }
};
