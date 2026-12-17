import "../index.css";

export default function CampaignFilter({
  campaigns,
  selectedCampaign,
  onSelectCampaign,
}) {
  return (
    <div class="dashboard-card" style={{ marginBottom: "1.5rem" }}>

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
        <h3 htmlFor="campaign-select" class = "label-style">
          Campaign:
        </h3>
        <select
          id="campaign-select"
          value={selectedCampaign}
          onChange={(e) => onSelectCampaign(e.target.value)}
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: 8,
            border: "1px solid #cbd5e1",
            background: "#fff",
            minWidth: 220,
          }}
        >
          <option value="all">All Campaigns</option>
          {campaigns.map((campaign) => (
            <option key={campaign} value={campaign}>
              {campaign}
            </option>
          ))}
        </select>
      </div>

      
    </div>
  );
}