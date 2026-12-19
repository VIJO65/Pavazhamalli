import { BedtimeRoutineItem } from '../types';

export const DEFAULT_BEDTIME_ROUTINE: BedtimeRoutineItem[] = [
  {
    id: 'dim-lights',
    label: 'Dim the room lights & silence notifications',
    tamilLabel: 'விளக்குகளை மங்கச் செய்து அமைதிப்படுத்தவும்',
    durationLabel: '2 min',
    completed: false,
  },
  {
    id: 'warm-sip',
    label: 'Take a calm sip of warm water or herbal tea',
    tamilLabel: 'இளஞ்சூடான நீர் அல்லது மூலிகை தேநீர் அருந்துங்கள்',
    durationLabel: '3 min',
    completed: false,
  },
  {
    id: 'breathing',
    label: 'Complete 3 gentle cycles of 4-7-8 breathing',
    tamilLabel: '3 முறை 4-7-8 மூச்சுப் பயிற்சி செய்யுங்கள்',
    durationLabel: '2 min',
    completed: false,
  },
  {
    id: 'journal',
    label: 'Leave one quiet thought inside your Dream Journal',
    tamilLabel: 'கனவு நாட்குறிப்பில் ஒரு அமைதி எண்ணத்தை எழுதுங்கள்',
    durationLabel: '3 min',
    completed: false,
  },
  {
    id: 'story-timer',
    label: 'Choose a MoodScape, press play & set your Sleep Timer',
    tamilLabel: 'மனநிலையைத் தேர்ந்தெடுத்து உறக்க நேரத்தை அமைக்கவும்',
    durationLabel: '15–30 min',
    completed: false,
  },
];
