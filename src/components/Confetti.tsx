import React from 'react';

interface ConfettiProps {
  mode?: 'ambient' | 'burst';
  className?: string;
}

/**
 * Dekorasi confetti, bintang 4 sudut, dan pita keriting bergaya iOS lembut
 * yang melayang halus (atau meledak ceria saat merayakan).
 */
export const Confetti: React.FC<ConfettiProps> = ({
  mode = 'burst',
  className = '',
}) => {
  if (mode === 'ambient') {
    return (
      <svg
        viewBox="0 0 332 160"
        className={`pointer-events-none w-full h-full overflow-visible ${className}`}
        aria-hidden="true"
      >
        {/* Top-left pink zig-zag squiggle ribbon cleanly above pink cloud */}
        <path
          d="M 28,16 L 38,26 L 47,18 L 57,29 L 66,22"
          stroke="#EE58C8"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          className="anim-drift"
          style={{ '--drift-dur': '4.2s' } as React.CSSProperties}
        />
        {/* Top-right green zig-zag squiggle ribbon cleanly above blue cloud */}
        <path
          d="M 264,34 L 273,22 L 283,27 L 292,15 L 302,18"
          stroke="#59CE8F"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          className="anim-drift"
          style={{ '--drift-dur': '3.9s', '--anim-delay': '-1.1s' } as React.CSSProperties}
        />
        {/* 4-point coral star cleanly between green & blue top space */}
        <path
          d="M 224,28 L 228.5,39 L 239.5,43.5 L 228.5,48 L 224,59 L 219.5,48 L 208.5,43.5 L 219.5,39 Z"
          fill="#FF9858"
          className="anim-twinkle"
          style={{ '--twinkle-dur': '2.6s' } as React.CSSProperties}
        />
        {/* Small gold 4-point star far right */}
        <path
          d="M 310,48 L 312.5,53.5 L 318,56 L 312.5,58.5 L 310,64 L 307.5,58.5 L 302,56 L 307.5,53.5 Z"
          fill="#FFC83D"
          className="anim-twinkle"
          style={{ '--twinkle-dur': '3.1s', '--anim-delay': '-0.9s' } as React.CSSProperties}
        />
        {/* Small peach dot far left */}
        <circle cx="20" cy="48" r="3.4" fill="#FFA45B" className="anim-drift" />
        {/* Tiny lime confetti pill above-left of green orb */}
        <rect
          x="104"
          y="34"
          width="11"
          height="5"
          rx="2.5"
          transform="rotate(34 109 36)"
          fill="#8BE05A"
          className="anim-drift"
        />
        {/* Small lavender diamond above green orb */}
        <rect
          x="176"
          y="28"
          width="6"
          height="6"
          rx="1.5"
          transform="rotate(24 179 31)"
          fill="#C5B0FF"
          className="anim-drift"
        />
        {/* Bottom-left cyan confetti curl below pink cloud */}
        <path
          d="M 86,144 Q 93,138 97,131"
          stroke="#6ED0F6"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
          className="anim-drift"
          style={{ '--anim-delay': '-1.8s' } as React.CSSProperties}
        />
        {/* Subtle bottom-right sparkle & pink dot */}
        <circle cx="250" cy="136" r="2.8" fill="#FF8AD3" className="anim-drift" />
        <path
          d="M 232,141 L 234,145 L 238,147 L 234,149 L 232,153 L 230,149 L 226,147 L 230,145 Z"
          fill="#FF9B54"
          className="anim-twinkle"
        />
      </svg>
    );
  }

  // Celebration burst pieces (palet Natal & Winter)
  const pieces = [
    { tx: '-64px', ty: '-72px', rot: '-140deg', color: '#E5484D', shape: 'rect', delay: '0ms' },
    { tx: '-34px', ty: '-88px', rot: '110deg', color: '#2F9E66', shape: 'circle', delay: '40ms' },
    { tx: '8px', ty: '-94px', rot: '200deg', color: '#F5B82E', shape: 'rect', delay: '20ms' },
    { tx: '46px', ty: '-82px', rot: '-170deg', color: '#7CC4FA', shape: 'star', delay: '60ms' },
    { tx: '72px', ty: '-54px', rot: '150deg', color: '#FFFFFF', shape: 'star', delay: '80ms' },
    { tx: '-74px', ty: '-26px', rot: '90deg', color: '#2F9E66', shape: 'star', delay: '50ms' },
    { tx: '66px', ty: '-14px', rot: '-120deg', color: '#E5484D', shape: 'circle', delay: '70ms' },
    { tx: '-48px', ty: '28px', rot: '140deg', color: '#7CC4FA', shape: 'rect', delay: '90ms' },
    { tx: '50px', ty: '34px', rot: '-160deg', color: '#F5B82E', shape: 'rect', delay: '110ms' },
    { tx: '0px', ty: '-68px', rot: '220deg', color: '#E5484D', shape: 'star', delay: '30ms' },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible ${className}`}
    >
      {pieces.map((p, idx) => (
        <span
          key={idx}
          className="absolute block"
          style={
            {
              '--tx': p.tx,
              '--ty': p.ty,
              '--rot': p.rot,
              animation: `confetti-burst-fall 980ms cubic-bezier(0.16, 1, 0.3, 1) ${p.delay} forwards`,
            } as React.CSSProperties
          }
        >
          {p.shape === 'circle' ? (
            <span
              className="block w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: p.color }}
            />
          ) : p.shape === 'star' ? (
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5">
              <path
                d="M8 0L10 6L16 8L10 10L8 16L6 10L0 8L6 6Z"
                fill={p.color}
              />
            </svg>
          ) : (
            <span
              className="block w-3 h-1.5 rounded-full"
              style={{ backgroundColor: p.color }}
            />
          )}
        </span>
      ))}
    </div>
  );
};
