import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Top navigation bar shown on authenticated pages. */
const Navbar = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const linkClass = (path) =>
    `nav-link ${pathname === path ? 'active' : ''}`;

  return (
    <nav className="navbar">
      <div className="navbar-brand">📮 Job Tracker</div>
      <div className="navbar-links">
        <Link className={linkClass('/')} to="/">
          Dashboard
        </Link>
        <Link className={linkClass('/settings')} to="/settings">
          Settings
        </Link>
        <span className="navbar-user">{user?.name}</span>
        <button className="btn btn-ghost" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
