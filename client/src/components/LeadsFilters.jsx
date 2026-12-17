export default function LeadsFilters({
  search,
  onSearchChange,
  sourceFilter,
  onSourceFilterChange,
  sourceOptions
}) {
  return (
    <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem", flexWrap: "wrap" }}>
      <input
        type="text"
        placeholder="Search name, email, or campaign..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        style={{
          flex: 1,
          minWidth: 220,
          padding: "0.55rem 0.75rem",
          borderRadius: 8,
          border: "1px solid #ccc",
        }}
      />

      <select
        value={sourceFilter}
        onChange={(e) => onSourceFilterChange(e.target.value)}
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
    </div>
  );
}
