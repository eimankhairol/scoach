
// server/routes/ai.js
const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const router = express.Router();

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

router.post('/coach', async (req, res) => {
  const { activities, profile } = req.body;
  // profile = { goal, days, experience, duration }

  const recentActivities = (activities || []).slice(0, 10).map(a => ({
    name: a.name,
    type: a.type,
    date: a.start_date_local,
    distance_km: (a.distance / 1000).toFixed(1),
    duration_min: Math.round(a.moving_time / 60),
    avg_pace: a.type === 'Run'
      ? `${Math.round(a.moving_time / (a.distance / 1000))}s/km`
      : null,
  }));

  const goalLabels = {
    '5k': '5K race',
    '10k': '10K race',
    half: 'half marathon',
    full: 'full marathon',
    fitness: 'general fitness',
  };

  const experienceLabels = {
    beginner: 'a beginner with no 5k time yet',
    under25: 'running 5k in under 25 minutes',
    '2025': 'running 5k in 20-25 minutes',
    '1520': 'running 5k in 15-20 minutes',
    under15: 'running 5k in under 15 minutes',
  };

  const durationLabels = {
    fresh: 'less than 3 months',
    some: '3 to 12 months',
    year: '1 to 3 years',
    veteran: 'more than 3 years',
  };

  const prompt = `You are a friendly, no-nonsense running coach. You speak casually, like a knowledgeable friend — not a corporate fitness app.

Here's what you know about this athlete:
- Training goal: ${goalLabels[profile?.goal] || 'general fitness'}
- Training days per week: ${profile?.days || 3}
- Experience level: ${experienceLabels[profile?.experience] || 'beginner'}
- Running for: ${durationLabels[profile?.duration] || 'a few months'}

Their recent Strava activity (last 10):
${JSON.stringify(recentActivities, null, 2)}

Write a personalized coaching report with these 3 sections:
1. 📍 where you're at — a 2-sentence honest summary of their current fitness based on their activities
2. 🗓️ this week's plan — specific, actionable advice for each training day this week (they train ${profile?.days || 3} days)
3. ⚡ one thing to focus on — a single, concrete tip to improve toward their goal

Keep it casual, encouraging, and specific. No generic advice. Reference their actual activity data where you can.`;
// handle custom prompt (for share card)
if (profile?.customPrompt) {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 100,
    messages: [{ role: 'user', content: profile.customPrompt }],
  });
  return res.json({ insight: message.content[0].text });
}

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
    });
    res.json({ insight: message.content[0].text });
  } catch (err) {
    console.error("AI error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;