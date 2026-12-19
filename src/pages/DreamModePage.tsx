import React, { useEffect, useState } from 'react';
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, Timer, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOOD_MAP } from '../data/moods';

export const DreamModePage: React.FC = () => {
  const {
    activeStory,
    activeMoodId,
    isPlayingStory,
    currentParagraphIndex,
    storyProgress,
    togglePlayPause,
    skipParagraph,
    sleepTimer,
    setSleepTimerOpen,
    setMixerOpen,
    setActivePage,
    getMixSummaryText,
  } = useApp();

  const [dimmed, setDimmed] = useState(false);
  const mood = MOOD_MAP[activeMoodId] ?? MOOD_MAP['cloud-nine'];
  const isTamil = activeStory.language === 'Tamil';

  useEffect(() => {
    let timeout: number;
    const resetDim = () => {
      setDimmed(false);
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setDimmed(true), 7000);
    };
    resetDim();
    window.addEventListener('mousemove', resetDim);
    window.addEventListener('touchstart', resetDim);
    window.addEventListener('keydown', resetDim);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('mousemove', resetDim);
      window.removeEventListener('touchstart', resetDim);
      window.removeEventListener('keydown', resetDim);
    };
  }, []);

  const timerText = sleepTimer.active
    ? `${Math.floor(sleepTimer.remainingSeconds / 60)}:${(sleepTimer.remainingSeconds % 60).toString().padStart(2, '0')}`
    : `${sleepTimer.totalMinutes}m`;

  return (
    <div
      style={{
        minHeight: '88vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: '40px 20px',
        position: 'relative',
      }}
    >
      {/* Top Back button fades subtly when dimmed */}
      <button
        onClick={() => setActivePage('home')}
        className="mood-pill"
        style={{
          position: 'fixed',
          top: '24px',
          left: '28px',
          zIndex: 45,
          opacity: dimmed ? 0.22 : 0.9,
          transition: 'opacity 1.2s ease',
        }}
      >
        <ArrowLeft size={15} /> Exit Dream Mode
      </button>

      {/* Main serene centerpiece */}
      <div
        style={{
          maxWidth: '680px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '22px',
          opacity: dimmed ? 0.48 : 1,
          transition: 'opacity 1.5s ease',
        }}
      >
        {/* Breathing halo ring */}
        <div
          className="animate-moon-breath"
          style={{
            width: '116px',
            height: '116px',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${mood.moonColor} 0%, ${mood.accent}44 58%, transparent 72%)`,
            boxShadow: `0 0 64px ${mood.accent}44`,
            marginBottom: '6px',
          }}
        />

        <span style={{ color: 'var(--accent)', fontSize: '0.92rem', letterSpacing: '0.09em', textTransform: 'uppercase' }}>
          {mood.emoji} {mood.name} · Dream Mode
        </span>

        <h1
          className={isTamil ? 'font-tamil' : 'font-display'}
          style={{ fontSize: 'clamp(1.7rem, 3.8vw, 2.7rem)', letterSpacing: isTamil ? '0.01em' : '0.04em' }}
        >
          {activeStory.title}
        </h1>

        <p
          className={isTamil ? 'font-tamil-sans' : 'font-serif-body'}
          style={{
            fontSize: 'clamp(1.08rem, 1.8vw, 1.28rem)',
            color: 'rgba(238, 232, 255, 0.82)',
            lineHeight: 1.75,
            minHeight: '84px',
            maxWidth: '600px',
          }}
        >
          {activeStory.paragraphs[currentParagraphIndex]}
        </p>

        {/* Minimal slim progress track */}
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            height: '3px',
            borderRadius: '9999px',
            background: 'rgba(255,255,255,0.14)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.max(4, storyProgress * 100)}%`,
              height: '100%',
              background: 'var(--accent)',
              boxShadow: '0 0 12px var(--accent-glow)',
              transition: 'width 0.5s ease',
            }}
          />
        </div>

        {/* Minimal controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '8px' }}>
          <button onClick={() => skipParagraph(-1)} aria-label="Previous" style={{ color: 'var(--muted-text)', padding: '10px' }}>
            <SkipBack size={22} />
          </button>
          <button
            onClick={togglePlayPause}
            aria-label={isPlayingStory ? 'Pause' : 'Play'}
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: 'var(--accent)',
              color: 'var(--accent-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 38px var(--accent-glow)',
            }}
          >
            {isPlayingStory ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" style={{ marginLeft: '3px' }} />}
          </button>
          <button onClick={() => skipParagraph(1)} aria-label="Next" style={{ color: 'var(--muted-text)', padding: '10px' }}>
            <SkipForward size={22} />
          </button>
        </div>

        {/* Sleep timer + Sound mixer pills */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '8px' }}>
          <button onClick={() => setSleepTimerOpen(true)} className="mood-pill">
            <Timer size={14} style={{ color: 'var(--accent)' }} />
            Sleep timer {timerText}
          </button>
          <button onClick={() => setMixerOpen(true)} className="mood-pill">
            <SlidersHorizontal size={14} style={{ color: 'var(--accent)' }} />
            {getMixSummaryText()}
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-subtle)', marginTop: '8px' }}>
          Screen dims softly after 7 seconds of stillness. Move mouse or tap to brighten.
        </p>
      </div>
    </div>
  );
};
