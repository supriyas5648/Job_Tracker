import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import ApplicationsTable from '../components/ApplicationsTable.jsx';
import { APPLICATION_STATUSES } from '../constants.js';
import {
  getApplications,
  getStats,
  updateApplication,
  deleteApplication,
} from '../services/applicationService.js';
import { triggerScan } from '../services/authService.js';

/**
 * Main dashboard: statistics cards + a filterable, editable applications table.
 * Includes a "Scan now" button to trigger an on-demand Gmail scan.
 */
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [apps, setApps] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState('');

  // Loads both stats and the (filtered) applications list.
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      const [statsData, listData] = await Promise.all([
        getStats(),
        getApplications(params),
      ]);
      setStats(statsData);
      setApps(listData.applications);
    } catch (err) {
      setMessage('Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleScan = async () => {
    setScanning(true);
    setMessage('');
    try {
      const res = await triggerScan();
      setMessage(`Scan complete: ${res.created} new application(s) found.`);
      await load();
    } catch (err) {
      setMessage(
        err.response?.data?.message || 'Scan failed. Is Gmail connected?'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    // Optimistic update for snappy UX.
    setApps((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
    try {
      await updateApplication(id, { status });
      const statsData = await getStats();
      setStats(statsData);
    } catch {
      load();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    setApps((prev) => prev.filter((a) => a._id !== id));
    try {
      await deleteApplication(id);
      const statsData = await getStats();
      setStats(statsData);
    } catch {
      load();
    }
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <div className="page-header">
          <h2>Dashboard</h2>
          <button
            className="btn btn-primary"
            onClick={handleScan}
            disabled={scanning}
          >
            {scanning ? 'Scanning…' : '🔄 Scan Gmail Now'}
          </button>
        </div>

        {message && <div className="banner">{message}</div>}

        {/* Statistics cards */}
        <div className="stats-grid">
          <StatCard label="Total Applications" value={stats?.total ?? '—'} accent="#2563eb" />
          <StatCard label="Applied This Month" value={stats?.appliedThisMonth ?? '—'} accent="#7c3aed" />
          <StatCard label="Interviews" value={stats?.interviews ?? '—'} accent="#d97706" />
          <StatCard label="Rejected" value={stats?.rejected ?? '—'} accent="#dc2626" />
          <StatCard label="Offers" value={stats?.offers ?? '—'} accent="#16a34a" />
        </div>

        {/* Filters */}
        <div className="filters">
          <input
            className="input"
            placeholder="Search company or role…"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          <select
            className="input"
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="">All statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="centered">Loading applications…</div>
        ) : (
          <ApplicationsTable
            applications={apps}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        )}
      </main>
    </>
  );
};

export default Dashboard;
