const express = require("express");
const router = express.Router();

const {
  getUserByStravaId,
  getWeeklyVolume,
  getSummary,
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

    const data = await getSummary(user.id);

    res.json(data);
  } catch (err) {
    console.error("Summary analytics error:", err.message);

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

    const data = await getWeeklyVolume(user.id, type);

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

    const data = await getTrainingTrend(user.id);

    res.json(data);
  } catch (err) {
    console.error("Trend analytics error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

module.exports = router;