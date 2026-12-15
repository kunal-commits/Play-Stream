import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Home, Clapperboard, Compass, PlusSquare, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import Avatar from './Avatar.jsx';
import Suggestions from './Suggestions.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const wide = pathname === '/streams';

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/streams', label: 'Streams', icon: Clapperboard },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/create', label: 'Create', icon: PlusSquare },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <NavLink to="/" className="side-logo" aria-label="Play Stream home"><Logo /></NavLink>
        <nav>
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-item">
              <Icon size={24} />
              <span>{label}</span>
            </NavLink>
          ))}
          <NavLink to={`/u/${user.username}`} className="nav-item">
            <Avatar user={user} size={26} />
            <span>Profile</span>
          </NavLink>
        </nav>
        <button
          className="nav-item nav-logout"
          onClick={() => { logout(); navigate('/login'); }}
        >
          <LogOut size={24} />
          <span>Log out</span>
        </button>
      </aside>

      <main className={`main ${wide ? 'main-wide' : ''}`}>
        <Outlet />
      </main>

      {!wide && (
        <aside className="rightbar">
          <Suggestions />
        </aside>
      )}

      <nav className="bottom-nav" aria-label="Main">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} aria-label={label}>
            <Icon size={26} />
          </NavLink>
        ))}
        <NavLink to={`/u/${user.username}`} aria-label="Profile">
          <Avatar user={user} size={28} />
        </NavLink>
      </nav>
    </div>
  );
}
