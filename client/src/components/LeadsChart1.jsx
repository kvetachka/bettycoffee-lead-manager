import { useMemo } from "react";
import "../index.css";
const PALETTE = ["#2563eb", "#0f766e", "#7c3aed", "#d97706", "#db2777", "#6b7280"];

/**
 * Recursively collects all non-empty string `source` values
 * from any lead object or nested child objects/arrays.
 */
function collectSourcesRecursive(node, found = []) {
  if (!node || typeof node !== "object") {
    return found;
  }

  if (Array.isArray(node)) {
    for (const item of node) {
      collectSourcesRecursive(item, found);
    }
    return found;
  }

  for (const [key, value] of Object.entries(node)) {
    if (key === "source" && typeof value === "string" && value.trim()) {
      found.push(value.trim());
    } else if (value && typeof value === "object") {
      collectSourcesRecursive(value, found);
    }
  }

  return found;
}

export default function LeadsChart1({ leads = [] }) {
  const { rows, maxSourceCount } = useMemo(() => {
    const counts = new Map();

    for (const lead of leads) {
      const detected = collectSourcesRecursive(lead);
      const sourcesForLead = detected.length > 0 ? detected : ["unknown"];

      for (const src of sourcesForLead) {
        counts.set(src, (counts.get(src) || 0) + 1);
      }
    }

    const sorted = Array.from(counts.entries())
      .sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])))
      .map(([rawLabel, count], idx) => ({
        label: rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1),
        count,
        color: PALETTE[idx % PALETTE.length],
        y: 12 + idx * 44,
      }));

    return {
      rows: sorted,
      maxSourceCount: Math.max(1, ...sorted.map((r) => r.count)),
    };
  }, [leads]);

  const svgHeight = Math.max(70, rows.length * 44 + 16);

  return (
    <div className="dashboard-card">

      <h3 class = "label-style">
        Leads by Source
      </h3>

      {rows.length === 0 ? (
        <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
          No leads available.
        </p>
      ) : (
        <svg width="100%" height={svgHeight} viewBox={`0 0 340 ${svgHeight}`}>
          {rows.map((row) => {
            const barWidth = Math.round((row.count / maxSourceCount) * 180);
            const renderedWidth = Math.max(barWidth, row.count > 0 ? 6 : 0);

            return (
              <g key={row.label} transform={`translate(0, ${row.y})`}>
                <text x="0" y="18" fontSize="13" fill="#374151">
                  {row.label}
                </text>
                <rect
                  x="80"
                  y="4"
                  width={renderedWidth}
                  height="22"
                  rx="5"
                  fill={row.color}
                />
                <text
                  x={88 + renderedWidth}
                  y="19"
                  fontSize="13"
                  fontWeight="600"
                  fill="#111827"
                >
                  {row.count}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}