import React, { useState } from 'react';
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Volume2,
  MoonStar,
  ListPlus,
  Check,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const StoryModal: React.FC = () => {
  const {
    storyModalOpen,
    setStoryModalOpen,
    activeStory,
    isPlayingStory,
    currentParagraphIndex,
    togglePlayPause,
    skipParagraph,
    narrationSpeed,
    setNarrationSpeed,
    narrationVolume,
    setNarrationVolume,
    voicePreference,
    setVoicePreference,
    voiceStatusNote,
    favouriteStoryIds,
    toggleFavouriteStory,
    playlists,
    toggleStoryInPlaylist,
    createPlaylist,
    setActivePage,
  } = useApp();

  const [showPlaylists, setShowPlaylists] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  if (!storyModalOpen) return null;

  const isTamil = activeStory.language === 'Tamil';
  const isFav = favouriteStoryIds.includes(activeStory.id);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 75,
        background: 'rgba(6, 4, 15, 0.72)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={() => setStoryModalOpen(false)}
    >
      <div
        className="glass-panel animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '820px',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Top Banner matching story jewel gradient */}
        <div
          style={{
            padding: '26px 28px 20px',
            background: `linear-gradient(125deg, ${activeStory.coverGradient[0]}45 0%, ${activeStory.coverGradient[1]}66 55%, rgba(12,9,28,0.92) 100%)`,
            borderBottom: '1px solid var(--surface-border)',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span className="mood-pill active" style={{ padding: '4px 12px', fontSize: '0.82rem' }}>
                  {activeStory.language}
                </span>
                <span style={{ color: 'var(--muted-text)', fontSize: '0.94rem' }}>
                  {activeStory.category} · {activeStory.durationMinutes} min · Narrated by {activeStory.narrator}
                </span>
              </div>
              <h2
                className={isTamil ? 'font-tamil' : 'font-display'}
                style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', fontWeight: 700, letterSpacing: isTamil ? '0.01em' : '0.04em' }}
              >
                {activeStory.title}
              </h2>
              <p
                className={isTamil ? 'font-tamil-sans' : 'font-serif-body'}
                style={{ color: 'var(--muted-text)', marginTop: '6px', maxWidth: '620px', fontSize: '1.02rem' }}
              >
                {activeStory.description}
              </p>
            </div>

            <button
              onClick={() => setStoryModalOpen(false)}
              aria-label="Close story"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(0,0,0,0.32)',
                flexShrink: 0,
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Story Script (with active sentence highlight) */}
        <div style={{ padding: '26px 28px', overflowY: 'auto', flex: 1 }}>
          {voiceStatusNote && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '9999px',
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                fontSize: '0.84rem',
                marginBottom: '18px',
              }}
            >
              <Sparkles size={13} /> Narration: {voiceStatusNote}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {activeStory.paragraphs.map((para, idx) => {
              const isActive = idx === currentParagraphIndex;
              return (
                <p
                  key={idx}
                  onClick={() => skipParagraph(idx - currentParagraphIndex)}
                  className={isTamil ? 'font-tamil-sans' : 'font-serif-body'}
                  style={{
                    fontSize: isTamil ? '1.1rem' : '1.22rem',
                    lineHeight: isTamil ? 1.85 : 1.72,
                    color: isActive ? '#ffffff' : 'rgba(224, 214, 248, 0.52)',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                    background: isActive ? 'rgba(132, 245, 210, 0.08)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.35s ease',
                  }}
                >
                  {para}
                </p>
              );
            })}
          </div>

          {activeStory.moralOrReflection && (
            <div
              style={{
                marginTop: '24px',
                padding: '16px 18px',
                borderRadius: '14px',
                border: '1px solid var(--surface-border)',
                background: 'rgba(255,255,255,0.03)',
                color: 'var(--accent)',
                fontStyle: isTamil ? 'normal' : 'italic',
                fontSize: '1.02rem',
              }}
              className={isTamil ? 'font-tamil' : 'font-serif-body'}
            >
              “{activeStory.moralOrReflection}”
            </div>
          )}
        </div>

        {/* Bottom Narration Controls */}
        <div
          style={{
            padding: '18px 26px 22px',
            borderTop: '1px solid var(--surface-border)',
            background: 'rgba(8, 6, 20, 0.92)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Main transport row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                onClick={() => skipParagraph(-1)}
                aria-label="Previous paragraph"
                style={{ padding: '8px', color: 'var(--muted-text)' }}
              >
                <SkipBack size={20} />
              </button>
              <button
                onClick={togglePlayPause}
                className="btn-accent"
                style={{ borderRadius: '9999px', padding: '12px 24px' }}
              >
                {isPlayingStory ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                {isPlayingStory ? 'Pause Narration' : 'Listen Gently'}
              </button>
              <button
                onClick={() => skipParagraph(1)}
                aria-label="Next paragraph"
                style={{ padding: '8px', color: 'var(--muted-text)' }}
              >
                <SkipForward size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' }}>
              <button
                onClick={() => toggleFavouriteStory(activeStory.id)}
                className="mood-pill"
                style={{ padding: '7px 14px', fontSize: '0.88rem' }}
              >
                <Heart size={14} fill={isFav ? '#ff99cc' : 'none'} color={isFav ? '#ff99cc' : 'currentColor'} />
                {isFav ? 'Saved' : 'Favourite'}
              </button>
              <button
                onClick={() => setShowPlaylists((v) => !v)}
                className="mood-pill"
                style={{ padding: '7px 14px', fontSize: '0.88rem' }}
              >
                <ListPlus size={14} /> Playlist
              </button>
              <button
                onClick={() => {
                  setStoryModalOpen(false);
                  setActivePage('dream-mode');
                }}
                className="mood-pill"
                style={{ padding: '7px 14px', fontSize: '0.88rem', color: 'var(--accent)' }}
              >
                <MoonStar size={14} /> Dream Mode
              </button>

              {showPlaylists && (
                <div
                  className="glass-panel"
                  style={{
                    position: 'absolute',
                    right: 0,
                    bottom: '44px',
                    width: '250px',
                    padding: '12px',
                    zIndex: 20,
                  }}
                >
                  <div style={{ fontSize: '0.85rem', color: 'var(--muted-text)', marginBottom: '8px' }}>Add to playlist</div>
                  {playlists.map((pl) => {
                    const included = pl.storyIds.includes(activeStory.id);
                    return (
                      <button
                        key={pl.id}
                        onClick={() => toggleStoryInPlaylist(pl.id, activeStory.id)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          fontSize: '0.92rem',
                          background: included ? 'var(--accent-soft)' : 'transparent',
                        }}
                      >
                        <span>{pl.name}</span>
                        {included && <Check size={14} color="var(--accent)" />}
                      </button>
                    );
                  })}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newPlaylistName.trim()) {
                        createPlaylist(newPlaylistName, activeStory.id);
                        setNewPlaylistName('');
                      }
                    }}
                    style={{ display: 'flex', gap: '6px', marginTop: '8px' }}
                  >
                    <input
                      value={newPlaylistName}
                      onChange={(e) => setNewPlaylistName(e.target.value)}
                      placeholder="New playlist..."
                      style={{
                        flex: 1,
                        padding: '6px 8px',
                        borderRadius: '6px',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid var(--surface-border)',
                        fontSize: '0.85rem',
                      }}
                    />
                    <button type="submit" style={{ color: 'var(--accent)', fontWeight: 700, padding: '0 6px' }}>
                      +
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Voice / Speed / Volume fine controls */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '14px',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--muted-text)' }}>Voice:</span>
              {(['auto', 'female', 'male'] as const).map((pref) => (
                <button
                  key={pref}
                  onClick={() => setVoicePreference(pref)}
                  style={{
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    fontSize: '0.82rem',
                    textTransform: 'capitalize',
                    border: '1px solid var(--surface-border)',
                    background: voicePreference === pref ? 'var(--accent-soft)' : 'transparent',
                    color: voicePreference === pref ? 'var(--accent)' : 'var(--muted-text)',
                  }}
                >
                  {pref}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--muted-text)', whiteSpace: 'nowrap' }}>
                Pace {narrationSpeed.toFixed(2)}×
              </span>
              <input
                type="range"
                min={0.65}
                max={1.15}
                step={0.05}
                value={narrationSpeed}
                onChange={(e) => setNarrationSpeed(Number(e.target.value))}
                className="night-slider"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Volume2 size={15} style={{ color: 'var(--accent)' }} />
              <span style={{ fontSize: '0.84rem', color: 'var(--muted-text)', whiteSpace: 'nowrap' }}>
                {Math.round(narrationVolume * 100)}%
              </span>
              <input
                type="range"
                min={0.1}
                max={1.5}
                step={0.05}
                value={narrationVolume}
                onChange={(e) => setNarrationVolume(Number(e.target.value))}
                className="night-slider"
                aria-label="Narration volume"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
