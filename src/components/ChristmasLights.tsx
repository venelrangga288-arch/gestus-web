import React from 'react';

const BULBS = [
  { x: 24, y: 11, color: '#E5484D' },
  { x: 64, y: 14, color: '#F5B82E' },
  { x: 108, y: 11, color: '#2F9E66' },
  { x: 152, y: 14, color: '#7CC4FA' },
  { x: 196, y: 12, color: '#E5484D' },
  { x: 240, y: 14, color: '#F5B82E' },
  { x: 284, y: 11, color: '#2F9E66' },
  { x: 328, y: 14, color: '#7CC4FA' },
  { x: 368, y: 11, color: '#E5484D' },
];

/**
 * Untaian lampu Natal mini statis (diam rapi di tepi atas layar, pointer-events: none).
 */
export const ChristmasLights: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      data-testid="christmas-lights-overlay"
      className="pointer-events-none absolute top-0 inset-x-0 h-7 z-[53] overflow-hidden select-none"
    >
      <svg viewBox="0 0 390 28" preserveAspectRatio="none" className="w-full h-full">
        {/* Kabel tipis melengkung */}
        <path
          d="M 0,4 Q 44,13 86,8 T 174,10 T 262,10 T 348,8 T 390,4"
          fill="none"
          stroke="rgba(24, 24, 27, 0.16)"
          strokeWidth="1.15"
        />

        {BULBS.map((b, idx) => (
          <g key={idx}>
            {/* Soket kecil menempel di kabel */}
            <rect
              x={b.x - 1.5}
              y={b.y - 4.8}
              width="3"
              height="3"
              rx="0.7"
              fill="rgba(24, 24, 27, 0.45)"
            />
            {/* Glow statis lembut */}
            <circle cx={b.x} cy={b.y} r="5.2" fill={b.color} opacity={0.18} />
            {/* Bohlam mini statis */}
            <ellipse cx={b.x} cy={b.y} rx="2.2" ry="3" fill={b.color} opacity={0.92} />
          </g>
        ))}
      </svg>
    </div>
  );
};
