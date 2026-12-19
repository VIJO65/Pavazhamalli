import { SoundId } from '../types';

/**
 * Studio-grade procedural Web Audio API synthesizer for Pavazhamalli.
 * Generates lush, realistic, licensing-free ambient soundscapes and soft
 * instrumental music with smooth exponential gain ramping, lush hall reverb,
 * and a mastering limiter/compressor so every sound is full, warm, and loud
 * without ever clipping.
 */

interface ActiveTrack {
  gain: GainNode;
  cleanup: () => void;
}

const PIANO_CHORDS = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
];

const FLUTE_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 440.0];
const HARP_NOTES = [261.63, 293.66, 329.63, 392.0, 493.88, 523.25, 587.33, 659.25];
const LULLABY_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880.0, 659.25];
const KALIMBA_NOTES = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private tracks: Map<SoundId, ActiveTrack> = new Map();
  private noiseBuffer: AudioBuffer | null = null;
  private pinkBuffer: AudioBuffer | null = null;
  private brownBuffer: AudioBuffer | null = null;
  // Boosted master volume for full, rich laptop & speaker playback
  private masterVolume = 1.65;
  private isMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.masterVolume;

      // Gentle mastering compressor / limiter so boosted sounds never clip
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 16;
      compressor.ratio.value = 4.5;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.18;

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);

      this.reverbNode = this.createReverb(this.ctx, 3.0, 2.5);
      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.48;
      this.reverbNode.connect(reverbGain);
      reverbGain.connect(this.masterGain);

      this.noiseBuffer = this.createWhiteNoiseBuffer(this.ctx, 4);
      this.pinkBuffer = this.createPinkNoiseBuffer(this.ctx, 6);
      this.brownBuffer = this.createBrownNoiseBuffer(this.ctx, 6);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createReverb(ctx: AudioContext, duration: number, decay: number): ConvolverNode {
    const length = ctx.sampleRate * duration;
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private createWhiteNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const size = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, size, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      for (let i = 0; i < size; i++) output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const size = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, size, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < size; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const size = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, size, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      let lastOut = 0.0;
      for (let i = 0; i < size; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.2;
      }
    }
    return buffer;
  }

  private createLoopedSource(ctx: AudioContext, buffer: AudioBuffer): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.start();
    return src;
  }

  private buildTrack(id: SoundId, ctx: AudioContext, destination: AudioNode): () => void {
    const cleanups: Array<() => void> = [];
    const registerNode = (node: AudioNode & { stop?: () => void }) => {
      cleanups.push(() => {
        try {
          if (node.stop) node.stop();
        } catch {
          // ignore
        }
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      });
    };

    const connectWithReverb = (node: AudioNode, sendAmount = 0.45) => {
      node.connect(destination);
      if (this.reverbNode && sendAmount > 0) {
        const send = ctx.createGain();
        send.gain.value = sendAmount;
        node.connect(send);
        send.connect(this.reverbNode);
      }
    };

    switch (id) {
      case 'rain': {
        const src = this.createLoopedSource(ctx, this.pinkBuffer!);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 300;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3100;
        const g = ctx.createGain();
        g.gain.value = 0.85;
        src.connect(hp).connect(lp).connect(g);
        connectWithReverb(g, 0.25);

        const brown = this.createLoopedSource(ctx, this.brownBuffer!);
        const bLp = ctx.createBiquadFilter();
        bLp.type = 'lowpass';
        bLp.frequency.value = 280;
        const bG = ctx.createGain();
        bG.gain.value = 0.46;
        brown.connect(bLp).connect(bG).connect(destination);

        registerNode(src);
        registerNode(brown);
        break;
      }

      case 'ocean-waves': {
        const src = this.createLoopedSource(ctx, this.brownBuffer!);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 420;
        const waveGain = ctx.createGain();
        waveGain.gain.value = 0.65;

        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.11;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.42;
        const freqLfo = ctx.createGain();
        freqLfo.gain.value = 480;
        lfo.connect(lfoGain).connect(waveGain.gain);
        lfo.connect(freqLfo).connect(lp.frequency);
        lfo.start();

        src.connect(lp).connect(waveGain);
        connectWithReverb(waveGain, 0.32);

        const pink = this.createLoopedSource(ctx, this.pinkBuffer!);
        const pBp = ctx.createBiquadFilter();
        pBp.type = 'bandpass';
        pBp.frequency.value = 950;
        pBp.Q.value = 0.6;
        const pGain = ctx.createGain();
        pGain.gain.value = 0.28;
        const lfo2 = ctx.createGain();
        lfo2.gain.value = 0.2;
        lfo.connect(lfo2).connect(pGain.gain);
        pink.connect(pBp).connect(pGain);
        connectWithReverb(pGain, 0.4);

        registerNode(src);
        registerNode(pink);
        registerNode(lfo);
        break;
      }

      case 'forest-ambience': {
        const src = this.createLoopedSource(ctx, this.pinkBuffer!);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 640;
        bp.Q.value = 0.5;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.08;
        const lfoG = ctx.createGain();
        lfoG.gain.value = 280;
        lfo.connect(lfoG).connect(bp.frequency);
        lfo.start();
        const g = ctx.createGain();
        g.gain.value = 0.62;
        src.connect(bp).connect(g);
        connectWithReverb(g, 0.38);

        const timer = window.setInterval(() => {
          if (Math.random() > 0.45) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(300, now + 0.55);
          const oG = ctx.createGain();
          oG.gain.setValueAtTime(0.0001, now);
          oG.gain.linearRampToValueAtTime(0.07, now + 0.12);
          oG.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
          osc.connect(oG);
          connectWithReverb(oG, 0.8);
          osc.start(now);
          osc.stop(now + 0.9);
        }, 7200);
        cleanups.push(() => window.clearInterval(timer));
        registerNode(src);
        registerNode(lfo);
        break;
      }

      case 'crickets': {
        const timer = window.setInterval(() => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const baseFreq = 3650 + Math.random() * 520;
          const chirps = 2 + Math.floor(Math.random() * 3);
          for (let c = 0; c < chirps; c++) {
            const start = now + c * 0.095;
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = baseFreq;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(0.055, start + 0.022);
            g.gain.exponentialRampToValueAtTime(0.0001, start + 0.072);
            osc.connect(g);
            connectWithReverb(g, 0.45);
            osc.start(start);
            osc.stop(start + 0.08);
          }
        }, 1250);
        cleanups.push(() => window.clearInterval(timer));
        break;
      }

      case 'gentle-wind': {
        const src = this.createLoopedSource(ctx, this.pinkBuffer!);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 420;
        bp.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.value = 0.58;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.09;
        const lfoFreq = ctx.createGain();
        lfoFreq.gain.value = 260;
        const lfoVol = ctx.createGain();
        lfoVol.gain.value = 0.28;
        lfo.connect(lfoFreq).connect(bp.frequency);
        lfo.connect(lfoVol).connect(g.gain);
        lfo.start();
        src.connect(bp).connect(g);
        connectWithReverb(g, 0.35);
        registerNode(src);
        registerNode(lfo);
        break;
      }

      case 'fireplace': {
        const brown = this.createLoopedSource(ctx, this.brownBuffer!);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 240;
        const g = ctx.createGain();
        g.gain.value = 0.72;
        brown.connect(lp).connect(g).connect(destination);

        const crackleTimer = window.setInterval(() => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          if (Math.random() > 0.72) return;
          const now = ctx.currentTime;
          const burst = ctx.createBufferSource();
          burst.buffer = this.noiseBuffer!;
          const hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.value = 1800 + Math.random() * 2400;
          hp.Q.value = 2.4;
          const cG = ctx.createGain();
          const peak = 0.09 + Math.random() * 0.14;
          cG.gain.setValueAtTime(0.0001, now);
          cG.gain.linearRampToValueAtTime(peak, now + 0.004);
          cG.gain.exponentialRampToValueAtTime(0.0001, now + 0.045 + Math.random() * 0.04);
          burst.connect(hp).connect(cG).connect(destination);
          burst.start(now, Math.random() * 2, 0.1);
        }, 170);
        cleanups.push(() => window.clearInterval(crackleTimer));
        registerNode(brown);
        break;
      }

      case 'distant-train': {
        const brown = this.createLoopedSource(ctx, this.brownBuffer!);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 220;
        const baseG = ctx.createGain();
        baseG.gain.value = 0.62;
        brown.connect(lp).connect(baseG).connect(destination);

        let step = 0;
        const timer = window.setInterval(() => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const isClack = step % 4 === 0 || step % 4 === 1;
          step++;
          if (!isClack) return;
          const osc = ctx.createBufferSource();
          osc.buffer = this.brownBuffer!;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 120;
          bp.Q.value = 1.2;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.45, now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.connect(bp).connect(g).connect(destination);
          osc.start(now, Math.random() * 3, 0.14);
        }, 380);
        cleanups.push(() => window.clearInterval(timer));
        registerNode(brown);
        break;
      }

      case 'thunderstorm': {
        const src = this.createLoopedSource(ctx, this.pinkBuffer!);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1700;
        const g = ctx.createGain();
        g.gain.value = 0.56;
        src.connect(lp).connect(g).connect(destination);
        registerNode(src);

        const thunderTimer = window.setInterval(() => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          if (Math.random() > 0.52) return;
          const now = ctx.currentTime;
          const boom = ctx.createBufferSource();
          boom.buffer = this.brownBuffer!;
          const tLp = ctx.createBiquadFilter();
          tLp.type = 'lowpass';
          tLp.frequency.setValueAtTime(150, now);
          tLp.frequency.exponentialRampToValueAtTime(55, now + 3.8);
          const tG = ctx.createGain();
          tG.gain.setValueAtTime(0.0001, now);
          tG.gain.linearRampToValueAtTime(0.75, now + 0.65);
          tG.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);
          boom.connect(tLp).connect(tG);
          connectWithReverb(tG, 0.6);
          boom.start(now, Math.random() * 2, 5);
        }, 9000);
        cleanups.push(() => window.clearInterval(thunderTimer));
        break;
      }

      case 'gentle-piano': {
        let chordIdx = 0;
        const playChord = () => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          const chord = PIANO_CHORDS[chordIdx % PIANO_CHORDS.length];
          chordIdx++;
          const now = ctx.currentTime;
          chord.forEach((freq, i) => {
            const noteStart = now + i * 0.22;
            const osc = ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            const overtone = ctx.createOscillator();
            overtone.type = 'sine';
            overtone.frequency.value = freq * 2;
            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(1150, noteStart);
            lp.frequency.exponentialRampToValueAtTime(320, noteStart + 3.2);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, noteStart);
            g.gain.linearRampToValueAtTime(0.18, noteStart + 0.05);
            g.gain.exponentialRampToValueAtTime(0.0001, noteStart + 4.2);
            const og = ctx.createGain();
            og.gain.value = 0.065;
            osc.connect(lp).connect(g);
            overtone.connect(og).connect(lp);
            connectWithReverb(g, 0.65);
            osc.start(noteStart);
            overtone.start(noteStart);
            osc.stop(noteStart + 4.4);
            overtone.stop(noteStart + 4.4);
          });
        };
        playChord();
        const timer = window.setInterval(playChord, 4600);
        cleanups.push(() => window.clearInterval(timer));
        break;
      }

      case 'soft-flute': {
        let idx = 0;
        const playPhrase = () => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const freq = FLUTE_NOTES[idx % FLUTE_NOTES.length];
          idx += Math.random() > 0.35 ? 1 : 2;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const vib = ctx.createOscillator();
          vib.frequency.value = 4.2;
          const vibG = ctx.createGain();
          vibG.gain.value = 3.2;
          vib.connect(vibG).connect(osc.frequency);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.15, now + 0.42);
          g.gain.setValueAtTime(0.13, now + 1.4);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
          osc.connect(g);
          connectWithReverb(g, 0.72);
          osc.start(now);
          vib.start(now);
          osc.stop(now + 2.95);
          vib.stop(now + 2.95);
        };
        playPhrase();
        const timer = window.setInterval(playPhrase, 3100);
        cleanups.push(() => window.clearInterval(timer));
        break;
      }

      case 'relaxing-instrumentals': {
        let idx = 0;
        const pluck = () => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const freq = HARP_NOTES[idx % HARP_NOTES.length];
          idx = (idx + 1 + (Math.random() > 0.6 ? 1 : 0)) % HARP_NOTES.length;
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(1600, now);
          lp.frequency.exponentialRampToValueAtTime(480, now + 1.9);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.19, now + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
          osc.connect(lp).connect(g);
          connectWithReverb(g, 0.72);
          osc.start(now);
          osc.stop(now + 2.5);
        };
        pluck();
        const timer = window.setInterval(pluck, 1250);
        cleanups.push(() => window.clearInterval(timer));
        break;
      }

      case 'lullabies': {
        let i = 0;
        const chime = () => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const freq = LULLABY_NOTES[i % LULLABY_NOTES.length];
          i++;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const bell = ctx.createOscillator();
          bell.type = 'sine';
          bell.frequency.value = freq * 2.0;
          const bg = ctx.createGain();
          bg.gain.value = 0.055;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.16, now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
          osc.connect(g);
          bell.connect(bg).connect(g);
          connectWithReverb(g, 0.78);
          osc.start(now);
          bell.start(now);
          osc.stop(now + 2.9);
          bell.stop(now + 2.9);
        };
        chime();
        const timer = window.setInterval(chime, 1900);
        cleanups.push(() => window.clearInterval(timer));
        break;
      }

      case 'meditation-music': {
        const freqs = [136.1, 204.15, 272.2];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = ctx.createGain();
          g.gain.value = idx === 0 ? 0.22 : 0.12;
          const lfo = ctx.createOscillator();
          lfo.frequency.value = 0.06 + idx * 0.025;
          const lg = ctx.createGain();
          lg.gain.value = 0.04;
          lfo.connect(lg).connect(g.gain);
          osc.connect(g);
          connectWithReverb(g, 0.6);
          osc.start();
          lfo.start();
          registerNode(osc);
          registerNode(lfo);
        });
        break;
      }

      case 'ambient-sleep': {
        const padNotes = [130.81, 196.0, 246.94, 293.66];
        padNotes.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          osc.detune.value = (idx - 1.5) * 6;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 520;
          const g = ctx.createGain();
          g.gain.value = 0.14;
          const lfo = ctx.createOscillator();
          lfo.frequency.value = 0.05 + idx * 0.015;
          const lg = ctx.createGain();
          lg.gain.value = 0.05;
          lfo.connect(lg).connect(g.gain);
          osc.connect(lp).connect(g);
          connectWithReverb(g, 0.72);
          osc.start();
          lfo.start();
          registerNode(osc);
          registerNode(lfo);
        });
        break;
      }

      case 'gentle-melodies': {
        let step = 0;
        const playKalimba = () => {
          if (!this.ctx || this.ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const freq = KALIMBA_NOTES[step % KALIMBA_NOTES.length];
          step = (step + (Math.random() > 0.5 ? 1 : 2)) % KALIMBA_NOTES.length;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.18, now + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
          osc.connect(g);
          connectWithReverb(g, 0.68);
          osc.start(now);
          osc.stop(now + 1.9);
        };
        playKalimba();
        const timer = window.setInterval(playKalimba, 1550);
        cleanups.push(() => window.clearInterval(timer));
        break;
      }
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }

  public setMix(mix: Partial<Record<SoundId, number>>, enabled: boolean): void {
    const activeEntries = Object.entries(mix).filter(([, vol]) => (vol ?? 0) > 0) as Array<[SoundId, number]>;
    if (!enabled || activeEntries.length === 0) {
      this.fadeAllOut();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const desiredIds = new Set(activeEntries.map(([id]) => id));

    this.tracks.forEach((track, id) => {
      if (!desiredIds.has(id)) {
        track.gain.gain.cancelScheduledValues(now);
        track.gain.gain.setTargetAtTime(0.0001, now, 0.35);
        window.setTimeout(() => {
          track.cleanup();
          track.gain.disconnect();
        }, 1200);
        this.tracks.delete(id);
      }
    });

    activeEntries.forEach(([id, vol]) => {
      const targetGain = Math.max(0.0001, Math.min(1.5, (vol / 100) * 1.15));
      const existing = this.tracks.get(id);
      if (existing) {
        existing.gain.gain.cancelScheduledValues(now);
        existing.gain.gain.setTargetAtTime(targetGain, now, 0.2);
      } else {
        const trackGain = ctx.createGain();
        trackGain.gain.setValueAtTime(0.0001, now);
        trackGain.connect(this.masterGain!);
        const cleanup = this.buildTrack(id, ctx, trackGain);
        trackGain.gain.setTargetAtTime(targetGain, now, 0.35);
        this.tracks.set(id, { gain: trackGain, cleanup });
      }
    });
  }

  public setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(2.2, volume));
    if (this.ctx && this.masterGain && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.12);
    }
  }

  public setFadeMultiplier(multiplier: number): void {
    if (this.ctx && this.masterGain && !this.isMuted) {
      const target = Math.max(0.0001, this.masterVolume * multiplier);
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.3);
    }
  }

  public fadeAllOut(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.tracks.forEach((track) => {
      track.gain.gain.cancelScheduledValues(now);
      track.gain.gain.setTargetAtTime(0.0001, now, 0.4);
      window.setTimeout(() => {
        track.cleanup();
        track.gain.disconnect();
      }, 1400);
    });
    this.tracks.clear();
  }
}

export const ambientEngine = new AmbientAudioEngine();
