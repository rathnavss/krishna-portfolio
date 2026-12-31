import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, ChartColumn, Home, Layers, Search, Settings, Wifi, WifiOff, X } from 'lucide-react';
import { Logo } from './Logo';
import { usePwa } from '../lib/pwa';

const NAV = [
  { to: '/today', label: 'Today', icon: Home },
  { to: '/events', label: 'Events', icon: BookOpen },
  { to: '/study', label: 'Study', icon: Layers },
  { to: '/progress', label: 'Progress', icon: ChartColumn },
];

function statusInfo(online: boolean, cacheState: string): { text: string; cls: string; title: string } {
  if (!online) return { text: 'Offline', cls: 'status-offline', title: 'You are offline. Saved study tools still work.' };
  if (cacheState === 'ready') return { text: 'Offline ready', cls: 'status-ok', title: 'Pulse saved a copy of every file for offline use.' };
  if (cacheState === 'partial') return { text: 'Saving copy', cls: 'status-wait', title: 'Pulse is still saving its offline copy. Keep this page open for a moment.' };
  if (cacheState === 'checking') return { text: 'Checking', cls: 'status-wait', title: 'Checking the offline copy.' };
  return { text: 'Online', cls: 'status-plain', title: 'Online. Offline saving starts in the installed or published app.' };
}

function Topbar() {
  const { online, cacheState, cacheHave, cacheTotal } = usePwa();
  const st = statusInfo(online, cacheState);
  return (
    <header className="topbar">
      <div className="wrap topbar-in">
        <NavLink to="/today" className="brand" aria-label="Pulse home">
          <Logo size={40} />
          <span className="brand-text">
            <span className="brand-name">Pulse</span>
            <span className="brand-tag">HOSA prep that keeps pace</span>
          </span>
        </NavLink>
        <nav className="topnav" aria-label="Main">
          {NAV.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `topnav-link ${isActive ? 'active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="top-actions">
          <span className={`status-pill ${st.cls}`} title={`${st.title}${cacheTotal ? ` (${cacheHave} of ${cacheTotal} files saved)` : ''}`}>
            {online ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
            <span>{st.text}</span>
          </span>
          <NavLink to="/search" className={({ isActive }) => `icon-btn ${isActive ? 'active' : ''}`} aria-label="Search events, cards and tips" title="Search">
            <Search size={19} aria-hidden="true" />
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => `icon-btn ${isActive ? 'active' : ''}`} aria-label="Settings" title="Settings">
            <Settings size={19} aria-hidden="true" />
          </NavLink>
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  return (
    <nav className="bottomnav" aria-label="Primary">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `bottomnav-link ${isActive ? 'active' : ''}`}>
          <span className="bottomnav-icon"><Icon size={21} aria-hidden="true" /></span>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function UpdateBar() {
  const { updateReady, applyUpdate, dismissUpdate } = usePwa();
  if (!updateReady) return null;
  return (
    <div className="update-bar" role="status">
      <span>A new version of Pulse is ready.</span>
      <button type="button" className="btn btn-small btn-primary" onClick={applyUpdate}>Reload</button>
      <button type="button" className="icon-btn icon-btn-small" onClick={dismissUpdate} aria-label="Dismiss update notice">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <Logo size={34} />
          <div>
            <p className="footer-name">Pulse</p>
            <p className="footer-tag">HOSA prep that keeps pace · Rosemount High School</p>
          </div>
        </div>
        <p className="footer-disclaimer">
          Pulse is a student-made study tool for Rosemount High School HOSA and is not an official HOSA-Future Health Professionals product. Event details follow the 2026–27 HOSA competitive event guidelines and the Minnesota HOSA event list. Rules, rounds and deadlines can change. Always confirm details with your chapter advisor.
        </p>
        <p className="footer-small">
          Study content is written from the 2026–27 HOSA guidelines and standard references named in each deck. Practice questions are Pulse originals, not official HOSA test items. All progress is saved on this device only and works offline.
        </p>
        <p className="footer-founder">
          Built by Krishna Rathinavel Pandian, a Rosemount High School student in DECA and HOSA. He made Pulse to give Rosemount HOSA members one simple place to prep for every event, with everything working offline on a phone.
        </p>
      </div>
    </footer>
  );
}

export function Layout() {
  const location = useLocation();
  useEffect(() => {
    // Jump to the top on every page change. The page uses smooth scrolling for in-page links,
    // so ask for an instant jump; "auto" would still animate on long pages.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
      <Topbar />
      <main id="main-content" className="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
      <UpdateBar />
    </div>
  );
}
