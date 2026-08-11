const router = require("express").Router();

router.get("/strava", (req, res) => {
  console.log("✅ HIT /auth/strava");
  return res.status(200).send("auth route ok");
});

module.exports = router;

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const session = require('express-session');

const authRoutes = require('./routes/auth');
const stravaRoutes = require('./routes/strava');
const aiRoutes = require('./routes/ai');
const analyticsRoutes = require('./routes/analytics');

const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

// 👇 SESSION MUST COME BEFORE ALL ROUTES
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));

// 👇 ROUTES COME AFTER SESSION
app.use('/auth', authRoutes);
app.use('/strava', stravaRoutes);
app.use('/ai', aiRoutes);
app.use('/analytics', analyticsRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});