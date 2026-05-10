import { NavLink } from 'react-router-dom';
import { useAuth } from '../../features/auth';

export function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <NavLink className="navbar__brand" to="/">
        Airbnb clone
      </NavLink>
      <div className="navbar__links">
        <NavLink to="/" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Home
        </NavLink>
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Dashboard
        </NavLink>
        <NavLink to="/bookings" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Bookings
        </NavLink>
        <NavLink to="/host" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Host
        </NavLink>
        <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Admin
        </NavLink>
        {isAuthenticated ? (
          <button type="button" onClick={logout}>
            Log out
          </button>
        ) : (
          <NavLink to="/login" className={({ isActive }) => (isActive ? 'active' : undefined)}>
            Login
          </NavLink>
        )}
      </div>
    </nav>
  );
}
