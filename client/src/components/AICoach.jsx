// src/components/AICoach.jsx
import { useEffect, useState } from "react";
import { getCoachInsight } from "../utils/api";

const ORANGE = "#fc4c02";
const STORAGE_KEY = "scoach_ai_coach_v2";

const GOALS = [
  { id: "5k", label: "5K", emoji: "🏁" },
  { id: "10k", label: "10K", emoji: "🎯" },
  { id: "half", label: "Half Marathon", emoji: "🏃" },
  { id: "full", label: "Full Marathon", emoji: "💪" },
  { id: "fitness", label: "Stay Fit", emoji: "✨" },
];

const DAYS = [2, 3, 4, 5, 6];

const EXPERIENCE = [
  { id: "beginner", label: "Beginner" },
  { id: "under25", label: "Under 25 min" },
  { id: "2025", label: "20–25 min" },
  { id: "1520", label: "15–20 min" },
  { id: "under15", label: "Under 15 min" },
];

const DURATION = [
  { id: "fresh", label: "< 3 months" },
  { id: "some", label: "3–12 months" },
  { id: "year", label: "1–3 years" },
  { id: "veteran", label: "3+ years" },
];

const DEFAULT_PROFILE = {
  goal: "fitness",
  days: 3,
  experience: "2025",
  duration: "some",
};

export default function AICoach({ activities }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [insight, setInsight] = useState(null);
  const [generatedAt, setGeneratedAt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [error, setError] = useState(null);
  const [extraContext, setExtraContext] = useState({});
  const [refining, setRefining] = useState(false);

  // Load saved AI result + profile.
  // This means navigating away and coming back DOES NOT call Claude again.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (parsed.profile) {
          setProfile(parsed.profile);
        }

        if (parsed.insight) {
          setInsight(parsed.insight);
        }

        if (parsed.generatedAt) {
          setGeneratedAt(parsed.generatedAt);
        }
      }
    } catch (err) {
      console.error("Failed to load saved AI coach data:", err);
    }
  }, []);

  function updateProfile(key, value) {
    setProfile((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  async function generateInsight() {
    if (!activities || activities.length === 0) {
      setError("No training data available yet.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const recentActivities = activities.slice(0, 10);

      const res = await getCoachInsight(recentActivities, profile);
      const newInsight = res.data.insight;
      const timestamp = new Date().toISOString();

      setInsight(newInsight);
      setGeneratedAt(timestamp);

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          insight: newInsight,
          profile,
          generatedAt: timestamp,
        })
      );
    } catch (err) {
      console.error(err);
      setError("Couldn't reach your AI coach. Check your connection/API key.");
    } finally {
      setLoading(false);
    }
  }

  function clearCoach() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("scoach_ai_coach");

  setInsight(null);
  setGeneratedAt(null);
  setExtraContext({});
  setError(null);
  setEditingProfile(false);
  setProfile(DEFAULT_PROFILE);
}

  async function refinePlan() {
  if (Object.keys(extraContext).length === 0) return;

  setRefining(true);
  setError(null);

  try {
    const recentActivities = (activities || []).slice(0, 10);

    const refinedProfile = {
      ...profile,
      extraContext,
    };

    const res = await getCoachInsight(
      recentActivities,
      refinedProfile
    );

    const newInsight = res.data.insight;

    setInsight(newInsight);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        insight: newInsight,
        profile: refinedProfile,
        generatedAt: new Date().toISOString(),
      })
    );
  } catch (err) {
    console.error("Refine error:", err);
    setError("Couldn't refine your plan. Try again.");
  } finally {
    setRefining(false);
  }
}
  function saveProfile() {
    // Save the profile without regenerating AI.
    // This intentionally DOES NOT cost a Claude call.
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            ...parsed,
            profile,
          })
        );
      } catch {
        // Ignore malformed cache.
      }
    }

    setEditingProfile(false);
  }

  const goal = GOALS.find((g) => g.id === profile.goal);
  const experience = EXPERIENCE.find(
    (e) => e.id === profile.experience
  );
  const duration = DURATION.find((d) => d.id === profile.duration);

  return (
    <div style={s.page}>
      {/* HEADER */}
      <div style={s.header}>
  <div>
    <h1 style={s.pageTitle}>AI COACH</h1>

    <p style={s.pageSubtitle}>
      Your personal running coach, powered by your training data.
    </p>
  </div>

  <div style={s.headerActions}>

    {!insight && (
      <button
        onClick={generateInsight}
        disabled={loading}
        style={s.primaryButton}
      >
        {loading
          ? "ANALYSING..."
          : "✦ ANALYSE MY PERFORMANCE"}
      </button>
    )}

    <button
      onClick={clearCoach}
      style={s.clearButton}
    >
      ↻ CLEAR COACH
    </button>

  </div>
</div>

      {/* COACH'S TAKE */}
      <section style={s.section}>
        <div style={s.sectionHeader}>
          <div>
            <p style={s.eyebrow}>01 — COACH'S TAKE</p>
            <h2 style={s.sectionTitle}>YOUR CURRENT FORM</h2>
          </div>

          {insight && (
            <div style={s.savedBadge}>
              ✓ SAVED
            </div>
          )}
        </div>

        {insight && !loading && (
        <div style={s.coachingReport}>

          {/* SUMMARY */}
          <div style={s.reportSummary}>
            <div style={s.aiIcon}>✦</div>

            <div>
              <p style={s.reportEyebrow}>YOUR COACH'S TAKE</p>

              <h2 style={s.reportHeadline}>
                {insight.summary?.headline}
              </h2>

              <p style={s.reportDescription}>
                {insight.summary?.description}
              </p>
            </div>
          </div>

          {/* STATS */}
          {insight.stats?.length > 0 && (
            <div style={s.statsGrid}>
              {insight.stats.map((stat, index) => (
                <div key={index} style={s.statCard}>
                  <span style={s.statValue}>
                    {stat.value}
                  </span>

                  <span style={s.statLabel}>
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* STRENGTHS + CONCERNS */}
          <div style={s.twoColumn}>

            <div style={s.infoCard}>
              <p style={s.cardEyebrow}>WHAT'S GOING WELL</p>

              {insight.strengths?.map((item, index) => (
                <div key={index} style={s.strengthItem}>
                  <span style={s.check}>✓</span>
                  {item}
                </div>
              ))}
            </div>

            <div style={s.infoCard}>
              <p style={s.cardEyebrow}>WATCH OUT FOR</p>

              {insight.concerns?.map((item, index) => (
                <div key={index} style={s.concernItem}>
                  <span style={s.warning}>!</span>
                  {item}
                </div>
              ))}
            </div>

          </div>

          {/* WEEKLY PLAN */}
          <div style={s.planSection}>
            <p style={s.cardEyebrow}>THIS WEEK</p>

            {insight.weeklyPlan?.map((run, index) => (
              <div
                key={index}
                style={{
                  ...s.runCard,
                  borderLeft:
                    run.type === "easy"
                      ? "4px solid #2ecc71"
                      : run.type === "tempo"
                      ? `4px solid ${ORANGE}`
                      : "4px solid #3498db",
                }}
              >
                <div style={s.runHeader}>
                  <div>
                    <span style={s.runNumber}>
                      RUN {index + 1}
                    </span>

                    <h3 style={s.runTitle}>
                      {run.title}
                    </h3>
                  </div>

                  <strong style={s.runDistance}>
                    {run.distance}
                  </strong>
                </div>

                <p style={s.runDescription}>
                  {run.description}
                </p>

                <div style={s.runTarget}>
                  {run.target}
                </div>
              </div>
            ))}
          </div>

          {/* FOCUS */}
          {insight.focus && (
            <div style={s.focusCard}>
              <div style={s.focusIcon}>⚡</div>

              <div>
                <p style={s.cardEyebrow}>
                  ONE THING TO FOCUS ON
                </p>

                <h3 style={s.focusTitle}>
                  {insight.focus.title}
                </h3>

                <p style={s.focusDescription}>
                  {insight.focus.description}
                </p>
              </div>
            </div>
          )}

          {insight.followUp && (
  <div style={s.followUpCard}>

    <p style={s.cardEyebrow}>
      MAKE YOUR COACHING MORE PERSONAL
    </p>

    <h3 style={s.followUpTitle}>
      Tell Scoach a little more about you.
    </h3>

    <p style={s.followUpMessage}>
      {insight.followUp.message}
    </p>

    {/* QUESTIONS */}
    {insight.followUp.questions?.map((question) => (
      <div key={question.id} style={s.questionBlock}>

        <p style={s.questionLabel}>
          {question.label}
        </p>

        <div style={s.optionGrid}>
          {question.options?.map((option) => {
            const selected =
              extraContext[question.id] === option;

            return (
              <button
                key={option}
                onClick={() =>
                  setExtraContext((prev) => ({
                    ...prev,
                    [question.id]: option,
                  }))
                }
                style={{
                  ...s.optionButton,
                  ...(selected
                    ? s.optionButtonSelected
                    : {}),
                }}
              >
                {option}
              </button>
            );
          })}
        </div>

      </div>
    ))}

    {/* REFINE BUTTON — PUT IT HERE */}
    <button
      onClick={refinePlan}
      disabled={
        Object.keys(extraContext).length === 0 ||
        refining
      }
      style={{
        ...s.refineButton,
        ...(Object.keys(extraContext).length === 0
          ? s.refineButtonDisabled
          : {}),
      }}
    >
      {refining
        ? "REFINING YOUR PLAN..."
        : "REFINE MY PLAN →"}
    </button>

  </div>
)}
</div> )}{/* closes followUpCard */}

        {loading && (
          <div style={s.loadingCard}>
            <div style={s.spinner} />

            <h3 style={s.loadingTitle}>
              YOUR AI COACH IS ANALYSING...
            </h3>

            <p style={s.loadingText}>
              Looking at your training volume, pace and recent activity.
            </p>
          </div>
        )}



        {generatedAt && insight && (
          <div style={s.analysisMeta}>
            <span>
              Last analysed{" "}
              {new Date(generatedAt).toLocaleDateString()}
            </span>

            <button
              onClick={generateInsight}
              disabled={loading}
              style={s.regenerateButton}
            >
              ↻ REGENERATE
            </button>
          </div>
        )}
      </section>

      {/* TRAINING PROFILE */}
      <section style={s.section}>
        <div style={s.sectionHeader}>
          <div>
            <p style={s.eyebrow}>02 — ATHLETE PROFILE</p>
            <h2 style={s.sectionTitle}>YOUR TRAINING GOALS</h2>
          </div>

          <button
            onClick={() => setEditingProfile(!editingProfile)}
            style={s.editButton}
          >
            {editingProfile ? "CANCEL" : "EDIT"}
          </button>
        </div>

        {!editingProfile ? (
          <div style={s.profileGrid}>
            <ProfileCard
              label="GOAL"
              value={`${goal?.emoji || ""} ${goal?.label || "—"}`}
            />

            <ProfileCard
              label="TRAINING DAYS"
              value={`${profile.days} days / week`}
            />

            <ProfileCard
              label="5K EXPERIENCE"
              value={experience?.label || "—"}
            />

            <ProfileCard
              label="RUNNING HISTORY"
              value={duration?.label || "—"}
            />
          </div>
        ) : (
          <div style={s.editCard}>
            <div style={s.field}>
              <label style={s.fieldLabel}>TRAINING GOAL</label>

              <select
                value={profile.goal}
                onChange={(e) =>
                  updateProfile("goal", e.target.value)
                }
                style={s.select}
              >
                {GOALS.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.emoji} {goal.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={s.field}>
              <label style={s.fieldLabel}>TRAINING DAYS</label>

              <select
                value={profile.days}
                onChange={(e) =>
                  updateProfile("days", Number(e.target.value))
                }
                style={s.select}
              >
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day} days / week
                  </option>
                ))}
              </select>
            </div>

            <div style={s.field}>
              <label style={s.fieldLabel}>5K EXPERIENCE</label>

              <select
                value={profile.experience}
                onChange={(e) =>
                  updateProfile("experience", e.target.value)
                }
                style={s.select}
              >
                {EXPERIENCE.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={s.field}>
              <label style={s.fieldLabel}>RUNNING HISTORY</label>

              <select
                value={profile.duration}
                onChange={(e) =>
                  updateProfile("duration", e.target.value)
                }
                style={s.select}
              >
                {DURATION.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={s.editActions}>
              <button
                onClick={saveProfile}
                style={s.primaryButton}
              >
                SAVE PROFILE
              </button>

              <button
                onClick={() => setEditingProfile(false)}
                style={s.backButton}
              >
                CANCEL
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ASK YOUR COACH */}
      <section style={s.section}>
        <div style={s.sectionHeader}>
          <div>
            <p style={s.eyebrow}>03 — COACHING PROMPTS</p>
            <h2 style={s.sectionTitle}>WHAT SHOULD YOU ASK?</h2>
          </div>
        </div>

        <div style={s.promptGrid}>
          <PromptCard text="Am I improving?" />
          <PromptCard text="Am I training too much?" />
          <PromptCard text="How should I train this week?" />
          <PromptCard text="What should I improve?" />
        </div>

        <p style={s.promptNote}>
          More interactive coaching can be added here later. For now,
          your saved performance analysis gives you a consistent
          coaching baseline without repeatedly using AI credits.
        </p>
      </section>

      {/* ERROR */}
      {error && (
        <div style={s.error}>
          {error}
        </div>
      )}

    
    </div>
  );
}

function ProfileCard({ label, value }) {
  return (
    <div style={s.profileCard}>
      <span style={s.profileLabel}>{label}</span>
      <span style={s.profileValue}>{value}</span>
    </div>
  );
}

function PromptCard({ text }) {
  return (
    <div style={s.promptCard}>
      <span>{text}</span>
      <span style={s.promptArrow}>→</span>
    </div>
  );
}


const s = {
  page: {
    width: "100%",
    maxWidth: 1100,
    margin: "0 auto",
    padding: "30px 20px 60px",
    fontFamily: "'DM Sans', sans-serif",
    color: "#f0f0f0",
    boxSizing: "border-box",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 20,
    marginBottom: 42,
  },

  pageTitle: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 44,
    letterSpacing: 1,
    margin: 0,
  },

  pageSubtitle: {
    color: "#555",
    fontSize: 13,
    marginTop: 5,
  },

  section: {
    marginBottom: 42,
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 16,
  },

  eyebrow: {
    color: "#555",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    margin: 0,
  },

  sectionTitle: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 27,
    letterSpacing: 1,
    margin: "4px 0 0",
    color: "#d0d0d0",
  },

  primaryButton: {
    background: ORANGE,
    border: "none",
    color: "#fff",
    borderRadius: 8,
    padding: "12px 20px",
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: 0.3,
    cursor: "pointer",
    boxShadow: "0 4px 16px rgba(252,76,2,0.25)",
  },

  emptyCard: {
    background: "#111",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 14,
    padding: "42px 30px",
    textAlign: "center",
  },

  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    background: "rgba(252,76,2,0.1)",
    color: ORANGE,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 18px",
    fontSize: 24,
  },

  emptyTitle: {
    fontSize: 18,
    margin: "0 0 8px",
  },

  emptyText: {
    color: "#666",
    fontSize: 13,
    lineHeight: 1.7,
    maxWidth: 500,
    margin: "0 auto 22px",
  },

  loadingCard: {
    background: "#111",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 14,
    padding: "50px 30px",
    textAlign: "center",
  },

  spinner: {
    width: 30,
    height: 30,
    border: "3px solid rgba(252,76,2,0.2)",
    borderTop: `3px solid ${ORANGE}`,
    borderRadius: "50%",
    margin: "0 auto 18px",
    animation: "spin 0.8s linear infinite",
  },

  loadingTitle: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 22,
    letterSpacing: 1,
    margin: 0,
  },

  loadingText: {
    color: "#555",
    fontSize: 12,
    marginTop: 7,
  },

  insightCard: {
    background: "#111",
    border: "1px solid rgba(252,76,2,0.25)",
    borderRadius: 14,
    padding: "24px",
    display: "flex",
    gap: 18,
  },

  aiIcon: {
    flexShrink: 0,
    width: 38,
    height: 38,
    borderRadius: "50%",
    background: "rgba(252,76,2,0.1)",
    color: ORANGE,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
  },

  insightContent: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    minWidth: 0,
  },

  insightParagraph: {
    color: "#aaa",
    fontSize: 14,
    lineHeight: 1.8,
    margin: 0,
    whiteSpace: "pre-wrap",
  },

  savedBadge: {
    color: "#666",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: 1,
  },

  analysisMeta: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    color: "#444",
    fontSize: 11,
  },

  regenerateButton: {
    background: "transparent",
    border: "none",
    color: "#666",
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
  },

  profileGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 10,
  },

  profileCard: {
    background: "#111",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 12,
    padding: "17px",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },

  profileLabel: {
    color: "#444",
    fontSize: 9,
    fontWeight: 800,
    letterSpacing: 1,
  },

  profileValue: {
    color: "#bbb",
    fontSize: 13,
    fontWeight: 600,
  },

  editButton: {
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#666",
    borderRadius: 7,
    padding: "7px 13px",
    fontSize: 10,
    fontWeight: 800,
    cursor: "pointer",
  },

  editCard: {
    background: "#111",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 14,
    padding: 22,
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: 18,
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
  },

  fieldLabel: {
    color: "#555",
    fontSize: 9,
    fontWeight: 800,
    letterSpacing: 1,
  },

  select: {
    background: "#181818",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#ccc",
    borderRadius: 7,
    padding: "10px",
    fontSize: 12,
    outline: "none",
  },

  editActions: {
    gridColumn: "1 / -1",
    display: "flex",
    gap: 10,
    marginTop: 3,
  },

  backButton: {
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#666",
    borderRadius: 8,
    padding: "11px 18px",
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
  },

  promptGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: 10,
  },

  promptCard: {
    background: "#111",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 10,
    padding: "15px 17px",
    color: "#888",
    fontSize: 12,
    fontWeight: 600,
    display: "flex",
    justifyContent: "space-between",
  },

  promptArrow: {
    color: ORANGE,
  },

  promptNote: {
    color: "#3f3f3f",
    fontSize: 10,
    marginTop: 12,
    lineHeight: 1.6,
  },

  error: {
    background: "rgba(252,76,2,0.08)",
    border: "1px solid rgba(252,76,2,0.2)",
    color: ORANGE,
    borderRadius: 8,
    padding: "12px 15px",
    fontSize: 12,
  },

  cacheFooter: {
    textAlign: "center",
    marginTop: 20,
  },

  headerActions: {
  display: "flex",
  alignItems: "center",
  gap: 10,
},

clearButton: {
  background: "transparent",
  border: "1px solid rgba(255,255,255,0.1)",
  color: "#555",
  borderRadius: 7,
  padding: "10px 13px",
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: 0.5,
  cursor: "pointer",
},

  coachingReport: {
  display: "flex",
  flexDirection: "column",
  gap: 18,
},

reportSummary: {
  background: "#111",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 14,
  padding: 24,
  display: "flex",
  gap: 18,
},

reportEyebrow: {
  color: ORANGE,
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: 1,
  margin: "0 0 7px",
},

reportHeadline: {
  fontFamily: "'Bebas Neue', sans-serif",
  fontSize: 28,
  letterSpacing: 0.7,
  margin: "0 0 8px",
  color: "#eee",
},

reportDescription: {
  color: "#999",
  fontSize: 13,
  lineHeight: 1.7,
  margin: 0,
},

statsGrid: {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: 10,
},

statCard: {
  background: "#111",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 10,
  padding: "16px 18px",
  display: "flex",
  flexDirection: "column",
  gap: 5,
},

statValue: {
  color: ORANGE,
  fontSize: 20,
  fontWeight: 800,
},

statLabel: {
  color: "#555",
  fontSize: 10,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: 0.5,
},

twoColumn: {
  display: "grid",
  gridTemplateColumns: "repeat(2, 1fr)",
  gap: 12,
},

infoCard: {
  background: "#111",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 12,
  padding: 20,
},

cardEyebrow: {
  color: "#555",
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: 1,
  margin: "0 0 14px",
},

strengthItem: {
  color: "#aaa",
  fontSize: 12,
  lineHeight: 1.6,
  marginBottom: 10,
  display: "flex",
  gap: 9,
},

concernItem: {
  color: "#aaa",
  fontSize: 12,
  lineHeight: 1.6,
  marginBottom: 10,
  display: "flex",
  gap: 9,
},

check: {
  color: "#2ecc71",
  fontWeight: 800,
},

warning: {
  color: ORANGE,
  fontWeight: 800,
},

planSection: {
  display: "flex",
  flexDirection: "column",
  gap: 10,
},

runCard: {
  background: "#111",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 10,
  padding: "18px 20px",
},

runHeader: {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
},

runNumber: {
  color: "#555",
  fontSize: 9,
  fontWeight: 800,
  letterSpacing: 1,
},

runTitle: {
  color: "#ddd",
  fontSize: 16,
  margin: "3px 0 0",
},

runDistance: {
  color: ORANGE,
  fontSize: 16,
},

runDescription: {
  color: "#888",
  fontSize: 12,
  lineHeight: 1.6,
  margin: "12px 0 10px",
},

runTarget: {
  display: "inline-block",
  background: "rgba(255,255,255,0.04)",
  borderRadius: 6,
  padding: "6px 9px",
  color: "#666",
  fontSize: 10,
},

focusCard: {
  background: "rgba(252,76,2,0.06)",
  border: "1px solid rgba(252,76,2,0.25)",
  borderRadius: 12,
  padding: 20,
  display: "flex",
  gap: 15,
},

focusIcon: {
  fontSize: 22,
},

focusTitle: {
  color: ORANGE,
  fontSize: 18,
  margin: "0 0 6px",
},

focusDescription: {
  color: "#999",
  fontSize: 12,
  lineHeight: 1.7,
  margin: 0,
},

followUpCard: {
  background: "#111",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 14,
  padding: 22,
},

followUpTitle: {
  color: "#ddd",
  fontSize: 17,
  margin: "0 0 6px",
},

followUpMessage: {
  color: "#666",
  fontSize: 12,
  lineHeight: 1.6,
  marginBottom: 18,
},

questionGrid: {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: 8,
},

questionButton: {
  background: "#181818",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 8,
  padding: "11px",
  color: "#888",
  fontSize: 11,
  cursor: "pointer",
},

questionBlock: {
  marginBottom: 16,
},

questionLabel: {
  color: "#aaa",
  fontSize: 12,
  fontWeight: 600,
  margin: "0 0 8px",
},

optionGrid: {
  display: "flex",
  flexWrap: "wrap",
  gap: 7,
},

optionButton: {
  background: "#181818",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 7,
  padding: "9px 13px",
  color: "#777",
  fontSize: 11,
  cursor: "pointer",
  transition: "all 0.15s",
},

optionButtonSelected: {
  background: "rgba(252,76,2,0.12)",
  border: `1px solid ${ORANGE}`,
  color: "#fff",
},

refineButton: {
  marginTop: 8,
  background: ORANGE,
  border: "none",
  borderRadius: 8,
  padding: "12px 20px",
  color: "#fff",
  fontSize: 12,
  fontWeight: 800,
  cursor: "pointer",
},

refineButtonDisabled: {
  opacity: 0.3,
  cursor: "not-allowed",
},
};