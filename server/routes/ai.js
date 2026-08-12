// server/routes/ai.js

const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");

const router = express.Router();

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

router.post("/coach", async (req, res) => {
  try {
    const { activities, profile } = req.body;

    // Only send the 10 most recent activities to Claude
    const recentActivities = (activities || []).slice(0, 10).map((a) => ({
      name: a.name,
      type: a.type,
      date: a.start_date_local,

      distance_km: (a.distance / 1000).toFixed(1),
      duration_min: Math.round(a.moving_time / 60),

      avg_pace:
        a.type === "Run"
          ? `${Math.round(
              a.moving_time / (a.distance / 1000)
            )}s/km`
          : null,

      avg_heart_rate: a.average_heartrate
        ? Math.round(a.average_heartrate)
        : null,

      max_heart_rate: a.max_heartrate
        ? Math.round(a.max_heartrate)
        : null,
    }));

    const goalLabels = {
      "5k": "5K race",
      "10k": "10K race",
      half: "half marathon",
      full: "full marathon",
      fitness: "general fitness",
    };

    const experienceLabels = {
      beginner: "a beginner with no 5k time yet",
      under25: "running 5k in under 25 minutes",
      "2025": "running 5k in 20-25 minutes",
      "1520": "running 5k in 15-20 minutes",
      under15: "running 5k in under 15 minutes",
    };

    const durationLabels = {
      fresh: "less than 3 months",
      some: "3 to 12 months",
      year: "1 to 3 years",
      veteran: "more than 3 years",
    };

    // Keep existing custom prompt functionality
    if (profile?.customPrompt) {
      const message = await client.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 100,
        messages: [
          {
            role: "user",
            content: profile.customPrompt,
          },
        ],
      });

      return res.json({
        insight: message.content[0].text,
      });
    }

    const prompt = `
You are Scoach, a friendly, no-nonsense running coach.

Analyze this athlete's recent training data and create a useful,
personalized coaching assessment.

ATHLETE PROFILE

- Goal: ${goalLabels[profile?.goal] || "general fitness"}
- Training days: ${profile?.days || 3}
- Experience: ${
      experienceLabels[profile?.experience] || "beginner"
    }
- Running history: ${
      durationLabels[profile?.duration] || "a few months"
    }
    - Additional athlete context:
    ${JSON.stringify(profile?.extraContext || {}, null, 2)}
    Use this additional context when refining the coaching plan.
    If the athlete has provided new information, update your recommendations
    based on it rather than simply repeating the previous analysis.
RECENT STRAVA ACTIVITIES

${JSON.stringify(recentActivities, null, 2)}

Analyze the actual training data carefully.

Pay particular attention to:

- running pace
- distance
- training frequency
- heart rate
- relationship between pace and heart rate
- unusually hard or easy sessions
- recent long runs
- consistency
- progression toward the athlete's goal

Do not invent statistics.

Return ONLY valid JSON using this exact structure:

{
  "summary": {
    "headline": "Short one-line assessment",
    "description": "2-4 sentence honest assessment based on the actual data"
  },

  "stats": [
    {
      "label": "Short stat name",
      "value": "Value from actual data"
    }
  ],

  "strengths": [
    "Specific strength based on actual training data"
  ],

  "concerns": [
    "Specific concern based on actual training data"
  ],

  "weeklyPlan": [
    {
      "title": "Easy Run",
      "type": "easy",
      "distance": "5-6 km",
      "description": "Specific instructions for the workout",
      "target": "Specific effort or heart-rate target"
    }
  ],

  "focus": {
    "title": "One concrete thing to focus on",
    "description": "Explain why this matters"
  },

  "followUp": {
    "message": "Short message explaining how more context could improve the coaching",
    "questions": [
      {
        "id": "race",
        "label": "Do you have a race coming up?",
        "type": "choice",
        "options": [
          "No race planned",
          "5K",
          "10K",
          "Half Marathon",
          "Marathon"
        ]
      },
      {
        "id": "recovery",
        "label": "How recovered do you feel?",
        "type": "choice",
        "options": [
          "Fresh",
          "Good",
          "Tired",
          "Very tired"
        ]
      },
      {
        "id": "sleep",
        "label": "How has your sleep been?",
        "type": "choice",
        "options": [
          "Good",
          "Average",
          "Poor"
        ]
      }
    ]
  }
}

IMPORTANT:

- Use actual activity data.
- Use heart rate when available.
- Do not invent statistics.
- Do not make medical diagnoses.
- Keep recommendations practical.
- Do not include markdown.
- Do not include code fences.
- Return ONLY the JSON object.
`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    let rawText = message.content[0].text.trim();

    // Claude sometimes wraps JSON in ```json ... ```
    rawText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    console.log("RAW CLAUDE RESPONSE:");
    console.log(rawText);

    const parsedInsight = JSON.parse(rawText);

    res.json({
      insight: parsedInsight,
    });
  } catch (err) {
    console.error("AI error:", err.message);

    res.status(500).json({
      error: err.message,
    });
  }
});

module.exports = router;