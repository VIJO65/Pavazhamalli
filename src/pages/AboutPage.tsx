import React from 'react';
import { Moon, Volume2, Sparkles, EyeOff, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { setActivePage, reducedMotion, setReducedMotion, minimalVisuals, setMinimalVisuals } = useApp();

  return (
    <div className="animate-fade-in-up" style={{ paddingTop: '28px', maxWidth: '860px' }}>
      <p className="font-tamil" style={{ color: 'var(--accent)', fontSize: '1.05rem', marginBottom: '6px' }}>
        பவழமல்லி — ஒவ்வொரு இரவிற்கும் ஒரு சின்னக் கதை
      </p>
      <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '0.03em', marginBottom: '16px' }}>
        ABOUT PAVAZHAMALLI
      </h1>
      <p style={{ color: 'var(--muted-text)', fontSize: '1.16rem', lineHeight: 1.72, marginBottom: '28px' }}>
        Named after the delicate night-blooming coral jasmine (<em style={{ color: '#f5f2ff' }}>பவழமல்லி</em>) that opens its fragrance only after dusk, Pavazhamalli is a peaceful digital sanctuary where Tamil and English bedtime storytelling meet dynamic twilight worlds and live synthesized ambient audio.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ padding: '22px' }}>
          <Moon size={22} style={{ color: 'var(--accent)', marginBottom: '10px' }} />
          <h3 className="font-display" style={{ fontSize: '1.15rem', marginBottom: '6px' }}>
            10 MoodScape Worlds
          </h3>
          <p style={{ color: 'var(--muted-text)', fontSize: '0.96rem', lineHeight: 1.55 }}>
            From Rainy Night window droplets to Quiet Village fireflies, every environment smoothly transforms visuals, lighting, particles & sound.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '22px' }}>
          <Volume2 size={22} style={{ color: 'var(--accent)', marginBottom: '10px' }} />
          <h3 className="font-display" style={{ fontSize: '1.15rem', marginBottom: '6px' }}>
            Live Audio Synthesizer
          </h3>
          <p style={{ color: 'var(--muted-text)', fontSize: '0.96rem', lineHeight: 1.55 }}>
            15 music and nature layers synthesized natively via the Web Audio API — smooth, seamless, licensing-free and zero loading failures.
          </p>
        </div>
      </div>

      {/* Accessibility settings */}
      <div className="glass-card" style={{ padding: '26px', marginBottom: '28px' }}>
        <h2 className="font-display" style={{ fontSize: '1.25rem', marginBottom: '14px' }}>
          ACCESSIBILITY & COMFORT
        </h2>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`mood-pill ${reducedMotion ? 'active' : ''}`}
          >
            <Sparkles size={14} /> {reducedMotion ? 'Reduced Motion Enabled' : 'Reduce Motion'}
          </button>
          <button
            onClick={() => setMinimalVisuals(!minimalVisuals)}
            className={`mood-pill ${minimalVisuals ? 'active' : ''}`}
          >
            <EyeOff size={14} /> {minimalVisuals ? 'Minimal Visual Mode Enabled' : 'Minimal Visual Mode'}
          </button>
        </div>
      </div>

      <button onClick={() => setActivePage('stories')} className="btn-accent">
        Explore Sleep Stories <ArrowRight size={16} />
      </button>
    </div>
  );
};
