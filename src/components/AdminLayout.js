import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Upload, LayoutDashboard, Download, X, RefreshCw, LogOut, Users, Image as ImageIcon, Sun, Moon, ClipboardCheck, Sparkles, Menu, ArrowLeft, Bell, User } from 'lucide-react';
import FontSwitcher from './FontSwitcher';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDrugs } from '../hooks/useDrugs';
import { useCustomConditions } from '../hooks/useCustomConditions';
import BackNavButton from './BackNavButton';

export default function AdminLayout({ children }) {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstall,   setShowInstall]   = useState(false);
  const [isInstalled,   setIsInstalled]   = useState(false);
  const [showUpdate,    setShowUpdate]    = useState(false);
  const [menuOpen,      setMenuOpen]      = useState(false);

  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { drugs } = useDrugs();
  const { customConditionsBySystem } = useCustomConditions();
  const location  = useLocation();
  const navigate  = useNavigate();

  const pendingReviewCount = React.useMemo(() => {
    const drugCount = (drugs || []).filter(d => d.needs_review === true).length;
    const conditionCount = Object.values(customConditionsBySystem || {})
      .reduce((sum, list) => sum + (list || []).filter(c => c.needs_review).length, 0);
    return drugCount + conditionCount;
  }, [drugs, customConditionsBySystem]);

  // Desktop hamburger drawer closes on navigation and Esc
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  // ── Swap manifest to admin-specific one when on /admin ───────────────────
  useEffect(() => {
    const link = document.querySelector('link[rel="manifest"]');
    if (link) {
      link.setAttribute('href', '/admin-manifest.json');
    }
    // Restore public manifest when leaving admin
    return () => {
      const l = document.querySelector('link[rel="manifest"]');
      if (l) l.setAttribute('href', '/manifest.json');
    };
  }, []);

  // ── PWA install prompt ────────────────────────────────────────────────────
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      setIsInstalled(true);
      return;
    }
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      setShowInstall(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('swUpdateAvailable', () => setShowUpdate(true));
    window.addEventListener('appinstalled', () => { setShowInstall(false); setIsInstalled(true); });
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setShowInstall(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/admin',        label: 'Dashboard',   icon: LayoutDashboard },
    { to: '/admin/ai-assistant', label: 'AI Assistant', icon: Sparkles },
    { to: '/admin/upload', label: 'Bulk Upload', icon: Upload          },
    { to: '/admin/bulk-images', label: 'Bulk Images', icon: ImageIcon  },
    { to: '/admin/users',  label: 'Users',       icon: Users           },
    { to: '/admin/review', label: 'Review',      icon: ClipboardCheck  },
  ];

  return (
    <div className="min-h-screen flex flex-col mi-admin" style={{ fontFamily: "'Inter','Segoe UI',sans-serif" }}>

      {/* ── SW Update Toast ──────────────────────────────────────────────── */}
      {showUpdate && (
        <div className="fixed bottom-4 left-4 right-4 z-50 max-w-sm mx-auto">
          <div className="bg-gray-900 text-white rounded-xl shadow-2xl p-4 flex items-center gap-3">
            <RefreshCw className="w-5 h-5 flex-shrink-0 text-blue-300" />
            <div className="flex-1 text-sm">
              <div className="font-bold">Update available</div>
              <div className="text-gray-300 text-xs">Reload to get the latest admin panel.</div>
            </div>
            <button onClick={() => window.location.reload()} className="px-3 py-1.5 bg-white text-gray-900 rounded-lg text-xs font-bold flex-shrink-0">
              Reload
            </button>
            <button onClick={() => setShowUpdate(false)} className="text-gray-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Install Banner ───────────────────────────────────────────────── */}
      {showInstall && !isInstalled && (
        <div style={{ background: '#0B1F3A' }} className="text-white px-4 py-2.5 flex items-center gap-3 text-sm">
          <Shield className="w-4 h-4 flex-shrink-0 text-blue-300" />
          <span className="flex-1 text-blue-100">
            Install <strong className="text-white">MedIndex Admin</strong> as a separate app for quick access
          </span>
          <button
            onClick={handleInstall}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg text-xs font-bold flex-shrink-0"
            style={{ color: '#0B1F3A' }}
          >
            <Download className="w-3.5 h-3.5" />
            Install Admin App
          </button>
          <button onClick={() => setShowInstall(false)} className="text-blue-400 hover:text-white flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Admin header (desktop): same light dashboard header as the public site ── */}
      <header className="mi-header mi-header--admin">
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
          {location.pathname !== '/admin' && (
            <BackNavButton fallback="/admin" className="mi-theme" style={{ flex: '0 0 auto', marginRight: 6 }} />
          )}
          <Link to="/admin" className="mi-brand" aria-label="Admin dashboard">
            <img src={`${process.env.PUBLIC_URL || ''}/img/mi/logo-book.png`} alt="" className="mi-brand-logo" />
            <span>
              <span className="mi-brand-name" style={{ display: 'block' }}>Med<span>Index</span></span>
              <span className="mi-brand-tag" style={{ display: 'block' }}>Admin Portal</span>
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
          <Link
            to="/admin/review"
            className="mi-bell-wrap"
            aria-label={pendingReviewCount ? `Review queue (${pendingReviewCount} pending)` : 'Review queue'}
            title="Review queue"
          >
            <span className="mi-bell" style={{ display: 'grid' }}>
              <Bell size={22} strokeWidth={2.2} />
              {pendingReviewCount > 0 && <span className="mi-badge">{pendingReviewCount}</span>}
            </span>
          </Link>
          <Link to="/admin" className="mi-avatar" aria-label="Admin account" title={user?.email || 'Admin'}>
            {user?.photoURL ? <img src={user.photoURL} alt="" /> : <User size={38} strokeWidth={0} fill="currentColor" />}
          </Link>
        </div>
      </header>

      {/* ── Admin Header (phones) ─────────────────────────────────────────────────── */}
      <header className="mi-admin-header sticky top-0 z-40 w-full md:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8" style={{ width: '100%', boxSizing: 'border-box' }}>
          <div className="flex items-center justify-between h-14 gap-2">

            {/* Back (every admin page) */}
            <BackNavButton fallback="/admin" className="mi-admin-link" />

            {/* Logo */}
            <div className="flex items-center gap-2 shrink-0 min-w-0 md:mr-auto">
              <div style={{ background: 'rgba(255,255,255,.16)', borderRadius: 32 }} className="w-9 h-9 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="mi-admin-brand text-base font-bold hidden xs:inline sm:inline leading-tight">
                MedIndex
                <span className="mi-admin-brand-sub">Drug Database</span>
              </span>
              <span className="mi-admin-badge font-bold shrink-0">
                Admin
              </span>
            </div>

            {/* Nav links — scrolls internally instead of blowing out the page
                width if it doesn't fit (topbar overflow was the mobile bug). */}
            <nav
              className="flex md:hidden items-center gap-0.5 sm:gap-1 overflow-x-auto min-w-0 flex-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            >
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-lg text-sm font-medium transition-colors shrink-0 ${
                    isActive(link.to)
                      ? 'mi-admin-link is-active'
                      : 'mi-admin-link'
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{link.label}</span>
                  {link.to === '/admin/review' && pendingReviewCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold">
                      {pendingReviewCount}
                    </span>
                  )}
                </Link>
              ))}

            </nav>

            {/* Always-visible actions (kept outside the scrolling nav so
                Public Site / Sign Out can never be pushed off-screen) */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Dark mode toggle */}
              <button
                onClick={toggleTheme}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex items-center justify-center w-9 h-9 rounded-lg mi-admin-link transition-colors shrink-0"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Back to public site */}
              <Link
                to="/"
                title="Public Site"
                className="flex md:hidden items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-sm font-medium mi-admin-link transition-colors shrink-0"
              >
                <span aria-hidden="true">←</span>
                <span className="hidden sm:inline">Public Site</span>
              </Link>

              {/* Logout */}
              {user && (
                <button
                  onClick={handleLogout}
                  title={`Sign out (${user.email})`}
                  className="flex md:hidden items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-sm font-medium mi-admin-link transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Desktop menu drawer (hamburger) ─────────────────────────────── */}
      {menuOpen && (
        <div className="hidden md:block">
          <div className="mi-drawer-overlay" onClick={() => setMenuOpen(false)} />
          <aside className="mi-drawer" role="dialog" aria-modal="true" aria-label="Admin menu">
            <div className="mi-drawer-head">
              <span className="mi-drawer-title">Admin Menu</span>
              <button type="button" className="mi-drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>

            <nav className="mi-drawer-nav" aria-label="Admin sections">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`mi-drawer-link ${isActive(link.to) ? 'is-active' : ''}`}
                >
                  <link.icon size={18} />
                  <span>{link.label}</span>
                  {link.to === '/admin/review' && pendingReviewCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 ml-auto rounded-full bg-red-500 text-white text-[10px] font-bold">
                      {pendingReviewCount}
                    </span>
                  )}
                </Link>
              ))}
            </nav>

            <div className="mi-drawer-foot">
              <Link to="/" className="mi-drawer-link">
                <ArrowLeft size={18} />
                <span>Public Site</span>
              </Link>
              {user && (
                <div className="mi-drawer-user">
                  <Users size={18} />
                  <span className="mi-drawer-user-name">{user.email}</span>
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
      <main className="flex-1 mi-page" style={{ width: '100%', maxWidth: '100vw', boxSizing: 'border-box', overflowX: 'hidden' }}>
        {children}
      </main>

      {/* ── Admin Footer ─────────────────────────────────────────────────── */}
      <footer style={{ background: 'var(--drug-card)', borderTop: '1px solid #e0e9f6' }} className="py-4">
        <div className="max-w-7xl mx-auto px-4 text-center" style={{ fontSize: 12, color: '#6a7e9c' }}>
          MedIndex Admin Panel · Restricted Access
        </div>
      </footer>
    </div>
  );
}
