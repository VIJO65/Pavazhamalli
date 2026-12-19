import React, { useState } from 'react';
import { PenLine, Trash2, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOODS, MOOD_MAP } from '../data/moods';
import { MoodId } from '../types';

export const DreamJournalPage: React.FC = () => {
  const { journalEntries, saveJournalEntry, deleteJournalEntry, activeMoodId } = useApp();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [entryMood, setEntryMood] = useState<MoodId>(activeMoodId);

  const handleEdit = (entry: (typeof journalEntries)[number]) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setEntryMood(entry.moodId);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    saveJournalEntry({
      id: editingId,
      title: title.trim() || 'Untitled Night Thought',
      content: content.trim(),
      moodId: entryMood,
    });
    setEditingId(undefined);
    setTitle('');
    setContent('');
  };

  return (
    <div className="animate-fade-in-up" style={{ paddingTop: '28px' }}>
      <div style={{ marginBottom: '28px' }}>
        <p className="font-tamil" style={{ color: 'var(--accent)', fontSize: '1rem', marginBottom: '6px' }}>
          எனது தனிப்பட்ட கனவு நாட்குறிப்பு
        </p>
        <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '0.03em' }}>
          DREAM JOURNAL
        </h1>
        <p style={{ color: 'var(--muted-text)', fontSize: '1.1rem', marginTop: '6px' }}>
          Stored privately right in your browser. Leave tonight&apos;s thoughts gently on paper before sleep.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
        {/* Writing Sanctuary */}
        <form onSubmit={handleSave} className="glass-card" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent)' }}>
            <PenLine size={16} />
            <span style={{ fontWeight: 600 }}>{editingId ? 'Editing entry' : 'New quiet entry'}</span>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title your thought or dream..."
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: '12px',
              background: 'rgba(8, 6, 18, 0.65)',
              border: '1px solid var(--surface-border)',
              fontSize: '1.08rem',
            }}
          />

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={7}
            placeholder="What lingered softly in your mind tonight? Write in Tamil or English..."
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '12px',
              background: 'rgba(8, 6, 18, 0.65)',
              border: '1px solid var(--surface-border)',
              fontSize: '1.04rem',
              lineHeight: 1.65,
              resize: 'vertical',
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <select
              value={entryMood}
              onChange={(e) => setEntryMood(e.target.value as MoodId)}
              aria-label="Entry mood"
              style={{
                padding: '9px 12px',
                borderRadius: '10px',
                background: 'rgba(12, 9, 28, 0.85)',
                border: '1px solid var(--surface-border)',
              }}
            >
              {MOODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.emoji} {m.name}
                </option>
              ))}
            </select>

            <div style={{ display: 'flex', gap: '10px' }}>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(undefined);
                    setTitle('');
                    setContent('');
                  }}
                  className="btn-ghost"
                  style={{ padding: '9px 16px', fontSize: '0.92rem' }}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="btn-accent" style={{ padding: '9px 20px', fontSize: '0.95rem' }}>
                <Save size={15} /> Save Entry
              </button>
            </div>
          </div>
        </form>

        {/* Previous Entries */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {journalEntries.length === 0 ? (
            <div className="glass-card" style={{ padding: '28px', color: 'var(--muted-text)' }}>
              No entries yet. Write your first peaceful reflection tonight.
            </div>
          ) : (
            journalEntries.map((entry) => {
              const mood = MOOD_MAP[entry.moodId];
              const dateStr = new Date(entry.updatedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });
              return (
                <article key={entry.id} className="glass-card" style={{ padding: '20px 22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                    <div>
                      <h3 className="font-display" style={{ fontSize: '1.15rem' }}>
                        {entry.title}
                      </h3>
                      <p style={{ fontSize: '0.84rem', color: 'var(--accent)' }}>
                        {mood ? `${mood.emoji} ${mood.name}` : ''} · {dateStr}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleEdit(entry)}
                        style={{ color: 'var(--muted-text)', fontSize: '0.86rem', textDecoration: 'underline' }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteJournalEntry(entry.id)}
                        aria-label={`Delete ${entry.title}`}
                        style={{ color: 'var(--muted-text)', padding: '2px' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <p style={{ color: 'var(--muted-text)', fontSize: '1rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                    {entry.content}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
