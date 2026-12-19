import React, { useMemo, useState } from 'react';
import { Search, Shuffle } from 'lucide-react';
import { STORIES, STORY_CATEGORIES } from '../data/stories';
import { Language, StoryCategory } from '../types';
import { StoryCard } from '../components/StoryCard';
import { useApp } from '../context/AppContext';

export const StoriesPage: React.FC = () => {
  const { playRandomStory } = useApp();
  const [query, setQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<'All' | Language>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | StoryCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STORIES.filter((story) => {
      if (languageFilter !== 'All' && story.language !== languageFilter) return false;
      if (categoryFilter !== 'All' && story.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        story.title.toLowerCase().includes(q) ||
        (story.subtitle ?? '').toLowerCase().includes(q) ||
        story.description.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q) ||
        story.narrator.toLowerCase().includes(q)
      );
    });
  }, [query, languageFilter, categoryFilter]);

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
            தமிழ் மற்றும் ஆங்கில உறக்கக் கதைகள்
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '0.03em' }}>
            SLEEP STORIES
          </h1>
          <p style={{ color: 'var(--muted-text)', fontSize: '1.1rem', maxWidth: '580px', marginTop: '6px' }}>
            Original soothing tales in Tamil and English across nine bedtime worlds.
          </p>
        </div>

        <button onClick={playRandomStory} className="btn-accent">
          <Shuffle size={16} /> Random Dream
        </button>
      </div>

      {/* Search + Language Filter Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginBottom: '18px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '460px' }}>
          <Search
            size={17}
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-text)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Tamil or English stories, narrators..."
            style={{
              width: '100%',
              padding: '12px 14px 12px 42px',
              borderRadius: '12px',
              background: 'var(--surface)',
              border: '1px solid var(--surface-border)',
              fontSize: '1rem',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {(['All', 'Tamil', 'English'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguageFilter(lang)}
              className={`mood-pill ${languageFilter === lang ? 'active' : ''}`}
              style={{ padding: '9px 18px', fontSize: '0.94rem' }}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* 9 Category Filter Pills */}
      <div className="no-scrollbar" style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '14px', marginBottom: '22px' }}>
        <button
          onClick={() => setCategoryFilter('All')}
          className={`mood-pill ${categoryFilter === 'All' ? 'active' : ''}`}
          style={{ padding: '7px 16px', fontSize: '0.88rem' }}
        >
          All Categories
        </button>
        {STORY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`mood-pill ${categoryFilter === cat ? 'active' : ''}`}
            style={{ padding: '7px 16px', fontSize: '0.88rem' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Stories Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--muted-text)' }}>
          No stories matched your filter. Try clearing the search or choosing another category.
        </div>
      ) : (
        <div className="story-grid-4">
          {filtered.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </div>
  );
};
