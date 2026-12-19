import React from 'react';

interface Props {
  onClick?: () => void;
}

/**
 * Pavazhamalli logo mark matching the reference header:
 * crisp uppercase Cinzel serif wordmark + glowing blossom pink flower icon.
 */
export const BrandMark: React.FC<Props> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 group"
      style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textAlign: 'left' }}
      aria-label="Pavazhamalli Home"
    >
      <span
        className="font-display"
        style={{
          fontSize: 'clamp(1.2rem, 2.2vw, 1.62rem)',
          fontWeight: 700,
          letterSpacing: '0.07em',
          color: '#f7f4ff',
          lineHeight: 1,
          textShadow: '0 0 24px rgba(244, 238, 255, 0.25)',
        }}
      >
        PAVAZHAMALLI
      </span>

      {/* Glowing coral-pink Pavazhamalli / twilight blossom icon */}
      <svg
        width="30"
        height="30"
        viewBox="0 0 40 40"
        fill="none"
        className="animate-petal-glow"
        aria-hidden="true"
        style={{ flexShrink: 0, transition: 'transform 0.35s ease' }}
      >
        <defs>
          <radialGradient id="petalG" cx="50%" cy="68%" r="60%">
            <stop offset="0%" stopColor="#ff6fb2" />
            <stop offset="65%" stopColor="#ffa8d2" />
            <stop offset="100%" stopColor="#ffe6f3" />
          </radialGradient>
        </defs>
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="20"
            cy="11.5"
            rx="6.2"
            ry="9.4"
            fill="url(#petalG)"
            transform={`rotate(${deg} 20 20)`}
            opacity="0.96"
          />
        ))}
        <circle cx="20" cy="20" r="4.2" fill="#ffe899" />
        <circle cx="20" cy="20" r="2.1" fill="#ff7aa2" />
      </svg>
    </button>
  );
};
