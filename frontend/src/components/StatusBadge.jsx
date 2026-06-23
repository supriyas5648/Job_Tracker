/** Colour-coded badge for an application status. */
const COLORS = {
  Applied: '#2563eb',
  Interview: '#d97706',
  Rejected: '#dc2626',
  Offer: '#16a34a',
};

const StatusBadge = ({ status }) => (
  <span
    className="badge"
    style={{ backgroundColor: `${COLORS[status] || '#6b7280'}22`, color: COLORS[status] || '#6b7280' }}
  >
    {status}
  </span>
);

export default StatusBadge;
