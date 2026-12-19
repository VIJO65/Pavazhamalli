import React, { useEffect, useState } from 'react';
import { Sparkles, Play, Wind, Feather, BookHeart, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOOD_MAP, MOODS, PRIMARY_HOME_MOOD_IDS } from '../data/moods';
import { STORIES, getDailyStory } from '../data/stories';
import { BREATHING_EXERCISES } from '../data/breathing';
import { HeroMoonArt } from '../components/HeroMoonArt';
import { StoryCard } from '../components/StoryCard';

export const HomePage: React.FC = () => {
  const { activeMoodId, setActiveMood, playStory, playRandomStory, setActivePage } = useApp();
  const activeMood = MOOD_MAP[activeMoodId] ?? MOOD_MAP['cloud-nine'];
  const featuredStories = STORIES.filter((s) => s.featuredOnHome).slice(0, 4);
  const dailyStory = getDailyStory();

  const [showAllMoods, setShowAllMoods] = useState(false);

  // Subtle interactive Guided Breathing widget below the fold
  const [selectedBreathId, setSelectedBreathId] = useState(BREATHING_EXERCISES[0].id);
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Ready' | 'Inhale' | 'Hold' | 'Exhale'>('Ready');
  const [breathCount, setBreathCount] = useState(0);

  const selectedBreath = BREATHING_EXERCISES.find((b) => b.id === selectedBreathId) ?? BREATHING_EXERCISES[0];

  useEffect(() => {
    if (!isBreathing) {
      setBreathPhase('Ready');
      setBreathCount(0);
      return;
    }

    const sequence: Array<{ phase: 'Inhale' | 'Hold' | 'Exhale'; secs: number }> = [
      { phase: 'Inhale', secs: selectedBreath.inhale },
      ...(selectedBreath.holdIn > 0 ? [{ phase: 'Hold' as const, secs: selectedBreath.holdIn }] : []),
      { phase: 'Exhale', secs: selectedBreath.exhale },
      ...(selectedBreath.holdOut > 0 ? [{ phase: 'Hold' as const, secs: selectedBreath.holdOut }] : []),
    ];

    let seqIdx = 0;
    let remaining = sequence[0].secs;
    setBreathPhase(sequence[0].phase);
    setBreathCount(remaining);

    const timer = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        seqIdx = (seqIdx + 1) % sequence.length;
        remaining = sequence[seqIdx].secs;
        setBreathPhase(sequence[seqIdx].phase);
      }
      setBreathCount(remaining);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isBreathing, selectedBreath]);

  const displayedMoods = showAllMoods
    ? MOODS
    : PRIMARY_HOME_MOOD_IDS.map((id) => MOOD_MAP[id]).filter(Boolean);

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '0px' }}>
      {/* === ABOVE-THE-FOLD HERO (100% Faithful to Reference Image) === */}
      <section className="hero-grid">
        {/* Left Copy & CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', zIndex: 3 }}>
          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(2.55rem, 5.1vw, 4.15rem)',
              fontWeight: 700,
              lineHeight: 1.07,
              letterSpacing: '0.02em',
              color: '#f7f4ff',
              textTransform: 'uppercase',
              marginBottom: '18px',
              textShadow: '0 6px 32px rgba(0, 0, 0, 0.35)',
            }}
          >
            BEYOND THE MOON,
            <br />
            A SLEEPY KINGDOM
            <br />
            WAITS.
          </h1>

          <p
            className="font-tamil"
            style={{
              fontSize: 'clamp(1.22rem, 2vw, 1.55rem)',
              fontWeight: 500,
              color: 'var(--accent)',
              marginBottom: '14px',
              letterSpacing: '0.01em',
              textShadow: '0 0 22px var(--accent-glow)',
              transition: 'color 0.8s ease',
            }}
          >
            நிலவுக் கோட்டையின் கதைகள்
          </p>

          <p
            className="font-serif-body"
            style={{
              fontSize: 'clamp(1.08rem, 1.55vw, 1.24rem)',
              color: 'var(--muted-text)',
              lineHeight: 1.48,
              maxWidth: '470px',
              marginBottom: '28px',
            }}
          >
            Follow glowing paths to moon castles, star whales
            <br />
            and lantern forests.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
            <button onClick={() => playStory(STORIES[0], 0, true)} className="btn-accent">
              Play tonight&apos;s story
            </button>
            <button onClick={playRandomStory} className="btn-ghost">
              Random dream
            </button>
          </div>
        </div>

        {/* Right Celestial Moon Artwork */}
        <div>
          <HeroMoonArt mood={activeMood} />
        </div>
      </section>

      {/* === MOODSCAPE PILL STRIP (Matches reference row beneath Hero) === */}
      <section aria-label="MoodScape selector" style={{ marginTop: '6px', marginBottom: '24px' }}>
        <div
          className="no-scrollbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            flexWrap: showAllMoods ? 'wrap' : 'nowrap',
            gap: '12px',
            overflowX: showAllMoods ? 'visible' : 'auto',
            padding: '4px 2px 10px',
          }}
        >
          {displayedMoods.map((mood) => {
            const isActive = mood.id === activeMoodId;
            return (
              <button
                key={mood.id}
                onClick={() => setActiveMood(mood.id, true)}
                className={`mood-pill ${isActive ? 'active' : ''}`}
                title={`${mood.name} — ${mood.tagline}`}
              >
                {mood.shortName}
              </button>
            );
          })}

          {!showAllMoods && (
            <button
              onClick={() => setShowAllMoods(true)}
              className="mood-pill"
              style={{
                padding: '9px 14px',
                fontSize: '0.9rem',
                color: 'var(--accent)',
                borderStyle: 'dashed',
              }}
              title="Show Snowy Night, Mountain Escape & Quiet Village"
            >
              +3 more
            </button>
          )}
        </div>
      </section>

      {/* === 4-COLUMN FEATURED STORIES GRID (Matches reference cards) === */}
      <section aria-label="Featured bedtime stories" style={{ marginBottom: '68px' }}>
        <div className="story-grid-4">
          {featuredStories.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </section>

      {/* === BELOW THE FOLD: Daily Little Story === */}
      <section style={{ marginBottom: '48px' }}>
        <div
          className="glass-card"
          style={{
            padding: '32px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            background: `linear-gradient(125deg, ${dailyStory.coverGradient[0]}24 0%, var(--surface) 60%, rgba(10,7,24,0.85) 100%)`,
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--accent)',
                fontSize: '0.88rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '10px',
              }}
            >
              <Sparkles size={14} /> Daily Little Story · Today&apos;s Pick
            </div>
            <h2
              className={dailyStory.language === 'Tamil' ? 'font-tamil' : 'font-display'}
              style={{ fontSize: 'clamp(1.45rem, 2.8vw, 2.1rem)', fontWeight: 700, marginBottom: '8px' }}
            >
              {dailyStory.title}
            </h2>
            <p
              className={dailyStory.language === 'Tamil' ? 'font-tamil-sans' : 'font-serif-body'}
              style={{ color: 'var(--muted-text)', fontSize: '1.08rem', lineHeight: 1.55 }}
            >
              {dailyStory.description}
            </p>
            <p style={{ color: 'var(--text-subtle)', fontSize: '0.92rem', marginTop: '8px' }}>
              {dailyStory.category} · {dailyStory.language} · {dailyStory.durationMinutes} min · {dailyStory.narrator}
            </p>
          </div>
          <button onClick={() => playStory(dailyStory, 0, true)} className="btn-accent">
            <Play size={16} fill="currentColor" /> Play Daily Story
          </button>
        </div>
      </section>

      {/* === BELOW THE FOLD: Guided Breathing & Sanctuaries === */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '22px',
          marginBottom: '48px',
        }}
      >
        {/* Interactive Guided Breathing Card */}
        <div className="glass-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent)', fontSize: '0.86rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                <Wind size={14} /> Guided Breathing
              </div>
              <h3 className="font-display" style={{ fontSize: '1.35rem', marginTop: '4px' }}>
                {selectedBreath.name}
              </h3>
              <p className="font-tamil" style={{ fontSize: '0.88rem', color: 'var(--muted-text)' }}>
                {selectedBreath.tamilName}
              </p>
            </div>
            <button onClick={() => setIsBreathing((v) => !v)} className={isBreathing ? 'btn-ghost' : 'btn-accent'} style={{ padding: '9px 18px', fontSize: '0.92rem' }}>
              {isBreathing ? 'Stop' : 'Begin'}
            </button>
          </div>

          {/* Animated breathing orb */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '18px 0' }}>
            <div
              style={{
                width: '132px',
                height: '132px',
                borderRadius: '50%',
                border: `2px solid ${selectedBreath.accent}`,
                background: `radial-gradient(circle, ${selectedBreath.accent}35 0%, ${selectedBreath.accent}08 72%)`,
                boxShadow: `0 0 ${breathPhase === 'Inhale' ? '48px' : '22px'} ${selectedBreath.accent}45`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transform: breathPhase === 'Inhale' ? 'scale(1.18)' : breathPhase === 'Exhale' ? 'scale(0.84)' : 'scale(1)',
                transition: `transform ${breathPhase === 'Inhale' ? selectedBreath.inhale : breathPhase === 'Exhale' ? selectedBreath.exhale : 1}s ease-in-out, box-shadow 1s ease`,
              }}
            >
              <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f5f2ff' }}>{breathPhase}</span>
              {isBreathing && (
                <span style={{ fontSize: '1.55rem', fontWeight: 700, color: selectedBreath.accent }}>{breathCount}</span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {BREATHING_EXERCISES.map((ex) => (
              <button
                key={ex.id}
                onClick={() => {
                  setSelectedBreathId(ex.id);
                  setIsBreathing(false);
                }}
                className={`mood-pill ${selectedBreathId === ex.id ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.84rem' }}
              >
                {ex.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Grandma's Corner + Dream Journal Gateways */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <button
            onClick={() => setActivePage('grandma')}
            className="glass-card"
            style={{
              padding: '26px',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              flex: 1,
            }}
          >
            <div>
              <span className="font-tamil" style={{ color: '#f7a8cf', fontSize: '0.9rem' }}>
                பாட்டியின் கதை மூலை
              </span>
              <h3 className="font-display" style={{ fontSize: '1.32rem', margin: '4px 0 6px' }}>
                Grandma&apos;s Corner
              </h3>
              <p style={{ color: 'var(--muted-text)', fontSize: '0.98rem', lineHeight: 1.45 }}>
                Traditional Tamil folklore, Panchatantra tales & nostalgic village memories.
              </p>
            </div>
            <div style={{ color: 'var(--accent)', flexShrink: 0 }}>
              <Feather size={26} />
            </div>
          </button>

          <button
            onClick={() => setActivePage('journal')}
            className="glass-card"
            style={{
              padding: '26px',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              flex: 1,
            }}
          >
            <div>
              <span style={{ color: 'var(--accent)', fontSize: '0.86rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Private Sanctuary
              </span>
              <h3 className="font-display" style={{ fontSize: '1.32rem', margin: '4px 0 6px' }}>
                Dream Journal
              </h3>
              <p style={{ color: 'var(--muted-text)', fontSize: '0.98rem', lineHeight: 1.45 }}>
                Write down quiet reflections and dreams before turning out the light.
              </p>
            </div>
            <div style={{ color: 'var(--accent)', flexShrink: 0 }}>
              <BookHeart size={26} />
            </div>
          </button>

          <button
            onClick={() => setActivePage('moodscape')}
            className="glass-card"
            style={{
              padding: '22px 26px',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <span style={{ fontSize: '1.05rem', fontWeight: 600 }}>
              Explore all 10 MoodScape worlds & sound blends
            </span>
            <ArrowRight size={18} style={{ color: 'var(--accent)' }} />
          </button>
        </div>
      </section>
    </div>
  );
};
