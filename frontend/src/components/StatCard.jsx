/** A single statistics card for the dashboard. */
const StatCard = ({ label, value, accent = '#2563eb' }) => (
  <div className="stat-card" style={{ borderTopColor: accent }}>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

export default StatCard;
