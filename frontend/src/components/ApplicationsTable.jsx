import { APPLICATION_STATUSES } from '../constants.js';
import StatusBadge from './StatusBadge.jsx';

/** Formats a date as a short, locale-aware string. */
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }) : '—';

/**
 * Applications table. Status is inline-editable via a <select>; deleting and
 * row navigation are wired through callbacks supplied by the parent page.
 */
const ApplicationsTable = ({ applications, onStatusChange, onDelete }) => {
  if (!applications.length) {
    return (
      <div className="empty-state">
        No applications yet. Connect Gmail and run a scan to get started.
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="apps-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Role</th>
            <th>Platform</th>
            <th>Applied Date</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app._id}>
              <td className="cell-strong">{app.company}</td>
              <td>{app.role}</td>
              <td>
                <span className="platform-tag">{app.platform}</span>
              </td>
              <td>{fmtDate(app.appliedDate)}</td>
              <td>
                <select
                  className="status-select"
                  value={app.status}
                  onChange={(e) => onStatusChange(app._id, e.target.value)}
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <button
                  className="btn btn-danger-ghost"
                  title="Delete"
                  onClick={() => onDelete(app._id)}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ApplicationsTable;
