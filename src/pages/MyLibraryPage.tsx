import React, { useState } from 'react';
import { Trash2, Plus, Play, CheckCircle2, Circle, RotateCcw, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STORIES } from '../data/stories';
import { MOOD_MAP } from '../data/moods';
import { SOUND_MAP } from '../data/sounds';
import { StoryCard } from '../components/StoryCard';

export const MyLibraryPage: React.FC = () => {
  const {
    favouriteStoryIds,
    favouriteSoundIds,
    savedMoodIds,
    setActiveMood,
    playlists,
    createPlaylist,
    deletePlaylist,
    history,
    playStory,
    toggleSoundTrack,
    routineItems,
    toggleRoutineItem,
    resetRoutine,
    addRoutineItem,
  } = useApp();

  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newRoutineLabel, setNewRoutineLabel] = useState('');
  const [tab, setTab] = useState<'favourites' | 'playlists' | 'history' | 'routine'>('favourites');

  const favStories = STORIES.filter((s) => favouriteStoryIds.includes(s.id));
  const savedMoods = savedMoodIds.map((id) => MOOD_MAP[id]).filter(Boolean);
  const completedCount = routineItems.filter((r) => r.completed).length;

  return (
    <div className="animate-fade-in-up" style={{ paddingTop: '28px' }}>
      <div style={{ marginBottom: '26px' }}>
        <p className="font-tamil" style={{ color: 'var(--accent)', fontSize: '1rem', marginBottom: '6px' }}>
          எனது உறக்க நூலகம்
        </p>
        <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '0.03em' }}>
          MY LIBRARY
        </h1>
        <p style={{ color: 'var(--muted-text)', fontSize: '1.1rem', marginTop: '6px' }}>
          Your saved stories, favourite moods, custom playlists, listening progress & nightly ritual.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '28px' }}>
        {(
          [
            { id: 'favourites', label: `Favourites (${favStories.length})` },
            { id: 'playlists', label: `Playlists (${playlists.length})` },
            { id: 'history', label: `History (${history.length})` },
            { id: 'routine', label: `Bedtime Routine (${completedCount}/${routineItems.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`mood-pill ${tab === t.id ? 'active' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'favourites' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
          <section>
            <h2 className="font-display" style={{ fontSize: '1.25rem', marginBottom: '14px' }}>
              SAVED STORIES
            </h2>
            {favStories.length === 0 ? (
              <div className="glass-card" style={{ padding: '28px', color: 'var(--muted-text)' }}>
                Tap the heart on any story card to keep it close for bedtime.
              </div>
            ) : (
              <div className="story-grid-4">
                {favStories.map((story) => (
                  <StoryCard key={story.id} story={story} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display" style={{ fontSize: '1.25rem', marginBottom: '14px' }}>
              SAVED MOODSCAPES
            </h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {savedMoods.map((mood) => (
                <button
                  key={mood.id}
                  onClick={() => setActiveMood(mood.id, true)}
                  className="mood-pill"
                  style={{ padding: '10px 18px' }}
                >
                  {mood.emoji} {mood.name}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display" style={{ fontSize: '1.25rem', marginBottom: '14px' }}>
              FAVOURITE SOUNDS
            </h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {favouriteSoundIds.map((id) => {
                const track = SOUND_MAP[id];
                if (!track) return null;
                return (
                  <button
                    key={id}
                    onClick={() => toggleSoundTrack(id)}
                    className="mood-pill"
                    style={{ padding: '10px 18px' }}
                  >
                    <Heart size={13} fill="#ff99cc" color="#ff99cc" /> {track.name}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {tab === 'playlists' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPlaylistName.trim()) {
                createPlaylist(newPlaylistName);
                setNewPlaylistName('');
              }
            }}
            style={{ display: 'flex', gap: '10px', maxWidth: '480px' }}
          >
            <input
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Create a custom bedtime playlist..."
              style={{
                flex: 1,
                padding: '12px 14px',
                borderRadius: '12px',
                background: 'var(--surface)',
                border: '1px solid var(--surface-border)',
              }}
            />
            <button type="submit" className="btn-accent" style={{ padding: '10px 18px' }}>
              <Plus size={16} /> Create
            </button>
          </form>

          {playlists.map((pl) => {
            const items = pl.storyIds.map((id) => STORIES.find((s) => s.id === id)).filter(Boolean);
            return (
              <div key={pl.id} className="glass-card" style={{ padding: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div>
                    <h3 className="font-display" style={{ fontSize: '1.25rem' }}>
                      {pl.name}
                    </h3>
                    <p style={{ color: 'var(--muted-text)', fontSize: '0.92rem' }}>{items.length} stories</p>
                  </div>
                  <button
                    onClick={() => deletePlaylist(pl.id)}
                    aria-label={`Delete playlist ${pl.name}`}
                    style={{ color: 'var(--muted-text)', padding: '8px' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                {items.length === 0 ? (
                  <p style={{ color: 'var(--muted-text)', fontSize: '0.94rem' }}>
                    Open any story and tap “Playlist” to add tales here.
                  </p>
                ) : (
                  <div className="story-grid-4">
                    {items.map((st) => st && <StoryCard key={st.id} story={st} compact />)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {history.length === 0 ? (
            <div className="glass-card" style={{ padding: '32px', color: 'var(--muted-text)' }}>
              Your recently played stories will appear here so you can gently continue where you left off.
            </div>
          ) : (
            history.map((item) => {
              const story = STORIES.find((s) => s.id === item.storyId);
              if (!story) return null;
              return (
                <div
                  key={item.storyId}
                  className="glass-card"
                  style={{
                    padding: '18px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <h3
                      className={story.language === 'Tamil' ? 'font-tamil' : 'font-display'}
                      style={{ fontSize: '1.14rem' }}
                    >
                      {story.title}
                    </h3>
                    <p style={{ color: 'var(--muted-text)', fontSize: '0.92rem' }}>
                      {Math.round(item.progress * 100)}% listened · Paragraph {item.paragraphIndex + 1} of{' '}
                      {story.paragraphs.length}
                    </p>
                  </div>
                  <button
                    onClick={() => playStory(story, item.paragraphIndex, true)}
                    className="btn-accent"
                    style={{ padding: '9px 18px', fontSize: '0.92rem' }}
                  >
                    <Play size={14} fill="currentColor" /> Continue
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'routine' && (
        <div className="glass-card" style={{ padding: '28px', maxWidth: '720px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
                NIGHTLY BEDTIME ROUTINE
              </h2>
              <p style={{ color: 'var(--muted-text)', fontSize: '0.98rem' }}>
                {completedCount} of {routineItems.length} gentle steps completed tonight
              </p>
            </div>
            <button onClick={resetRoutine} className="mood-pill" style={{ padding: '7px 14px', fontSize: '0.88rem' }}>
              <RotateCcw size={13} /> Reset Tonight
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
            {routineItems.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleRoutineItem(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '14px',
                  border: `1px solid ${item.completed ? 'var(--accent)' : 'var(--surface-border)'}`,
                  background: item.completed ? 'var(--accent-soft)' : 'rgba(255,255,255,0.025)',
                }}
              >
                {item.completed ? (
                  <CheckCircle2 size={20} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                ) : (
                  <Circle size={20} style={{ color: 'var(--muted-text)', flexShrink: 0 }} />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '1.04rem', textDecoration: item.completed ? 'line-through' : 'none', opacity: item.completed ? 0.72 : 1 }}>
                    {item.label}
                  </div>
                  {item.tamilLabel && (
                    <div className="font-tamil" style={{ fontSize: '0.84rem', color: 'var(--muted-text)' }}>
                      {item.tamilLabel}
                    </div>
                  )}
                </div>
                <span style={{ fontSize: '0.86rem', color: 'var(--muted-text)' }}>{item.durationLabel}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newRoutineLabel.trim()) {
                addRoutineItem(newRoutineLabel, '5 min');
                setNewRoutineLabel('');
              }
            }}
            style={{ display: 'flex', gap: '10px' }}
          >
            <input
              value={newRoutineLabel}
              onChange={(e) => setNewRoutineLabel(e.target.value)}
              placeholder="Add your own bedtime ritual step..."
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: '10px',
                background: 'rgba(8,6,18,0.65)',
                border: '1px solid var(--surface-border)',
              }}
            />
            <button type="submit" className="btn-accent" style={{ padding: '10px 16px' }}>
              <Plus size={15} /> Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
