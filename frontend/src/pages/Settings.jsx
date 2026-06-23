import { useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { updateScanTime } from '../services/authService.js';

/**
 * Settings page: shows Gmail connection status and lets the user pick the
 * daily scan time. The backend scheduler scans each user at their chosen time.
 */
const Settings = () => {
  const { user, setUser } = useAuth();
  const [scanTime, setScanTime] = useState(user?.scanTime || '20:00');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const updated = await updateScanTime(scanTime);
      setUser(updated);
      setMessage('Scan time saved.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <h2>Settings</h2>

        <section className="card">
          <h3>Gmail Connection</h3>
          <p>
            Status:{' '}
            <strong style={{ color: user?.gmailConnected ? '#16a34a' : '#dc2626' }}>
              {user?.gmailConnected ? 'Connected' : 'Not connected'}
            </strong>
          </p>
          {user?.lastScanAt && (
            <p className="muted">
              Last scan: {new Date(user.lastScanAt).toLocaleString()}
            </p>
          )}
          {!user?.gmailConnected && (
            <p className="muted">
              Sign out and sign back in with Google to grant Gmail access.
            </p>
          )}
        </section>

        <section className="card">
          <h3>Daily Scan Time</h3>
          <p className="muted">
            Your inbox is automatically scanned once per day at this time.
          </p>
          <form className="settings-form" onSubmit={handleSave}>
            <input
              type="time"
              className="input"
              value={scanTime}
              onChange={(e) => setScanTime(e.target.value)}
              required
            />
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </form>
          {message && <div className="banner">{message}</div>}
        </section>
      </main>
    </>
  );
};

export default Settings;
