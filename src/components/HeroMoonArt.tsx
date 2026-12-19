import React from 'react';
import { MoodConfig } from '../types';

interface Props {
  mood: MoodConfig;
}

/**
 * Faithful recreation of the luminous right-side Hero focal artwork from the reference:
 * glowing crescent moon partially veiled by a soft indigo shadow circle, pastel drifting
 * clouds, and subtle 4-point diamond stars — smoothly tinted per active MoodScape.
 */
export const HeroMoonArt: React.FC<Props> = ({ mood }) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '470px',
        aspectRatio: '1.15 / 1',
        marginLeft: 'auto',
        marginRight: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      {/* Ambient radial halo behind the crescent */}
      <div
        style={{
          position: 'absolute',
          width: '86%',
          height: '86%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${mood.moonColor}28 0%, ${mood.bgGlow}44 45%, transparent 72%)`,
          filter: 'blur(18px)',
          transition: 'background 1.1s ease',
        }}
      />

      <svg
        viewBox="0 0 460 390"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', overflow: 'visible', position: 'relative', zIndex: 2 }}
      >
        <defs>
          <radialGradient id="moonGlowGrad" cx="40%" cy="45%" r="60%">
            <stop offset="0%" stopColor={mood.moonColor} stopOpacity="1" />
            <stop offset="72%" stopColor={mood.moonColor} stopOpacity="0.92" />
            <stop offset="100%" stopColor={mood.accent} stopOpacity="0.55" />
          </radialGradient>

          <radialGradient id="shadowDiscGrad" cx="38%" cy="35%" r="68%">
            <stop offset="0%" stopColor={mood.bgGlow} stopOpacity="0.9" />
            <stop offset="68%" stopColor={mood.moonShadow} stopOpacity="0.96" />
            <stop offset="100%" stopColor={mood.bgBase} stopOpacity="0.98" />
          </radialGradient>

          <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f5f2ff" stopOpacity="0.95" />
            <stop offset="100%" stopColor={mood.cloudTint} stopOpacity="0.88" />
          </linearGradient>

          <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle diamond & dot stars around moon */}
        <g className="animate-twinkle" style={{ animationDelay: '0s' }}>
          <path d="M98 118 L101 125 L108 128 L101 131 L98 138 L95 131 L88 128 L95 125 Z" fill={mood.moonColor} opacity="0.72" />
        </g>
        <g className="animate-twinkle" style={{ animationDelay: '1.1s' }}>
          <path d="M312 88 L314.5 94 L320.5 96.5 L314.5 99 L312 105 L309.5 99 L303.5 96.5 L309.5 94 Z" fill={mood.moonColor} opacity="0.65" />
        </g>
        <g className="animate-twinkle" style={{ animationDelay: '2.1s' }}>
          <path d="M376 322 L380 331 L389 335 L380 339 L376 348 L372 339 L363 335 L372 331 Z" fill={mood.moonColor} opacity="0.88" filter="url(#softGlow)" />
        </g>
        <g className="animate-twinkle" style={{ animationDelay: '0.6s' }}>
          <path d="M72 204 L74.5 210 L80.5 212.5 L74.5 215 L72 221 L69.5 215 L63.5 212.5 L69.5 210 Z" fill={mood.moonColor} opacity="0.58" />
        </g>
        <circle cx="290" cy="108" r="2.2" fill={mood.moonColor} opacity="0.55" />
        <circle cx="332" cy="142" r="1.8" fill={mood.accent} opacity="0.65" />
        <circle cx="88" cy="252" r="1.6" fill={mood.moonColor} opacity="0.45" />
        <circle cx="152" cy="74" r="1.8" fill={mood.moonColor} opacity="0.5" />

        {/* Luminous Crescent + soft dark overlapping sphere (matching reference hero moon) */}
        <g className="animate-float-slow animate-moon-breath">
          <circle cx="218" cy="196" r="108" fill="url(#moonGlowGrad)" style={{ transition: 'fill 1s ease' }} />
          <circle cx="256" cy="186" r="104" fill="url(#shadowDiscGrad)" style={{ transition: 'fill 1s ease' }} />
        </g>

        {/* Soft pastel cloud - lower left */}
        <g className="animate-cloud-left" opacity="0.96">
          <path
            d="M72 278 C72 267 82 259 94 260 C99 246 113 238 128 242 C142 232 162 238 167 254 C178 255 186 264 186 276 C186 286 177 293 166 293 H90 C80 293 72 286 72 278 Z"
            fill="url(#cloudGrad)"
          />
        </g>

        {/* Soft pastel cloud - lower middle overlapping moon rim */}
        <g className="animate-cloud-right" opacity="0.88">
          <path
            d="M174 302 C174 293 182 286 192 287 C197 275 212 270 225 276 C236 272 249 278 252 290 C260 292 266 298 266 306 C266 314 259 320 250 320 H188 C180 320 174 312 174 302 Z"
            fill={mood.cloudTint}
          />
        </g>

        {/* Soft distant cloud - upper right */}
        <g className="animate-cloud-left" style={{ animationDuration: '19s' }} opacity="0.62">
          <path
            d="M310 156 C310 148 317 142 326 143 C331 132 344 127 356 132 C366 128 377 134 380 145 C387 146 392 152 392 159 C392 166 386 171 378 171 H324 C316 171 310 165 310 156 Z"
            fill={mood.cloudTint}
          />
        </g>
      </svg>
    </div>
  );
};
