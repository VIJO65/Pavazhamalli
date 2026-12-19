import React, { useState } from 'react';
import { X, Volume2, VolumeX, BookmarkPlus, Trash2, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SOUND_TRACKS } from '../data/sounds';

export const AudioMixerPopover: React.FC = () => {
  const {
    mixerOpen,
    setMixerOpen,
    soundMix,
    setSoundVolume,
    isAmbiencePlaying,
    setIsAmbiencePlaying,
    clearSoundMix,
    mixPresets,
    saveMixPreset,
    applyMixPreset,
    deleteMixPreset,
  } = useApp();

  const [presetName, setPresetName] = useState('');
  const [tab, setTab] = useState<'active' | 'all' | 'presets'>('all');

  if (!mixerOpen) return null;

  const activeTracks = SOUND_TRACKS.filter((t) => (soundMix[t.id] ?? 0) > 0);
  const displayedTracks = tab === 'active' ? activeTracks : SOUND_TRACKS;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(5, 3, 14, 0.56)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={() => setMixerOpen(false)}
    >
      <div
        className="glass-panel animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '680px',
          maxHeight: '82vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          padding: '24px',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 className="font-display" style={{ fontSize: '1.35rem', letterSpacing: '0.05em' }}>
              AMBIENT SOUND MIXER
            </h2>
            <p style={{ color: 'var(--muted-text)', fontSize: '0.96rem' }}>
              Blend nature & music simultaneously with smooth crossfading
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => setIsAmbiencePlaying(!isAmbiencePlaying)}
              className="mood-pill"
              style={{
                padding: '7px 14px',
                fontSize: '0.9rem',
                borderColor: isAmbiencePlaying ? 'var(--accent)' : undefined,
                color: isAmbiencePlaying ? 'var(--accent)' : undefined,
              }}
            >
              {isAmbiencePlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
              {isAmbiencePlaying ? 'On' : 'Paused'}
            </button>
            <button
              onClick={() => setMixerOpen(false)}
              aria-label="Close mixer"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255,255,255,0.06)',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {(
            [
              { id: 'all', label: `All Sounds (${SOUND_TRACKS.length})` },
              { id: 'active', label: `Active Blend (${activeTracks.length})` },
              { id: 'presets', label: `Saved Mixes (${mixPresets.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`mood-pill ${tab === t.id ? 'active' : ''}`}
              style={{ padding: '7px 16px', fontSize: '0.9rem' }}
            >
              {t.label}
            </button>
          ))}
          {activeTracks.length > 0 && (
            <button
              onClick={clearSoundMix}
              style={{
                marginLeft: 'auto',
                color: 'var(--muted-text)',
                fontSize: '0.9rem',
                textDecoration: 'underline',
              }}
            >
              Clear all
            </button>
          )}
        </div>

        {/* Content */}
        <div style={{ overflowY: 'auto', flex: 1, paddingRight: '6px' }}>
          {tab === 'presets' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mixPresets.map((preset) => {
                const desc = Object.entries(preset.mix)
                  .filter(([, v]) => (v ?? 0) > 0)
                  .map(([k, v]) => `${k.replace('-', ' ')} ${v}%`)
                  .join(' · ');
                return (
                  <div
                    key={preset.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: '14px',
                      border: '1px solid var(--surface-border)',
                      background: 'rgba(255,255,255,0.03)',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '1.05rem' }}>{preset.name}</div>
                      <div style={{ color: 'var(--muted-text)', fontSize: '0.88rem', textTransform: 'capitalize' }}>
                        {desc}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => applyMixPreset(preset.mix, preset.moodId)}
                        className="btn-accent"
                        style={{ padding: '7px 14px', fontSize: '0.88rem' }}
                      >
                        <Play size={13} fill="currentColor" /> Play
                      </button>
                      <button
                        onClick={() => deleteMixPreset(preset.id)}
                        aria-label={`Delete ${preset.name}`}
                        style={{ padding: '8px', color: 'var(--muted-text)' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
              {displayedTracks.map((track) => {
                const vol = soundMix[track.id] ?? 0;
                return (
                  <div
                    key={track.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: `1px solid ${vol > 0 ? track.accentColor + '55' : 'var(--surface-border)'}`,
                      background: vol > 0 ? `${track.accentColor}12` : 'rgba(255,255,255,0.025)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div>
                        <span style={{ fontWeight: 600, fontSize: '0.98rem' }}>{track.name}</span>
                        <span className="font-tamil" style={{ display: 'block', fontSize: '0.78rem', color: 'var(--muted-text)' }}>
                          {track.tamilName}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.92rem', color: vol > 0 ? track.accentColor : 'var(--muted-text)', fontWeight: 600 }}>
                        {vol}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={vol}
                      onChange={(e) => setSoundVolume(track.id, Number(e.target.value))}
                      className="night-slider"
                      aria-label={`${track.name} volume`}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Save current blend */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (presetName.trim()) {
              saveMixPreset(presetName);
              setPresetName('');
            }
          }}
          style={{
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: '1px solid var(--surface-border)',
            display: 'flex',
            gap: '10px',
          }}
        >
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Name this ambient mix (e.g. Late Night Rain)..."
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(8, 6, 18, 0.7)',
              border: '1px solid var(--surface-border)',
              fontSize: '0.96rem',
            }}
          />
          <button type="submit" className="btn-accent" style={{ padding: '10px 18px', fontSize: '0.92rem' }}>
            <BookmarkPlus size={15} /> Save Mix
          </button>
        </form>
      </div>
    </div>
  );
};
