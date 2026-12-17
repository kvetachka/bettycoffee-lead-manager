import { useEffect, useState, useCallback, useMemo } from "react";
import LeadsHeader from "./components/LeadsHeader";
import CampaignFilter from "./components/CampaignFilter";
import LeadsChart1 from "./components/LeadsChart1";
import LeadsChart2 from "./components/LeadsChart2";
import LeadsTable from "./components/LeadsTable";
import LeadsFilters from "./components/LeadsFilters";
import { useNewIds } from "./hooks/useNewIds";

const API_URL = "http://localhost:5000/api/leads";
const getLeadId = (lead) => String(lead?.id ?? lead?._id ?? lead?.lead_id ?? "");
export default function App() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState("all");
  const highlightedIds = useNewIds(leads, getLeadId, 4000);  

  const fetchLeads = useCallback(async (manual = false) => {
    try {
      if (manual) setIsRefreshing(true);
      setError("");
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setLeads(data);
    } catch (err) {
      setError("Could not load leads from server.");
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
    const interval = setInterval(() => fetchLeads(false), 10000);
    return () => clearInterval(interval);
  }, [fetchLeads]);

  const campaigns = useMemo(() => {
    const set = new Set(leads.map((l) => l.campaign).filter(Boolean));
    return Array.from(set).sort();
  }, [leads]);

  const sources = useMemo(() => {
    const set = new Set(leads.map((l) => l.source).filter(Boolean));
    return Array.from(set).sort();
  }, [leads])

  const campaignLeads = useMemo(() => {
    if (selectedCampaign === "all") return leads;
    return leads.filter((l) => l.campaign === selectedCampaign);
  }, [leads, selectedCampaign]);

  const sortedLeads = useMemo(() => {
    return [...campaignLeads].sort(
      (a, b) => new Date(b.created_time).getTime() - new Date(a.created_time).getTime()
    );
  }, [campaignLeads]);

  useEffect(() => {
    console.log("Sources:", sources);

  }, [sources]);

  return (
    <div
      style={{
        maxWidth: 1050,
        margin: "2rem auto",
        padding: "0 1rem",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      
      <LeadsHeader leads = {campaignLeads}/> 

      <CampaignFilter
        campaigns={campaigns}
        selectedCampaign={selectedCampaign}
        onSelectCampaign={setSelectedCampaign}
      />

      {error && (
        <div
          style={{
            padding: "0.75rem",
            background: "#fee2e2",
            color: "#991b1b",
            borderRadius: 8,
            marginBottom: "1rem",
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading leads...</p>
      ) : (
        <>
          <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "1rem",
                marginBottom: "1.5rem",
              }}
            >
            <LeadsChart1 leads={campaignLeads} />
            <LeadsChart2 leads={campaignLeads} />
          </div>
          <LeadsTable leads={sortedLeads} highlightedIds={highlightedIds} sourceOptions={sources} />
        </>
      )}
    </div>
  );
}