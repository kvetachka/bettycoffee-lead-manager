function findCampaign(node) {
  if (!node || typeof node !== "object") return null;

  if (typeof node.campaign === "string" && node.campaign.trim()) {
    return node.campaign.trim();
  }
  if (typeof node.campaign_name === "string" && node.campaign_name.trim()) {
    return node.campaign_name.trim();
  }

  for (const value of Object.values(node)) {
    if (value && typeof value === "object") {
      const found = findCampaign(value);
      if (found) return found;
    }
  }

  return null;
}

export default function LeadsHeader({ leads = [], total, campaignCounts }) {
  const totalCount =
    typeof total === "number" ? total : Array.isArray(leads) ? leads.length : 0;

  const entries = (() => {
    // Allow passing precomputed counts as an object { "Spring Ads": 4 } or array [["Spring Ads", 4]]
    if (Array.isArray(campaignCounts)) {
      return campaignCounts;
    }
    if (campaignCounts && typeof campaignCounts === "object") {
      return Object.entries(campaignCounts);
    }

    if (!Array.isArray(leads) || leads.length === 0) {
      return [];
    }

    const counts = new Map();
    for (const lead of leads) {
      const campaignName = findCampaign(lead) || "Uncategorized";
      counts.set(campaignName, (counts.get(campaignName) || 0) + 1);
    }

    return Array.from(counts.entries()).sort((a, b) =>
      b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])
    );
  })();

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "1.5rem",
        flexWrap: "wrap",
        gap: "1rem",
      }}
    >
      <div>
        <div style={{ marginBottom: "1rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.6rem", color: "#0f172a" }}>
          Leads Overview
        </h1>
        <p style={{ margin: "0.2rem 0 0", fontSize: "0.9rem", color: "#475569" }}>
          Live lead statistics and campaign breakdown
        </p>
      </div>

        <p style={{ margin: "0.25rem 0 0", color: "#475569", lineHeight: 1.5 }}>
          Total: <strong>{totalCount}</strong>
          {entries.map(([campaign, count]) => (
            <span key={campaign}>
              {" · "}
              {campaign}: <strong>{count}</strong>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}