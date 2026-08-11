const pool = require("../db");

async function getUserByStravaId(stravaAthleteId) {
  const result = await pool.query(
    `
    SELECT id
    FROM users
    WHERE strava_athlete_id = $1
    `,
    [stravaAthleteId]
  );

  return result.rows[0];
}

async function getWeeklyVolume(userId, activityType = "all") {
  const result = await pool.query(`
    SELECT
      DATE_TRUNC('week', start_date) AS week,
      SUM(distance) / 1000.0 AS total_km,
      COUNT(*) AS sessions,
      SUM(moving_time) / 3600.0 AS training_hours
    FROM activities
    WHERE user_id = $1
      AND (
        $2 = 'all'
        OR ($2 = 'run' AND type = 'Run')
        OR ($2 = 'ride' AND type = 'Ride')
      )
    GROUP BY DATE_TRUNC('week', start_date)
    ORDER BY week ASC;
  `, [userId, activityType]);

  return result.rows;
}
async function getSummary(userId) {
  const result = await pool.query(`
    SELECT
      COUNT(*) AS total_activities,
      COALESCE(SUM(distance), 0) / 1000.0 AS total_distance_km,
      COALESCE(SUM(moving_time), 0) / 3600.0 AS total_training_hours,
      COUNT(*) FILTER (WHERE type = 'Run') AS total_runs,
      COALESCE(
        AVG(distance) FILTER (WHERE type = 'Run' AND distance > 0),
        0
      ) / 1000.0 AS avg_run_distance_km
    FROM activities
    WHERE user_id = $1;
  `, [userId]);

  console.log("📊 SUMMARY FROM DB:", result.rows[0]);
  return result.rows[0];
}

async function getTrainingTrend(userId) {
  const result = await pool.query(`
    WITH weekly AS (
      SELECT
        DATE_TRUNC('week', start_date) AS week,
        SUM(distance) / 1000.0 AS total_km
      FROM activities
      WHERE user_id = $1
      GROUP BY DATE_TRUNC('week', start_date)
    ),

    ranked AS (
      SELECT
        week,
        total_km,
        ROW_NUMBER() OVER (ORDER BY week DESC) AS week_rank
      FROM weekly
    ),

    periods AS (
      SELECT
        COALESCE(
          SUM(total_km) FILTER (WHERE week_rank BETWEEN 1 AND 4),
          0
        ) AS recent_4_week_km,

        COALESCE(
          SUM(total_km) FILTER (WHERE week_rank BETWEEN 5 AND 8),
          0
        ) AS previous_4_week_km
      FROM ranked
    )

    SELECT
      recent_4_week_km,
      previous_4_week_km,

      recent_4_week_km / 4.0 AS recent_avg_weekly_km,
      previous_4_week_km / 4.0 AS previous_avg_weekly_km,

      CASE
        WHEN previous_4_week_km > 0
        THEN (
          (recent_4_week_km - previous_4_week_km)
          / previous_4_week_km
        ) * 100
        ELSE NULL
      END AS trend_pct

    FROM periods;
  `, [userId]);

  return result.rows[0];
}

module.exports = {
  getUserByStravaId,
  getWeeklyVolume,
  getSummary,
  getTrainingTrend,
};