import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Pill, Search, X, Home, Grid3X3, Download, RefreshCw, FlaskConical, Calculator, LogOut, User, Sun, Moon, Bell, ClipboardList, Heart, Bookmark, ShieldAlert, Menu } from 'lucide-react';
import FontSwitcher from './FontSwitcher';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDrugs } from '../hooks/useDrugs';
import { usePrefetchDrugImages } from '../hooks/usePrefetchDrugImages';
import { usePwaInstall } from '../hooks/usePwaInstall';
import IosInstallModal from './IosInstallModal';
import AiProviderDropdown from './AiProviderDropdown';
import BackNavButton from './BackNavButton';
import OfflineBanner from './OfflineBanner';
import { HomeGlyph } from './dashboard/DashboardArt';
export default function Layout({ children }) {
  const { user, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { drugs } = useDrugs();
  usePrefetchDrugImages(user ? drugs : null);
  const {
    showInstall, isInstalled, platform, handleInstall, dismissInstall,
    showIosInstructions, closeIosInstructions,
  } = usePwaInstall();
  const [searchQuery,     setSearchQuery]      = useState('');
  const [showUpdate,      setShowUpdate]       = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);
  const miNotifRef = useRef(null);
  // Home header sits transparent over the hero photo; it turns solid once the page scrolls.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const location = useLocation();
  const navigate  = useNavigate();

  // Desktop hamburger drawer: holds everything that used to sit in the top bar.
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Close the notifications popover on outside click
  useEffect(() => {
    const onClick = (e) => {
      const inside = [notifRef.current, miNotifRef.current].some(el => el && el.contains(e.target));
      if (!inside) setShowNotifications(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // ── SW update prompt ────────────────────────────────────────────────────
  const [waitingWorker, setWaitingWorker] = useState(null);

  useEffect(() => {
    // SW update available — store the waiting worker so we can tell it to activate
    const onUpdate = (e) => {
      setWaitingWorker(e.detail?.worker || null);
      setShowUpdate(true);
    };
    window.addEventListener('swUpdateAvailable', onUpdate);

    return () => {
      window.removeEventListener('swUpdateAvailable', onUpdate);
    };
  }, []);

  const handleUpdate = () => {
    setShowUpdate(false);
    // Tell the waiting SW to skip waiting and become active —
    // index.js listens for the SW_UPDATED message it sends and reloads.
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  // ── Search ────────────────────────────────────────────────────────────────
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMenuOpen(false);
    }
  };

  // ── Nav ───────────────────────────────────────────────────────────────────
  const navLinks = [
    { to: '/',            label: 'Home',        icon: Home         },
    { to: '/browse',      label: 'Browse',      icon: Grid3X3      },
    { to: '/procedures',  label: 'Procedures',  icon: ClipboardList },
    { to: '/labs',        label: 'Lab Ref',     icon: FlaskConical },
    { to: '/calculators', label: 'Calculators', icon: Calculator   },
    { to: '/emergency',   label: 'Emergency',   icon: ShieldAlert  },
  ];
  const isActive = (path) => location.pathname === path;
  // The home screen gets the light, branded dashboard header (phones); every
  // other page keeps the standard header below.
  const isHome = location.pathname === '/';
  // Number of unread notifications. There is no notification feed yet, so this
  // is 0 and the red badge stays hidden until one is wired in.
  const notificationCount = 0;

  // ── Bottom tab bar (mobile) ─────────────────────────────────────────────
  const path = location.pathname;
  const bottomTabs = [
    { to: '/',       label: 'Home',    active: path === '/',                render: (on) => <HomeGlyph filled={on} /> },
    { to: '/favourites', label: 'Favourites', active: path === '/favourites', render: (on) => <Heart strokeWidth={1.8} fill={on ? 'currentColor' : 'none'} /> },
    { to: '/lists',  label: 'Saved',   active: path.startsWith('/lists'),   render: () => <Bookmark strokeWidth={1.8} /> },
    { to: '/more',   label: 'Profile', active: path === '/more',            render: () => <User strokeWidth={1.8} /> },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <OfflineBanner />

      {/* ── SW Update Toast ──────────────────────────────────────────────── */}
      {showUpdate && (
        <div className="fixed bottom-4 left-4 right-4 z-50 max-w-sm mx-auto">
          <div className="bg-primary-900 text-white rounded-xl shadow-2xl p-4 flex items-center gap-3">
            <RefreshCw className="w-5 h-5 flex-shrink-0 text-primary-300" />
            <div className="flex-1 text-sm">
              <div className="font-bold">Update available</div>
              <div className="text-primary-300 text-xs">A new version of MedIndex is ready.</div>
            </div>
            <button
              onClick={handleUpdate}
              className="px-3 py-1.5 bg-white text-primary-900 rounded-lg text-xs font-bold hover:bg-primary-100 transition-colors flex-shrink-0"
            >
              Reload
            </button>
            <button onClick={() => setShowUpdate(false)} className="text-primary-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Install Banner ───────────────────────────────────────────────── */}
      {showInstall && !isInstalled && (
        <div className="bg-primary-800 text-white px-4 py-2.5 flex items-center gap-3 text-sm">
          <Pill className="w-4 h-4 flex-shrink-0 text-primary-300" />
          <span className="flex-1 text-primary-100">
            Install MedIndex for <strong className="text-white">offline access</strong> to drugs &amp; lab reference
          </span>
          <button
            onClick={handleInstall}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-primary-900 rounded-lg text-xs font-bold hover:bg-primary-100 transition-colors flex-shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {platform === 'ios' ? 'How to install' : 'Install'}
          </button>
          <button onClick={dismissInstall} className="text-primary-400 hover:text-white flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <IosInstallModal open={showIosInstructions} onClose={closeIosInstructions} />

      {/* ── Dashboard header (all pages, phones) ─────────────────────────── */}
      <header className={`mi-header ${(path === '/browse' || path === '/conditions') ? 'mi-header--art' : ''} ${isHome ? 'mi-header--home' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="mi-header-left">
          <button
            type="button"
            className="mi-theme mi-menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            title="Menu"
          >
            <Menu size={22} strokeWidth={2.4} />
          </button>
          {!isHome && (
            <BackNavButton fallback="/" className="mi-theme" style={{ flex: '0 0 auto', marginRight: 6 }} />
          )}
          <Link to="/" className="mi-brand" aria-label="MedIndex home">
            <img src={`${process.env.PUBLIC_URL || ''}/img/mi/logo-book.png`} alt="" className="mi-brand-logo" />
            <span>
              <span className="mi-brand-name" style={{ display: 'block' }}>Med<span>Index</span></span>
              <span className="mi-brand-tag" style={{ display: 'block' }}>Learn &bull; Reference &bull; Excel</span>
            </span>
          </Link>
        </div>
        <div className="mi-header-actions">
          <FontSwitcher className="mi-theme" />
          <button
            type="button"
            className="mi-theme"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun size={17} strokeWidth={2} /> : <Moon size={17} strokeWidth={2.4} fill="currentColor" />}
          </button>
          <div className="mi-bell-wrap" ref={miNotifRef}>
            <button
              type="button"
              className="mi-bell"
              onClick={() => setShowNotifications(v => !v)}
              aria-label={notificationCount ? `Notifications (${notificationCount} new)` : 'Notifications'}
            >
              <Bell size={22} strokeWidth={2.2} />
              {notificationCount > 0 && <span className="mi-badge">{notificationCount}</span>}
            </button>
            {showNotifications && (
              <div className="mi-notif-pop">
                <h3>Notifications</h3>
                <p>No new notifications</p>
              </div>
            )}
          </div>
          <Link to="/profile" className="mi-avatar" aria-label="My profile">
            {user?.photoURL ? <img src={user.photoURL} alt="" /> : <User size={38} strokeWidth={0} fill="currentColor" />}
          </Link>
        </div>
      </header>

      {/* ── Desktop menu drawer (hamburger) ─────────────────────────────── */}
      {menuOpen && (
        <div className="hidden md:block">
          <div className="mi-drawer-overlay" onClick={() => setMenuOpen(false)} />
          <aside className="mi-drawer" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="mi-drawer-head">
              <span className="mi-drawer-title">Menu</span>
              <button type="button" className="mi-drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSearch} className="mi-drawer-search">
              <Search size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search medications, conditions, classes..."
              />
            </form>

            <nav className="mi-drawer-nav" aria-label="Sections">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`mi-drawer-link ${isActive(link.to) ? 'is-active' : ''}`}
                >
                  <link.icon size={18} />
                  <span>{link.label}</span>
                </Link>
              ))}
              {isAdmin && (
                <Link to="/admin" className="mi-drawer-link mi-drawer-link--admin">
                  <ShieldAlert size={18} />
                  <span>Admin Portal</span>
                </Link>
              )}
            </nav>

            <div className="mi-drawer-foot">
              {showInstall && !isInstalled && (
                <button type="button" className="mi-drawer-link" onClick={() => { handleInstall(); setMenuOpen(false); }}>
                  <Download size={18} />
                  <span>{platform === 'ios' ? 'How to install' : 'Install app'}</span>
                </button>
              )}
              {user && (
                <div className="mi-drawer-ai">
                  <span>AI provider</span>
                  <AiProviderDropdown placement="left" />
                </div>
              )}
              {user && (
                <div className="mi-drawer-user">
                  <User size={18} />
                  <span className="mi-drawer-user-name">{user.displayName || user.email?.split('@')[0]}</span>
                  <button type="button" onClick={handleLogout} title="Sign out" aria-label="Sign out">
                    <LogOut size={18} />
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ── Main ─────────────────────────────────────────────────────────── */}
      <main className={isHome ? '' : 'flex-1 mi-page'}>
        {children}
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="mi-footer bg-white border-t border-drug-border py-6 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] md:pb-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-drug-muted">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Pill className="w-4 h-4" />
            <span className="font-semibold text-drug-text">MedIndex</span>
          </div>
          <p className="mt-1 text-xs">For educational and reference purposes only. Not a substitute for professional medical advice.</p>
          <p className="mt-1 text-xs font-semibold text-drug-text">Made by: The Elite Nurses</p>
        </div>
      </footer>

      {/* ── Bottom tab bar (mobile) ─────────────────────────────────────── */}
      <nav className="mi-tabbar md:hidden" aria-label="Main">
        {bottomTabs.map(tab => (
          <Link
            key={tab.label}
            to={tab.to}
            className={`mi-tab ${tab.active ? 'is-active' : ''}`}
            aria-current={tab.active ? 'page' : undefined}
          >
            {tab.render(tab.active)}
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
