import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import RoleGate from './RoleGate.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand fw-bold" to={user ? (user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard') : '/'}>
          PlaceTrack
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#ptNavbar"
          aria-controls="ptNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="ptNavbar">
          {!user && (
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <NavLink className={linkClass} to="/login">
                  Login
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/register">
                  Register
                </NavLink>
              </li>
            </ul>
          )}

          <RoleGate roles={['student']}>
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink className={linkClass} to="/student/dashboard">
                  Dashboard
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/student/companies">
                  Companies
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/student/applications">
                  My Applications
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/student/preparation">
                  Preparation
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/student/profile">
                  Profile
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/student/settings">
                  Settings
                </NavLink>
              </li>
            </ul>
          </RoleGate>

          <RoleGate roles={['admin']}>
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin/dashboard">
                  Dashboard
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin/companies">
                  Companies
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin/applications">
                  Applications
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin/students">
                  Students
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin/profile">
                  Profile
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin/settings">
                  Settings
                </NavLink>
              </li>
            </ul>
          </RoleGate>

          {user && (
            <div className="d-flex align-items-center gap-3 ms-auto">
              <span className="text-light small">
                {user.name} <span className="badge bg-secondary text-capitalize">{user.role}</span>
              </span>
              <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
