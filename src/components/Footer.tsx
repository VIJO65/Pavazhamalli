import React from 'react';
import { Sparkles, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types';

export const Footer: React.FC = () => {
  const { setActivePage, reducedMotion, setReducedMotion, minimalVisuals, setMinimalVisuals } = useApp();

  const links: Array<{ route: PageRoute; label: string }> = [
    { route: 'grandma', label: "Grandma's Corner" },
    { route: 'journal', label: 'Dream Journal' },
    { route: 'dream-mode', label: 'Dream Mode' },
    { route: 'about', label: 'About Pavazhamalli' },
  ];

  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 5,
        maxWidth: '1220px',
        width: '100%',
        margin: '0 auto',
        padding: '32px 36px 24px',
        borderTop: '1px solid var(--surface-border)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '18px',
        color: 'var(--muted-text)',
        fontSize: '0.96rem',
      }}
    >
      <div>
        <span className="font-display" style={{ color: '#f5f2ff', letterSpacing: '0.06em', fontSize: '0.95rem' }}>
          PAVAZHAMALLI
        </span>
        <span style={{ margin: '0 8px', opacity: 0.45 }}>·</span>
        <span>Where Every Night Has a Little Story.</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px' }}>
        {links.map((l) => (
          <button
            key={l.route}
            onClick={() => setActivePage(l.route)}
            style={{ color: 'var(--muted-text)', fontSize: '0.95rem', transition: 'color 0.2s ease' }}
          >
            {l.label}
          </button>
        ))}

        <button
          onClick={() => setReducedMotion(!reducedMotion)}
          title="Toggle Reduced Motion"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.86rem',
            padding: '4px 10px',
            borderRadius: '9999px',
            border: '1px solid var(--surface-border)',
            color: reducedMotion ? 'var(--accent)' : 'var(--muted-text)',
          }}
        >
          <Sparkles size={12} /> {reducedMotion ? 'Motion Reduced' : 'Full Motion'}
        </button>

        <button
          onClick={() => setMinimalVisuals(!minimalVisuals)}
          title="Toggle Minimal Visual Mode"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.86rem',
            padding: '4px 10px',
            borderRadius: '9999px',
            border: '1px solid var(--surface-border)',
            color: minimalVisuals ? 'var(--accent)' : 'var(--muted-text)',
          }}
        >
          <EyeOff size={12} /> {minimalVisuals ? 'Minimal Mode' : 'Atmosphere'}
        </button>
      </div>
    </footer>
  );
};
