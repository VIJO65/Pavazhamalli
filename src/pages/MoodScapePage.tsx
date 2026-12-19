import React from 'react';
import { Heart, Check, SlidersHorizontal, Sparkles, EyeOff } from 'lucide-react';
import { MOODS } from '../data/moods';
import { useApp } from '../context/AppContext';

export const MoodScapePage: React.FC = () => {
  const {
    activeMoodId,
    setActiveMood,
    savedMoodIds,
    toggleSaveMood,
    reducedMotion,
    setReducedMotion,
    minimalVisuals,
    setMinimalVisuals,
    setMixerOpen,
  } = useApp();

  return (
    <div className="animate-fade-in-up" style={{ paddingTop: '28px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        <div>
          <p className="font-tamil" style={{ color: 'var(--accent)', fontSize: '1rem', marginBottom: '6px' }}>
            உலகத்தையே மாற்றும் 10 மனநிலைக் காட்சிகள்
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '0.03em' }}>
            MOODSCAPE STUDIO
          </h1>
          <p style={{ color: 'var(--muted-text)', fontSize: '1.1rem', maxWidth: '610px', marginTop: '6px' }}>
            Every mood smoothly transforms lighting, particles, skyline silhouettes, accents, and ambient sound across the entire site.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`mood-pill ${reducedMotion ? 'active' : ''}`}
          >
            <Sparkles size={14} /> {reducedMotion ? 'Reduced Motion On' : 'Full Motion'}
          </button>
          <button
            onClick={() => setMinimalVisuals(!minimalVisuals)}
            className={`mood-pill ${minimalVisuals ? 'active' : ''}`}
          >
            <EyeOff size={14} /> {minimalVisuals ? 'Minimal Visuals On' : 'Rich Atmosphere'}
          </button>
          <button onClick={() => setMixerOpen(true)} className="btn-ghost" style={{ padding: '9px 18px', fontSize: '0.94rem' }}>
            <SlidersHorizontal size={15} /> Tune Audio
          </button>
        </div>
      </div>

      {/* 10 MoodScape Environment Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {MOODS.map((mood) => {
          const isActive = mood.id === activeMoodId;
          const isSaved = savedMoodIds.includes(mood.id);
          const mixSummary = Object.entries(mood.defaultMix)
            .map(([k, v]) => `${k.replace('-', ' ')} ${v}%`)
            .join(' · ');

          return (
            <article
              key={mood.id}
              onClick={() => setActiveMood(mood.id, true)}
              className="glass-card"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveMood(mood.id, true);
              }}
              style={{
                padding: '22px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                borderColor: isActive ? mood.accent : mood.surfaceBorder,
                boxShadow: isActive ? `0 0 36px -10px ${mood.accent}66` : undefined,
                background: `radial-gradient(circle at 82% 20%, ${mood.bgGlow}bb 0%, ${mood.bgBase}e6 78%)`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{mood.emoji}</div>
                  <h2 className="font-display" style={{ fontSize: '1.3rem', color: '#f5f2ff', letterSpacing: '0.03em' }}>
                    {mood.name}
                  </h2>
                  <p className="font-tamil" style={{ fontSize: '0.88rem', color: mood.accent }}>
                    {mood.tamilName}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaveMood(mood.id);
                    }}
                    aria-label={isSaved ? `Remove ${mood.name} from saved moods` : `Save ${mood.name}`}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(0,0,0,0.32)',
                      color: isSaved ? '#ff99cc' : 'rgba(255,255,255,0.7)',
                    }}
                  >
                    <Heart size={14} fill={isSaved ? '#ff99cc' : 'none'} />
                  </button>
                  {isActive && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        background: mood.accent,
                        color: mood.accentText,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      <Check size={12} /> Active
                    </span>
                  )}
                </div>
              </div>

              <p style={{ color: '#e6e0f8', fontSize: '0.98rem', lineHeight: 1.48 }}>{mood.description}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {mood.visualFeatures.map((feat) => (
                  <span
                    key={feat}
                    style={{
                      fontSize: '0.78rem',
                      padding: '3px 9px',
                      borderRadius: '9999px',
                      background: 'rgba(255,255,255,0.06)',
                      border: `1px solid ${mood.surfaceBorder}`,
                      color: mood.mutedText,
                    }}
                  >
                    {feat}
                  </span>
                ))}
              </div>

              <div style={{ fontSize: '0.84rem', color: mood.accent, marginTop: 'auto', textTransform: 'capitalize' }}>
                Default sound: {mixSummary}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
