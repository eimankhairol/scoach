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

async function getWeeklyVolume(
  userId,
  activityType = "all",
  range = "all"
) {
  const result = await pool.query(
    `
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
      AND (
        $3 = 'all'
        OR start_date >= CURRENT_DATE - (
          CASE
            WHEN $3 = '7d' THEN INTERVAL '7 days'
            WHEN $3 = '1m' THEN INTERVAL '1 month'
            WHEN $3 = '3m' THEN INTERVAL '3 months'
            WHEN $3 = '6m' THEN INTERVAL '6 months'
            WHEN $3 = '1y' THEN INTERVAL '1 year'
            ELSE INTERVAL '100 years'
          END
        )
      )
    GROUP BY DATE_TRUNC('week', start_date)
    ORDER BY week ASC;
    `,
    [userId, activityType, range]
  );

  return result.rows;
}

async function getSummary(userId, range = "all") {
  const result = await pool.query(
    `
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

    WHERE user_id = $1

      AND (
        $2 = 'all'
        OR start_date >= CURRENT_DATE - (
          CASE
            WHEN $2 = '7d' THEN INTERVAL '7 days'
            WHEN $2 = '1m' THEN INTERVAL '1 month'
            WHEN $2 = '3m' THEN INTERVAL '3 months'
            WHEN $2 = '6m' THEN INTERVAL '6 months'
            WHEN $2 = '1y' THEN INTERVAL '1 year'
            ELSE INTERVAL '100 years'
          END
        )
      );
    `,
    [userId, range]
  );

  console.log("📊 SUMMARY FROM DB:", result.rows[0]);

  return result.rows[0];
}

async function getActivityTypeBreakdown(userId, range = "all") {
  const result = await pool.query(
    `
    SELECT
      type AS name,
      COUNT(*) AS value
    FROM activities
    WHERE user_id = $1
      AND (
        $2 = 'all'
        OR start_date >= CURRENT_DATE - (
          CASE
            WHEN $2 = '1m' THEN INTERVAL '1 month'
            WHEN $2 = '3m' THEN INTERVAL '3 months'
            WHEN $2 = '6m' THEN INTERVAL '6 months'
            WHEN $2 = '1y' THEN INTERVAL '1 year'
            ELSE INTERVAL '100 years'
          END
        )
      )
    GROUP BY type
    ORDER BY value DESC;
    `,
    [userId, range]
  );

  return result.rows;
}

async function getPaceAnalysis(userId, range = "all") {
  const result = await pool.query(
    `
    SELECT
      COALESCE(
        AVG(moving_time / NULLIF(distance / 1000.0, 0)),
        0
      ) AS avg_pace_seconds,

      COALESCE(
        MIN(moving_time / NULLIF(distance / 1000.0, 0)),
        0
      ) AS best_pace_seconds,

      COALESCE(
        AVG(distance) FILTER (WHERE distance > 0),
        0
      ) / 1000.0 AS avg_run_distance_km,

      COUNT(*) AS run_count

    FROM activities

    WHERE user_id = $1
      AND type = 'Run'
      AND distance > 0
      AND moving_time > 0

      AND (
        $2 = 'all'
        OR start_date >= CURRENT_DATE - (
          CASE
            WHEN $2 = '1m' THEN INTERVAL '1 month'
            WHEN $2 = '3m' THEN INTERVAL '3 months'
            WHEN $2 = '6m' THEN INTERVAL '6 months'
            WHEN $2 = '1y' THEN INTERVAL '1 year'
            ELSE INTERVAL '100 years'
          END
        )
      );
    `,
    [userId, range]
  );

  return result.rows[0];
}

async function getPaceTrend(userId, range = "all") {
  const result = await pool.query(
    `
    SELECT
      start_date,
      distance,
      moving_time,

      (
        moving_time / NULLIF(distance / 1000.0, 0)
      ) / 60.0 AS pace_min_per_km

    FROM activities

    WHERE user_id = $1
      AND type = 'Run'
      AND distance > 1000
      AND moving_time > 0

      AND (
        $2 = 'all'
        OR start_date >= CURRENT_DATE - (
          CASE
            WHEN $2 = '1m' THEN INTERVAL '1 month'
            WHEN $2 = '3m' THEN INTERVAL '3 months'
            WHEN $2 = '6m' THEN INTERVAL '6 months'
            WHEN $2 = '1y' THEN INTERVAL '1 year'
            ELSE INTERVAL '100 years'
          END
        )
      )

    ORDER BY start_date ASC;
    `,
    [userId, range]
  );

  return result.rows;
}

async function getWeeklyPerformance(userId, range = "all") {
  const result = await pool.query(
    `
    WITH weekly_volume AS (
      SELECT
        DATE_TRUNC('week', start_date) AS week,
        SUM(distance) / 1000.0 AS total_km
      FROM activities
      WHERE user_id = $1
        AND (
          $2 = 'all'
          OR start_date >= CURRENT_DATE - (
            CASE
              WHEN $2 = '1m' THEN INTERVAL '1 month'
              WHEN $2 = '3m' THEN INTERVAL '3 months'
              WHEN $2 = '6m' THEN INTERVAL '6 months'
              WHEN $2 = '1y' THEN INTERVAL '1 year'
              ELSE INTERVAL '100 years'
            END
          )
        )
      GROUP BY DATE_TRUNC('week', start_date)
    ),

    weekly_runs AS (
      SELECT
        DATE_TRUNC('week', start_date) AS week,

        (
          SUM(moving_time)
          / NULLIF(SUM(distance) / 1000.0, 0)
        ) / 60.0 AS avg_pace_min_per_km,

        COUNT(*) AS run_sessions

      FROM activities
      WHERE user_id = $1
        AND type = 'Run'
        AND distance > 0
        AND moving_time > 0
        AND (
          $2 = 'all'
          OR start_date >= CURRENT_DATE - (
            CASE
              WHEN $2 = '1m' THEN INTERVAL '1 month'
              WHEN $2 = '3m' THEN INTERVAL '3 months'
              WHEN $2 = '6m' THEN INTERVAL '6 months'
              WHEN $2 = '1y' THEN INTERVAL '1 year'
              ELSE INTERVAL '100 years'
            END
          )
        )
      GROUP BY DATE_TRUNC('week', start_date)
    )

    SELECT
      COALESCE(v.week, r.week) AS week,
      ROUND(v.total_km::numeric, 2) AS total_km,
      ROUND(r.avg_pace_min_per_km::numeric, 2) AS avg_pace_min_per_km,
      COALESCE(r.run_sessions, 0) AS run_sessions

    FROM weekly_volume v
    FULL OUTER JOIN weekly_runs r
      ON v.week = r.week

    ORDER BY week ASC;
    `,
    [userId, range]
  );

  return result.rows;
}

async function getTrainingTrend(
  userId,
  activityType = "all",
  range = "all"
) {
  const result = await pool.query(
    `
    WITH weekly AS (
      SELECT
        DATE_TRUNC('week', start_date) AS week,
        SUM(distance) / 1000.0 AS total_km

      FROM activities

      WHERE user_id = $1

        AND (
          $2 = 'all'
          OR ($2 = 'run' AND type = 'Run')
          OR ($2 = 'ride' AND type = 'Ride')
        )

        AND (
          $3 = 'all'
          OR start_date >= CURRENT_DATE - (
            CASE
              WHEN $3 = '1m' THEN INTERVAL '1 month'
              WHEN $3 = '3m' THEN INTERVAL '3 months'
              WHEN $3 = '6m' THEN INTERVAL '6 months'
              WHEN $3 = '1y' THEN INTERVAL '1 year'
              ELSE INTERVAL '100 years'
            END
          )
        )

      GROUP BY DATE_TRUNC('week', start_date)
    ),

    ranked AS (
      SELECT
        week,
        total_km,
        ROW_NUMBER() OVER (ORDER BY week DESC) AS week_rank
      FROM weekly
    ),

    settings AS (
      SELECT
        CASE
          WHEN $3 = '1m' THEN 2
          WHEN $3 = '3m' THEN 6
          WHEN $3 = '6m' THEN 12
          WHEN $3 = '1y' THEN 26
          ELSE 4
        END AS requested_weeks
    ),

    period_size AS (
      SELECT
        LEAST(
          requested_weeks,
          FLOOR(
            (SELECT COUNT(*) FROM weekly) / 2.0
          )
        ) AS weeks
      FROM settings
    ),

    periods AS (
      SELECT
        COALESCE(
          SUM(total_km) FILTER (
            WHERE week_rank <= (SELECT weeks FROM period_size)
          ),
          0
        ) AS recent_km,

        COALESCE(
          SUM(total_km) FILTER (
            WHERE week_rank > (SELECT weeks FROM period_size)
              AND week_rank <= (SELECT weeks FROM period_size) * 2
          ),
          0
        ) AS previous_km

      FROM ranked
    )

    SELECT
      recent_km,
      previous_km,

      CASE
        WHEN (SELECT weeks FROM period_size) > 0
        THEN recent_km / (SELECT weeks FROM period_size)
        ELSE 0
      END AS recent_avg_weekly_km,

      CASE
        WHEN (SELECT weeks FROM period_size) > 0
        THEN previous_km / (SELECT weeks FROM period_size)
        ELSE 0
      END AS previous_avg_weekly_km,

      CASE
        WHEN previous_km > 0
        THEN (
          (recent_km - previous_km)
          / previous_km
        ) * 100
        ELSE NULL
      END AS trend_pct

    FROM periods;
    `,
    [userId, activityType, range]
  );

  return result.rows[0];
}
module.exports = {
  getUserByStravaId,
  getWeeklyVolume,
  getSummary,
  getActivityTypeBreakdown,
  getPaceAnalysis,
  getPaceTrend,
  getWeeklyPerformance,
  getTrainingTrend,
};