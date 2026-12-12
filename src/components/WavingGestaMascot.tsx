import React, { useId } from 'react';

interface WavingGestaMascotProps {
  /** Ketika pengguna fokus/mengetik di input nama, mata Gesta melirik lembut sedikit ke bawah */
  isTyping?: boolean;
  className?: string;
}

/**
 * Maskot Gesta melambai berkualitas Lottie (pure GPU CSS keyframes + crisp Retina SVG):
 * - Layer belakang: halo peach hangat bernapas sinkron
 * - Tubuh utama: mesh airbrush internal (#FF8B80 -> #FE9D61 -> #FEBA70) terisolasi dalam <clipPath> tajam
 * - Lengan kiri terangkat (sisi kiri layar): melambai santai dari poros bahu tanpa celah sambungan
 * - Lengan kanan beristirahat: ayunan sekunder lembut sinkron dengan napas tubuh
 * - Mata pil putih: kedipan alami tiap 4.6 detik + lirikan bawah halus saat mengetik
 */
const WavingGestaMascotBase: React.FC<WavingGestaMascotProps> = ({
  isTyping = false,
  className = 'w-52 h-52',
}) => {
  const uid = useId().replace(/:/g, '');

  // Plump matte-clay pear/gumdrop body silhouette (viewBox 12 18 196 196)
  const bodyPath =
    'M 110,43 C 144,43 163,66 167,103 C 171,140 157,171 113,174 C 67,177 51,149 53,112 C 55,70 76,43 110,43 Z';

  // Raised waving arm on viewer's left — base anchored cleanly inside left shoulder (67, 104)
  const leftArmPath =
    'M 76,94 C 66,85 57,72 47,66 C 38,61 30,68 33,79 C 37,93 48,108 61,119 C 70,126 80,118 81,106 C 82,100 80,97 76,94 Z';

  // Resting right arm on viewer's right — base anchored cleanly inside right shoulder (147, 112)
  const rightArmPath =
    'M 152,98 C 165,109 176,127 178,143 C 180,154 170,161 160,156 C 151,151 144,137 142,122 C 141,112 145,101 152,98 Z';

  return (
    <div
      data-testid="waving-gesta-mascot"
      className={`relative inline-flex items-center justify-center select-none gpu-art-layer ${className}`}
    >
      {/* 1. Ambient Warm Peach Halo (Back Layer, gently breathing in sync) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-full gesta-halo-breathe"
        style={{
          background:
            'radial-gradient(circle, rgba(254, 186, 112, 0.36) 0%, rgba(255, 165, 118, 0.16) 44%, rgba(248, 247, 244, 0) 72%)',
        }}
      />

      <svg
        viewBox="12 18 196 196"
        shapeRendering="geometricPrecision"
        className="relative z-10 w-full h-full overflow-visible"
        role="img"
        aria-label="Maskot Gesta oranye melambai menyapa"
      >
        <defs>
          {/* Separate Behind-Layer Soft Warm Drop Glow (outside crisp outer silhouettes) */}
          <filter
            id={`gesta-shadow-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-20"
            y="-20"
            width="260"
            height="260"
          >
            <feGaussianBlur stdDeviation="14" />
          </filter>

          {/* Isolated Internal Airbrush Mesh Blur (strictly inside <clipPath>) */}
          <filter
            id={`gesta-mesh-${uid}`}
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="220"
            height="220"
          >
            <feGaussianBlur stdDeviation="16" />
          </filter>

          {/* Soft 3D Matte-Clay Specular Forehead & Rim Blur (strictly inside <clipPath>) */}
          <filter
            id={`gesta-rim-${uid}`}
            filterUnits="userSpaceOnUse"
            x="20"
            y="24"
            width="180"
            height="176"
          >
            <feGaussianBlur stdDeviation="6.5" />
          </filter>

          {/* Crisp Unblurred ClipPaths for Retina-sharp outer silhouettes */}
          <clipPath id={`clip-gesta-body-${uid}`}>
            <path d={bodyPath} />
          </clipPath>
          <clipPath id={`clip-gesta-larm-${uid}`}>
            <path d={leftArmPath} />
          </clipPath>
          <clipPath id={`clip-gesta-rarm-${uid}`}>
            <path d={rightArmPath} />
          </clipPath>

          {/* Warm arm airbrush gradients blending seamlessly into shoulders */}
          <linearGradient id={`grad-larm-${uid}`} x1="15%" y1="10%" x2="88%" y2="85%">
            <stop offset="0%" stopColor="#FFBC7A" />
            <stop offset="48%" stopColor="#FE9C62" />
            <stop offset="100%" stopColor="#FA886E" />
          </linearGradient>

          <linearGradient id={`grad-rarm-${uid}`} x1="25%" y1="5%" x2="80%" y2="95%">
            <stop offset="0%" stopColor="#FEAD5E" />
            <stop offset="55%" stopColor="#FE974D" />
            <stop offset="100%" stopColor="#FF895A" />
          </linearGradient>
        </defs>

        {/* 2. Whole Body Breathing & Gentle Float Container */}
        <g className="gesta-body-float">
          {/* Soft warm under-glow shadow behind silhouette (never blurs the mascot edges) */}
          <ellipse
            cx="110"
            cy="154"
            rx="56"
            ry="24"
            fill="#F58D5E"
            opacity="0.28"
            filter={`url(#gesta-shadow-${uid})`}
          />

          {/* 3. Raised Left Arm — Natural Slow Greeting Wave (pivot anchored at shoulder 67,104) */}
          <g className="gesta-left-arm-wave">
            <g clipPath={`url(#clip-gesta-larm-${uid})`}>
              <rect x="20" y="50" width="76" height="86" fill={`url(#grad-larm-${uid})`} />
              <g filter={`url(#gesta-mesh-${uid})`}>
                <ellipse cx="44" cy="70" rx="22" ry="16" fill="#FFD194" opacity="0.85" />
                <ellipse cx="56" cy="108" rx="26" ry="20" fill="#FF8474" opacity="0.82" />
              </g>
              {/* Soft matte clay highlight on raised hand tip */}
              <ellipse
                cx="42"
                cy="71"
                rx="9"
                ry="5"
                fill="#FFF4E0"
                opacity="0.45"
                transform="rotate(-24 42 71)"
                filter={`url(#gesta-rim-${uid})`}
              />
            </g>
          </g>

          {/* 4. Resting Right Arm — Subtle Counter-Sway (pivot anchored at shoulder 147,112) */}
          <g className="gesta-right-arm-sway">
            <g clipPath={`url(#clip-gesta-rarm-${uid})`}>
              <rect x="132" y="90" width="56" height="78" fill={`url(#grad-rarm-${uid})`} />
              <g filter={`url(#gesta-mesh-${uid})`}>
                <ellipse cx="164" cy="116" rx="18" ry="20" fill="#FFC576" opacity="0.82" />
                <ellipse cx="158" cy="150" rx="18" ry="16" fill="#FF8463" opacity="0.72" />
              </g>
            </g>
          </g>

          {/* Main Orange Blob Body — Crisp Vector Silhouette + Isolated Multi-Point Airbrush Mesh */}
          <g clipPath={`url(#clip-gesta-body-${uid})`}>
            <rect x="44" y="34" width="134" height="150" fill="#FE9D61" />

            {/* Multi-point blurred color pools strictly inside clipPath */}
            <g filter={`url(#gesta-mesh-${uid})`}>
              {/* Upper-crown sunlit apricot-gold glow */}
              <ellipse cx="108" cy="59" rx="54" ry="38" fill="#FFCB80" />
              {/* Upper-right amber warmth */}
              <ellipse cx="146" cy="86" rx="45" ry="42" fill="#FEBA70" />
              {/* Lower-left coral-rose blush */}
              <ellipse cx="77" cy="147" rx="49" ry="43" fill="#FF7B73" />
              {/* Mid-left shoulder coral transition (seamless with waving left arm) */}
              <ellipse cx="65" cy="112" rx="34" ry="32" fill="#FA8E6F" opacity="0.9" />
              {/* Deep tangerine core */}
              <ellipse cx="122" cy="128" rx="45" ry="39" fill="#FD9448" opacity="0.86" />
              {/* Lower-right warm honey bounce */}
              <ellipse cx="147" cy="149" rx="33" ry="27" fill="#FFB86F" opacity="0.82" />
            </g>

            {/* Soft 3D Matte-Clay White-Peach Specular Highlight on Upper-Left Forehead */}
            <g filter={`url(#gesta-rim-${uid})`} style={{ mixBlendMode: 'screen' }}>
              <ellipse
                cx="95"
                cy="62"
                rx="24"
                ry="11"
                fill="#FFEED6"
                opacity="0.62"
                transform="rotate(-17 95 62)"
              />
              <ellipse
                cx="92"
                cy="60"
                rx="13"
                ry="5.5"
                fill="#FFF8EC"
                opacity="0.55"
                transform="rotate(-17 92 60)"
              />
            </g>

            {/* Subtle diffused warm lower-right rim light inside clipPath */}
            <path
              d="M 88,163 C 115,169 144,159 156,136 C 150,157 129,172 98,171 C 89,170 84,166 88,163 Z"
              fill="#FFD9A8"
              opacity="0.64"
              filter={`url(#gesta-rim-${uid})`}
              style={{ mixBlendMode: 'screen' }}
            />
          </g>

          {/* 5. Two Fuller Crisp White Pill Eyes — Living Blink + Interactive Typing Glance */}
          <g
            data-testid="gesta-eyes-glance"
            data-typing={isTyping ? 'true' : 'false'}
            style={{
              transform: isTyping ? 'translateY(2.5px)' : 'translateY(0px)',
              transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
              filter: 'drop-shadow(0px 3px 3px rgba(210, 82, 42, 0.22))',
            }}
          >
            <g className="gesta-eye-blink">
              <rect
                x="84.5"
                y="83"
                width="17"
                height="29"
                rx="8.5"
                fill="#FFFFFF"
                transform="rotate(2 93 97.5)"
              />
              <rect
                x="118.5"
                y="85"
                width="17"
                height="29"
                rx="8.5"
                fill="#FFFFFF"
                transform="rotate(2 127 99.5)"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};

export const WavingGestaMascot = React.memo(WavingGestaMascotBase);
