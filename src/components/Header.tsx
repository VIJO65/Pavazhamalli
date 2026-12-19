import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types';
import { BrandMark } from './BrandMark';

const PRIMARY_NAV: Array<{ route: PageRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'stories', label: 'Stories' },
  { route: 'sounds', label: 'Dream Sounds' },
  { route: 'moodscape', label: 'MoodScape' },
  { route: 'library', label: 'My Library' },
];

const SECONDARY_MOBILE_NAV: Array<{ route: PageRoute; label: string }> = [
  { route: 'grandma', label: "Grandma's Corner" },
  { route: 'journal', label: 'Dream Journal' },
  { route: 'dream-mode', label: 'Dream Mode' },
  { route: 'about', label: 'About Pavazhamalli' },
];

export const Header: React.FC = () => {
  const { activePage, setActivePage } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (route: PageRoute) => {
    setActivePage(route);
    setMobileOpen(false);
  };

  return (
    <header
      style={{
        position: 'relative',
        zIndex: 40,
        width: '100%',
        maxWidth: '1220px',
        margin: '0 auto',
        padding: '28px 36px 12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '24px',
      }}
    >
      <BrandMark onClick={() => navigate('home')} />

      {/* Desktop faithful 5-link navigation bar */}
      <nav
        aria-label="Primary Navigation"
        className="desktop-nav"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'clamp(18px, 2.5vw, 34px)',
        }}
      >
        {PRIMARY_NAV.map((item) => (
          <button
            key={item.route}
            onClick={() => navigate(item.route)}
            className={`nav-link ${activePage === item.route ? 'active' : ''}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Mobile menu toggle */}
      <button
        onClick={() => setMobileOpen((v) => !v)}
        className="mobile-menu-btn"
        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        style={{
          display: 'none',
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--surface)',
          border: '1px solid var(--surface-border)',
          color: 'var(--text-primary)',
        }}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile drawer containing all 9 pages */}
      {mobileOpen && (
        <div
          className="glass-panel animate-fade-in-up"
          style={{
            position: 'fixed',
            top: '76px',
            right: '16px',
            left: '16px',
            padding: '20px',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          {[...PRIMARY_NAV, ...SECONDARY_MOBILE_NAV].map((item) => (
            <button
              key={item.route}
              onClick={() => navigate(item.route)}
              style={{
                textAlign: 'left',
                padding: '11px 14px',
                borderRadius: '10px',
                fontSize: '17px',
                fontFamily: 'var(--font-serif)',
                color: activePage === item.route ? 'var(--accent-text)' : 'var(--text-primary)',
                background: activePage === item.route ? 'var(--accent)' : 'transparent',
                fontWeight: activePage === item.route ? 700 : 500,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 820px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: inline-flex !important; }
          header { padding: 20px 20px 10px !important; }
        }
      `}</style>
    </header>
  );
};
