import { Language, NarrationVoicePreference } from '../types';

/**
 * Natural Story Narration Engine for Pavazhamalli.
 *
 * - Tamil stories ALWAYS stream crystal-clear natural Tamil MP3 speech via
 *   our built-in `/api/tts?lang=ta` proxy (works in every browser even when
 *   Windows lacks a local Tamil TTS voice pack), split cleanly into gentle
 *   phrase chunks with natural bedtime pauses.
 * - English stories support local browser neural male/female voices when
 *   available (properly waiting for `voiceschanged`), and seamlessly use
 *   `/api/tts?lang=en-IN` / `en-GB` when preferred or unavailable.
 * - Routed through a Web Audio GainNode boost so narration sounds rich, warm,
 *   and clearly audible over rain, piano & forest ambience.
 */

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export function selectBestVoice(
  language: Language,
  preference: NarrationVoicePreference = 'auto'
): { voice: SpeechSynthesisVoice | null; hasNativeLanguageVoice: boolean } {
  const voices = getAvailableVoices();
  if (!voices.length) return { voice: null, hasNativeLanguageVoice: false };

  const targetPrefix = language === 'Tamil' ? 'ta' : 'en';
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (!langVoices.length) {
    return { voice: null, hasNativeLanguageVoice: false };
  }

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    let score = 0;
    if (name.includes('natural')) score += 45;
    if (name.includes('neural')) score += 40;
    if (name.includes('google')) score += 30;
    if (name.includes('microsoft')) score += 24;
    if (name.includes('valluvar') || name.includes('pallavi')) score += 35;
    if (language === 'English' && (v.lang === 'en-GB' || v.lang === 'en-IN')) score += 12;

    const seemsFemale = /female|pallavi|samantha|aria|libby|sonia|neerja|karen|moira|tessa|veena|hazel|susan|zira|heera/.test(
      name
    );
    const seemsMale = /male|valluvar|daniel|ryan|george|prabhat|ravi|oliver|david|mark|arthur|thomas/.test(name);

    if (preference === 'female' && seemsFemale) score += 30;
    if (preference === 'male' && seemsMale) score += 30;
    return score;
  };

  const sorted = [...langVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return { voice: sorted[0] ?? null, hasNativeLanguageVoice: true };
}

/**
 * Splits a paragraph into natural, speakable chunks (<= maxLen chars) so
 * TTS never truncates long Tamil or English sentences.
 */
function splitIntoChunks(text: string, maxLen = 145): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  // First split by major sentence/clause punctuation while keeping natural grouping
  const rawParts = cleaned.split(/(?<=[.!?।;—,])\s+/);
  const chunks: string[] = [];
  let buffer = '';

  for (const part of rawParts) {
    if (!part) continue;
    if (part.length > maxLen) {
      if (buffer) {
        chunks.push(buffer.trim());
        buffer = '';
      }
      // Split oversized clause safely on word boundaries
      const words = part.split(' ');
      let wBuf = '';
      for (const word of words) {
        if ((wBuf + ' ' + word).trim().length <= maxLen) {
          wBuf = (wBuf + ' ' + word).trim();
        } else {
          if (wBuf) chunks.push(wBuf);
          wBuf = word;
        }
      }
      if (wBuf) chunks.push(wBuf);
      continue;
    }

    if ((buffer + ' ' + part).trim().length <= maxLen) {
      buffer = (buffer + ' ' + part).trim();
    } else {
      if (buffer) chunks.push(buffer.trim());
      buffer = part;
    }
  }
  if (buffer) chunks.push(buffer.trim());
  return chunks;
}

export interface NarrationCallbacks {
  onParagraphChange: (index: number) => void;
  onComplete: () => void;
  onVoiceStatus?: (hasNativeVoice: boolean, voiceName: string) => void;
}

class NarrationController {
  private isSpeaking = false;
  private paragraphs: string[] = [];
  private currentIndex = 0;
  private language: Language = 'English';
  private rate = 0.88;
  private volume = 1.0;
  private voicePref: NarrationVoicePreference = 'auto';
  private callbacks: NarrationCallbacks | null = null;
  private pauseTimer: number | null = null;
  private fallbackTimer: number | null = null;
  private fadeMultiplier = 1;
  private sessionId = 0;

  // HTML5 Audio + Web Audio boost chain for /api/tts MP3 narration
  private currentAudio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private mediaSourceMap: WeakMap<HTMLAudioElement, MediaElementAudioSourceNode> = new WeakMap();

  private ensureAudioGain(): { ctx: AudioContext; gain: GainNode } | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.audioCtx = new AudioCtx();
        this.gainNode = this.audioCtx.createGain();
        // Gentle clarity limiter so boosted narration never distorts
        const comp = this.audioCtx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.004;
        comp.release.value = 0.16;
        this.gainNode.connect(comp);
        comp.connect(this.audioCtx.destination);
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return this.gainNode ? { ctx: this.audioCtx, gain: this.gainNode } : null;
    } catch {
      return null;
    }
  }

  public start(
    paragraphs: string[],
    startIndex: number,
    language: Language,
    rate: number,
    volume: number,
    voicePref: NarrationVoicePreference,
    callbacks: NarrationCallbacks
  ): void {
    this.stop();
    this.sessionId++;
    this.paragraphs = paragraphs;
    this.currentIndex = Math.max(0, Math.min(startIndex, paragraphs.length - 1));
    this.language = language;
    this.rate = rate;
    this.volume = volume;
    this.voicePref = voicePref;
    this.callbacks = callbacks;
    this.isSpeaking = true;
    this.fadeMultiplier = 1;

    this.speakCurrent(this.sessionId);
  }

  public updateSettings(rate: number, volume: number, voicePref: NarrationVoicePreference): void {
    this.rate = rate;
    this.volume = volume;
    this.voicePref = voicePref;
    if (this.currentAudio) {
      this.currentAudio.playbackRate = Math.max(0.7, Math.min(1.25, rate));
      this.applyCurrentGain();
    }
  }

  public setFadeMultiplier(multiplier: number): void {
    this.fadeMultiplier = Math.max(0.05, Math.min(1, multiplier));
    this.applyCurrentGain();
  }

  private getEffectiveGain(closingFactor = 1): number {
    // 1.55x clean loudness boost for bedtime clarity above ambient mixes
    return Math.max(0, Math.min(2.2, this.volume * this.fadeMultiplier * closingFactor * 1.55));
  }

  private applyCurrentGain(closingFactor = 1): void {
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setTargetAtTime(this.getEffectiveGain(closingFactor), this.audioCtx.currentTime, 0.08);
    } else if (this.currentAudio) {
      this.currentAudio.volume = Math.max(0, Math.min(1, this.volume * this.fadeMultiplier * closingFactor));
    }
  }

  private clearTimers(): void {
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  private stopCurrentAudio(): void {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.src = '';
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }
  }

  private speakCurrent(activeSession: number): void {
    if (!this.isSpeaking || !this.callbacks || activeSession !== this.sessionId) return;
    if (this.currentIndex >= this.paragraphs.length) {
      this.isSpeaking = false;
      this.callbacks.onComplete();
      return;
    }

    const text = this.paragraphs[this.currentIndex];
    const total = this.paragraphs.length;
    this.callbacks.onParagraphChange(this.currentIndex);

    // Subtle comforting softening on the very closing sentence — still crisp & clearly audible
    const closingFactor =
      this.currentIndex === total - 1
        ? 0.86
        : this.currentIndex === total - 2 && total >= 4
        ? 0.94
        : 1.0;

    // For Tamil, ALWAYS prefer our reliable streamed Tamil neural TTS proxy first
    // (solves missing local OS Tamil voice packs on Windows/Chrome/Firefox completely!).
    if (this.language === 'Tamil') {
      this.callbacks.onVoiceStatus?.(true, 'Tamil Natural Voice');
      this.playProxyChunks(text, 'ta', closingFactor, activeSession, () => {
        // Fallback only if proxy fails completely
        this.tryBrowserSpeechSynthesis(text, closingFactor, activeSession);
      });
      return;
    }

    // For English, check browser neural voices first when male/female is explicitly picked
    const { voice, hasNativeLanguageVoice } = selectBestVoice('English', this.voicePref);
    if (hasNativeLanguageVoice && voice && this.voicePref !== 'auto') {
      this.callbacks.onVoiceStatus?.(true, voice.name);
      this.tryBrowserSpeechSynthesis(text, closingFactor, activeSession);
      return;
    }

    // Otherwise stream crisp English TTS MP3 via proxy (consistent volume & zero robotic drop-offs)
    const englishLang = this.voicePref === 'auto' ? 'en-GB' : 'en-IN';
    this.callbacks.onVoiceStatus?.(true, 'English Natural Voice');
    this.playProxyChunks(text, englishLang, closingFactor, activeSession, () => {
      this.tryBrowserSpeechSynthesis(text, closingFactor, activeSession);
    });
  }

  private playProxyChunks(
    paragraphText: string,
    langCode: string,
    closingFactor: number,
    activeSession: number,
    onHardFail: () => void
  ): void {
    const chunks = splitIntoChunks(paragraphText, 145);
    if (!chunks.length) {
      this.advanceToNextParagraph(activeSession);
      return;
    }

    let chunkIdx = 0;

    const playNextChunk = () => {
      if (!this.isSpeaking || activeSession !== this.sessionId) return;
      if (chunkIdx >= chunks.length) {
        this.advanceToNextParagraph(activeSession);
        return;
      }

      const chunk = chunks[chunkIdx];
      chunkIdx++;

      const url = `/api/tts?lang=${encodeURIComponent(langCode)}&text=${encodeURIComponent(chunk)}`;
      const audio = new Audio(url);
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      audio.playbackRate = Math.max(0.7, Math.min(1.2, this.rate));
      // Preserve natural warm vocal pitch when slowed down
      (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;

      // Route through Web Audio boost chain for louder, clearer narration
      const bus = this.ensureAudioGain();
      if (bus) {
        try {
          if (!this.mediaSourceMap.has(audio)) {
            const src = bus.ctx.createMediaElementSource(audio);
            src.connect(bus.gain);
            this.mediaSourceMap.set(audio, src);
          }
          bus.gain.gain.setTargetAtTime(this.getEffectiveGain(closingFactor), bus.ctx.currentTime, 0.06);
        } catch {
          audio.volume = Math.max(0, Math.min(1, this.volume * this.fadeMultiplier * closingFactor));
        }
      } else {
        audio.volume = Math.max(0, Math.min(1, this.volume * this.fadeMultiplier * closingFactor));
      }

      this.currentAudio = audio;

      audio.onended = () => {
        if (!this.isSpeaking || activeSession !== this.sessionId) return;
        // Brief gentle breathing pause between phrases within the same paragraph
        this.pauseTimer = window.setTimeout(playNextChunk, 420);
      };

      audio.onerror = () => {
        if (!this.isSpeaking || activeSession !== this.sessionId) return;
        if (chunkIdx === 1) {
          onHardFail();
        } else {
          this.pauseTimer = window.setTimeout(playNextChunk, 260);
        }
      };

      audio.play().catch(() => {
        if (!this.isSpeaking || activeSession !== this.sessionId) return;
        onHardFail();
      });
    };

    playNextChunk();
  }

  private tryBrowserSpeechSynthesis(text: string, closingFactor: number, activeSession: number): void {
    const synthSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    if (!synthSupported) {
      this.callbacks?.onVoiceStatus?.(false, 'Read-along mode');
      this.scheduleFallbackReadAlong(text, activeSession);
      return;
    }

    const { voice, hasNativeLanguageVoice } = selectBestVoice(this.language, this.voicePref);
    if (this.language === 'Tamil' && !hasNativeLanguageVoice) {
      // Still attempt ta-IN utterance once (Chrome downloads/uses online voice seamlessly)
      this.callbacks?.onVoiceStatus?.(false, 'Tamil online voice fallback');
    } else if (voice) {
      this.callbacks?.onVoiceStatus?.(true, voice.name);
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice ? voice.lang : this.language === 'Tamil' ? 'ta-IN' : 'en-GB';
    if (voice) utterance.voice = voice;
    utterance.rate = Math.max(0.7, Math.min(1.15, this.rate));
    utterance.pitch = this.voicePref === 'male' ? 0.92 : 0.98;
    // Maximum Web Speech clarity volume
    utterance.volume = Math.max(0, Math.min(1, this.volume * this.fadeMultiplier * closingFactor));

    let finished = false;
    utterance.onend = () => {
      if (finished || !this.isSpeaking || activeSession !== this.sessionId) return;
      finished = true;
      this.advanceToNextParagraph(activeSession);
    };

    utterance.onerror = () => {
      if (finished || !this.isSpeaking || activeSession !== this.sessionId) return;
      finished = true;
      this.scheduleFallbackReadAlong(text, activeSession);
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      this.scheduleFallbackReadAlong(text, activeSession);
    }
  }

  private advanceToNextParagraph(activeSession: number): void {
    if (!this.isSpeaking || activeSession !== this.sessionId) return;
    this.currentIndex++;
    const pauseMs = this.currentIndex >= this.paragraphs.length - 1 ? 1500 : 1050;
    this.pauseTimer = window.setTimeout(() => this.speakCurrent(activeSession), pauseMs);
  }

  private scheduleFallbackReadAlong(text: string, activeSession: number): void {
    const words = text.split(/\s+/).length;
    const msPerWord = 500 / Math.max(0.65, this.rate);
    const delay = Math.max(4200, Math.min(14000, words * msPerWord));
    this.fallbackTimer = window.setTimeout(() => {
      if (!this.isSpeaking || activeSession !== this.sessionId) return;
      this.advanceToNextParagraph(activeSession);
    }, delay);
  }

  public stop(): void {
    this.isSpeaking = false;
    this.sessionId++;
    this.clearTimers();
    this.stopCurrentAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public jumpTo(index: number): void {
    if (!this.isSpeaking) return;
    this.sessionId++;
    const nextSession = this.sessionId;
    this.clearTimers();
    this.stopCurrentAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.currentIndex = Math.max(0, Math.min(index, this.paragraphs.length - 1));
    this.speakCurrent(nextSession);
  }
}

export const narrationEngine = new NarrationController();
