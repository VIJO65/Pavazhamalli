import React, { useEffect, useRef } from 'react';
import { MoodId } from '../types';
import { MOOD_MAP } from '../data/moods';

interface Props {
  moodId: MoodId;
  reducedMotion: boolean;
  minimalVisuals: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  length?: number;
  rotation?: number;
  spin?: number;
}

/**
 * Dynamic full-viewport MoodScape atmospheric canvas.
 * Smoothly transforms the entire environment for all 10 moods:
 * Rainy Night, Ocean Dream, Forest Night, Cloud Nine, Fireplace Warmth,
 * Galaxy Dream, Spring Garden, Snowy Night, Mountain Escape, Quiet Village.
 */
export const MoodScapeCanvas: React.FC<Props> = ({ moodId, reducedMotion, minimalVisuals }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mood = MOOD_MAP[moodId] ?? MOOD_MAP['cloud-nine'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    if (minimalVisuals) {
      ctx.clearRect(0, 0, width, height);
      return () => window.removeEventListener('resize', handleResize);
    }

    const densityScale = reducedMotion ? 0.45 : 1;
    const particles: Particle[] = [];

    const makeParticles = () => {
      particles.length = 0;
      switch (moodId) {
        case 'rainy-night': {
          const count = Math.floor(78 * densityScale);
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: -1.1 - Math.random() * 0.8,
              vy: 9 + Math.random() * 7,
              size: 1 + Math.random() * 1.1,
              length: 14 + Math.random() * 18,
              alpha: 0.14 + Math.random() * 0.24,
              phase: Math.random() * Math.PI * 2,
            });
          }
          // Window glass water droplets slowly sliding down
          const drops = Math.floor(24 * densityScale);
          for (let i = 0; i < drops; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: 0,
              vy: 0.18 + Math.random() * 0.45,
              size: 2.2 + Math.random() * 2.8,
              length: -1, // marker for glass droplet
              alpha: 0.18 + Math.random() * 0.22,
              phase: Math.random() * Math.PI * 2,
            });
          }
          break;
        }
        case 'snowy-night': {
          const count = Math.floor(82 * densityScale);
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: (Math.random() - 0.5) * 0.45,
              vy: 0.55 + Math.random() * 1.15,
              size: 1.4 + Math.random() * 3.2,
              alpha: 0.25 + Math.random() * 0.55,
              phase: Math.random() * Math.PI * 2,
            });
          }
          break;
        }
        case 'spring-garden': {
          const count = Math.floor(38 * densityScale);
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: 0.35 + Math.random() * 0.55,
              vy: 0.45 + Math.random() * 0.6,
              size: 5 + Math.random() * 5,
              alpha: 0.32 + Math.random() * 0.42,
              phase: Math.random() * Math.PI * 2,
              rotation: Math.random() * Math.PI * 2,
              spin: (Math.random() - 0.5) * 0.025,
            });
          }
          break;
        }
        case 'forest-night':
        case 'quiet-village': {
          const count = Math.floor(34 * densityScale);
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: height * (0.25 + Math.random() * 0.72),
              vx: (Math.random() - 0.5) * 0.35,
              vy: (Math.random() - 0.5) * 0.28,
              size: 2 + Math.random() * 2.8,
              alpha: 0.25 + Math.random() * 0.6,
              phase: Math.random() * Math.PI * 2,
            });
          }
          break;
        }
        case 'fireplace-warmth': {
          const count = Math.floor(42 * densityScale);
          for (let i = 0; i < count; i++) {
            particles.push({
              x: width * (0.15 + Math.random() * 0.7),
              y: height * (0.45 + Math.random() * 0.55),
              vx: (Math.random() - 0.5) * 0.6,
              vy: -0.6 - Math.random() * 1.1,
              size: 1.8 + Math.random() * 3.0,
              alpha: 0.25 + Math.random() * 0.65,
              phase: Math.random() * Math.PI * 2,
            });
          }
          break;
        }
        case 'galaxy-dream': {
          const count = Math.floor(96 * densityScale);
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: (Math.random() - 0.5) * 0.08,
              vy: (Math.random() - 0.5) * 0.08,
              size: 0.9 + Math.random() * 2.1,
              alpha: 0.22 + Math.random() * 0.68,
              phase: Math.random() * Math.PI * 2,
            });
          }
          break;
        }
        case 'ocean-dream':
        case 'mountain-escape':
        case 'cloud-nine':
        default: {
          const count = Math.floor(48 * densityScale);
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height * 0.85,
              vx: (Math.random() - 0.5) * 0.14,
              vy: (Math.random() - 0.5) * 0.1,
              size: 0.8 + Math.random() * 1.9,
              alpha: 0.18 + Math.random() * 0.55,
              phase: Math.random() * Math.PI * 2,
            });
          }
          break;
        }
      }
    };

    makeParticles();

    let time = 0;
    let lightningAlpha = 0;
    let shootingStar: { x: number; y: number; vx: number; vy: number; life: number } | null = null;

    const drawDiamondStar = (x: number, y: number, r: number, alpha: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.8);
      ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r * 1.8, 0);
      ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 1.8);
      ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 1.8, 0);
      ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r * 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      time += reducedMotion ? 0.004 : 0.016;
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric silhouette layers per mood
      if (moodId === 'ocean-dream') {
        // Moon reflection shimmer column
        const grad = ctx.createRadialGradient(width * 0.72, height * 0.78, 12, width * 0.72, height * 0.78, width * 0.25);
        grad.addColorStop(0, 'rgba(130, 232, 236, 0.16)');
        grad.addColorStop(1, 'rgba(130, 232, 236, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, height * 0.56, width, height * 0.44);

        // 3 gentle rolling ocean waves
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          const baseY = height * (0.74 + w * 0.075);
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 28) {
            const y = baseY + Math.sin(x * 0.006 + time * (0.65 + w * 0.25) + w * 1.8) * (12 + w * 4);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = w === 0 ? 'rgba(18, 56, 94, 0.32)' : w === 1 ? 'rgba(11, 38, 68, 0.42)' : 'rgba(5, 18, 36, 0.55)';
          ctx.fill();
        }
      }

      if (moodId === 'forest-night') {
        // Soft fog horizon
        const fog = ctx.createLinearGradient(0, height * 0.62, 0, height);
        fog.addColorStop(0, 'rgba(130, 240, 192, 0)');
        fog.addColorStop(1, 'rgba(26, 68, 54, 0.36)');
        ctx.fillStyle = fog;
        ctx.fillRect(0, height * 0.62, width, height * 0.38);

        // Distant pine silhouettes
        ctx.fillStyle = 'rgba(5, 16, 13, 0.62)';
        for (let x = 0; x < width + 60; x += 58) {
          const treeH = 110 + Math.sin(x * 0.13) * 44;
          const sway = Math.sin(time * 0.5 + x * 0.02) * (reducedMotion ? 0 : 3);
          ctx.beginPath();
          ctx.moveTo(x - 32, height);
          ctx.lineTo(x + sway, height - treeH);
          ctx.lineTo(x + 32, height);
          ctx.closePath();
          ctx.fill();
        }
      }

      if (moodId === 'mountain-escape') {
        // Two serene misty mountain ranges
        ctx.fillStyle = 'rgba(20, 34, 58, 0.48)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height * 0.72);
        ctx.lineTo(width * 0.18, height * 0.58);
        ctx.lineTo(width * 0.36, height * 0.69);
        ctx.lineTo(width * 0.58, height * 0.52);
        ctx.lineTo(width * 0.78, height * 0.67);
        ctx.lineTo(width, height * 0.56);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        const mist = ctx.createLinearGradient(0, height * 0.58, 0, height);
        mist.addColorStop(0, 'rgba(180, 212, 240, 0.02)');
        mist.addColorStop(0.55, 'rgba(145, 184, 224, 0.09)');
        mist.addColorStop(1, 'rgba(8, 12, 23, 0.55)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, height * 0.58, width, height * 0.42);
      }

      if (moodId === 'quiet-village') {
        // Soft ground ridge + tiny warm lantern windows along the bottom edge
        ctx.fillStyle = 'rgba(9, 8, 18, 0.78)';
        ctx.fillRect(0, height - 66, width, 66);
        const houses = [0.09, 0.22, 0.78, 0.89];
        houses.forEach((ratio, idx) => {
          const hx = width * ratio;
          const hy = height - 66;
          ctx.fillStyle = 'rgba(12, 10, 24, 0.92)';
          ctx.fillRect(hx - 24, hy - 28, 48, 28);
          ctx.beginPath();
          ctx.moveTo(hx - 32, hy - 28);
          ctx.lineTo(hx, hy - 50);
          ctx.lineTo(hx + 32, hy - 28);
          ctx.closePath();
          ctx.fill();
          // Warm glowing lamp window
          const glow = 0.55 + Math.sin(time * 1.4 + idx * 1.7) * 0.18;
          ctx.fillStyle = `rgba(247, 198, 114, ${glow})`;
          ctx.fillRect(hx - 6, hy - 18, 12, 10);
          const halo = ctx.createRadialGradient(hx, hy - 13, 2, hx, hy - 13, 34);
          halo.addColorStop(0, `rgba(247, 198, 114, ${glow * 0.35})`);
          halo.addColorStop(1, 'rgba(247, 198, 114, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(hx, hy - 13, 34, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (moodId === 'fireplace-warmth') {
        // Gentle warm breathing hearth glow along bottom
        const flicker = 0.2 + Math.sin(time * 2.1) * 0.04 + Math.sin(time * 3.9) * 0.02;
        const hearth = ctx.createRadialGradient(width * 0.5, height * 1.02, 20, width * 0.5, height * 0.96, width * 0.55);
        hearth.addColorStop(0, `rgba(247, 152, 74, ${flicker})`);
        hearth.addColorStop(0.55, `rgba(184, 72, 32, ${flicker * 0.45})`);
        hearth.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = hearth;
        ctx.fillRect(0, height * 0.35, width, height * 0.65);
      }

      if (moodId === 'snowy-night') {
        ctx.fillStyle = 'rgba(208, 228, 250, 0.09)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 60) {
          ctx.lineTo(x, height - 34 + Math.sin(x * 0.008) * 14);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      }

      if (moodId === 'rainy-night' && !reducedMotion) {
        if (Math.random() < 0.0018 && lightningAlpha <= 0.02) {
          lightningAlpha = 0.14;
        }
        if (lightningAlpha > 0.002) {
          ctx.fillStyle = `rgba(190, 222, 255, ${lightningAlpha})`;
          ctx.fillRect(0, 0, width, height);
          lightningAlpha *= 0.92;
        }
      }

      if (moodId === 'galaxy-dream') {
        const neb = ctx.createRadialGradient(width * 0.25, height * 0.32, 10, width * 0.25, height * 0.32, width * 0.38);
        neb.addColorStop(0, 'rgba(164, 114, 255, 0.11)');
        neb.addColorStop(1, 'rgba(164, 114, 255, 0)');
        ctx.fillStyle = neb;
        ctx.fillRect(0, 0, width, height);

        if (!reducedMotion && !shootingStar && Math.random() < 0.004) {
          shootingStar = {
            x: Math.random() * width * 0.75,
            y: Math.random() * height * 0.35,
            vx: 6 + Math.random() * 4,
            vy: 2.2 + Math.random() * 1.5,
            life: 1,
          };
        }
        if (shootingStar) {
          const s = shootingStar;
          const tail = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14);
          tail.addColorStop(0, `rgba(235, 220, 255, ${s.life * 0.85})`);
          tail.addColorStop(1, 'rgba(235, 220, 255, 0)');
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14);
          ctx.stroke();
          s.x += s.vx;
          s.y += s.vy;
          s.life -= 0.022;
          if (s.life <= 0) shootingStar = null;
        }
      }

      // Render particles
      for (const p of particles) {
        if (moodId === 'rainy-night') {
          if (p.length === -1) {
            // Sliding window glass droplet
            if (!reducedMotion) p.y += p.vy;
            if (p.y > height + 10) {
              p.y = -10;
              p.x = Math.random() * width;
            }
            ctx.beginPath();
            ctx.fillStyle = `rgba(176, 214, 248, ${p.alpha})`;
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            // Subtle tail streak
            ctx.beginPath();
            ctx.strokeStyle = `rgba(176, 214, 248, ${p.alpha * 0.35})`;
            ctx.lineWidth = 1;
            ctx.moveTo(p.x, p.y - 24);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          } else {
            if (!reducedMotion) {
              p.x += p.vx;
              p.y += p.vy;
            }
            if (p.y > height + 30) {
              p.y = -30;
              p.x = Math.random() * (width + 120);
            }
            ctx.beginPath();
            ctx.strokeStyle = `rgba(182, 214, 245, ${p.alpha})`;
            ctx.lineWidth = p.size;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx * 1.4, p.y + (p.length ?? 16));
            ctx.stroke();
          }
        } else if (moodId === 'snowy-night') {
          if (!reducedMotion) {
            p.x += p.vx + Math.sin(time + p.phase) * 0.28;
            p.y += p.vy;
          }
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 10) p.x = -10;
          if (p.x < -10) p.x = width + 10;
          ctx.beginPath();
          ctx.fillStyle = `rgba(232, 242, 255, ${p.alpha})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (moodId === 'spring-garden') {
          if (!reducedMotion) {
            p.x += p.vx + Math.sin(time * 0.9 + p.phase) * 0.3;
            p.y += p.vy;
            p.rotation = (p.rotation ?? 0) + (p.spin ?? 0.01);
          }
          if (p.y > height + 20) {
            p.y = -20;
            p.x = Math.random() * width;
          }
          if (p.x > width + 20) p.x = -20;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation ?? 0);
          ctx.fillStyle = `rgba(248, 176, 216, ${p.alpha})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (moodId === 'forest-night' || moodId === 'quiet-village') {
          if (!reducedMotion) {
            p.x += p.vx + Math.sin(time * 0.7 + p.phase) * 0.18;
            p.y += p.vy + Math.cos(time * 0.5 + p.phase) * 0.14;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < height * 0.18) p.y = height * 0.92;
          if (p.y > height * 0.96) p.y = height * 0.24;
          const pulse = 0.45 + 0.55 * Math.sin(time * 1.9 + p.phase);
          const color = moodId === 'quiet-village' ? '247, 214, 132' : '182, 248, 176';
          const grad = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.size * 4.2);
          grad.addColorStop(0, `rgba(${color}, ${p.alpha * pulse})`);
          grad.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (moodId === 'fireplace-warmth') {
          if (!reducedMotion) {
            p.x += p.vx + Math.sin(time * 1.4 + p.phase) * 0.35;
            p.y += p.vy;
          }
          if (p.y < height * 0.25) {
            p.y = height + 10;
            p.x = width * (0.15 + Math.random() * 0.7);
          }
          const glow = 0.5 + 0.5 * Math.sin(time * 2.5 + p.phase);
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 192, 114, ${p.alpha * glow})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Gentle twinkling starlight / cosmic dust (Cloud Nine, Galaxy Dream, Ocean, Mountain)
          if (!reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
          }
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height * 0.85;
          if (p.y > height * 0.85) p.y = 0;
          const twinkle = 0.45 + 0.55 * Math.sin(time * 1.8 + p.phase);
          if (p.size > 1.75) {
            drawDiamondStar(p.x, p.y, p.size * 1.6, p.alpha * twinkle, mood.moonColor);
          } else {
            ctx.beginPath();
            ctx.fillStyle = mood.moonColor;
            ctx.globalAlpha = p.alpha * twinkle;
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [moodId, reducedMotion, minimalVisuals, mood.moonColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
        opacity: minimalVisuals ? 0 : 0.92,
        transition: 'opacity 0.9s ease',
      }}
    />
  );
};
