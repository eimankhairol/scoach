const express = require('express');
const axios = require('axios');
const router = express.Router();

// Middleware to check auth
const requireAuth = (req, res, next) => {
  if (!req.session.accessToken) return res.status(401).json({ error: 'Not authenticated' });
  next();
};

// Get recent activities
router.get('/activities', requireAuth, async (req, res) => {
  try {
    const { data } = await axios.get('https://www.strava.com/api/v3/athlete/activities', {
      headers: { Authorization: `Bearer ${req.session.accessToken}` },
      params: { per_page: 30, page: 1 },
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get athlete stats
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const athleteId = req.session.athlete.id;
    const { data } = await axios.get(`https://www.strava.com/api/v3/athletes/${athleteId}/stats`, {
      headers: { Authorization: `Bearer ${req.session.accessToken}` },
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;