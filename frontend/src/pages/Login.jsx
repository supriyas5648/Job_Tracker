import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Login page. A single "Continue with Google" button kicks off the OAuth
 * auth-code flow (which also requests Gmail read access). Already-authenticated
 * users are redirected to the dashboard.
 */
const Login = () => {
  const { user, loading, login } = useAuth();

  if (loading) return <div className="centered">Loading…</div>;
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>📮 AI Job Application Tracker</h1>
        <p className="login-subtitle">
          Automatically track every job application by scanning your Gmail inbox.
        </p>
        <button className="btn btn-google" onClick={() => login()}>
          <span className="g-icon">G</span> Continue with Google
        </button>
        <p className="login-fineprint">
          We request read-only Gmail access to detect application emails. Your
          data stays private.
        </p>
      </div>
    </div>
  );
};

export default Login;
