import { useMemo, useState } from "react";
import "../index.css";

export default function LeadsChart2({ leads = [] }) {
  const [mode, setMode] = useState("day");

  const { entries, maxDateCount } = useMemo(() => {
    const byDateMap = new Map();

    for (const lead of leads) {
      if (!lead?.created_time) {
        const prev = byDateMap.get("Unknown");
        byDateMap.set("Unknown", {
          label: "Unknown",
          count: (prev?.count || 0) + 1,
        });
        continue;
      }

      const parsed = new Date(lead.created_time);
      if (Number.isNaN(parsed.getTime())) {
        const prev = byDateMap.get("Unknown");
        byDateMap.set("Unknown", {
          label: "Unknown",
          count: (prev?.count || 0) + 1,
        });
        continue;
      }

      if (mode === "month") {
        const sortKey = `${parsed.getFullYear()}-${String(
          parsed.getMonth() + 1
        ).padStart(2, "0")}`;
        const label = parsed.toLocaleDateString("de-DE", {
          month: "short",
          year: "numeric",
        });
        const prev = byDateMap.get(sortKey);
        byDateMap.set(sortKey, {
          label,
          count: (prev?.count || 0) + 1,
        });
      } else {
        const sortKey = parsed.toISOString().slice(0, 10);
        const label = parsed.toLocaleDateString("de-DE", {
          day: "2-digit",
          month: "short",
        });
        const prev = byDateMap.get(sortKey);
        byDateMap.set(sortKey, {
          label,
          count: (prev?.count || 0) + 1,
        });
      }
    }

    const sorted = Array.from(byDateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => ({ key, ...item }));

    return {
      entries: sorted,
      maxDateCount: Math.max(1, ...sorted.map((e) => e.count)),
    };
  }, [leads, mode]);

  const spacing = mode === "month" ? 74 : 64;
  const svgWidth = Math.max(320, entries.length * spacing + 24);

  return (
    <div class = "dashboard-card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "0.75rem",
          flexWrap: "wrap",
        }}
      >
        <h3 class = "label-style">
          Leads by Date
        </h3>

        <div style={{ display: "flex", gap: "0.35rem" }}>
          <button
            type="button"
            onClick={() => setMode("day")}
            style={{
              padding: "0.25rem 0.6rem",
              borderRadius: 6,
              border: "1px solid #cbd5e1",
              background: mode === "day" ? "#0f766e" : "#ffffff",
              color: mode === "day" ? "#ffffff" : "#334155",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Date + Month
          </button>
          <button
            type="button"
            onClick={() => setMode("month")}
            style={{
              padding: "0.25rem 0.6rem",
              borderRadius: 6,
              border: "1px solid #cbd5e1",
              background: mode === "month" ? "#0f766e" : "#ffffff",
              color: mode === "month" ? "#ffffff" : "#334155",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Month
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <p style={{ color: "#64748b", margin: "1rem 0", fontSize: "0.9rem" }}>
          No data for this selection.
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <svg
            width="100%"
            height="125"
            viewBox={`0 0 ${svgWidth} 125`}
            style={{ minWidth: `${svgWidth}px`, display: "block" }}
          >
            {entries.map(({ key, label, count }, idx) => {
              const barHeight = Math.round((count / maxDateCount) * 65);
              const barWidth = 30;
              const x = idx * spacing + 20;
              const centerX = x + barWidth / 2;
              const y = 80 - barHeight;

              return (
                <g key={key}>
                  <text
                    x={centerX}
                    y={y - 5}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#111827"
                  >
                    {count}
                  </text>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(barHeight, count > 0 ? 4 : 0)}
                    rx="4"
                    fill="#0f766e"
                  />
                  <text
                    x={centerX}
                    y="102"
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="#475569"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}