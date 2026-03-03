const express = require('express');
const axios = require('axios');
const router = express.Router();

// Step 1: Redirect user to Strava login
router.get('/strava', (req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.STRAVA_CLIENT_ID,
    redirect_uri: process.env.STRAVA_REDIRECT_URI,
    response_type: 'code',
    scope: 'read,activity:read_all',
  });
  res.redirect(`https://www.strava.com/oauth/authorize?${params}`);
});

// Step 2: Handle callback, exchange code for token
router.get('/callback', async (req, res) => {
  const { code } = req.query;
  try {
    const response = await axios.post('https://www.strava.com/oauth/token', {
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    });

    // Store tokens in session
    req.session.athlete = response.data.athlete;
    req.session.accessToken = response.data.access_token;
    req.session.refreshToken = response.data.refresh_token;

    res.redirect('http://localhost:3000/dashboard');
  } catch (err) {
    console.error(err.message);
    res.redirect('http://localhost:3000?error=auth_failed');
  }
});

// Get current user info
router.get('/me', (req, res) => {
  if (!req.session.athlete) return res.status(401).json({ error: 'Not authenticated' });
  res.json(req.session.athlete);
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

module.exports = router;