// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell
} from "recharts";

import {
  getMe,
  getActivities,
  getStats,
  getWeeklyAnalytics,
  getAnalyticsSummary,
  getActivityTypeBreakdown,
  getPaceAnalysis,
  getPaceTrend,
  getCoachInsight,
  logout,
  getTrainingTrend,
  getWeeklyPerformance
} from "../utils/api";

import AICoach from "../components/AICoach";
import Activities from "../components/Activities";
import Share from "../components/Share";
import Performance from "./Performance";

const ORANGE = "#fc4c02";
const DARK = "#111";
const CARD = "#141414";

// ─── Helpers ────────────────────────────────────────────────────────────────

function metersToKm(m) { return (m / 1000).toFixed(1); }
function secsToPace(secs, distM) {
  if (!distM) return "—";
  const paceSecPerKm = secs / (distM / 1000);
  const min = Math.floor(paceSecPerKm / 60);
  const sec = Math.round(paceSecPerKm % 60).toString().padStart(2, "0");
  return `${min}:${sec}`;
}
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function secsToHHMM(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatPace(decimalMinutes) {
  if (decimalMinutes == null || isNaN(decimalMinutes)) {
    return "--";
  }

  const minutes = Math.floor(decimalMinutes);
  const seconds = Math.round((decimalMinutes - minutes) * 60);

  // Handle cases where rounding gives 60 seconds
  if (seconds === 60) {
    return `${minutes + 1}:00`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

// Group by activity type for pie
function groupByType(activities) {
  const types = {};
  activities.forEach(a => {
    types[a.type] = (types[a.type] || 0) + 1;
  });
  return Object.entries(types).map(([name, value]) => ({ name, value }));
}

// Last 10 runs pace trend


// ─── Subcomponents ───────────────────────────────────────────────────────────

function StatCard({ label, value, sub }) {
  return (
    <div style={s.statCard}>
      <span style={s.statLabel}>{label}</span>
      <span style={s.statValue}>{value}</span>
      {sub && <span style={s.statSub}>{sub}</span>}
    </div>
  );
}

function SectionTitle({ children }) {
  return <h2 style={s.sectionTitle}>{children}</h2>;
}

const PIE_COLORS = [ORANGE, "#f97316", "#fb923c", "#fdba74", "#fed7aa"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={s.tooltip}>
        <p style={{ color: "#aaa", fontSize: 12, marginBottom: 4 }}>{label}</p>
       <p style={{ color: ORANGE, fontWeight: 700 }}>
        {Number(payload[0].value).toFixed(1)} {payload[0].name}
      </p>
      </div>
    );
  }
  return null;
};

const PaceTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={s.tooltip}>
        <p style={{ color: "#aaa", fontSize: 12, marginBottom: 6 }}>
          {label}
        </p>

        {payload.map((item, index) => (
          <p
            key={index}
            style={{
              color: item.dataKey === "pace" ? ORANGE : "#888",
              fontWeight: 700,
              marginTop: 3,
            }}
          >
            {item.name}: {formatPace(Number(item.value))} /km
          </p>
        ))}
      </div>
    );
  }

  return null;
};

const PerformanceTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={s.tooltip}>
        <p style={{ color: "#aaa", fontSize: 12, marginBottom: 6 }}>
          {label}
        </p>

        {payload.map((item, index) => (
          <p
            key={index}
            style={{
              color: item.dataKey === "volume" ? ORANGE : "#888",
              fontWeight: 700,
              marginTop: 3,
            }}
          >
            {item.dataKey === "volume"
              ? `Training volume: ${Number(item.value).toFixed(1)} km`
              : `Running pace: ${formatPace(Number(item.value))} /km`}
          </p>
        ))}
      </div>
    );
  }

  return null;
};

// ─── Main Dashboard ──────────────────────────────────────────────────────────

export default function Dashboard() {
  const [athlete, setAthlete] = useState(null);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [weeklyAnalytics, setWeeklyAnalytics] = useState([]);
  const [weeklyType, setWeeklyType] = useState("all");
  const [weeklyPerformance, setWeeklyPerformance] = useState([]);
  const [timeRange, setTimeRange] = useState("6m");
  const [summary, setSummary] = useState(null);
  const [activityTypes, setActivityTypes] = useState([]);
  const [trainingTrend, setTrainingTrend] = useState(null);
  const [paceTrendData, setPaceTrendData] = useState([]);
  const [paceAnalysis, setPaceAnalysis] = useState(null);
  const [insight, setInsight] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    async function load() {
      try {
        const [
            meRes,
            actRes,
            statsRes,
            analyticsRes,
            summaryRes,
            activityTypesRes,
            trendRes,
            paceRes,
            paceTrendRes,
            performanceRes
          ] = await Promise.all([
            getMe(),
            getActivities(),
            getStats(),
            getWeeklyAnalytics("all", "6m"),
            getAnalyticsSummary("6m"),
            getActivityTypeBreakdown("6m"),
            getTrainingTrend("all", "6m"),
            getPaceAnalysis("6m"),
            getPaceTrend("6m"),
            getWeeklyPerformance("6m"),
          ]);

        console.log("📊 SUMMARY:", summaryRes.data);
        console.log("📈 TRAINING TREND:", trendRes.data);

        setAthlete(meRes.data);
        setActivities(actRes.data);
        setStats(statsRes.data);
        setWeeklyAnalytics(analyticsRes.data);
        setSummary(summaryRes.data);
        setActivityTypes(activityTypesRes.data);
        setTrainingTrend(trendRes.data);
        setPaceAnalysis(paceRes.data);
        setPaceTrendData(paceTrendRes.data);
        setWeeklyPerformance(performanceRes.data);
      } catch (err) {
        console.error("❌ Dashboard load error:", err);
        console.error("Response:", err.response?.data);
        console.error("Status:", err.response?.status);

        setError(
          err.response?.data?.error ||
          err.message ||
          "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function changeWeeklyType(type) {
  try {
    console.log("📊 Changing activity type to:", type);

    setWeeklyType(type);

    const [weeklyRes, trendRes] = await Promise.all([
      getWeeklyAnalytics(type, timeRange),
      getTrainingTrend(type, timeRange),
    ]);

    setWeeklyAnalytics(weeklyRes.data);
    setTrainingTrend(trendRes.data);

  } catch (err) {
    console.error("❌ Activity type change error:", err);
  }
}

  async function changeTimeRange(range) {
    try {
      console.log("📅 Changing dashboard range to:", range);

      setTimeRange(range);

      const [
        weeklyRes,
        summaryRes,
        activityTypesRes,
        trendRes,
        paceRes,
        paceTrendRes,
        performanceRes
      ] = await Promise.all([
        getWeeklyAnalytics(weeklyType, range),
        getAnalyticsSummary(range),
        getActivityTypeBreakdown(range),
        getTrainingTrend(weeklyType, range),
        getPaceAnalysis(range),
        getPaceTrend(range),
        getWeeklyPerformance(range),
      ]);

      console.log("📊 New weekly data:", weeklyRes.data);
      console.log("📊 New summary:", summaryRes.data);
      console.log("📈 New training trend:", trendRes.data);

      setWeeklyAnalytics(weeklyRes.data);
      setSummary(summaryRes.data);
      setActivityTypes(activityTypesRes.data);
      setTrainingTrend(trendRes.data);
      setPaceTrendData(paceTrendRes.data);
      setWeeklyPerformance(performanceRes.data);

    } catch (err) {
      console.error("❌ Time range error:", err);
      console.error("Response:", err.response?.data);
    }
  }

  async function fetchInsight() {
    setInsightLoading(true);
    try {
      const res = await getCoachInsight(activities);
      setInsight(res.data.insight);
    } catch {
      setInsight("Could not load insight. Check your Anthropic API key.");
    } finally {
      setInsightLoading(false);
    }
  }

  async function handleLogout() {
    await logout();
    window.location.href = "/";
  }

  if (loading) return (
    <div style={s.loadingScreen}>
      <div style={s.spinner} />
      <p style={{ color: "#555", marginTop: 16 }}>Loading your Strava data...</p>
    </div>
  );

  if (error) return (
    <div style={s.loadingScreen}>
      <p style={{ color: ORANGE }}>{error}</p>
    </div>
  );

  const weeklyData = weeklyAnalytics.map(week => ({
    week: formatDate(week.week),
    km: parseFloat(week.total_km),
  }));
  const typeData = activityTypes.map(type => ({
    name: type.name,
    value: Number(type.value),
  }));
  const paceData = paceTrendData.map((run, index, arr) => {
    const pace = Number(run.pace_min_per_km);

    const start = Math.max(0, index - 6);
    const recentRuns = arr
      .slice(start, index + 1)
      .map(r => Number(r.pace_min_per_km));

    const rollingAverage =
      recentRuns.reduce((sum, value) => sum + value, 0) /
      recentRuns.length;

    return {
      date: formatDate(run.start_date),
      pace,
      rollingPace: rollingAverage,
    };
});

  const totalRuns = Number(summary?.total_runs || 0);
  const totalKm = Number(summary?.total_distance_km || 0);
  const totalTimeHours = Number(summary?.total_training_hours || 0);
  const avgDistance = Number(summary?.avg_run_distance_km || 0);
  const performanceData = weeklyPerformance.map(week => ({
  date: formatDate(week.week),
  volume: Number(week.total_km),
  pace:
    week.avg_pace_min_per_km !== null
      ? Number(week.avg_pace_min_per_km)
      : null,
}));
  return (
    <div style={s.root}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <span style={s.logo}><span style={{ color: ORANGE }}>S</span>COACH</span>

        {athlete && (
          <div style={s.profile}>
            <img src={athlete.profile_medium} alt="avatar" style={s.avatar} />
            <div>
              <p style={s.profileName}>{athlete.firstname} {athlete.lastname}</p>
              <p style={s.profileSub}>{athlete.city || "Athlete"}</p>
            </div>
          </div>
        )}

        <nav style={s.nav}>
          {[
              { icon: "📊", label: "Dashboard", id: "dashboard" },
              { icon: "🏃", label: "Activities", id: "activities" },
              { icon: "📈", label: "Performance", id: "performance" },
              { icon: "🤖", label: "AI Coach", id: "coach" },
              { icon: "📤", label: "Share", id: "share" },
            ].map(item => (
                        <div key={item.id} onClick={() => setActiveTab(item.id)}
                style={{ ...s.navItem, ...(activeTab === item.id ? s.navItemActive : {}) }}>
                {item.icon} {item.label}
            </div>
            ))}
        </nav>

        <button onClick={handleLogout} style={s.logoutBtn}>Sign out</button>
      </aside>

      {/* Main content */}
      <main style={s.main}>
        {activeTab === "coach" && <AICoach activities={activities} />}
        {activeTab === "activities" && <Activities activities={activities} />}
        {activeTab === "performance" && (
          <Performance
            paceData={paceData}
            performanceData={performanceData}
            timeRange={timeRange}
            changeTimeRange={changeTimeRange}
          />
        )}
        {activeTab === "share" && <Share activities={activities} athlete={athlete} />}
        {activeTab === "dashboard" && <>
        

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.headerTitle}>Dashboard</h1>

            <p style={s.headerSub}>
              {timeRange === "1m" && "Last month"}
              {timeRange === "3m" && "Last 3 months"}
              {timeRange === "6m" && "Last 6 months"}
              {timeRange === "1y" && "Last year"}
              {timeRange === "all" && "All time"}
            </p>
          </div>

          <div style={s.headerActions}>

            <div style={s.rangeSelector}>
              {[
                { label: "1M", value: "1m" },
                { label: "3M", value: "3m" },
                { label: "6M", value: "6m" },
                { label: "1Y", value: "1y" },
                { label: "All", value: "all" },
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => changeTimeRange(option.value)}
                  style={{
                    ...s.rangeButton,
                    ...(timeRange === option.value ? s.rangeButtonActive : {}),
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <button
              onClick={fetchInsight}
              style={s.aiBtn}
              disabled={insightLoading}
            >
              {insightLoading ? "Analyzing..." : "Get AI Report"}
            </button>

          </div>
        </div>

        {/* AI Insight banner */}
        {insight && (
          <div style={s.insightBanner}>
            <span style={s.insightLabel}>🤖 AI Coach</span>
            <p style={s.insightText}>{insight}</p>
          </div>
        )}

        {/* Stat cards */}
        <div style={s.statGrid}>
          <StatCard
            label="Total Distance"
            value={`${totalKm.toFixed(1)} km`}
            sub={
              timeRange === "1m" ? "last month" :
              timeRange === "3m" ? "last 3 months" :
              timeRange === "6m" ? "last 6 months" :
              timeRange === "1y" ? "last year" :
              "all time"
            }
          />

          <StatCard
            label="Total Time"
            value={`${Math.floor(totalTimeHours)}h ${Math.round((totalTimeHours % 1) * 60)}m`}
            sub="moving time"
          />

          <StatCard
            label="Activities"
            value={summary?.total_activities || 0}
            sub={`${totalRuns} runs`}
          />

          <StatCard
            label="Avg Run Distance"
            value={`${avgDistance.toFixed(1)} km`}
            sub="per run"
          />
        </div>

        {trainingTrend && (
        <div style={s.trendCard}>
          <div>
            <span style={s.trendLabel}>Training Volume</span>

            <div style={s.trendValue}>
              {trainingTrend.trend_pct >= 0 ? "↑" : "↓"}{" "}
              {Math.abs(Number(trainingTrend.trend_pct)).toFixed(1)}%
            </div>

            <p style={s.trendDescription}>
              Average weekly volume{" "}
              {trainingTrend.trend_pct >= 0 ? "increased" : "decreased"}{" "}
              compared with the previous {timeRange === "1m" ? "2" :
                      timeRange === "3m" ? "6" :
                      timeRange === "6m" ? "12" :
                      timeRange === "1y" ? "26" : "4"}-week period.
            </p>
          </div>

          <div style={s.trendStats}>
          <div style={s.trendStat}>
            <span style={s.trendStatLabel}>
              Recent {timeRange === "1m" ? "2" :
                      timeRange === "3m" ? "6" :
                      timeRange === "6m" ? "12" :
                      timeRange === "1y" ? "26" : "4"} weeks
            </span>
            <strong style={s.trendStatValue}>
              {Number(trainingTrend.recent_avg_weekly_km).toFixed(1)} km/week
            </strong>
          </div>

          <div style={s.trendStat}>
            <span style={s.trendStatLabel}>
              Previous {timeRange === "1m" ? "2" :
                        timeRange === "3m" ? "6" :
                        timeRange === "6m" ? "12" :
                        timeRange === "1y" ? "26" : "4"} weeks
            </span>
            <strong style={s.trendStatValue}>
              {Number(trainingTrend.previous_avg_weekly_km).toFixed(1)} km/week
            </strong>
          </div>
        </div>
        </div>
)}

        {/* Charts row */}
        <div style={s.chartsRow}>
          {/* Weekly mileage bar chart */}
          <div style={s.chartCard}>
            <div style={s.chartHeader}>
              <SectionTitle>Weekly Distance (km)</SectionTitle>

             <div style={s.chartFilters}>
                {[
                  { label: "All", value: "all" },
                  { label: "Running", value: "run" },
                  { label: "Cycling", value: "ride" },
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => changeWeeklyType(option.value)}
                    style={{
                      ...s.filterButton,
                      ...(weeklyType === option.value ? s.filterButtonActive : {}),
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={weeklyData}
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
              >
                <XAxis
                  dataKey="week"
                  tick={{ fill: "#555", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fill: "#555", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: ORANGE, strokeWidth: 1 }}
                />

                <Bar
                  dataKey="km"
                  name="km"
                  fill={ORANGE}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* Activity type pie */}
          <div style={{ ...s.chartCard, maxWidth: 260 }}>
            <SectionTitle>Activity Types</SectionTitle>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                  dataKey="value" nameKey="name" paddingAngle={3}>
                  {typeData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: DARK, border: "1px solid #222", borderRadius: 8 }}
                  labelStyle={{ color: "#aaa" }} itemStyle={{ color: ORANGE }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={s.legend}>
              {typeData.map((t, i) => (
                <div key={t.name} style={s.legendItem}>
                  <div style={{ ...s.legendDot, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span>{t.name} ({t.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent activities table */}
        <div style={s.chartCard}>
          <SectionTitle>Recent Activities</SectionTitle>
          <table style={s.table}>
            <thead>
              <tr>
                {["Date", "Name", "Type", "Distance", "Time", "Pace"].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activities.slice(0, 8).map(a => (
                <tr key={a.id} style={s.tr}>
                  <td style={s.td}>{formatDate(a.start_date_local)}</td>
                  <td style={{ ...s.td, color: "#f0f0f0", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</td>
                  <td style={s.td}>
                    <span style={s.typeBadge}>{a.type}</span>
                  </td>
                  <td style={s.td}>{metersToKm(a.distance)} km</td>
                  <td style={s.td}>{secsToHHMM(a.moving_time)}</td>
                  <td style={s.td}>{a.type === "Run" ? secsToPace(a.moving_time, a.distance) + " /km" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>}
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0a; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
      `}</style>
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = {
  root: {
    display: "flex",
    minHeight: "100vh",
    background: "#0a0a0a",
    fontFamily: "'DM Sans', sans-serif",
    color: "#f0f0f0",
  },
  sidebar: {
    width: 220,
    minHeight: "100vh",
    background: DARK,
    borderRight: "1px solid rgba(255,255,255,0.06)",
    display: "flex",
    flexDirection: "column",
    padding: "28px 20px",
    gap: 24,
    position: "sticky",
    top: 0,
    height: "100vh",
  },
  logo: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 26,
    letterSpacing: 3,
    color: "#f0f0f0",
  },
  profile: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 0",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: "50%",
    border: `2px solid ${ORANGE}`,
  },
  profileName: {
    fontSize: 13,
    fontWeight: 600,
    color: "#f0f0f0",
  },
  profileSub: {
    fontSize: 11,
    color: "#555",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    flex: 1,
  },
  navItem: {
    padding: "10px 14px",
    borderRadius: 8,
    fontSize: 14,
    color: "#555",
    cursor: "pointer",
    transition: "background 0.15s",
  },
  navItemActive: {
    background: "rgba(252,76,2,0.1)",
    color: ORANGE,
    fontWeight: 600,
  },
  logoutBtn: {
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "#555",
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: 13,
    cursor: "pointer",
    textAlign: "left",
  },
  main: {
    flex: 1,
    padding: "32px 36px",
    display: "flex",
    flexDirection: "column",
    gap: 24,
    maxWidth: 1100,
    animation: "fadeUp 0.5s ease forwards",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 40,
    letterSpacing: 2,
    color: "#f0f0f0",
  },
  headerSub: {
    fontSize: 13,
    color: "#555",
    marginTop: 2,
  },
  aiBtn: {
    background: ORANGE,
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "12px 24px",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 16px rgba(252,76,2,0.3)",
  },
  insightBanner: {
    background: "rgba(252,76,2,0.06)",
    border: "1px solid rgba(252,76,2,0.2)",
    borderRadius: 12,
    padding: "16px 20px",
  },
  insightLabel: {
    fontSize: 11,
    color: ORANGE,
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: "uppercase",
    display: "block",
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    color: "#aaa",
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 16,
  },
  statCard: {
    background: CARD,
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  statLabel: {
    fontSize: 11,
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  statValue: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 36,
    color: ORANGE,
    letterSpacing: 1,
    lineHeight: 1.1,
  },
  statSub: {
    fontSize: 11,
    color: "#444",
  },
  chartsRow: {
    display: "flex",
    gap: 16,
  },
  chartCard: {
    flex: 1,
    background: CARD,
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: "20px 24px",
  },
  sectionTitle: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 18,
    letterSpacing: 1,
    color: "#888",
    marginBottom: 16,
  },
  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px 14px",
    marginTop: 8,
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 12,
    color: "#666",
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    fontSize: 11,
    color: "#444",
    textTransform: "uppercase",
    letterSpacing: 1,
    textAlign: "left",
    padding: "8px 12px",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  },
  tr: {
    borderBottom: "1px solid rgba(255,255,255,0.03)",
  },
  td: {
    fontSize: 13,
    color: "#666",
    padding: "10px 12px",
  },
  typeBadge: {
    background: "rgba(252,76,2,0.1)",
    color: ORANGE,
    fontSize: 11,
    fontWeight: 600,
    padding: "3px 8px",
    borderRadius: 4,
  },
  tooltip: {
    background: "#1a1a1a",
    border: "1px solid #222",
    borderRadius: 8,
    padding: "8px 12px",
  },
  loadingScreen: {
    background: "#0a0a0a",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  spinner: {
    width: 32,
    height: 32,
    border: `3px solid rgba(252,76,2,0.2)`,
    borderTop: `3px solid ${ORANGE}`,
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  
  trendCard: {
  background: CARD,
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: 12,
  padding: "20px 24px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 24,
  },

  trendLabel: {
    fontSize: 11,
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  trendValue: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 32,
    color: ORANGE,
    marginTop: 4,
  },

  trendDescription: {
    fontSize: 13,
    color: "#777",
    marginTop: 4,
  },

  trendStats: {
    display: "flex",
    gap: 32,
  },

  trendStat: {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  },

  trendStatLabel: {
    fontSize: 11,
    color: "#555",
  },

  trendStatValue: {
    fontSize: 15,
    color: "#ddd",
  },

  chartHeader: {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 16,
  },

  chartFilters: {
    display: "flex",
    gap: 6,
  },

  filterButton: {
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "#555",
    borderRadius: 6,
    padding: "5px 10px",
    fontSize: 11,
    cursor: "pointer",
  },

  filterButtonActive: {
    background: "rgba(252,76,2,0.1)",
    border: `1px solid ${ORANGE}`,
    color: ORANGE,
  },
  headerActions: {
  display: "flex",
  alignItems: "center",
  gap: 12,
},

rangeSelector: {
  display: "flex",
  gap: 4,
  background: "#141414",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: 8,
  padding: 4,
  },

  rangeButton: {
    background: "transparent",
    border: "none",
    color: "#555",
    borderRadius: 5,
    padding: "7px 11px",
    fontSize: 11,
    fontWeight: 600,
    cursor: "pointer",
  },

  rangeButtonActive: {
    background: ORANGE,
    color: "#fff",
  },
};
