import React from 'react';
import { Heart, Play, Pause } from 'lucide-react';
import { Story } from '../types';
import { useApp } from '../context/AppContext';

interface Props {
  story: Story;
  compact?: boolean;
}

export const StoryCard: React.FC<Props> = ({ story, compact = false }) => {
  const { activeStory, isPlayingStory, playStory, togglePlayPause, favouriteStoryIds, toggleFavouriteStory } = useApp();
  const isCurrent = activeStory.id === story.id;
  const isPlaying = isCurrent && isPlayingStory;
  const isFav = favouriteStoryIds.includes(story.id);
  const isTamil = story.language === 'Tamil';

  const gradientBg = story.coverGradient[2]
    ? `linear-gradient(118deg, ${story.coverGradient[0]} 0%, ${story.coverGradient[1]} 54%, ${story.coverGradient[2]} 100%)`
    : `linear-gradient(118deg, ${story.coverGradient[0]} 0%, ${story.coverGradient[1]} 100%)`;

  const displayCategory =
    story.id === 'nila-paatti-kadhai'
      ? 'Grandma Moon'
      : story.id === 'mazhai-naal-gramam'
      ? 'Village Tales'
      : story.category;

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrent) {
      togglePlayPause();
    } else {
      playStory(story, 0, true);
    }
  };

  return (
    <article
      onClick={() => playStory(story, isCurrent ? undefined : 0, true)}
      className="glass-card"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playStory(story, 0, true);
        }
      }}
      style={{
        padding: compact ? '14px' : '16px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        position: 'relative',
        overflow: 'hidden',
        borderColor: isCurrent ? `${story.coverAccent}70` : undefined,
      }}
    >
      {/* Gradient jewel artwork thumbnail matching reference image */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9.2',
          borderRadius: '12px',
          background: gradientBg,
          overflow: 'hidden',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 8px 22px -12px rgba(0,0,0,0.65)',
        }}
      >
        <div className="story-thumb-overlay" style={{ position: 'absolute', inset: 0 }} />

        {/* Subtle glowing play/pause trigger on hover or active */}
        <button
          onClick={handlePlayClick}
          aria-label={isPlaying ? `Pause ${story.title}` : `Play ${story.title}`}
          style={{
            position: 'absolute',
            right: '10px',
            bottom: '10px',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            background: isPlaying ? 'var(--accent)' : 'rgba(10, 7, 24, 0.58)',
            color: isPlaying ? 'var(--accent-text)' : '#f5f2ff',
            border: isPlaying ? 'none' : '1px solid rgba(255, 255, 255, 0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.25s ease',
            opacity: isCurrent ? 1 : 0.78,
          }}
        >
          {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" style={{ marginLeft: '2px' }} />}
        </button>

        {/* Favourite toggle top-right */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavouriteStory(story.id);
          }}
          aria-label={isFav ? `Remove ${story.title} from favourites` : `Add ${story.title} to favourites`}
          style={{
            position: 'absolute',
            top: '9px',
            right: '9px',
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: 'rgba(10, 7, 24, 0.4)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isFav ? '#ff99cc' : 'rgba(255,255,255,0.72)',
            transition: 'transform 0.2s ease, color 0.2s ease',
          }}
        >
          <Heart size={14} fill={isFav ? '#ff99cc' : 'none'} />
        </button>
      </div>

      {/* Text metadata block matching reference card hierarchy */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingBottom: '2px' }}>
        <h3
          className={isTamil ? 'font-tamil' : 'font-display'}
          style={{
            fontSize: isTamil ? '1.12rem' : '1.08rem',
            fontWeight: 700,
            letterSpacing: isTamil ? '0.01em' : '0.04em',
            color: '#f5f2ff',
            lineHeight: 1.28,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {story.title}
        </h3>
        <p
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '0.94rem',
            color: 'var(--muted-text)',
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {displayCategory} · {story.language} · {story.durationMinutes} min
        </p>
      </div>
    </article>
  );
};
