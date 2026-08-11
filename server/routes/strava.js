const express = require('express');
const axios = require('axios');
const router = express.Router();
const pool = require('../db');

// Middleware to check auth
const requireAuth = (req, res, next) => {
  if (!req.session.accessToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  next();
};

// Get activities from the last 6 months
router.get('/activities', requireAuth, async (req, res) => {
  try {
    const activities = [];

    const sixMonthsAgo = Math.floor(
      (Date.now() - 1000 * 60 * 60 * 24 * 180) / 1000
    );

    let page = 1;
    const perPage = 200;

    while (true) {
      const { data } = await axios.get(
        'https://www.strava.com/api/v3/athlete/activities',
        {
          headers: {
            Authorization: `Bearer ${req.session.accessToken}`
          },
          params: {
            after: sixMonthsAgo,
            page: page,
            per_page: perPage
          }
        }
      );

      if (!data.length) break;

      activities.push(...data);

      if (data.length < perPage) break;

      page++;
    }

    // Sort newest → oldest
    activities.sort(
      (a, b) => new Date(b.start_date_local) - new Date(a.start_date_local)
    );

    // Make sure athlete exists in database
    const athleteId = req.session.athlete.id;

    const userResult = await pool.query(
      `
      INSERT INTO users (strava_athlete_id, firstname, lastname)
      VALUES ($1, $2, $3)
      ON CONFLICT (strava_athlete_id)
      DO UPDATE SET
        firstname = EXCLUDED.firstname,
        lastname = EXCLUDED.lastname
      RETURNING id
      `,
      [
        athleteId,
        req.session.athlete.firstname,
        req.session.athlete.lastname
      ]
    );

    const userId = userResult.rows[0].id;

    for (const activity of activities) {
      await pool.query(
        `
        INSERT INTO activities (
          strava_activity_id,
          user_id,
          name,
          type,
          start_date,
          distance,
          moving_time,
          elapsed_time,
          elevation_gain,
          average_speed,
          max_speed,
          average_heartrate,
          max_heartrate,
          average_cadence,
          calories
        )
        VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15
        )
        ON CONFLICT (strava_activity_id)
        DO UPDATE SET
          name = EXCLUDED.name,
          type = EXCLUDED.type,
          distance = EXCLUDED.distance,
          moving_time = EXCLUDED.moving_time,
          elapsed_time = EXCLUDED.elapsed_time,
          elevation_gain = EXCLUDED.elevation_gain,
          average_speed = EXCLUDED.average_speed,
          max_speed = EXCLUDED.max_speed,
          average_heartrate = EXCLUDED.average_heartrate,
          max_heartrate = EXCLUDED.max_heartrate,
          average_cadence = EXCLUDED.average_cadence,
          calories = EXCLUDED.calories
        `,
        [
          activity.id,
          userId,
          activity.name,
          activity.type,
          activity.start_date_local,
          activity.distance,
          activity.moving_time,
          activity.elapsed_time,
          activity.total_elevation_gain,
          activity.average_speed,
          activity.max_speed,
          activity.average_heartrate ?? null,
          activity.max_heartrate ?? null,
          activity.average_cadence ?? null,
          activity.calories ?? null
        ]
      );
    }

    console.log(`👤 User ID: ${userId}`);
    console.log(`📊 Loaded ${activities.length} activities from Strava`);

    res.json(activities);

  } catch (err) {
    console.error("Strava activities error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Get athlete stats
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const athleteId = req.session.athlete.id;

    const { data } = await axios.get(
      `https://www.strava.com/api/v3/athletes/${athleteId}/stats`,
      {
        headers: {
          Authorization: `Bearer ${req.session.accessToken}`,
        },
      }
    );

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;