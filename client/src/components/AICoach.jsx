// src/components/AICoach.jsx
import { useState } from "react";
import { getCoachInsight } from "../utils/api";

const ORANGE = "#fc4c02";

const GOALS = [
  { id: "5k",      label: "5K",             emoji: "🏁" },
  { id: "10k",     label: "10K",            emoji: "🎯" },
  { id: "half",    label: "Half Marathon",  emoji: "🏃" },
  { id: "full",    label: "Full Marathon",  emoji: "💪" },
  { id: "fitness", label: "Just Stay Fit",  emoji: "✨" },
];
const DAYS = [2, 3, 4, 5, 6];
const EXPERIENCE = [
  { id: "beginner", label: "beginner",      sub: "no 5k time yet",   emoji: "🌱" },
  { id: "under25",  label: "under 25 min",  sub: "still building",   emoji: "🚶" },
  { id: "2025",     label: "20–25 min",     sub: "getting solid",    emoji: "🏃" },
  { id: "1520",     label: "15–20 min",     sub: "pretty quick",     emoji: "⚡" },
  { id: "under15",  label: "under 15 min",  sub: "speedy",           emoji: "🔥" },
];
const DURATION = [
  { id: "fresh",    label: "just started",  sub: "< 3 months",   emoji: "🌱" },
  { id: "some",     label: "a little while",sub: "3–12 months",  emoji: "📅" },
  { id: "year",     label: "over a year",   sub: "1–3 years",    emoji: "🗓️" },
  { id: "veteran",  label: "long time",     sub: "3+ years",     emoji: "🏅" },
];

const steps = ["goal", "days", "experience", "duration"];

export default function AICoach({ activities }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ goal: null, days: null, experience: null, duration: null });
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState(null);
  const [error, setError] = useState(null);

  const current = steps[step];
  const canNext = answers[current] !== null;

  function select(key, val) { setAnswers(a => ({ ...a, [key]: val })); }
  function back() { setStep(s => s - 1); }

  async function next() {
    if (step < steps.length - 1) { setStep(s => s + 1); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await getCoachInsight(activities, answers);
      setInsight(res.data.insight);
    } catch {
      setError("couldn't reach the coach — check your API key 😬");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep(0);
    setAnswers({ goal: null, days: null, experience: null, duration: null });
    setInsight(null);
    setError(null);
  }

  if (loading) return (
    <div style={s.centered}>
      <div style={s.spinner} />
      <p style={s.loadingText}>your ai coach is cooking... 🤔</p>
    </div>
  );

  if (insight) return (
    <div style={s.insightWrap}>
      <div style={s.insightHeader}>
        <span style={{ fontSize: 40 }}>🤖</span>
        <div>
          <h2 style={s.insightTitle}>your coaching report</h2>
          <p style={s.insightSub}>based on your profile + strava data</p>
        </div>
      </div>
      <div style={s.insightBody}>
        {insight.split("\n\n").filter(Boolean).map((para, i) => (
          <p key={i} style={s.insightPara}>{para}</p>
        ))}
      </div>
      {error && <p style={{ color: ORANGE, fontSize: 13 }}>{error}</p>}
      <div style={s.insightFooter}>
        <button onClick={reset} style={s.backBtn}>← redo my profile</button>
        <button onClick={next} style={s.nextBtn}>🔄 regenerate</button>
      </div>
    </div>
  );

  return (
    <div style={s.root}>
      {/* Progress */}
      <div style={s.progressWrap}>
        {steps.map((_, i) => (
          <div key={i} style={{ ...s.dot, ...(i <= step ? s.dotActive : {}) }} />
        ))}
        <span style={s.progressText}>step {step + 1} of {steps.length}</span>
      </div>

      <div style={s.stepWrap}>
        {/* GOAL */}
        {current === "goal" && <>
          <p style={s.stepLabel}>what are you training for?</p>
          <div style={s.grid3}>
            {GOALS.map(g => (
              <OptionBtn key={g.id} active={answers.goal === g.id} onClick={() => select("goal", g.id)}
                emoji={g.emoji} label={g.label} />
            ))}
          </div>
        </>}

        {/* DAYS */}
        {current === "days" && <>
          <p style={s.stepLabel}>how many days a week can you train?</p>
          <div style={s.grid5}>
            {DAYS.map(d => (
              <OptionBtn key={d} active={answers.days === d} onClick={() => select("days", d)}
                emoji={String(d)} label="days" />
            ))}
          </div>
        </>}

        {/* EXPERIENCE */}
        {current === "experience" && <>
          <p style={s.stepLabel}>what's your 5k time?</p>
          <div style={s.grid3}>
            {EXPERIENCE.map(e => (
              <OptionBtn key={e.id} active={answers.experience === e.id} onClick={() => select("experience", e.id)}
                emoji={e.emoji} label={e.label} sub={e.sub} />
            ))}
          </div>
        </>}

        {/* DURATION */}
        {current === "duration" && <>
          <p style={s.stepLabel}>how long have you been running?</p>
          <div style={s.grid2}>
            {DURATION.map(d => (
              <OptionBtn key={d.id} active={answers.duration === d.id} onClick={() => select("duration", d.id)}
                emoji={d.emoji} label={d.label} sub={d.sub} />
            ))}
          </div>
        </>}
      </div>

      {error && <p style={{ color: ORANGE, fontSize: 13 }}>{error}</p>}

      <div style={s.navRow}>
        {step > 0 && <button onClick={back} style={s.backBtn}>← back</button>}
        <button onClick={next} disabled={!canNext}
          style={{ ...s.nextBtn, ...(!canNext ? s.disabledBtn : {}) }}>
          {step === steps.length - 1 ? "get my coaching plan 🚀" : "next →"}
        </button>
      </div>
    </div>
  );
}

function OptionBtn({ active, onClick, emoji, label, sub }) {
  return (
    <button onClick={onClick} style={{ ...s.optBtn, ...(active ? s.optBtnActive : {}) }}>
      <span style={s.optEmoji}>{emoji}</span>
      <span style={s.optLabel}>{label}</span>
      {sub && <span style={s.optSub}>{sub}</span>}
    </button>
  );
}

const s = {
  root: {
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: 28,
    padding: "32px 0",
    fontFamily: "'DM Sans', sans-serif",
  },
  centered: {
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    padding: "60px 0", gap: 16,
    fontFamily: "'DM Sans', sans-serif",
  },
  spinner: {
    width: 32, height: 32,
    border: "3px solid rgba(252,76,2,0.2)",
    borderTop: `3px solid ${ORANGE}`,
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: { color: "#555", fontSize: 14, fontWeight: 500 },
  progressWrap: { display: "flex", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: "50%", background: "#222", transition: "background 0.3s" },
  dotActive: { background: ORANGE },
  progressText: { fontSize: 12, color: "#444", marginLeft: 6, fontWeight: 500 },
  stepWrap: { width: "100%", maxWidth: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 },
  stepLabel: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 28, letterSpacing: 1,
    color: "#f0f0f0", textAlign: "center",
  },
  grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, width: "100%" },
  grid5: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, width: "100%" },
  grid2: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, width: "100%" },
  optBtn: {
    background: "#111", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12, padding: "16px 10px",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
    cursor: "pointer", transition: "border-color 0.15s, background 0.15s",
    fontFamily: "'DM Sans', sans-serif",
  },
  optBtnActive: { border: `2px solid ${ORANGE}`, background: "rgba(252,76,2,0.08)" },
  optEmoji: { fontSize: 26 },
  optLabel: { fontSize: 12, fontWeight: 600, color: "#f0f0f0" },
  optSub: { fontSize: 10, color: "#555" },
  navRow: { display: "flex", gap: 12, alignItems: "center" },
  backBtn: {
    background: "transparent", border: "1px solid rgba(255,255,255,0.1)",
    color: "#555", borderRadius: 8, padding: "11px 20px",
    fontSize: 13, fontWeight: 600, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },
  nextBtn: {
    background: ORANGE, border: "none", color: "#fff",
    borderRadius: 8, padding: "12px 24px",
    fontSize: 14, fontWeight: 700, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    boxShadow: "0 4px 16px rgba(252,76,2,0.3)",
    transition: "opacity 0.2s",
  },
  disabledBtn: { opacity: 0.3, cursor: "not-allowed", boxShadow: "none" },
  insightWrap: {
    display: "flex", flexDirection: "column", gap: 20,
    padding: "24px 0", fontFamily: "'DM Sans', sans-serif",
    maxWidth: 560,
  },
  insightHeader: { display: "flex", alignItems: "center", gap: 14 },
  insightTitle: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 28, letterSpacing: 1, color: "#f0f0f0",
  },
  insightSub: { fontSize: 12, color: "#444", fontWeight: 500, marginTop: 2 },
  insightBody: {
    background: "#111", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 14, padding: "20px",
    display: "flex", flexDirection: "column", gap: 14,
  },
  insightPara: { fontSize: 13, color: "#888", lineHeight: 1.8, fontWeight: 500 },
  insightFooter: { display: "flex", gap: 10 },
};