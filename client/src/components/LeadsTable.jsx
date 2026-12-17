import { useState } from "react";
import "./LeadsTable.css";

function getSourceHue(source) {
  const normalized = (source || "unknown").trim().toLowerCase();
  let hash = 0;

  for (let i = 0; i < normalized.length; i += 1) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }

  return Math.abs(hash) % 360;
}

export default function LeadsTable({ leads, highlightedIds, sourceOptions = [] }) {
  const [nameFilter, setNameFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");

  const filteredLeads = leads.filter((lead) => {
    const matchesName =
      !nameFilter.trim() ||
      (lead.name || "").toLowerCase().includes(nameFilter.toLowerCase());
    const matchesEmail =
      !emailFilter.trim() ||
      (lead.email || "").toLowerCase().includes(emailFilter.toLowerCase());
    const matchesSource =
      sourceFilter === "all" || lead.source === sourceFilter;

    return matchesName && matchesEmail && matchesSource;
  });

  return (
    <div className="leads-table-wrapper">
      <table className="leads-table">
        <thead>
          <tr>
            <th className="col-center">Name</th>
            <th className="col-center">Email</th>
            <th className="col-center">Campaign</th>
            <th className="col-center">Source</th>
            <th className="col-center">Created</th>
          </tr>
          <tr className="leads-filter-row">
            <th>
              <input
                type="text"
                className="leads-filter-input"
                placeholder="Filter name..."
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
              />
            </th>
            <th>
              <input
                type="text"
                className="leads-filter-input"
                placeholder="Filter email..."
                value={emailFilter}
                onChange={(e) => setEmailFilter(e.target.value)}
              />
            </th>
            <th className="leads-filter-hint">
              <span style={{ color: "#94a3b8", fontSize: "0.78rem", fontWeight: 400 }}>
                Campaign filter above
              </span>
            </th>
            <th>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                style={{
                  padding: "0.55rem 0.75rem",
                  borderRadius: 8,
                  border: "1px solid #ccc",
                }}
              >
                <option value="all">All Sources</option>
                {sourceOptions.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select> 
            </th>
            <th className="leads-filter-spacer" />
          </tr>
        </thead>
        <tbody>
          {filteredLeads.length === 0 ? (
            <tr>
              <td colSpan={5} className="leads-empty-cell" style={{ color: "#64748b" }}>
                No matching leads found.
              </td>
            </tr>
          ) : (
            filteredLeads.map((lead, idx) => {
              const rowKey = lead.id ?? lead._id ?? `${lead.created_time ?? "lead"}-${idx}`;
              const isNew = highlightedIds?.has(rowKey);
              const sourceLabel = lead.source?.trim() || "Unknown";
              const hue = getSourceHue(sourceLabel);

              return (
                <tr key={rowKey} className={isNew ? "lead-row--new" : ""}>
                  <td data-label="Name" style={{ fontWeight: 500 }}>
                    {lead.name || <span style={{ color: "#94a3b8" }}>Pending / No Name</span>}
                  </td>
                  <td data-label="Email">
                    {lead.email || <span style={{ color: "#94a3b8" }}>—</span>}
                  </td>
                  <td data-label="Campaign">{lead.campaign ?? "unassigned"}</td>
                  <td data-label="Source">
                    <span
                      className="lead-badge"
                      style={{ "--badge-hue": hue }}
                    >
                      {sourceLabel}
                    </span>
                  </td>
                  <td data-label="Created" style={{ color: "#475569", fontSize: "0.88rem" }}>
                    {new Date(lead.created_time).toLocaleString("de-DE", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}