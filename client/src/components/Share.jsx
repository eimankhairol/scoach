// src/components/Share.jsx
import { useState, useRef } from "react";
import { getCoachInsight } from "../utils/api";

const ORANGE = "#fc4c02";

function metersToKm(m) { return (m / 1000).toFixed(1); }
function secsToHHMM(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function Share({ activities, athlete }) {
  const [caption, setCaption] = useState(null);
  const [loading, setLoading] = useState(false);
  const cardRef = useRef(null);

  // This month's activities
  const now = new Date();
  const thisMonth = activities.filter(a => {
    const d = new Date(a.start_date_local);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalKm = parseFloat(metersToKm(thisMonth.reduce((s, a) => s + a.distance, 0)));
  const totalTime = thisMonth.reduce((s, a) => s + a.moving_time, 0);
  const totalCount = thisMonth.length;
  const monthName = now.toLocaleDateString("en-US", { month: "long" });

  async function generateCaption() {
    setLoading(true);
    try {
      const res = await getCoachInsight(thisMonth, {
        goal: "share_card",
        customPrompt: `Generate a single fun, casual, hype caption (max 20 words) for someone who ran ${totalKm}km across ${totalCount} activities this month. No hashtags. Just pure energy.`,
      });
      setCaption(res.data.insight);
    } catch {
      setCaption("crushing it one km at a time 🔥");
    } finally {
      setLoading(false);
    }
  }

  async function downloadCard() {
    // Use html2canvas if available, otherwise just copy text
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(cardRef.current, { backgroundColor: null, scale: 2 });
      const link = document.createElement("a");
      link.download = `scoach-${monthName.toLowerCase()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch {
      alert("install html2canvas to download: npm install html2canvas");
    }
  }

  return (
    <div style={s.root}>
      <div style={s.header}>
        <h1 style={s.title}>share your month 📤</h1>
        <p style={s.sub}>generate a card to flex your {monthName} stats</p>
      </div>

      {/* The shareable card */}
      <div style={s.cardWrap}>
        <div ref={cardRef} style={s.card}>
          {/* Card header */}
          <div style={s.cardTop}>
            <span style={s.cardLogo}><span style={{ color: ORANGE }}>S</span>COACH</span>
            <span style={s.cardMonth}>{monthName} {now.getFullYear()}</span>
          </div>

          {/* Athlete name */}
          {athlete && (
            <p style={s.cardAthlete}>{athlete.firstname} {athlete.lastname}</p>
          )}

          {/* Big stat */}
          <div style={s.cardBigStat}>
            <span style={s.cardBigNum}>{totalKm}</span>
            <span style={s.cardBigUnit}>km</span>
          </div>

          {/* Sub stats */}
          <div style={s.cardSubStats}>
            <div style={s.cardSubStat}>
              <span style={s.cardSubVal}>{totalCount}</span>
              <span style={s.cardSubLabel}>activities</span>
            </div>
            <div style={s.cardDivider} />
            <div style={s.cardSubStat}>
              <span style={s.cardSubVal}>{secsToHHMM(totalTime)}</span>
              <span style={s.cardSubLabel}>time</span>
            </div>
          </div>

          {/* AI Caption */}
          {caption && (
            <p style={s.cardCaption}>"{caption}"</p>
          )}

          {!caption && (
            <p style={s.cardCaptionPlaceholder}>tap below to generate your caption ✨</p>
          )}

          {/* Footer */}
          <p style={s.cardFooter}>strava + claude ai</p>
        </div>
      </div>

      {/* Actions */}
      <div style={s.actions}>
        <button onClick={generateCaption} disabled={loading}
          style={{ ...s.btn, ...(loading ? s.btnDisabled : {}) }}>
          {loading ? "generating... 🤔" : caption ? "🔄 new caption" : "Generate caption"}
        </button>
        <button onClick={downloadCard} style={s.btnSecondary}>
          ⬇️ Download card
        </button>
      </div>

    
    </div>
  );
}

const s = {
  root: { display: "flex", flexDirection: "column", gap: 24, fontFamily: "'DM Sans', sans-serif", alignItems: "flex-start" },
  header: {},
  title: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 1, color: "#f0f0f0" },
  sub: { fontSize: 13, color: "#555", marginTop: 2, fontWeight: 500 },
  cardWrap: { display: "flex", justifyContent: "center", width: "100%" },
  card: {
    background: "#0d0d0d",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 24,
    padding: "36px",
    width: 340,
    display: "flex",
    flexDirection: "column",
    gap: 20,
    boxShadow: "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(252,76,2,0.1)",
    position: "relative",
    overflow: "hidden",
  },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  cardLogo: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 3, color: "#f0f0f0" },
  cardMonth: { fontSize: 12, color: "#444", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 },
  cardAthlete: { fontSize: 15, fontWeight: 700, color: "#888" },
  cardBigStat: { display: "flex", alignItems: "flex-end", gap: 6 },
  cardBigNum: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 80, color: ORANGE, lineHeight: 1,
    letterSpacing: -2,
  },
  cardBigUnit: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 32, color: "#333", marginBottom: 10, letterSpacing: 1,
  },
  cardSubStats: { display: "flex", alignItems: "center", gap: 20 },
  cardSubStat: { display: "flex", flexDirection: "column", gap: 2 },
  cardSubVal: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color: "#f0f0f0", letterSpacing: 1 },
  cardSubLabel: { fontSize: 11, color: "#444", textTransform: "uppercase", letterSpacing: 1 },
  cardDivider: { width: 1, height: 36, background: "rgba(255,255,255,0.06)" },
  cardCaption: { fontSize: 13, color: "#666", fontStyle: "italic", lineHeight: 1.6, borderLeft: `2px solid ${ORANGE}`, paddingLeft: 12 },
  cardCaptionPlaceholder: { fontSize: 12, color: "#2a2a2a", fontStyle: "italic" },
  cardFooter: { fontSize: 11, color: "#2a2a2a", textTransform: "uppercase", letterSpacing: 2, marginTop: 4 },
  actions: { display: "flex", gap: 12 },
  btn: {
    background: ORANGE, border: "none", color: "#fff",
    borderRadius: 8, padding: "12px 24px",
    fontSize: 14, fontWeight: 700, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    boxShadow: "0 4px 16px rgba(252,76,2,0.3)",
    transition: "opacity 0.2s",
  },
  btnDisabled: { opacity: 0.4, cursor: "not-allowed" },
  btnSecondary: {
    background: "#111", border: "1px solid rgba(255,255,255,0.08)",
    color: "#888", borderRadius: 8, padding: "12px 24px",
    fontSize: 14, fontWeight: 600, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },
  hint: { fontSize: 12, color: "#333", fontWeight: 500 },
  code: { background: "#1a1a1a", padding: "2px 6px", borderRadius: 4, color: "#666", fontSize: 12 },
};