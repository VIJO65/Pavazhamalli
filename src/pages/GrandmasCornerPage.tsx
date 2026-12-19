import React from 'react';
import { Feather, Play } from 'lucide-react';
import { STORIES } from '../data/stories';
import { StoryCard } from '../components/StoryCard';
import { useApp } from '../context/AppContext';

export const GrandmasCornerPage: React.FC = () => {
  const { playStory, setActiveMood } = useApp();
  const grandmaStories = STORIES.filter((s) => s.isGrandmaCorner || s.language === 'Tamil');

  return (
    <div className="animate-fade-in-up" style={{ paddingTop: '28px' }}>
      <div
        className="glass-card"
        style={{
          padding: '36px',
          marginBottom: '34px',
          background: 'linear-gradient(125deg, rgba(224, 123, 174, 0.22) 0%, rgba(240, 206, 140, 0.12) 48%, var(--surface) 100%)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
        }}
      >
        <div style={{ maxWidth: '660px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#f7c59f', fontSize: '0.9rem', marginBottom: '10px' }}>
            <Feather size={15} /> பாட்டியின் அன்புக் கதை மூலை
          </div>
          <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '0.03em', marginBottom: '10px' }}>
            GRANDMA&apos;S CORNER
          </h1>
          <p className="font-tamil-sans" style={{ color: 'var(--text-primary)', fontSize: '1.08rem', lineHeight: 1.7, marginBottom: '10px' }}>
            ஓட்டு வீட்டுத் திண்ணை, மல்லிகை மணம், சிமிழ் விளக்கின் மஞ்சள் ஒளி — தமிழ் கிராமத்துக் கதைகள், பஞ்சதந்திர நீதிக் கதைகள் மற்றும் பாசமான பாட்டிக் கதைகளின் இனிய தொகுப்பு.
          </p>
          <p style={{ color: 'var(--muted-text)', fontSize: '1.02rem' }}>
            Pair these nostalgic Tamil tales with the Quiet Village mood for crickets, gentle breeze & warm lantern glow.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button onClick={() => playStory(grandmaStories[0], 0, true)} className="btn-accent">
            <Play size={16} fill="currentColor" /> Play நிலா பாட்டி கதை
          </button>
          <button onClick={() => setActiveMood('quiet-village', true)} className="btn-ghost">
            Switch to Quiet Village Mood
          </button>
        </div>
      </div>

      <div className="story-grid-4">
        {grandmaStories.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>
    </div>
  );
};
