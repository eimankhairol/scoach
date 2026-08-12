const express = require("express");
const router = express.Router();

const {
  getUserByStravaId,
  getWeeklyVolume,
  getSummary,
  getActivityTypeBreakdown,
  getPaceAnalysis,
  getPaceTrend,
  getWeeklyPerformance,
  getTrainingTrend,
} = require("../services/analytics");

router.get("/summary", async (req, res) => {
  try {
    if (!req.session || !req.session.athlete) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const stravaAthleteId = req.session.athlete.id;

    const user = await getUserByStravaId(stravaAthleteId);

    if (!user) {
      return res.status(404).json({
        error: "Athlete not found in database",
      });
    }

    const range = req.query.range || "all";

    console.log("📅 SUMMARY RANGE:", range);

    const data = await getSummary(user.id, range);

    res.json(data);

  } catch (err) {
    console.error("Summary analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/activity-types", async (req, res) => {
  try {
    if (!req.session || !req.session.athlete) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const stravaAthleteId = req.session.athlete.id;

    const user = await getUserByStravaId(stravaAthleteId);

    if (!user) {
      return res.status(404).json({
        error: "Athlete not found in database",
      });
    }

    const range = req.query.range || "all";

    const data = await getActivityTypeBreakdown(user.id, range);

    res.json(data);

  } catch (err) {
    console.error("Activity type analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/weekly", async (req, res) => {
  try {
    if (!req.session || !req.session.athlete) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const stravaAthleteId = req.session.athlete.id;

    const user = await getUserByStravaId(stravaAthleteId);

    if (!user) {
      return res.status(404).json({
        error: "Athlete not found in database",
      });
    }

    const type = req.query.type || "all";
    const range = req.query.range || "all";

    const data = await getWeeklyVolume(user.id, type, range);

    res.json(data);
  } catch (err) {
    console.error("Weekly analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/trend", async (req, res) => {
  try {
    if (!req.session || !req.session.athlete) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const stravaAthleteId = req.session.athlete.id;

    const user = await getUserByStravaId(stravaAthleteId);

    if (!user) {
      return res.status(404).json({
        error: "Athlete not found in database",
      });
    }

    const type = req.query.type || "all";
    const range = req.query.range || "all";

    const data = await getTrainingTrend(user.id, type, range);

    res.json(data);

  } catch (err) {
    console.error("Trend analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/pace", async (req, res) => {
  try {
    if (!req.session || !req.session.athlete) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const stravaAthleteId = req.session.athlete.id;

    const user = await getUserByStravaId(stravaAthleteId);

    if (!user) {
      return res.status(404).json({
        error: "Athlete not found in database",
      });
    }

    const range = req.query.range || "all";

    const data = await getPaceAnalysis(user.id, range);

    res.json(data);

  } catch (err) {
    console.error("Pace analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/pace-trend", async (req, res) => {
  try {
    if (!req.session || !req.session.athlete) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const stravaAthleteId = req.session.athlete.id;

    const user = await getUserByStravaId(stravaAthleteId);

    if (!user) {
      return res.status(404).json({
        error: "Athlete not found in database",
      });
    }

    const range = req.query.range || "all";

    const data = await getPaceTrend(user.id, range);

    res.json(data);

  } catch (err) {
    console.error("Pace trend analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/performance", async (req, res) => {
  try {
    if (!req.session || !req.session.athlete) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    const stravaAthleteId = req.session.athlete.id;

    const user = await getUserByStravaId(stravaAthleteId);

    if (!user) {
      return res.status(404).json({
        error: "Athlete not found in database",
      });
    }

    const range = req.query.range || "all";

    const data = await getWeeklyPerformance(user.id, range);

    res.json(data);

  } catch (err) {
    console.error("Performance analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

module.exports = router;