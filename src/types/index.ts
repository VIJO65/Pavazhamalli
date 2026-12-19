export type PageRoute =
  | 'home'
  | 'stories'
  | 'sounds'
  | 'moodscape'
  | 'library'
  | 'grandma'
  | 'dream-mode'
  | 'journal'
  | 'about';

export type Language = 'Tamil' | 'English';

export type StoryCategory =
  | 'Magical Dreams'
  | 'Peaceful Village Stories'
  | 'Nature Stories'
  | 'Childhood Memories'
  | 'Fantasy Stories'
  | 'Animal Adventures'
  | "Grandma's Bedtime Stories"
  | 'Peaceful Short Tales'
  | 'Traditional Tamil Folklore';

export type MoodId =
  | 'rainy-night'
  | 'ocean-dream'
  | 'forest-night'
  | 'cloud-nine'
  | 'fireplace-warmth'
  | 'galaxy-dream'
  | 'spring-garden'
  | 'snowy-night'
  | 'mountain-escape'
  | 'quiet-village';

export type SoundCategory = 'music' | 'nature';

export type SoundId =
  | 'gentle-piano'
  | 'soft-flute'
  | 'relaxing-instrumentals'
  | 'lullabies'
  | 'meditation-music'
  | 'ambient-sleep'
  | 'gentle-melodies'
  | 'rain'
  | 'ocean-waves'
  | 'forest-ambience'
  | 'crickets'
  | 'gentle-wind'
  | 'fireplace'
  | 'distant-train'
  | 'thunderstorm';

export interface Story {
  id: string;
  title: string;
  subtitle?: string;
  category: StoryCategory;
  language: Language;
  durationMinutes: number;
  narrator: string;
  narratorStyle: string;
  description: string;
  coverGradient: [string, string, string?];
  coverAccent: string;
  coverMotif:
    | 'moon'
    | 'whale'
    | 'rain-village'
    | 'lantern'
    | 'banyan'
    | 'lotus'
    | 'stars'
    | 'fireplace'
    | 'waves'
    | 'temple'
    | 'garden'
    | 'mountain'
    | 'snow'
    | 'cradle'
    | 'flute';
  moodId: MoodId;
  featuredOnHome?: boolean;
  isGrandmaCorner?: boolean;
  paragraphs: string[];
  moralOrReflection?: string;
}

export interface MoodConfig {
  id: MoodId;
  name: string;
  shortName: string;
  tamilName: string;
  tagline: string;
  description: string;
  emoji: string;
  // Core palette
  bgBase: string;
  bgMid: string;
  bgGlow: string;
  bgGlowSecondary: string;
  surface: string;
  surfaceBorder: string;
  accent: string;
  accentText: string;
  accentSoft: string;
  mutedText: string;
  moonColor: string;
  moonShadow: string;
  cloudTint: string;
  // Default ambient mix
  defaultMix: Partial<Record<SoundId, number>>;
  visualFeatures: string[];
  particleStyle: MoodId;
}

export interface SoundTrack {
  id: SoundId;
  name: string;
  tamilName: string;
  category: SoundCategory;
  description: string;
  accentColor: string;
  defaultVolume: number;
  tag: string;
}

export interface MixPreset {
  id: string;
  name: string;
  mix: Partial<Record<SoundId, number>>;
  moodId?: MoodId;
  createdAt: string;
}

export interface CustomPlaylist {
  id: string;
  name: string;
  storyIds: string[];
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  moodId: MoodId;
  createdAt: string;
  updatedAt: string;
}

export interface ListeningHistoryItem {
  storyId: string;
  lastPlayedAt: string;
  progress: number; // 0..1
  paragraphIndex: number;
}

export interface BedtimeRoutineItem {
  id: string;
  label: string;
  tamilLabel: string;
  durationLabel: string;
  completed: boolean;
}

export interface BreathingExercise {
  id: string;
  name: string;
  tamilName: string;
  description: string;
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
  accent: string;
  recommendedMood: MoodId;
}

export interface SleepTimerState {
  active: boolean;
  totalMinutes: number;
  remainingSeconds: number;
  showRestingScreen: boolean;
  isResting: boolean;
}

export type NarrationVoicePreference = 'auto' | 'female' | 'male';
