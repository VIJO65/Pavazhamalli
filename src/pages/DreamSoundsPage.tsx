import React from 'react';
import { Volume2, VolumeX, Heart, SlidersHorizontal, Play } from 'lucide-react';
import { SOUND_TRACKS } from '../data/sounds';
import { useApp } from '../context/AppContext';

export const DreamSoundsPage: React.FC = () => {
  const {
    soundMix,
    setSoundVolume,
    toggleSoundTrack,
    isAmbiencePlaying,
    setIsAmbiencePlaying,
    clearSoundMix,
    favouriteSoundIds,
    toggleFavouriteSound,
    setMixerOpen,
    mixPresets,
    applyMixPreset,
  } = useApp();

  const musicTracks = SOUND_TRACKS.filter((t) => t.category === 'music');
  const natureTracks = SOUND_TRACKS.filter((t) => t.category === 'nature');
  const activeCount = Object.values(soundMix).filter((v) => (v ?? 0) > 0).length;

  const renderTrackCard = (track: (typeof SOUND_TRACKS)[number]) => {
    const vol = soundMix[track.id] ?? 0;
    const isOn = vol > 0 && isAmbiencePlaying;
    const isFav = favouriteSoundIds.includes(track.id);

    return (
      <div
        key={track.id}
        className="glass-card"
        style={{
          padding: '20px',
          borderColor: isOn ? `${track.accentColor}66` : undefined,
          background: isOn ? `linear-gradient(155deg, ${track.accentColor}1c 0%, var(--surface) 100%)` : undefined,
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
          <div style={{ cursor: 'pointer' }} onClick={() => toggleSoundTrack(track.id)}>
            <h3 style={{ fontSize: '1.14rem', fontWeight: 700, color: '#f5f2ff' }}>{track.name}</h3>
            <p className="font-tamil" style={{ fontSize: '0.84rem', color: track.accentColor }}>
              {track.tamilName}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => toggleFavouriteSound(track.id)}
              aria-label={`Favourite ${track.name}`}
              style={{ color: isFav ? '#ff99cc' : 'var(--muted-text)', padding: '4px' }}
            >
              <Heart size={15} fill={isFav ? '#ff99cc' : 'none'} />
            </button>
            <button
              onClick={() => toggleSoundTrack(track.id)}
              aria-label={isOn ? `Mute ${track.name}` : `Play ${track.name}`}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isOn ? track.accentColor : 'rgba(255,255,255,0.08)',
                color: isOn ? '#090616' : 'var(--text-primary)',
              }}
            >
              {isOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </div>

        <p style={{ color: 'var(--muted-text)', fontSize: '0.94rem', lineHeight: 1.45, flex: 1 }}>
          {track.description}
        </p>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '6px' }}>
            <span style={{ color: 'var(--muted-text)' }}>Volume</span>
            <span style={{ color: vol > 0 ? track.accentColor : 'var(--muted-text)', fontWeight: 600 }}>{vol}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={vol}
            onChange={(e) => setSoundVolume(track.id, Number(e.target.value))}
            className="night-slider"
            aria-label={`${track.name} volume slider`}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in-up" style={{ paddingTop: '28px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '20px',
          marginBottom: '30px',
        }}
      >
        <div>
          <p className="font-tamil" style={{ color: 'var(--accent)', fontSize: '1rem', marginBottom: '6px' }}>
            கனவு இசை & இயற்கை ஒலிகள்
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '0.03em' }}>
            DREAM SOUNDS
          </h1>
          <p style={{ color: 'var(--muted-text)', fontSize: '1.1rem', maxWidth: '580px', marginTop: '6px' }}>
            Layer synthesized music and nature ambiences live — zero buffering, infinite calm.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={() => setIsAmbiencePlaying(!isAmbiencePlaying)} className={isAmbiencePlaying ? 'btn-accent' : 'btn-ghost'}>
            {isAmbiencePlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {isAmbiencePlaying ? `Playing (${activeCount})` : 'Resume Mix'}
          </button>
          <button onClick={() => setMixerOpen(true)} className="btn-ghost">
            <SlidersHorizontal size={16} /> Save / Manage Mix
          </button>
          {activeCount > 0 && (
            <button onClick={clearSoundMix} className="mood-pill">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Saved Mix Presets Row */}
      {mixPresets.length > 0 && (
        <section style={{ marginBottom: '36px' }}>
          <h2 className="font-display" style={{ fontSize: '1.18rem', marginBottom: '14px', letterSpacing: '0.04em' }}>
            SAVED AMBIENT BLENDS
          </h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {mixPresets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => applyMixPreset(preset.mix, preset.moodId)}
                className="mood-pill"
                style={{ padding: '10px 18px' }}
              >
                <Play size={13} fill="currentColor" style={{ color: 'var(--accent)' }} />
                {preset.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Music Collections */}
      <section style={{ marginBottom: '42px' }}>
        <h2 className="font-display" style={{ fontSize: '1.35rem', marginBottom: '16px', letterSpacing: '0.04em' }}>
          MUSIC COLLECTIONS
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {musicTracks.map(renderTrackCard)}
        </div>
      </section>

      {/* Nature Sounds */}
      <section>
        <h2 className="font-display" style={{ fontSize: '1.35rem', marginBottom: '16px', letterSpacing: '0.04em' }}>
          NATURE & ENVIRONMENT
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {natureTracks.map(renderTrackCard)}
        </div>
      </section>
    </div>
  );
};
