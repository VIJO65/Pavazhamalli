import React, { useState } from 'react';
import { X, Timer, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PRESETS = [10, 15, 30, 45, 60];

export const SleepTimerModal: React.FC = () => {
  const { sleepTimerOpen, setSleepTimerOpen, sleepTimer, startSleepTimer, cancelSleepTimer } = useApp();
  const [customMinutes, setCustomMinutes] = useState('25');
  const [restingToggle, setRestingToggle] = useState(sleepTimer.showRestingScreen);

  if (!sleepTimerOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 85,
        background: 'rgba(5, 3, 14, 0.6)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={() => setSleepTimerOpen(false)}
    >
      <div
        className="glass-panel animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
        style={{ width: '100%', maxWidth: '460px', padding: '26px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Timer size={20} style={{ color: 'var(--accent)' }} />
            <h2 className="font-display" style={{ fontSize: '1.3rem', letterSpacing: '0.05em' }}>
              SLEEP TIMER
            </h2>
          </div>
          <button
            onClick={() => setSleepTimerOpen(false)}
            aria-label="Close sleep timer"
            style={{ padding: '6px', color: 'var(--muted-text)' }}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ color: 'var(--muted-text)', fontSize: '1rem', marginBottom: '20px', lineHeight: 1.5 }}>
          Narration and ambient audio will gently fade out over the final 30 seconds before resting peacefully.
        </p>

        {/* Preset pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', marginBottom: '20px' }}>
          {PRESETS.map((mins) => (
            <button
              key={mins}
              onClick={() => startSleepTimer(mins, restingToggle)}
              className={`mood-pill ${sleepTimer.active && sleepTimer.totalMinutes === mins ? 'active' : ''}`}
              style={{ justifyContent: 'center', padding: '10px 6px', fontSize: '0.96rem' }}
            >
              {mins}m
            </button>
          ))}
        </div>

        {/* Custom duration */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = Number(customMinutes);
            if (parsed >= 1) startSleepTimer(parsed, restingToggle);
          }}
          style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}
        >
          <input
            type="number"
            min={1}
            max={240}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(e.target.value)}
            aria-label="Custom timer minutes"
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(8, 6, 18, 0.72)',
              border: '1px solid var(--surface-border)',
              fontSize: '1rem',
            }}
          />
          <button type="submit" className="btn-accent" style={{ padding: '10px 18px', fontSize: '0.95rem' }}>
            Start Custom
          </button>
        </form>

        {/* Resting screen toggle */}
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--surface-border)',
            cursor: 'pointer',
            marginBottom: '16px',
          }}
        >
          <input
            type="checkbox"
            checked={restingToggle}
            onChange={(e) => setRestingToggle(e.target.checked)}
            style={{ accentColor: 'var(--accent)', width: '16px', height: '16px' }}
          />
          <Moon size={16} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: '0.96rem' }}>Transition to peaceful resting screen when finished</span>
        </label>

        {sleepTimer.active && (
          <button onClick={cancelSleepTimer} className="btn-ghost" style={{ width: '100%' }}>
            Cancel Active Timer ({Math.floor(sleepTimer.remainingSeconds / 60)}:
            {(sleepTimer.remainingSeconds % 60).toString().padStart(2, '0')} remaining)
          </button>
        )}
      </div>
    </div>
  );
};
