import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const ORANGE = "#fc4c02";

function formatPace(decimalMinutes) {
  if (decimalMinutes == null || isNaN(decimalMinutes)) {
    return "--";
  }

  const minutes = Math.floor(decimalMinutes);
  const seconds = Math.round((decimalMinutes - minutes) * 60);

  if (seconds === 60) {
    return `${minutes + 1}:00`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function PerformanceTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  return (
    <div style={styles.tooltip}>
      <p style={styles.tooltipLabel}>{label}</p>

      {payload.map((item, index) => (
        <p
          key={index}
          style={{
            color: item.dataKey === "volume" ? ORANGE : "#888",
            fontWeight: 700,
            margin: "4px 0",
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

export default function Performance({
  paceData,
  performanceData,
  timeRange,
  changeTimeRange,
}) {
  return (
    <div style={styles.page}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Performance</h1>

          <p style={styles.subtitle}>
            {timeRange === "1m" && "Last month"}
            {timeRange === "3m" && "Last 3 months"}
            {timeRange === "6m" && "Last 6 months"}
            {timeRange === "1y" && "Last year"}
            {timeRange === "all" && "All time"}
          </p>
        </div>

        <div style={styles.rangeSelector}>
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
                ...styles.rangeButton,
                ...(timeRange === option.value
                  ? styles.rangeButtonActive
                  : {}),
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pace */}
      {paceData.length > 0 && (
        <div style={styles.chartCard}>
          <h2 style={styles.sectionTitle}>
            Running Pace Over Time
          </h2>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={paceData}
              margin={{
                top: 10,
                right: 20,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid
                stroke="#1a1a1a"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="date"
                tick={{ fill: "#555", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                reversed
                tickFormatter={formatPace}
                tick={{ fill: "#555", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={50}
              />

              <Tooltip
                formatter={(value) => [
                  `${formatPace(Number(value))} /km`,
                  "Pace",
                ]}
              />

              <Line
                type="monotone"
                dataKey="pace"
                stroke={ORANGE}
                strokeWidth={2}
                dot={{ fill: ORANGE, r: 3 }}
                activeDot={{ r: 5 }}
              />

              <Line
                type="monotone"
                dataKey="rollingPace"
                stroke="#888"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Volume vs Pace */}
      {performanceData.length > 0 && (
        <div style={styles.chartCard}>
          <h2 style={styles.sectionTitle}>
            Training Volume & Running Pace
          </h2>

          <ResponsiveContainer width="100%" height={320}>
            <LineChart
              data={performanceData}
              margin={{
                top: 10,
                right: 20,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid
                stroke="#1a1a1a"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="date"
                tick={{ fill: "#555", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                yAxisId="volume"
                orientation="left"
                tick={{ fill: "#555", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={value => `${value} km`}
              />

              <YAxis
                yAxisId="pace"
                orientation="right"
                reversed
                domain={["auto", "auto"]}
                tick={{ fill: "#555", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatPace}
                width={50}
              />

              <Tooltip
                content={<PerformanceTooltip />}
              />

              <Line
                yAxisId="volume"
                type="monotone"
                dataKey="volume"
                name="Training volume"
                stroke={ORANGE}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />

              <Line
                yAxisId="pace"
                type="monotone"
                dataKey="pace"
                name="Running pace"
                stroke="#888"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 24,
    width: "100%",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 40,
    letterSpacing: 2,
    color: "#f0f0f0",
  },

  subtitle: {
    fontSize: 13,
    color: "#555",
    marginTop: 2,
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

  chartCard: {
    background: "#141414",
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

  tooltip: {
    background: "#1a1a1a",
    border: "1px solid #222",
    borderRadius: 8,
    padding: "8px 12px",
  },

  tooltipLabel: {
    color: "#aaa",
    fontSize: 12,
    marginBottom: 6,
  },
};