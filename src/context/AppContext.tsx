import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BedtimeRoutineItem,
  CustomPlaylist,
  JournalEntry,
  ListeningHistoryItem,
  MixPreset,
  MoodId,
  NarrationVoicePreference,
  PageRoute,
  SleepTimerState,
  SoundId,
  Story,
} from '../types';
import { MOOD_MAP } from '../data/moods';
import { STORIES } from '../data/stories';
import { DEFAULT_BEDTIME_ROUTINE } from '../data/routines';
import { ambientEngine } from '../audio/ambientEngine';
import { narrationEngine } from '../audio/narrationEngine';

interface PersistedState {
  activeMoodId: MoodId;
  savedMoodIds: MoodId[];
  favouriteStoryIds: string[];
  favouriteSoundIds: SoundId[];
  playlists: CustomPlaylist[];
  mixPresets: MixPreset[];
  history: ListeningHistoryItem[];
  journalEntries: JournalEntry[];
  routineItems: BedtimeRoutineItem[];
  reducedMotion: boolean;
  minimalVisuals: boolean;
  soundMix: Partial<Record<SoundId, number>>;
  narrationSpeed: number;
  narrationVolume: number;
  voicePreference: NarrationVoicePreference;
}

const STORAGE_KEY = 'pavazhamalli_state_v1';

const DEFAULT_PERSISTED: PersistedState = {
  activeMoodId: 'cloud-nine',
  savedMoodIds: ['cloud-nine', 'rainy-night'],
  favouriteStoryIds: ['nila-paatti-kadhai'],
  favouriteSoundIds: ['rain', 'gentle-piano'],
  playlists: [
    {
      id: 'pl-rainy-tamil',
      name: 'Rainy Tamil Nights',
      storyIds: ['nila-paatti-kadhai', 'mazhai-naal-gramam', 'pavazhamalli-manam'],
      createdAt: new Date().toISOString(),
    },
  ],
  mixPresets: [
    {
      id: 'mix-signature',
      name: 'Moonlit Rain & Piano',
      mix: { rain: 50, 'gentle-piano': 30 },
      moodId: 'cloud-nine',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mix-village',
      name: 'Quiet Village Breeze',
      mix: { crickets: 45, 'gentle-wind': 26, 'soft-flute': 24 },
      moodId: 'quiet-village',
      createdAt: new Date().toISOString(),
    },
  ],
  history: [],
  journalEntries: [
    {
      id: 'welcome-entry',
      title: 'A Quiet First Night',
      content:
        'Tonight I let the day drift away slowly to the sound of gentle rain and soft piano. Nothing needs to be hurried anymore.',
      moodId: 'cloud-nine',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  routineItems: DEFAULT_BEDTIME_ROUTINE,
  reducedMotion: false,
  minimalVisuals: false,
  soundMix: { rain: 75, 'gentle-piano': 58 },
  narrationSpeed: 0.88,
  narrationVolume: 1.0,
  voicePreference: 'auto',
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    // Ensure upgraded loud defaults apply smoothly
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      narrationVolume: Math.max(parsed.narrationVolume ?? 1.0, 1.0),
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

interface AppContextValue {
  // Navigation
  activePage: PageRoute;
  setActivePage: (page: PageRoute) => void;

  // MoodScape
  activeMoodId: MoodId;
  setActiveMood: (id: MoodId, applyMoodMix?: boolean) => void;
  savedMoodIds: MoodId[];
  toggleSaveMood: (id: MoodId) => void;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
  minimalVisuals: boolean;
  setMinimalVisuals: (val: boolean) => void;

  // Audio & Stories
  activeStory: Story;
  isPlayingStory: boolean;
  currentParagraphIndex: number;
  storyProgress: number; // 0..1
  voiceStatusNote: string;
  narrationSpeed: number;
  setNarrationSpeed: (speed: number) => void;
  narrationVolume: number;
  setNarrationVolume: (vol: number) => void;
  voicePreference: NarrationVoicePreference;
  setVoicePreference: (pref: NarrationVoicePreference) => void;
  playStory: (story: Story, startIndex?: number, openModal?: boolean) => void;
  togglePlayPause: () => void;
  skipParagraph: (delta: number) => void;
  seekToProgress: (ratio: number) => void;
  playRandomStory: () => void;

  // Ambient Mixer
  soundMix: Partial<Record<SoundId, number>>;
  isAmbiencePlaying: boolean;
  setIsAmbiencePlaying: (playing: boolean) => void;
  setSoundVolume: (id: SoundId, volume: number) => void;
  toggleSoundTrack: (id: SoundId) => void;
  clearSoundMix: () => void;
  applyMixPreset: (mix: Partial<Record<SoundId, number>>, moodId?: MoodId) => void;
  mixPresets: MixPreset[];
  saveMixPreset: (name: string) => void;
  deleteMixPreset: (id: string) => void;
  getMixSummaryText: () => string;

  // Sleep Timer
  sleepTimer: SleepTimerState;
  startSleepTimer: (minutes: number, showRestingScreen?: boolean) => void;
  cancelSleepTimer: () => void;
  dismissRestingScreen: () => void;

  // Library / Favourites / Playlists / History
  favouriteStoryIds: string[];
  toggleFavouriteStory: (id: string) => void;
  favouriteSoundIds: SoundId[];
  toggleFavouriteSound: (id: SoundId) => void;
  playlists: CustomPlaylist[];
  createPlaylist: (name: string, initialStoryId?: string) => void;
  deletePlaylist: (id: string) => void;
  toggleStoryInPlaylist: (playlistId: string, storyId: string) => void;
  history: ListeningHistoryItem[];

  // Dream Journal
  journalEntries: JournalEntry[];
  saveJournalEntry: (entry: { id?: string; title: string; content: string; moodId: MoodId }) => void;
  deleteJournalEntry: (id: string) => void;

  // Bedtime Routine
  routineItems: BedtimeRoutineItem[];
  toggleRoutineItem: (id: string) => void;
  resetRoutine: () => void;
  addRoutineItem: (label: string, durationLabel: string) => void;

  // Overlays
  storyModalOpen: boolean;
  setStoryModalOpen: (open: boolean) => void;
  mixerOpen: boolean;
  setMixerOpen: (open: boolean) => void;
  sleepTimerOpen: boolean;
  setSleepTimerOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadState());
  const [activePage, setActivePage] = useState<PageRoute>('home');

  const [activeStoryId, setActiveStoryId] = useState<string>('nila-paatti-kadhai');
  const [isPlayingStory, setIsPlayingStory] = useState(false);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);
  const [voiceStatusNote, setVoiceStatusNote] = useState('');
  const [isAmbiencePlaying, setIsAmbiencePlaying] = useState(false);

  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [sleepTimerOpen, setSleepTimerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [sleepTimer, setSleepTimer] = useState<SleepTimerState>({
    active: false,
    totalMinutes: 30,
    remainingSeconds: 30 * 60,
    showRestingScreen: true,
    isResting: false,
  });

  const toastTimeoutRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // ignore storage quota
    }
  }, [persisted]);

  // Apply dynamic MoodScape CSS variables to :root smoothly
  const activeMood = MOOD_MAP[persisted.activeMoodId] ?? MOOD_MAP['cloud-nine'];
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-base', activeMood.bgBase);
    root.style.setProperty('--bg-mid', activeMood.bgMid);
    root.style.setProperty('--bg-glow', activeMood.bgGlow);
    root.style.setProperty('--bg-glow-secondary', activeMood.bgGlowSecondary);
    root.style.setProperty('--surface', activeMood.surface);
    root.style.setProperty('--surface-border', activeMood.surfaceBorder);
    root.style.setProperty('--accent', activeMood.accent);
    root.style.setProperty('--accent-text', activeMood.accentText);
    root.style.setProperty('--accent-soft', activeMood.accentSoft);
    root.style.setProperty('--accent-glow', `${activeMood.accent}5c`);
    root.style.setProperty('--muted-text', activeMood.mutedText);
    root.style.setProperty('--moon-color', activeMood.moonColor);
    root.style.setProperty('--moon-shadow', activeMood.moonShadow);
    root.style.setProperty('--cloud-tint', activeMood.cloudTint);
  }, [activeMood]);

  // Apply reduced-motion class
  useEffect(() => {
    document.body.classList.toggle('reduced-motion', persisted.reducedMotion);
  }, [persisted.reducedMotion]);

  // Sync Web Audio Engine with soundMix & playing state
  useEffect(() => {
    ambientEngine.setMix(persisted.soundMix, isAmbiencePlaying);
  }, [persisted.soundMix, isAmbiencePlaying]);

  const activeStory = useMemo(
    () => STORIES.find((s) => s.id === activeStoryId) ?? STORIES[0],
    [activeStoryId]
  );

  const storyProgress = useMemo(() => {
    if (!activeStory.paragraphs.length) return 0;
    if (currentParagraphIndex === 0 && !isPlayingStory) return 0.34; // graceful visual resting cue matching reference bar
    return Math.min(1, (currentParagraphIndex + 1) / activeStory.paragraphs.length);
  }, [activeStory, currentParagraphIndex, isPlayingStory]);

  const recordHistory = useCallback((storyId: string, paragraphIndex: number, totalParagraphs: number) => {
    const progress = totalParagraphs > 0 ? Math.min(1, (paragraphIndex + 1) / totalParagraphs) : 0;
    setPersisted((prev) => {
      const filtered = prev.history.filter((h) => h.storyId !== storyId);
      return {
        ...prev,
        history: [{ storyId, lastPlayedAt: new Date().toISOString(), progress, paragraphIndex }, ...filtered].slice(0, 24),
      };
    });
  }, []);

  const startNarrationFor = useCallback(
    (story: Story, startIndex: number) => {
      narrationEngine.start(
        story.paragraphs,
        startIndex,
        story.language,
        persisted.narrationSpeed,
        persisted.narrationVolume,
        persisted.voicePreference,
        {
          onParagraphChange: (idx) => {
            setCurrentParagraphIndex(idx);
            recordHistory(story.id, idx, story.paragraphs.length);
          },
          onComplete: () => {
            setIsPlayingStory(false);
            showToast('Story complete — resting gently in ambience');
          },
          onVoiceStatus: (_hasNative, note) => {
            setVoiceStatusNote(note);
          },
        }
      );
    },
    [persisted.narrationSpeed, persisted.narrationVolume, persisted.voicePreference, recordHistory, showToast]
  );

  useEffect(() => {
    narrationEngine.updateSettings(persisted.narrationSpeed, persisted.narrationVolume, persisted.voicePreference);
  }, [persisted.narrationSpeed, persisted.narrationVolume, persisted.voicePreference]);

  // Sleep Timer countdown & smooth 30s fade-out
  useEffect(() => {
    if (!sleepTimer.active) return;
    const interval = window.setInterval(() => {
      setSleepTimer((prev) => {
        if (!prev.active) return prev;
        const nextRemaining = prev.remainingSeconds - 1;
        if (nextRemaining <= 30 && nextRemaining > 0) {
          const fade = nextRemaining / 30;
          ambientEngine.setFadeMultiplier(fade);
          narrationEngine.setFadeMultiplier(fade);
        }
        if (nextRemaining <= 0) {
          narrationEngine.stop();
          ambientEngine.fadeAllOut();
          setIsPlayingStory(false);
          setIsAmbiencePlaying(false);
          window.setTimeout(() => {
            ambientEngine.setFadeMultiplier(1);
            narrationEngine.setFadeMultiplier(1);
          }, 1500);
          return {
            ...prev,
            active: false,
            remainingSeconds: prev.totalMinutes * 60,
            isResting: prev.showRestingScreen,
          };
        }
        return { ...prev, remainingSeconds: nextRemaining };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sleepTimer.active]);

  const setActiveMood = useCallback(
    (id: MoodId, applyMoodMix = true) => {
      const mood = MOOD_MAP[id];
      if (!mood) return;
      setPersisted((prev) => ({
        ...prev,
        activeMoodId: id,
        soundMix: applyMoodMix ? { ...mood.defaultMix } : prev.soundMix,
      }));
      showToast(`${mood.emoji} MoodScape: ${mood.name}`);
    },
    [showToast]
  );

  const toggleSaveMood = useCallback(
    (id: MoodId) => {
      setPersisted((prev) => {
        const exists = prev.savedMoodIds.includes(id);
        showToast(exists ? 'Removed mood from saved' : 'Saved to My Library');
        return {
          ...prev,
          savedMoodIds: exists ? prev.savedMoodIds.filter((m) => m !== id) : [...prev.savedMoodIds, id],
        };
      });
    },
    [showToast]
  );

  const playStory = useCallback(
    (story: Story, startIndex = 0, openModal = false) => {
      setActiveStoryId(story.id);
      setCurrentParagraphIndex(startIndex);
      setIsPlayingStory(true);
      setIsAmbiencePlaying(true);
      setPersisted((prev) => ({
        ...prev,
        activeMoodId: story.moodId,
        soundMix: MOOD_MAP[story.moodId] ? { ...MOOD_MAP[story.moodId].defaultMix } : prev.soundMix,
      }));
      startNarrationFor(story, startIndex);
      if (openModal) setStoryModalOpen(true);
    },
    [startNarrationFor]
  );

  const togglePlayPause = useCallback(() => {
    if (isPlayingStory) {
      narrationEngine.stop();
      setIsPlayingStory(false);
    } else {
      setIsPlayingStory(true);
      setIsAmbiencePlaying(true);
      startNarrationFor(activeStory, currentParagraphIndex);
    }
  }, [isPlayingStory, activeStory, currentParagraphIndex, startNarrationFor]);

  const skipParagraph = useCallback(
    (delta: number) => {
      const next = Math.max(0, Math.min(activeStory.paragraphs.length - 1, currentParagraphIndex + delta));
      setCurrentParagraphIndex(next);
      if (isPlayingStory) {
        narrationEngine.jumpTo(next);
      }
    },
    [activeStory, currentParagraphIndex, isPlayingStory]
  );

  const seekToProgress = useCallback(
    (ratio: number) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      const idx = Math.floor(clamped * (activeStory.paragraphs.length - 1));
      setCurrentParagraphIndex(idx);
      if (isPlayingStory) {
        narrationEngine.jumpTo(idx);
      }
    },
    [activeStory, isPlayingStory]
  );

  const playRandomStory = useCallback(() => {
    const candidates = STORIES.filter((s) => s.id !== activeStoryId);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? STORIES[0];
    playStory(chosen, 0, true);
    showToast(`Random dream: ${chosen.title}`);
  }, [activeStoryId, playStory, showToast]);

  const setSoundVolume = useCallback((id: SoundId, volume: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(volume)));
    setPersisted((prev) => {
      const nextMix = { ...prev.soundMix };
      if (clamped === 0) delete nextMix[id];
      else nextMix[id] = clamped;
      return { ...prev, soundMix: nextMix };
    });
    if (clamped > 0) setIsAmbiencePlaying(true);
  }, []);

  const toggleSoundTrack = useCallback((id: SoundId) => {
    setPersisted((prev) => {
      const nextMix = { ...prev.soundMix };
      if ((nextMix[id] ?? 0) > 0) {
        delete nextMix[id];
      } else {
        nextMix[id] = 45;
        setIsAmbiencePlaying(true);
      }
      return { ...prev, soundMix: nextMix };
    });
  }, []);

  const clearSoundMix = useCallback(() => {
    setPersisted((prev) => ({ ...prev, soundMix: {} }));
    setIsAmbiencePlaying(false);
    ambientEngine.fadeAllOut();
  }, []);

  const applyMixPreset = useCallback(
    (mix: Partial<Record<SoundId, number>>, moodId?: MoodId) => {
      setPersisted((prev) => ({
        ...prev,
        soundMix: { ...mix },
        activeMoodId: moodId ?? prev.activeMoodId,
      }));
      setIsAmbiencePlaying(true);
      showToast('Ambience blend applied');
    },
    [showToast]
  );

  const saveMixPreset = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setPersisted((prev) => ({
        ...prev,
        mixPresets: [
          {
            id: `mix-${Date.now()}`,
            name: trimmed,
            mix: { ...prev.soundMix },
            moodId: prev.activeMoodId,
            createdAt: new Date().toISOString(),
          },
          ...prev.mixPresets,
        ],
      }));
      showToast(`Saved mix "${trimmed}"`);
    },
    [showToast]
  );

  const deleteMixPreset = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      mixPresets: prev.mixPresets.filter((p) => p.id !== id),
    }));
  }, []);

  const getMixSummaryText = useCallback((): string => {
    const entries = Object.entries(persisted.soundMix).filter(([, v]) => (v ?? 0) > 0) as Array<[SoundId, number]>;
    if (!entries.length) return 'Silence · Tap to mix';
    const labelMap: Record<string, string> = {
      rain: 'Rain',
      'gentle-piano': 'Piano',
      'soft-flute': 'Flute',
      'ocean-waves': 'Ocean',
      'forest-ambience': 'Forest',
      crickets: 'Crickets',
      'gentle-wind': 'Wind',
      fireplace: 'Fireplace',
      'distant-train': 'Train',
      thunderstorm: 'Thunder',
      'relaxing-instrumentals': 'Harp',
      lullabies: 'Lullaby',
      'meditation-music': 'Bowls',
      'ambient-sleep': 'Ambient',
      'gentle-melodies': 'Melodies',
    };
    return entries
      .slice(0, 2)
      .map(([id, vol]) => `${labelMap[id] ?? id} ${vol}%`)
      .join(' · ');
  }, [persisted.soundMix]);

  const startSleepTimer = useCallback(
    (minutes: number, showRestingScreen = true) => {
      const safeMins = Math.max(1, Math.min(240, Math.round(minutes)));
      setSleepTimer({
        active: true,
        totalMinutes: safeMins,
        remainingSeconds: safeMins * 60,
        showRestingScreen,
        isResting: false,
      });
      setSleepTimerOpen(false);
      showToast(`Sleep timer set for ${safeMins}m`);
    },
    [showToast]
  );

  const cancelSleepTimer = useCallback(() => {
    setSleepTimer((prev) => ({
      ...prev,
      active: false,
      remainingSeconds: prev.totalMinutes * 60,
    }));
    ambientEngine.setFadeMultiplier(1);
    narrationEngine.setFadeMultiplier(1);
    showToast('Sleep timer cancelled');
  }, [showToast]);

  const dismissRestingScreen = useCallback(() => {
    setSleepTimer((prev) => ({ ...prev, isResting: false }));
  }, []);

  const toggleFavouriteStory = useCallback(
    (id: string) => {
      setPersisted((prev) => {
        const exists = prev.favouriteStoryIds.includes(id);
        showToast(exists ? 'Removed from favourites' : 'Added to favourites');
        return {
          ...prev,
          favouriteStoryIds: exists ? prev.favouriteStoryIds.filter((s) => s !== id) : [...prev.favouriteStoryIds, id],
        };
      });
    },
    [showToast]
  );

  const toggleFavouriteSound = useCallback((id: SoundId) => {
    setPersisted((prev) => {
      const exists = prev.favouriteSoundIds.includes(id);
      return {
        ...prev,
        favouriteSoundIds: exists ? prev.favouriteSoundIds.filter((s) => s !== id) : [...prev.favouriteSoundIds, id],
      };
    });
  }, []);

  const createPlaylist = useCallback(
    (name: string, initialStoryId?: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setPersisted((prev) => ({
        ...prev,
        playlists: [
          {
            id: `pl-${Date.now()}`,
            name: trimmed,
            storyIds: initialStoryId ? [initialStoryId] : [],
            createdAt: new Date().toISOString(),
          },
          ...prev.playlists,
        ],
      }));
      showToast(`Created playlist "${trimmed}"`);
    },
    [showToast]
  );

  const deletePlaylist = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      playlists: prev.playlists.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleStoryInPlaylist = useCallback((playlistId: string, storyId: string) => {
    setPersisted((prev) => ({
      ...prev,
      playlists: prev.playlists.map((p) => {
        if (p.id !== playlistId) return p;
        const exists = p.storyIds.includes(storyId);
        return { ...p, storyIds: exists ? p.storyIds.filter((s) => s !== storyId) : [...p.storyIds, storyId] };
      }),
    }));
  }, []);

  const saveJournalEntry = useCallback(
    (entry: { id?: string; title: string; content: string; moodId: MoodId }) => {
      const now = new Date().toISOString();
      setPersisted((prev) => {
        if (entry.id) {
          return {
            ...prev,
            journalEntries: prev.journalEntries.map((item) =>
              item.id === entry.id ? { ...item, title: entry.title, content: entry.content, moodId: entry.moodId, updatedAt: now } : item
            ),
          };
        }
        return {
          ...prev,
          journalEntries: [
            { id: `j-${Date.now()}`, title: entry.title, content: entry.content, moodId: entry.moodId, createdAt: now, updatedAt: now },
            ...prev.journalEntries,
          ],
        };
      });
      showToast('Saved privately to Dream Journal');
    },
    [showToast]
  );

  const deleteJournalEntry = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((e) => e.id !== id),
    }));
  }, []);

  const toggleRoutineItem = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      routineItems: prev.routineItems.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r)),
    }));
  }, []);

  const resetRoutine = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      routineItems: prev.routineItems.map((r) => ({ ...r, completed: false })),
    }));
  }, []);

  const addRoutineItem = useCallback((label: string, durationLabel: string) => {
    if (!label.trim()) return;
    setPersisted((prev) => ({
      ...prev,
      routineItems: [
        ...prev.routineItems,
        { id: `r-${Date.now()}`, label: label.trim(), tamilLabel: '', durationLabel: durationLabel || '5 min', completed: false },
      ],
    }));
  }, []);

  const value: AppContextValue = {
    activePage,
    setActivePage: (page) => {
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    activeMoodId: persisted.activeMoodId,
    setActiveMood,
    savedMoodIds: persisted.savedMoodIds,
    toggleSaveMood,
    reducedMotion: persisted.reducedMotion,
    setReducedMotion: (val) => setPersisted((p) => ({ ...p, reducedMotion: val })),
    minimalVisuals: persisted.minimalVisuals,
    setMinimalVisuals: (val) => setPersisted((p) => ({ ...p, minimalVisuals: val })),
    activeStory,
    isPlayingStory,
    currentParagraphIndex,
    storyProgress,
    voiceStatusNote,
    narrationSpeed: persisted.narrationSpeed,
    setNarrationSpeed: (s) => setPersisted((p) => ({ ...p, narrationSpeed: s })),
    narrationVolume: persisted.narrationVolume,
    setNarrationVolume: (v) => setPersisted((p) => ({ ...p, narrationVolume: v })),
    voicePreference: persisted.voicePreference,
    setVoicePreference: (vp) => setPersisted((p) => ({ ...p, voicePreference: vp })),
    playStory,
    togglePlayPause,
    skipParagraph,
    seekToProgress,
    playRandomStory,
    soundMix: persisted.soundMix,
    isAmbiencePlaying,
    setIsAmbiencePlaying,
    setSoundVolume,
    toggleSoundTrack,
    clearSoundMix,
    applyMixPreset,
    mixPresets: persisted.mixPresets,
    saveMixPreset,
    deleteMixPreset,
    getMixSummaryText,
    sleepTimer,
    startSleepTimer,
    cancelSleepTimer,
    dismissRestingScreen,
    favouriteStoryIds: persisted.favouriteStoryIds,
    toggleFavouriteStory,
    favouriteSoundIds: persisted.favouriteSoundIds,
    toggleFavouriteSound,
    playlists: persisted.playlists,
    createPlaylist,
    deletePlaylist,
    toggleStoryInPlaylist,
    history: persisted.history,
    journalEntries: persisted.journalEntries,
    saveJournalEntry,
    deleteJournalEntry,
    routineItems: persisted.routineItems,
    toggleRoutineItem,
    resetRoutine,
    addRoutineItem,
    storyModalOpen,
    setStoryModalOpen,
    mixerOpen,
    setMixerOpen,
    sleepTimerOpen,
    setSleepTimerOpen,
    toastMessage,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
