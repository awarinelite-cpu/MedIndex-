// src/pages/MorePage.js
// Route: /more
// Full page version of what used to be a dropdown panel that opened at the
// top of the screen when tapping "More" in the bottom tab bar. Same content
// (search, nav links, admin portal, dark mode, AI provider, account), just
// as its own page instead of an overlay.

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search, Home, Grid3X3, FlaskConical, Calculator, Download,
  LogOut, User, UserCircle, Sun, Moon, ChevronRight, Sparkles, Coins, ClipboardList, ShieldAlert, CloudOff, Stethoscope,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { TEXT_SIZES, getTextSize, setTextSize } from '../utils/textSize';
import { usePwaInstall } from '../hooks/usePwaInstall';
import IosInstallModal from '../components/IosInstallModal';

const NAV_LINKS = [
  { to: '/emergency',   label: 'Emergency Guides',  icon: ShieldAlert  },
  { to: '/treatment-protocols', label: 'Treatment Protocols', icon: Stethoscope },
  { to: '/offline',     label: 'Offline Mode',      icon: CloudOff     },
  { to: '/profile',     label: 'My Profile',        icon: UserCircle   },
  { to: '/',            label: 'Home',              icon: Home         },
  { to: '/browse',      label: 'Browse',            icon: Grid3X3      },
  { to: '/procedures',  label: 'Procedures',        icon: ClipboardList },
  { to: '/ai-consult',  label: 'AI Clinical Consult', icon: Sparkles   },
  { to: '/ai-credits',  label: 'AI Credits',        icon: Coins        },
  { to: '/labs',        label: 'Lab Ref',           icon: FlaskConical },
  { to: '/calculators', label: 'Calculators',       icon: Calculator   },
];

export default function MorePage() {
  const { user, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [textSize, setTextSizeState] = useState(getTextSize());
  const {
    showInstall, isInstalled, platform, handleInstall,
    showIosInstructions, closeIosInstructions,
  } = usePwaInstall();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-drug-text mb-4">More</h1>

      <form onSubmit={handleSearch} className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-drug-muted" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search..."
          className="w-full pl-10 pr-4 py-2.5 bg-drug-bg border border-drug-border rounded-xl
                     text-drug-text placeholder-drug-muted focus:outline-none focus:ring-2 focus:ring-primary-300"
        />
      </form>

      <div className="space-y-3 mb-6">
        {NAV_LINKS.map((link, i) => (
          <Link
            key={link.to}
            to={link.to}
            className="card-sheen flex items-center justify-between gap-2 px-5 py-3.5 text-sm font-medium text-drug-text
                       bg-white border border-drug-border rounded-xl"
          >
            <span className="flex items-center gap-3">
              <link.icon className="w-4 h-4 text-primary-600" />
              {link.label}
            </span>
            <ChevronRight className="w-4 h-4 text-drug-muted" />
          </Link>
        ))}
      </div>

      {isAdmin && (
        <Link
          to="/admin"
          className="section-card flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold mb-4"
          style={{ background: 'rgba(0,201,167,0.12)', color: '#00997F' }}
        >
          ← Admin Portal
        </Link>
      )}

      <button
        onClick={toggleTheme}
        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold mb-4
                   bg-drug-bg border border-drug-border text-drug-text hover:bg-gray-100 transition-colors"
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        {isDark ? 'Light mode' : 'Dark mode'}
      </button>

      <div className="mb-4 px-4 py-3 rounded-xl bg-drug-bg border border-drug-border">
        <p className="text-sm font-semibold text-drug-text mb-2">Text size</p>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Text size">
          {TEXT_SIZES.map(s => (
            <button
              key={s.id}
              type="button"
              aria-pressed={textSize === s.id}
              onClick={() => { setTextSize(s.id); setTextSizeState(s.id); }}
              className={`min-h-[44px] rounded-lg border text-sm font-semibold transition-colors ${
                textSize === s.id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-drug-text border-drug-border'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {showInstall && !isInstalled && (
        <button
          onClick={handleInstall}
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold mb-4
                     bg-primary-600 text-white hover:bg-primary-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          {platform === 'ios' ? 'How to install MedIndex App' : 'Install MedIndex App'}
        </button>
      )}
      <IosInstallModal open={showIosInstructions} onClose={closeIosInstructions} />

      {user && (
        <div className="border-t border-drug-border pt-4 mt-2">
          <div className="flex items-center justify-between px-1 py-2">
            <Link to="/profile" className="flex items-center gap-2 text-drug-text text-sm min-w-0">
              {user.photoURL
                ? <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
                : <User className="w-4 h-4 flex-shrink-0" />}
              <span className="truncate">{user.displayName || user.email}</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-drug-bg border border-drug-border rounded-lg
                         text-drug-text text-sm font-medium hover:bg-gray-100 transition-colors flex-shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
