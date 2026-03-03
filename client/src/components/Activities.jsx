// src/components/Activities.jsx
import { useState } from "react";

const ORANGE = "#fc4c02";

function metersToKm(m) { return (m / 1000).toFixed(1); }
function secsToHHMM(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
function secsToPace(secs, distM) {
  if (!distM) return "—";
  const ppm = secs / (distM / 1000) / 60;
  const min = Math.floor(ppm);
  const sec = Math.round((ppm - min) * 60).toString().padStart(2, "0");
  return `${min}:${sec} /km`;
}
function formatDate(d) {
  return new Date(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

const TYPE_EMOJI = { Run: "🏃", Ride: "🚴", Swim: "🏊", Walk: "🚶", WeightTraining: "🏋️", Workout: "💪" };

export default function Activities({ activities }) {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const types = ["All", ...Array.from(new Set(activities.map(a => a.type)))];
  const filtered = filter === "All" ? activities : activities.filter(a => a.type === filter);

  if (selected) return (
    <div style={s.detailWrap}>
      <button onClick={() => setSelected(null)} style={s.backBtn}>← back to activities</button>
      <div style={s.detailCard}>
        <div style={s.detailHeader}>
          <span style={{ fontSize: 40 }}>{TYPE_EMOJI[selected.type] || "🏅"}</span>
          <div>
            <h2 style={s.detailName}>{selected.name}</h2>
            <p style={s.detailDate}>{formatDate(selected.start_date_local)}</p>
          </div>
          <span style={s.typeBadge}>{selected.type}</span>
        </div>
        <div style={s.detailStats}>
          {[
            { label: "distance",  value: `${metersToKm(selected.distance)} km` },
            { label: "time",      value: secsToHHMM(selected.moving_time) },
            { label: "pace",      value: selected.type === "Run" ? secsToPace(selected.moving_time, selected.distance) : "—" },
            { label: "elevation", value: `${Math.round(selected.total_elevation_gain)}m` },
            { label: "avg hr",    value: selected.average_heartrate ? `${Math.round(selected.average_heartrate)} bpm` : "—" },
            { label: "kudos",     value: `${selected.kudos_count} 👏` },
          ].map(stat => (
            <div key={stat.label} style={s.detailStat}>
              <span style={s.detailStatLabel}>{stat.label}</span>
              <span style={s.detailStatValue}>{stat.value}</span>
            </div>
          ))}
        </div>
        {selected.description && (
          <p style={s.detailDesc}>"{selected.description}"</p>
        )}
      </div>
    </div>
  );

  return (
    <div style={s.root}>
      <div style={s.header}>
        <h1 style={s.title}>activities 🏃</h1>
        <p style={s.sub}>{filtered.length} activities{filter !== "All" ? ` · ${filter}` : ""}</p>
      </div>

      {/* Filter pills */}
      <div style={s.filters}>
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)}
            style={{ ...s.pill, ...(filter === t ? s.pillActive : {}) }}>
            {TYPE_EMOJI[t] || "🏅"} {t}
          </button>
        ))}
      </div>

      {/* Activity list */}
      <div style={s.list}>
        {filtered.map(a => (
          <div key={a.id} className="activity-row" style={s.row} onClick={() => setSelected(a)}>
            <span style={s.rowEmoji}>{TYPE_EMOJI[a.type] || "🏅"}</span>
            <div style={s.rowMain}>
              <p style={s.rowName}>{a.name}</p>
              <p style={s.rowDate}>{formatDate(a.start_date_local)}</p>
            </div>
            <div style={s.rowStats}>
              <span style={s.rowStat}>{metersToKm(a.distance)} km</span>
              <span style={s.rowStat}>{secsToHHMM(a.moving_time)}</span>
              {a.type === "Run" && <span style={s.rowStat}>{secsToPace(a.moving_time, a.distance)}</span>}
            </div>
            <span style={s.rowChevron}>→</span>
          </div>
        ))}
      </div>

      <style>{`
        .activity-row:hover { background: #1a1a1a !important; cursor: pointer; }
      `}</style>
    </div>
  );
}

const s = {
  root: { display: "flex", flexDirection: "column", gap: 20, fontFamily: "'DM Sans', sans-serif" },
  header: {},
  title: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 1, color: "#f0f0f0" },
  sub: { fontSize: 13, color: "#555", marginTop: 2, fontWeight: 500 },
  filters: { display: "flex", gap: 8, flexWrap: "wrap" },
  pill: {
    background: "#111", border: "1px solid rgba(255,255,255,0.08)",
    color: "#555", borderRadius: 100, padding: "7px 16px",
    fontSize: 13, fontWeight: 600, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
  },
  pillActive: { background: "rgba(252,76,2,0.1)", border: `1px solid ${ORANGE}`, color: ORANGE },
  list: { display: "flex", flexDirection: "column", gap: 6 },
  row: {
    display: "flex", alignItems: "center", gap: 14,
    background: "#111", border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 12, padding: "14px 18px",
    transition: "background 0.15s",
  },
  rowEmoji: { fontSize: 24, width: 32, textAlign: "center" },
  rowMain: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: 600, color: "#f0f0f0" },
  rowDate: { fontSize: 12, color: "#555", marginTop: 2 },
  rowStats: { display: "flex", gap: 16 },
  rowStat: { fontSize: 13, color: "#666", fontWeight: 500 },
  rowChevron: { fontSize: 14, color: "#333" },
  typeBadge: {
    background: "rgba(252,76,2,0.1)", color: ORANGE,
    fontSize: 11, fontWeight: 600, padding: "4px 10px",
    borderRadius: 6, marginLeft: "auto",
  },
  backBtn: {
    background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
    color: "#555", borderRadius: 8, padding: "10px 16px",
    fontSize: 13, fontWeight: 600, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif", marginBottom: 16,
  },
  detailWrap: { fontFamily: "'DM Sans', sans-serif" },
  detailCard: {
    background: "#111", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 16, padding: "28px",
    display: "flex", flexDirection: "column", gap: 24,
  },
  detailHeader: { display: "flex", alignItems: "center", gap: 16 },
  detailName: { fontSize: 22, fontWeight: 700, color: "#f0f0f0" },
  detailDate: { fontSize: 13, color: "#555", marginTop: 4 },
  detailStats: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 },
  detailStat: {
    background: "#141414", borderRadius: 10, padding: "16px",
    display: "flex", flexDirection: "column", gap: 4,
  },
  detailStatLabel: { fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1 },
  detailStatValue: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, color: ORANGE, letterSpacing: 1 },
  detailDesc: { fontSize: 14, color: "#555", fontStyle: "italic", lineHeight: 1.7 },
};