import React from 'react';
import { Play, Pause, SlidersHorizontal, MoonStar, BookOpen, Timer } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * Faithful persistent bottom player bar matching the reference image:
 * [ (▶) Title   ━━━━━──────────   Rain 50% · Piano 30%   Sleep timer 30m ]
 */
export const BottomPlayer: React.FC = () => {
  const {
    activeStory,
    isPlayingStory,
    storyProgress,
    togglePlayPause,
    seekToProgress,
    getMixSummaryText,
    sleepTimer,
    setMixerOpen,
    setSleepTimerOpen,
    setStoryModalOpen,
    setActivePage,
    activePage,
  } = useApp();

  if (activePage === 'dream-mode') return null;

  const isTamil = activeStory.language === 'Tamil';

  const formatTimerLabel = () => {
    if (!sleepTimer.active) return `Sleep timer ${sleepTimer.totalMinutes}m`;
    const mins = Math.floor(sleepTimer.remainingSeconds / 60);
    const secs = sleepTimer.remainingSeconds % 60;
    return `Sleep timer ${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    seekToProgress(ratio);
  };

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: '16px',
        zIndex: 50,
        padding: '0 24px',
        pointerEvents: 'none',
      }}
    >
      <div
        className="glass-card"
        style={{
          pointerEvents: 'auto',
          maxWidth: '1148px',
          margin: '0 auto',
          padding: '13px 22px',
          borderRadius: '18px',
          display: 'flex',
          alignItems: 'center',
          gap: '18px',
          background: 'linear-gradient(100deg, rgba(19, 14, 40, 0.9) 0%, rgba(14, 10, 32, 0.92) 100%)',
          borderColor: 'var(--surface-border)',
          boxShadow: '0 16px 48px rgba(0, 0, 0, 0.65), 0 0 32px -16px var(--accent-glow)',
        }}
      >
        {/* Mint circular play/pause button */}
        <button
          onClick={togglePlayPause}
          aria-label={isPlayingStory ? 'Pause story' : 'Play story'}
          style={{
            width: '44px',
            height: '44px',
            flexShrink: 0,
            borderRadius: '50%',
            background: 'var(--accent)',
            color: 'var(--accent-text)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 22px -2px var(--accent-glow)',
            transition: 'transform 0.2s ease, filter 0.2s ease',
          }}
        >
          {isPlayingStory ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" style={{ marginLeft: '2px' }} />
          )}
        </button>

        {/* Active story title (clickable to open full reader) */}
        <button
          onClick={() => setStoryModalOpen(true)}
          className={isTamil ? 'font-tamil' : 'font-serif-body'}
          title="Open story reader & narration controls"
          style={{
            fontSize: isTamil ? '1.02rem' : '1.1rem',
            fontWeight: 600,
            color: '#f5f2ff',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '190px',
            flexShrink: 0,
            textAlign: 'left',
          }}
        >
          {activeStory.title}
        </button>

        {/* Slim glowing mint progress rail */}
        <div
          onClick={handleBarClick}
          role="slider"
          aria-label="Story playback progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(storyProgress * 100)}
          tabIndex={0}
          style={{
            flex: 1,
            minWidth: '80px',
            height: '18px',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '4px',
              borderRadius: '9999px',
              background: 'rgba(170, 158, 214, 0.22)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: `${Math.max(4, storyProgress * 100)}%`,
                height: '100%',
                borderRadius: '9999px',
                background: 'var(--accent)',
                boxShadow: '0 0 12px var(--accent-glow)',
                transition: 'width 0.35s ease',
              }}
            />
          </div>
        </div>

        {/* Right live mixer summary + sleep timer */}
        <div
          className="player-right-meta"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            flexShrink: 0,
          }}
        >
          <button
            onClick={() => setMixerOpen(true)}
            title="Open Ambient Sound Mixer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.96rem',
              fontFamily: 'var(--font-serif)',
              color: 'var(--muted-text)',
              whiteSpace: 'nowrap',
              transition: 'color 0.2s ease',
            }}
          >
            <SlidersHorizontal size={14} style={{ color: 'var(--accent)', opacity: 0.85 }} />
            <span className="mix-summary-label">{getMixSummaryText()}</span>
          </button>

          <button
            onClick={() => setSleepTimerOpen(true)}
            title="Configure Sleep Timer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '0.96rem',
              fontFamily: 'var(--font-serif)',
              color: sleepTimer.active ? 'var(--accent)' : 'var(--muted-text)',
              whiteSpace: 'nowrap',
              transition: 'color 0.2s ease',
            }}
          >
            <Timer size={14} style={{ opacity: sleepTimer.active ? 1 : 0.7 }} />
            <span className="timer-summary-label">{formatTimerLabel()}</span>
          </button>

          <button
            onClick={() => setStoryModalOpen(true)}
            title="Open Story Script & Narration Controls"
            aria-label="Open story reader"
            style={{
              color: 'var(--muted-text)',
              display: 'inline-flex',
              alignItems: 'center',
              padding: '4px',
            }}
          >
            <BookOpen size={16} />
          </button>

          <button
            onClick={() => setActivePage('dream-mode')}
            title="Enter Dream Mode"
            aria-label="Enter Dream Mode"
            style={{
              color: 'var(--accent)',
              display: 'inline-flex',
              alignItems: 'center',
              padding: '4px',
            }}
          >
            <MoonStar size={17} />
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 780px) {
          .mix-summary-label { display: none; }
          .timer-summary-label { display: none; }
          .player-right-meta { gap: 10px !important; }
        }
        @media (max-width: 520px) {
          .player-right-meta button:nth-child(3) { display: none !important; }
        }
      `}</style>
    </div>
  );
};
