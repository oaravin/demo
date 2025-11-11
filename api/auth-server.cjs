
require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const STRAVA_CLIENT_ID = '184754';
const STRAVA_CLIENT_SECRET = 'ad0a51b8a437acdd95a4c62e84cb6084c101159c';

app.post('/exchange_token', async (req, res) => {
  console.log('Request body:', req.body);
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'Authorization code is missing' });
  }

  try {
    const response = await axios.post('https://www.strava.com/oauth/token', {
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    });

    console.log('Strava API response:', response.data);
    res.json(response.data);
  } catch (error) {
    console.error('Error exchanging token:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Failed to exchange token' });
  }
});

module.exports = app;
