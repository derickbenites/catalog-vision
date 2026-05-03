import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './AppContext';
import { APP_LOGO_URL } from './branding';
import { AdminPage } from './pages/AdminPage';
import { SearchPage } from './pages/SearchPage';

function IconSearch(props: { className?: string }) {
  return (
    <svg className={props.className} width={22} height={22} viewBox="0 0 24 24" aria-hidden>
      <circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m21 21-4.3-4.3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconSliders(props: { className?: string }) {
  return (
    <svg className={props.className} width={22} height={22} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14 2v4M8 10v4M16 18v4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const crumb = isAdmin ? 'Admin' : 'Search';

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <Link to="/" className="sidebar-brand-row sidebar-brand-link">
          <div className="sidebar-mark">
            <img src={APP_LOGO_URL} alt="" width={52} height={52} decoding="async" />
          </div>
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-name">Catalog Vision</span>
            <span className="sidebar-brand-tag">Furniture discovery</span>
          </div>
        </Link>

        <div className="sidebar-section-label">Menu</div>
        <nav className="sidebar-nav">
          <NavLink
            className={({ isActive }) => `sidebar-item${isActive ? ' sidebar-item-active' : ''}`}
            to="/"
            end
          >
            <IconSearch />
            <span>Search</span>
          </NavLink>
          <NavLink
            className={({ isActive }) => `sidebar-item${isActive ? ' sidebar-item-active' : ''}`}
            to="/admin"
          >
            <IconSliders />
            <span>Admin</span>
          </NavLink>
        </nav>
      </aside>

      <div className="app-main">
        <header className="top-bar">
          <div className="top-bar-leading">
            <p className="top-page-title">{isAdmin ? 'Matching configuration' : 'Search catalog'}</p>
            <p className="top-page-crumb muted">
              Catalog Vision · {crumb}
            </p>
          </div>
        </header>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </AppProvider>
  );
}
