const pool = require('./db');

module.exports = async (req, res) => {
  try {
    const client = await pool.connect();
    try {
      // Check if table exists first, to avoid error on fresh start before any sync
      // Or just let it fail/return empty.
      // Better: try/catch the query.

      const result = await client.query('SELECT * FROM activities ORDER BY start_date DESC LIMIT 50');
      res.status(200).json(result.rows);
    } finally {
      client.release();
    }
  } catch (err) {
    // If table doesn't exist (undefined_table), return empty array
    if (err.code === '42P01') {
       return res.status(200).json([]);
    }
    console.error('Activities fetch error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
