import React, { useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BUTTON_SPRING, isReducedMotionPreferred, triggerHaptic } from '../utils/motionTokens';

/**
 * Disabled paper grain overlay: returning null removes feTurbulence raster haze
 * so SVG artwork retains 100% crisp Retina/HD clarity without touching caller screens.
 */
export const WarmPaperGrainOverlay: React.FC = () => null;

interface HeroOnboardingArtProps {
  /** Horizontal eye glance offset during slide swipe */
  glanceX?: number;
  className?: string;
}

/**
 * Screen 1 Artwork (`HeroOnboardingArt`) — Crisp Retina/HD Vector Silhouette + Isolated Inner Airbrush Mesh:
 * - Outer silhouettes use pure unblurred <clipPath> edges (zero micro-feather / zero rasterizing group filters)
 * - Soft 3D airbrush mesh & warm rim-bounce are strictly isolated INSIDE each <clipPath>
 * - Ambient under-glow sits on a separate behind-layer outside the silhouette group
 * - Eyes, cubic-bezier ribbons, and 4-point sparkles render on the topmost layer as pure crisp vectors
 */
const HeroOnboardingArtBase: React.FC<HeroOnboardingArtProps> = ({
  glanceX = 0,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const reduced = isReducedMotionPreferred();
  const [heroHappy, setHeroHappy] = useState(false);
  const [heroPressing, setHeroPressing] = useState(false);
  const happyTimerRef = useRef<number | null>(null);

  const handleHeroTap = () => {
    triggerHaptic('tap');
    setHeroHappy(true);
    if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
    happyTimerRef.current = window.setTimeout(() => setHeroHappy(false), 620);
  };

  // Organic silhouette paths (viewBox 0 0 390 488)
  const heroOrangePath =
    'M -120,-220 L 510,-220 L 510,126 C 466,144 378,164 338,204 C 298,244 252,262 195,262 C 138,262 92,244 52,204 C 12,164 -76,144 -120,126 Z';

  // Asymmetric 5-lobe plump flower/cloud (centered around 0,0 in local space, ~96px wide)
  const pinkCloudLocalPath =
    'M 0,-40 C 17,-47 35,-36 37,-18 C 51,-11 53,10 40,23 C 38,39 19,48 3,42 C -14,49 -34,40 -37,24 C -50,15 -50,-7 -36,-17 C -34,-35 -16,-45 0,-40 Z';

  // Plump 4-lobe clover/cloud (centered around 0,0 in local space, ~94px wide)
  const blueCloudLocalPath =
    'M 0,-45 C 16,-45 25,-33 30,-23 C 43,-18 51,-5 47,10 C 43,23 32,29 24,36 C 17,47 3,52 -10,47 C -23,43 -28,31 -35,24 C -47,16 -51,1 -44,-13 C -39,-24 -27,-28 -20,-36 C -14,-43 -7,-45 0,-45 Z';

  const lookDx = Math.max(-5, Math.min(5, glanceX));

  return (
    <div
      className={`relative w-full select-none overflow-x-clip overflow-y-visible gpu-art-layer ${className}`}
      style={{ aspectRatio: '390 / 476' }}
    >
      {/* Subtle warm radial canvas wash beneath Hero Orange dome */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[72%]"
        style={{
          background:
            'radial-gradient(ellipse 95% 68% at 50% 34%, rgba(247,238,226,0.92) 0%, rgba(247,246,242,0) 76%)',
        }}
      />

      <svg
        viewBox="0 0 390 476"
        preserveAspectRatio="xMidYMin meet"
        shapeRendering="geometricPrecision"
        className="relative z-10 h-full w-full overflow-visible"
        role="img"
        aria-label="Ilustrasi maskot Gestus oranye, awan pink, bola hijau, dan awan biru"
      >
        <defs>
          {/* Layer 1 (Separate Behind-Layer Under-Glow): userSpaceOnUse with ample bounds */}
          <filter
            id={`bleed-hero-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-260"
            y="-320"
            width="910"
            height="720"
          >
            <feGaussianBlur stdDeviation="24" />
          </filter>
          <filter
            id={`bleed-trio-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-130"
            y="-130"
            width="260"
            height="260"
          >
            <feGaussianBlur stdDeviation="19" />
          </filter>

          {/* Layer 2 (Isolated Strictly Inside <clipPath>): Multi-point internal airbrush mesh */}
          <filter
            id={`mesh-hero-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-260"
            y="-260"
            width="910"
            height="660"
          >
            <feGaussianBlur stdDeviation="30" />
          </filter>
          <filter
            id={`mesh-blob-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-140"
            y="-140"
            width="280"
            height="280"
          >
            <feGaussianBlur stdDeviation="20" />
          </filter>

          {/* Layer 2b (Isolated Inside <clipPath>): Soft warm lower rim-bounce */}
          <filter
            id={`rim-hero-${uid}`}
            filterUnits="userSpaceOnUse"
            x="40"
            y="90"
            width="380"
            height="250"
          >
            <feGaussianBlur stdDeviation="12" />
          </filter>
          <filter
            id={`rim-trio-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-100"
            y="-100"
            width="200"
            height="200"
          >
            <feGaussianBlur stdDeviation="12" />
          </filter>

          {/* Pure vector ClipPaths for crisp Retina outer silhouettes */}
          <clipPath id={`clip-hero-orange-${uid}`}>
            <path d={heroOrangePath} />
          </clipPath>
          <clipPath id={`clip-trio-pink-${uid}`}>
            <path d={pinkCloudLocalPath} />
          </clipPath>
          <clipPath id={`clip-trio-green-${uid}`}>
            <circle cx="0" cy="0" r="52" />
          </clipPath>
          <clipPath id={`clip-trio-blue-${uid}`}>
            <path d={blueCloudLocalPath} />
          </clipPath>

          {/* Editorial ribbon & sparkle gradients */}
          <linearGradient id={`rib-pink-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8A4DF" />
            <stop offset="55%" stopColor="#E879D9" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
          <linearGradient id={`rib-mint-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="52%" stopColor="#86EFAC" />
            <stop offset="100%" stopColor="#A3E635" />
          </linearGradient>
          <linearGradient id={`spark-sunset-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FF8B80" />
            <stop offset="55%" stopColor="#FFAD68" />
            <stop offset="100%" stopColor="#FFD166" />
          </linearGradient>
          <linearGradient id={`spark-gold-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FFD166" />
            <stop offset="100%" stopColor="#FFA95C" />
          </linearGradient>
          <linearGradient id={`conf-lime-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="100%" stopColor="#5EEAD4" />
          </linearGradient>
          <linearGradient id={`conf-cyan-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9FF0FC" />
            <stop offset="100%" stopColor="#48BDF3" />
          </linearGradient>
        </defs>

        {/* ============================================================
            1. TOP FULL-BLEED MOLTEN ORANGE BLOB
            ============================================================ */}
        <motion.g
          animate={
            reduced
              ? { scaleX: 1, scaleY: 1, y: 0 }
              : heroPressing
              ? { scaleX: 1.03, scaleY: 0.96, y: 4 }
              : heroHappy
              ? { scaleX: [1.03, 0.98, 1.01, 1], scaleY: [0.96, 1.04, 0.99, 1], y: [4, -3, 1, 0] }
              : { scaleX: 1, scaleY: 1, y: 0 }
          }
          transition={
            heroHappy && !reduced
              ? { type: 'tween', duration: 0.52, ease: 'easeInOut' }
              : BUTTON_SPRING
          }
          style={{ transformOrigin: '195px 0px' }}
          className="cursor-pointer"
          onClick={handleHeroTap}
          onPointerDown={() => setHeroPressing(true)}
          onPointerUp={() => setHeroPressing(false)}
          onPointerLeave={() => setHeroPressing(false)}
          onPointerCancel={() => setHeroPressing(false)}
          aria-label="Maskot Gesta oranye Gestus"
        >
          <g className="art-float-hero">
            {/* Layer 1 (Separate Behind-Layer): Warm colored ambient light bleed */}
            <path
              d={heroOrangePath}
              transform="translate(0, 14) scale(1.03, 1.02)"
              style={{ transformOrigin: '195px 120px' }}
              fill="#FE9D61"
              opacity="0.34"
              filter={`url(#bleed-hero-${uid})`}
            />

            {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
            <g clipPath={`url(#clip-hero-orange-${uid})`}>
              {/* Base vibrant tangerine fill */}
              <rect x="-140" y="-240" width="670" height="530" fill="#FE9D61" />

              {/* Multi-point blurred color pools strictly inside clipPath */}
              <g filter={`url(#mesh-hero-${uid})`}>
                {/* Upper-left coral blush flank */}
                <ellipse cx="78" cy="108" rx="158" ry="132" fill="#FF8B80" />
                {/* Top-left soft peach transition */}
                <ellipse cx="144" cy="24" rx="165" ry="118" fill="#FEA187" />
                {/* Upper-right warm amber-gold light */}
                <ellipse cx="332" cy="82" rx="156" ry="138" fill="#FEBA70" />
                {/* Far-right sunlit honey highlight pool */}
                <ellipse cx="382" cy="148" rx="110" ry="108" fill="#FFCD9E" opacity="0.88" />
                {/* Deep center tangerine warmth */}
                <ellipse cx="188" cy="176" rx="115" ry="86" fill="#FE994F" opacity="0.82" />
              </g>

              {/* Soft diffused warm lower-right rim-bounce inside clipPath */}
              <path
                d="M 116,226 C 160,250 226,252 276,222 C 304,204 328,176 346,158 C 322,196 290,236 234,252 C 186,264 140,252 116,226 Z"
                fill="#FFCD9E"
                opacity="0.72"
                filter={`url(#rim-hero-${uid})`}
                style={{ mixBlendMode: 'screen' }}
              />
            </g>

            {/* Layer 3 (Topmost Pure Vector Eyes): Crisp tinted CSS drop-shadow, zero SVG blur */}
            <g
              transform={`translate(${lookDx}, 0)`}
              style={{ filter: 'drop-shadow(0px 3px 2.5px rgba(210, 82, 42, 0.24))' }}
            >
              {heroPressing || heroHappy ? (
                <g stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" fill="none">
                  <path d="M 141,158 Q 156,133 171,158" />
                  <path d="M 219,158 Q 234,133 249,158" />
                </g>
              ) : (
                <g
                  className="art-blink-slow"
                  style={{ transformOrigin: '195px 146px' }}
                >
                  <rect x="142" y="114" width="30" height="63" rx="15" fill="#FFFFFF" />
                  <rect x="218" y="114" width="30" height="63" rx="15" fill="#FFFFFF" />
                </g>
              )}
            </g>
          </g>
        </motion.g>

        {/* ============================================================
            2. BOTTOM TRIO OF BLOBS (+15% enlarged: Pink Left, Green Center, Blue Right)
            ============================================================ */}
        <g data-testid="slide1-trio-row">
        {/* 2A. LEFT — Pink 5-Lobe Cloud Blob (tilted -8deg, ZERO blush marks) */}
        <g transform="translate(76, 392) scale(1.15)">
          <g className="art-float-pink">
            <g transform="rotate(-8)">
              {/* Layer 1 (Separate Behind-Layer): Soft magenta ambient bleed */}
              <path
                d={pinkCloudLocalPath}
                transform="translate(0, 6) scale(1.06)"
                fill="#F47AD4"
                opacity="0.38"
                filter={`url(#bleed-trio-${uid})`}
              />
              {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
              <g clipPath={`url(#clip-trio-pink-${uid})`}>
                <rect x="-64" y="-64" width="128" height="128" fill="#F47AD4" />
                <g filter={`url(#mesh-blob-${uid})`}>
                  <ellipse cx="-16" cy="-24" rx="44" ry="36" fill="#F8A4DF" />
                  <ellipse cx="22" cy="-14" rx="40" ry="34" fill="#F89EE0" />
                  <ellipse cx="18" cy="24" rx="44" ry="38" fill="#F190E3" />
                  <ellipse cx="-22" cy="18" rx="40" ry="34" fill="#EC6FD0" />
                </g>
                <ellipse
                  cx="14"
                  cy="28"
                  rx="32"
                  ry="16"
                  fill="#FFD1F2"
                  opacity="0.52"
                  filter={`url(#rim-trio-${uid})`}
                  style={{ mixBlendMode: 'screen' }}
                />
              </g>
              {/* Layer 3 (Topmost Pure Vector Eyes): Crisp tinted CSS drop-shadow */}
              <g
                transform="rotate(-2)"
                style={{ filter: 'drop-shadow(0px 2px 1.8px rgba(190, 45, 145, 0.28))' }}
              >
                <g className="art-blink-pink" style={{ transformOrigin: '0px 4px' }}>
                  <rect x="-15" y="-9" width="11.5" height="24" rx="5.75" fill="#FFFFFF" />
                  <rect x="4" y="-9" width="11.5" height="24" rx="5.75" fill="#FFFFFF" />
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* 2B. CENTER — Larger, Lower Lime-Green Sphere (lower-weighted eyes tilted -5deg) */}
        <g transform="translate(195, 404) scale(1.15)">
          <g className="art-float-green">
            {/* Layer 1 (Separate Behind-Layer): Lush emerald-lime ambient bleed */}
            <circle
              cx="0"
              cy="7"
              r="55"
              fill="#79E170"
              opacity="0.38"
              filter={`url(#bleed-trio-${uid})`}
            />
            {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
            <g clipPath={`url(#clip-trio-green-${uid})`}>
              <rect x="-64" y="-64" width="128" height="128" fill="#79E170" />
              <g filter={`url(#mesh-blob-${uid})`}>
                <ellipse cx="-8" cy="-28" rx="46" ry="38" fill="#3DD68C" />
                <ellipse cx="-26" cy="4" rx="42" ry="42" fill="#50DB78" />
                <ellipse cx="26" cy="24" rx="48" ry="44" fill="#D8E25B" />
                <ellipse cx="28" cy="-16" rx="38" ry="34" fill="#9EE665" />
              </g>
              <ellipse
                cx="18"
                cy="34"
                rx="36"
                ry="18"
                fill="#F3F79B"
                opacity="0.56"
                filter={`url(#rim-trio-${uid})`}
                style={{ mixBlendMode: 'screen' }}
              />
            </g>
            {/* Layer 3 (Topmost Pure Vector Eyes): Crisp tinted CSS drop-shadow */}
            <g
              transform="translate(2, 9) rotate(-5)"
              style={{ filter: 'drop-shadow(0px 2px 1.8px rgba(41, 135, 68, 0.24))' }}
            >
              <g className="art-blink-green" style={{ transformOrigin: '0px 0px' }}>
                <rect x="-15" y="-12" width="11.5" height="24" rx="5.75" fill="#FFFFFF" />
                <rect x="4" y="-12" width="11.5" height="24" rx="5.75" fill="#FFFFFF" />
              </g>
            </g>
          </g>
        </g>

        {/* 2C. RIGHT — Blue 4-Lobe Cloud Blob (tilted +10deg) */}
        <g transform="translate(314, 392) scale(1.15)">
          <g className="art-float-blue">
            <g transform="rotate(10)">
              {/* Layer 1 (Separate Behind-Layer): Luminous azure ambient bleed */}
              <path
                d={blueCloudLocalPath}
                transform="translate(0, 6) scale(1.06)"
                fill="#5CC2FC"
                opacity="0.38"
                filter={`url(#bleed-trio-${uid})`}
              />
              {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
              <g clipPath={`url(#clip-trio-blue-${uid})`}>
                <rect x="-64" y="-64" width="128" height="128" fill="#6DC9FC" />
                <g filter={`url(#mesh-blob-${uid})`}>
                  <ellipse cx="-24" cy="-18" rx="44" ry="38" fill="#9FF0FC" />
                  <ellipse cx="4" cy="-24" rx="38" ry="34" fill="#82DCFD" />
                  <ellipse cx="22" cy="22" rx="46" ry="40" fill="#3FAEFA" />
                  <ellipse cx="-12" cy="28" rx="38" ry="32" fill="#52BAFA" />
                </g>
                <ellipse
                  cx="-18"
                  cy="-14"
                  rx="28"
                  ry="20"
                  fill="#D4FAFF"
                  opacity="0.48"
                  filter={`url(#rim-trio-${uid})`}
                  style={{ mixBlendMode: 'screen' }}
                />
              </g>
              {/* Layer 3 (Topmost Pure Vector Eyes): Crisp tinted CSS drop-shadow */}
              <g style={{ filter: 'drop-shadow(0px 2px 1.8px rgba(24, 104, 200, 0.26))' }}>
                <g className="art-blink-blue" style={{ transformOrigin: '0px 2px' }}>
                  <rect x="-15" y="-10" width="11.5" height="23.5" rx="5.75" fill="#FFFFFF" />
                  <rect x="4" y="-10" width="11.5" height="23.5" rx="5.75" fill="#FFFFFF" />
                </g>
              </g>
            </g>
          </g>
        </g>
        </g>

        {/* ============================================================
            3. PURE VECTOR CONFETTI, RIBBONS & 4-POINT SPARKLES (ZERO BLUR)
            ============================================================ */}
        <g aria-hidden="true">
          {/* Left smooth wavy tapered S-curve ribbon (pure vector path, zero blur) */}
          <g className="art-float-ribbon-a">
            <path
              d="M 48,292 C 55,286 64,295 66,304 C 68,313 77,312 83,305 C 89,298 99,302 100,312 C 101,318 106,322 112,320 C 115,319 116,323 113,326 C 103,332 94,324 92,315 C 90,308 85,309 80,315 C 73,323 61,319 59,308 C 57,300 52,296 47,298 C 44,299 44,294 48,292 Z"
              fill={`url(#rib-pink-${uid})`}
            />
          </g>

          {/* Right smooth wavy tapered S-curve ribbon (pure vector path, zero blur) */}
          <g className="art-float-ribbon-b">
            <path
              d="M 299,322 C 296,315 301,306 310,306 C 318,306 320,298 317,290 C 314,282 322,273 332,276 C 338,278 344,274 346,269 C 348,266 352,268 350,273 C 346,282 337,285 329,283 C 323,281 322,286 324,292 C 328,302 322,313 311,313 C 306,313 304,317 305,321 C 306,325 301,326 299,322 Z"
              fill={`url(#rib-mint-${uid})`}
            />
          </g>

          {/* Concave 4-point sunset gradient sparkles (pure vector paths) */}
          <path
            d="M 256,307 C 258,318 261,321 272,323 C 261,325 258,328 256,339 C 254,328 251,325 240,323 C 251,321 254,318 256,307 Z"
            fill={`url(#spark-sunset-${uid})`}
            className="art-twinkle-a"
          />
          <path
            d="M 352,323 C 353.3,329.5 355.5,331.7 362,333 C 355.5,334.3 353.3,336.5 352,343 C 350.7,336.5 348.5,334.3 342,333 C 348.5,331.7 350.7,329.5 352,323 Z"
            fill={`url(#spark-gold-${uid})`}
            className="art-twinkle-b"
          />
          <path
            d="M 42,315 C 43,319.5 44.5,321 49,322 C 44.5,323 43,324.5 42,329 C 41,324.5 39.5,323 35,322 C 39.5,321 41,319.5 42,315 Z"
            fill={`url(#spark-gold-${uid})`}
            className="art-twinkle-b"
          />
          <path
            d="M 262,448 C 263,451.5 264.5,453 268,454 C 264.5,455 263,456.5 262,460 C 261,456.5 259.5,455 256,454 C 259.5,453 261,451.5 262,448 Z"
            fill={`url(#spark-sunset-${uid})`}
            className="art-twinkle-a"
          />

          {/* Tiny tilted pastel confetti pieces */}
          <path
            d="M 134,313 C 138,310 144,314 148,320 C 150,323 146,327 142,325 C 137,322 132,317 134,313 Z"
            fill={`url(#conf-lime-${uid})`}
            className="art-float-ribbon-b"
          />
          <rect
            x="212"
            y="309"
            width="7.5"
            height="7.5"
            rx="2"
            transform="rotate(28 216 313)"
            fill="#DCA4F8"
            className="art-float-ribbon-a"
          />
          <path
            d="M 114,456 C 118,453 123,448 125,444 C 127,441 132,444 130,449 C 127,455 121,460 117,461 C 113,462 111,458 114,456 Z"
            fill={`url(#conf-cyan-${uid})`}
            className="art-float-ribbon-a"
          />
        </g>
      </svg>
    </div>
  );
};

export const HeroOnboardingArt = React.memo(HeroOnboardingArtBase);

interface PreparingClusterArtProps {
  glanceX?: number;
  className?: string;
}

/**
 * Screen 3 Artwork (`PreparingClusterArt`) — Tight Overlapping Organic 5-Mascot Cluster (Retina/HD Vector Clarity):
 * - Zero outer-silhouette filters (contact shadows & ambient halos live on separate behind-layers)
 * - Soft 3D airbrush meshes strictly isolated inside pure <clipPath> vector boundaries
 * - Eyes, 3-tuft lime face, bunny expression, ribbons, and 4-point sparkles rendered crisp on top
 */
const PreparingClusterArtBase: React.FC<PreparingClusterArtProps> = ({
  glanceX = 0,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const reduced = isReducedMotionPreferred();
  const [bunnyLaugh, setBunnyLaugh] = useState(false);
  const laughTimerRef = useRef<number | null>(null);

  const handleBunnyTap = () => {
    triggerHaptic('tap');
    setBunnyLaugh(true);
    if (laughTimerRef.current) window.clearTimeout(laughTimerRef.current);
    laughTimerRef.current = window.setTimeout(() => setBunnyLaugh(false), 620);
  };

  // Organic kidney/bean silhouette (wider at right/upper-right, gently indented at upper-left)
  const orangeBeanPath =
    'M 152,85 C 176,84 192,69 214,72 C 242,76 258,101 254,132 C 250,164 218,192 180,192 C 141,192 117,166 121,132 C 124,104 132,86 152,85 Z';

  // Local silhouettes for Pink 5-lobe & Blue 4-lobe
  const pinkCloudLocalPath =
    'M 0,-36 C 15,-43 32,-33 34,-16 C 47,-10 49,9 37,21 C 35,36 17,44 3,39 C -13,45 -31,37 -34,22 C -46,14 -46,-6 -33,-16 C -31,-32 -15,-41 0,-36 Z';

  const blueCloudLocalPath =
    'M 0,-42 C 15,-42 23,-31 28,-21 C 40,-17 47,-5 43,9 C 40,21 30,27 22,33 C 16,44 3,48 -9,44 C -21,40 -26,29 -32,22 C -44,15 -47,1 -41,-12 C -36,-22 -25,-26 -19,-33 C -13,-40 -6,-42 0,-42 Z';

  // Plush rounded white 3-tuft flame/sprout face inside the lime sphere (zero jagged spikes)
  const limeFaceLocalPath =
    'M -19,-14 C -15,-17 -11,-8 -8,-10 C -5,-12 -4,-23 2,-22 C 7,-21 8,-10 11,-11 C 14,-12 17,-18 22,-14 C 28,-7 28,12 19,21 C 10,29 -10,29 -19,21 C -27,13 -27,-8 -19,-14 Z';

  // Sculpted chubby floating blue bunny unified silhouette (plump ears angled upper-left + stubby arms + playful mid-air hopping feet)
  const bunnyUnifiedPath = [
    'M -10,-27',
    // Back (left) plump rounded ear angled further left (~-40deg)
    'C -22,-37 -37,-49 -45,-55 C -53,-61 -61,-49 -53,-40 C -45,-31 -32,-20 -23,-13',
    // Chubby left flank curving smoothly to playful stubby left foot
    'C -33,-2 -32,16 -20,27 C -24,32 -26,37 -22,40 C -18,43 -12,38 -9,33',
    // Round belly bottom to mid-air hopping right foot
    'C -3,35 4,35 10,32 C 13,40 16,47 22,47 C 27,47 28,39 24,30 C 23,28 23,26 24,24',
    // Cute stubby rounded right arm waving joyfully
    'C 32,21 38,16 40,10 C 42,5 37,1 32,4 C 30,5 29,6 28,6',
    // Upper-right plump head curve
    'C 31,-7 24,-22 10,-28',
    // Front (right) plump rounded ear angled upper-left (~-28deg)
    'C 1,-39 -12,-54 -20,-61 C -28,-68 -39,-57 -31,-48 C -24,-40 -16,-33 -10,-27 Z',
  ].join(' ');

  const lookDx = Math.max(-4, Math.min(4, glanceX));

  return (
    <div
      className={`relative mx-auto w-full max-w-[356px] select-none gpu-art-layer ${className}`}
      style={{ aspectRatio: '360 / 264' }}
    >
      <svg
        viewBox="0 0 360 264"
        shapeRendering="geometricPrecision"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="Kolase lima maskot Gestus bersiap memulai pelajaran"
      >
        <defs>
          {/* Layer 1 (Separate Behind-Layer Under-Glows & Contact Shadows): userSpaceOnUse */}
          <filter
            id={`c-bleed-orange-${uid}`}
            filterUnits="userSpaceOnUse"
            x="30"
            y="-10"
            width="310"
            height="290"
          >
            <feGaussianBlur stdDeviation="20" />
          </filter>
          <filter
            id={`c-bleed-local-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-130"
            y="-140"
            width="260"
            height="270"
          >
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter
            id={`c-contact-local-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-100"
            y="-100"
            width="200"
            height="200"
          >
            <feGaussianBlur stdDeviation="7.5" />
          </filter>

          {/* Layer 2 (Isolated Strictly Inside <clipPath>): Multi-point internal airbrush meshes */}
          <filter
            id={`c-mesh-orange-${uid}`}
            filterUnits="userSpaceOnUse"
            x="20"
            y="-20"
            width="330"
            height="310"
          >
            <feGaussianBlur stdDeviation="24" />
          </filter>
          <filter
            id={`c-mesh-local-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-140"
            y="-150"
            width="280"
            height="290"
          >
            <feGaussianBlur stdDeviation="18" />
          </filter>

          {/* Layer 2b (Isolated Inside <clipPath>): Soft warm rim-bounce */}
          <filter
            id={`c-rim-orange-${uid}`}
            filterUnits="userSpaceOnUse"
            x="110"
            y="110"
            width="184"
            height="132"
          >
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <filter
            id={`c-rim-local-${uid}`}
            filterUnits="userSpaceOnUse"
            x="-100"
            y="-100"
            width="200"
            height="200"
          >
            <feGaussianBlur stdDeviation="10" />
          </filter>

          {/* Pure vector ClipPaths for crisp Retina outer silhouettes */}
          <clipPath id={`clip-c-orange-${uid}`}>
            <path d={orangeBeanPath} />
          </clipPath>
          <clipPath id={`clip-c-lime-${uid}`}>
            <circle cx="0" cy="0" r="44" />
          </clipPath>
          <clipPath id={`clip-c-pink-${uid}`}>
            <path d={pinkCloudLocalPath} />
          </clipPath>
          <clipPath id={`clip-c-blue-${uid}`}>
            <path d={blueCloudLocalPath} />
          </clipPath>
          <clipPath id={`clip-c-bunny-${uid}`}>
            <path d={bunnyUnifiedPath} />
          </clipPath>
          <clipPath id={`clip-bunny-mouth-${uid}`}>
            <path d="M -8,4 L 10,4 A 9,9.5 0 0 1 -8,4 Z" />
          </clipPath>

          {/* Gradient definitions */}
          <linearGradient id={`c-rib-pink-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8A4DF" />
            <stop offset="55%" stopColor="#E879D9" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
          <linearGradient id={`c-rib-mint-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="52%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#A3E635" />
          </linearGradient>
          <linearGradient id={`c-spark-sunset-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FF8B80" />
            <stop offset="55%" stopColor="#FFAD68" />
            <stop offset="100%" stopColor="#FFD166" />
          </linearGradient>
          <linearGradient id={`c-spark-gold-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FFD166" />
            <stop offset="100%" stopColor="#FFA95C" />
          </linearGradient>
          <linearGradient id={`c-lime-eye-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#44C864" />
            <stop offset="100%" stopColor="#86E25B" />
          </linearGradient>
        </defs>

        {/* ============================================================
            DECORATIVE PURE VECTOR RIBBONS, SPARKLES & CONFETTI (ZERO BLUR)
            ============================================================ */}
        <g aria-hidden="true">
          {/* Left smooth S-curve pink-violet ribbon (pure vector path) */}
          <g className="art-float-ribbon-a">
            <path
              d="M 22,82 C 29,77 37,85 38,94 C 39,102 47,102 52,95 C 58,88 67,92 68,101 C 69,106 73,109 78,107 C 81,106 82,110 78,113 C 70,118 62,111 61,103 C 59,97 55,98 50,104 C 44,111 33,107 31,97 C 30,90 25,87 21,88 C 18,89 18,84 22,82 Z"
              fill={`url(#c-rib-pink-${uid})`}
            />
          </g>

          {/* Top-right smooth S-curve teal-lime ribbon (pure vector path) */}
          <g className="art-float-ribbon-b">
            <path
              d="M 254,84 C 251,77 256,69 265,69 C 272,69 274,62 271,54 C 268,46 276,38 286,41 C 292,43 297,39 299,34 C 301,31 305,33 303,38 C 299,46 291,49 283,47 C 277,45 276,50 278,56 C 282,65 276,75 266,76 C 261,76 259,80 260,84 C 261,87 256,88 254,84 Z"
              fill={`url(#c-rib-mint-${uid})`}
            />
          </g>

          {/* Sunset & gold concave 4-point sparkles (pure vector paths) */}
          <path
            d="M 226,30 C 228,41 231,44 242,46 C 231,48 228,51 226,62 C 224,51 221,48 210,46 C 221,44 224,41 226,30 Z"
            fill={`url(#c-spark-sunset-${uid})`}
            className="art-twinkle-a"
          />
          <path
            d="M 62,38 C 63.2,44 65,45.8 71,47 C 65,48.2 63.2,50 62,56 C 60.8,50 59,48.2 53,47 C 59,45.8 60.8,44 62,38 Z"
            fill={`url(#c-spark-gold-${uid})`}
            className="art-twinkle-b"
          />
          <path
            d="M 304,196 C 305.4,203 307.6,205.2 314.5,206.5 C 307.6,207.8 305.4,210 304,217 C 302.6,210 300.4,207.8 293.5,206.5 C 300.4,205.2 302.6,203 304,196 Z"
            fill={`url(#c-spark-gold-${uid})`}
            className="art-twinkle-a"
          />

          {/* Tiny floating pastel confetti bits */}
          <rect
            x="151"
            y="24"
            width="11"
            height="5.5"
            rx="2.75"
            transform="rotate(36 156 27)"
            fill="#6DC9FC"
            className="art-float-ribbon-b"
          />
          <rect
            x="184"
            y="53"
            width="6.5"
            height="6.5"
            rx="1.8"
            transform="rotate(24 187 56)"
            fill="#DCA4F8"
            className="art-float-ribbon-a"
          />
          <rect
            x="254"
            y="22"
            width="6.5"
            height="6.5"
            rx="1.8"
            transform="rotate(16 257 25)"
            fill="#FFD166"
            className="art-float-ribbon-b"
          />
          <rect
            x="320"
            y="74"
            width="10"
            height="5"
            rx="2.5"
            transform="rotate(-38 325 76)"
            fill="#FE9D61"
            className="art-float-ribbon-a"
          />
          <rect
            x="150"
            y="214"
            width="11"
            height="5.5"
            rx="2.75"
            transform="rotate(-36 155 217)"
            fill="#F47AD4"
            className="art-float-ribbon-b"
          />
          <rect
            x="30"
            y="196"
            width="9"
            height="4.8"
            rx="2.4"
            transform="rotate(-32 34 198)"
            fill="#FE9D61"
            className="art-float-ribbon-a"
          />
          <rect
            x="326"
            y="192"
            width="8.5"
            height="4.8"
            rx="2.4"
            transform="rotate(38 330 194)"
            fill="#56D892"
            className="art-float-ribbon-b"
          />
        </g>

        {/* ============================================================
            Z-1 (BACK-CENTER): ORANGE KIDNEY / BEAN BLOB
            ============================================================ */}
        <g className="art-float-orange-c">
          {/* Layer 1 (Separate Behind-Layer): Warm tangerine ambient bleed */}
          <path
            d={orangeBeanPath}
            transform="translate(0, 7) scale(1.04)"
            style={{ transformOrigin: '188px 134px' }}
            fill="#FE9D61"
            opacity="0.34"
            filter={`url(#c-bleed-orange-${uid})`}
          />
          {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
          <g clipPath={`url(#clip-c-orange-${uid})`}>
            <rect x="108" y="56" width="162" height="154" fill="#FE991F" />
            <g filter={`url(#c-mesh-orange-${uid})`}>
              {/* Upper-right warm coral-peach blush */}
              <ellipse cx="212" cy="82" rx="60" ry="44" fill="#FC8768" />
              {/* Upper-left coral blush */}
              <ellipse cx="144" cy="96" rx="50" ry="42" fill="#FF8B80" />
              {/* Core vibrant tangerine */}
              <ellipse cx="176" cy="134" rx="58" ry="48" fill="#FE9D61" />
              {/* Bottom-left & lower-right sunlit amber-gold */}
              <ellipse cx="222" cy="166" rx="58" ry="48" fill="#FECA7C" />
              <ellipse cx="146" cy="176" rx="50" ry="40" fill="#FEBA70" />
            </g>
            {/* Soft warm lower rim bounce inside clipPath */}
            <ellipse
              cx="202"
              cy="176"
              rx="46"
              ry="18"
              fill="#FFE1B8"
              opacity="0.56"
              filter={`url(#c-rim-orange-${uid})`}
              style={{ mixBlendMode: 'screen' }}
            />
          </g>
          {/* Layer 3 (Topmost Pure Vector Dot Eyes): Crisp tinted CSS drop-shadow */}
          <g
            transform={`translate(${lookDx * 0.7}, 0)`}
            style={{ filter: 'drop-shadow(0px 1.5px 1.5px rgba(204, 90, 30, 0.26))' }}
          >
            <g className="art-blink-orange-c" style={{ transformOrigin: '181px 134px' }}>
              <circle cx="171" cy="134" r="4.6" fill="#FFFFFF" />
              <circle cx="192" cy="134" r="4.6" fill="#FFFFFF" />
            </g>
          </g>
        </g>

        {/* ============================================================
            Z-2 (FAR-RIGHT): PINK 5-LOBE CLOUD BLOB (tilted +8deg, ZERO blush)
            ============================================================ */}
        <g transform="translate(296, 134)">
          <g className="art-float-pink">
            <g transform="rotate(8)">
              {/* Layer 1 (Separate Behind-Layer): Soft magenta ambient bleed */}
              <path
                d={pinkCloudLocalPath}
                transform="translate(0, 6) scale(1.06)"
                fill="#F47AD4"
                opacity="0.38"
                filter={`url(#c-bleed-local-${uid})`}
              />
              {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
              <g clipPath={`url(#clip-c-pink-${uid})`}>
                <rect x="-56" y="-56" width="112" height="112" fill="#F47AD4" />
                <g filter={`url(#c-mesh-local-${uid})`}>
                  <ellipse cx="-14" cy="-22" rx="38" ry="32" fill="#F8A4DF" />
                  <ellipse cx="20" cy="-12" rx="36" ry="30" fill="#F89EE0" />
                  <ellipse cx="16" cy="22" rx="38" ry="34" fill="#F190E3" />
                  <ellipse cx="-18" cy="18" rx="36" ry="30" fill="#EC6FD0" />
                </g>
                <ellipse
                  cx="12"
                  cy="24"
                  rx="28"
                  ry="14"
                  fill="#FFD1F2"
                  opacity="0.5"
                  filter={`url(#c-rim-local-${uid})`}
                  style={{ mixBlendMode: 'screen' }}
                />
              </g>
              {/* Layer 3 (Topmost Pure Vector Eyes): Crisp tinted CSS drop-shadow */}
              <g style={{ filter: 'drop-shadow(0px 2px 1.6px rgba(190, 45, 145, 0.28))' }}>
                <g className="art-blink-pink" style={{ transformOrigin: '0px 2px' }}>
                  <rect x="-14" y="-9.5" width="10.5" height="22" rx="5.25" fill="#FFFFFF" />
                  <rect x="4" y="-9.5" width="10.5" height="22" rx="5.25" fill="#FFFFFF" />
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* ============================================================
            Z-2 (TOP-LEFT, OVERLAPPING ORANGE BEAN): LIME CIRCLE MASCOT
            ============================================================ */}
        <g transform="translate(116, 82)">
          <g className="art-float-green">
            {/* Layer 1a (Separate Behind-Layer): Soft emerald-lime ambient halo */}
            <circle
              cx="0"
              cy="4"
              r="49"
              fill="#61DD73"
              opacity="0.42"
              filter={`url(#c-bleed-local-${uid})`}
            />
            {/* Layer 1b (Separate Behind-Layer): Physical contact shadow onto Orange Bean */}
            <circle
              cx="4"
              cy="7"
              r="43"
              fill="#46A844"
              opacity="0.28"
              filter={`url(#c-contact-local-${uid})`}
            />
            {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
            <g clipPath={`url(#clip-c-lime-${uid})`}>
              <rect x="-56" y="-56" width="112" height="112" fill="#61DD73" />
              <g filter={`url(#c-mesh-local-${uid})`}>
                <ellipse cx="-16" cy="-22" rx="40" ry="36" fill="#3DD68C" />
                <ellipse cx="18" cy="-16" rx="36" ry="32" fill="#79E170" />
                <ellipse cx="20" cy="24" rx="44" ry="38" fill="#DFDD58" />
                <ellipse cx="-18" cy="24" rx="36" ry="32" fill="#9EE665" />
              </g>
              <ellipse
                cx="14"
                cy="28"
                rx="30"
                ry="15"
                fill="#F5F8A4"
                opacity="0.54"
                filter={`url(#c-rim-local-${uid})`}
                style={{ mixBlendMode: 'screen' }}
              />
            </g>

            {/* Layer 3 (Topmost Pure Vector Face & Eyes): Crisp tinted CSS drop-shadow */}
            <g
              transform="rotate(-10)"
              style={{ filter: 'drop-shadow(0px 1.8px 1.8px rgba(47, 158, 76, 0.2))' }}
            >
              <path d={limeFaceLocalPath} fill="#FFFFFF" />
              <g className="art-blink-green" style={{ transformOrigin: '3px 7px' }}>
                <rect x="-6.5" y="-1" width="7.2" height="16" rx="3.6" fill={`url(#c-lime-eye-${uid})`} />
                <rect x="6.5" y="-1" width="7.2" height="16" rx="3.6" fill={`url(#c-lime-eye-${uid})`} />
                <circle cx="-3.6" cy="3.2" r="1.4" fill="#FFFFFF" opacity="0.55" />
                <circle cx="9.4" cy="3.2" r="1.4" fill="#FFFFFF" opacity="0.55" />
              </g>
            </g>
          </g>
        </g>

        {/* ============================================================
            Z-3 (BOTTOM-RIGHT, OVERLAPPING ORANGE BEAN): BLUE 4-LOBE CLOUD
            ============================================================ */}
        <g transform="translate(224, 194)">
          <g className="art-float-blue">
            <g transform="rotate(8)">
              {/* Layer 1a (Separate Behind-Layer): Cerulean ambient bleed */}
              <path
                d={blueCloudLocalPath}
                transform="translate(0, 6) scale(1.06)"
                fill="#5CC2FC"
                opacity="0.38"
                filter={`url(#c-bleed-local-${uid})`}
              />
              {/* Layer 1b (Separate Behind-Layer): Physical contact shadow onto Orange Bean */}
              <path
                d={blueCloudLocalPath}
                transform="translate(-3, 6)"
                fill="#1E79D8"
                opacity="0.24"
                filter={`url(#c-contact-local-${uid})`}
              />
              {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
              <g clipPath={`url(#clip-c-blue-${uid})`}>
                <rect x="-56" y="-56" width="112" height="112" fill="#6DC9FC" />
                <g filter={`url(#c-mesh-local-${uid})`}>
                  <ellipse cx="-22" cy="-16" rx="40" ry="36" fill="#9AEEFA" />
                  <ellipse cx="4" cy="-22" rx="36" ry="32" fill="#82DCFD" />
                  <ellipse cx="20" cy="22" rx="42" ry="38" fill="#3FAEFA" />
                  <ellipse cx="-10" cy="24" rx="36" ry="30" fill="#44B3FB" />
                </g>
                <ellipse
                  cx="-16"
                  cy="-12"
                  rx="26"
                  ry="18"
                  fill="#D4FAFF"
                  opacity="0.5"
                  filter={`url(#c-rim-local-${uid})`}
                  style={{ mixBlendMode: 'screen' }}
                />
              </g>
              {/* Layer 3 (Topmost Pure Vector Eyes): Crisp tinted CSS drop-shadow */}
              <g style={{ filter: 'drop-shadow(0px 2px 1.6px rgba(24, 104, 200, 0.26))' }}>
                <g className="art-blink-blue" style={{ transformOrigin: '0px 2px' }}>
                  <rect x="-14" y="-9.5" width="10.8" height="22" rx="5.4" fill="#FFFFFF" />
                  <rect x="4" y="-9.5" width="10.8" height="22" rx="5.4" fill="#FFFFFF" />
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* ============================================================
            Z-3 (BOTTOM-LEFT): LUMINOUS JUMPING BLUE BUNNY (ZERO FLOOR OVAL!)
            ============================================================ */}
        <g transform="translate(86, 186)">
          <motion.g
            animate={
              bunnyLaugh && !reduced
                ? { y: [0, -14, -3, 0], scale: [1, 1.08, 0.96, 1], rotate: [0, -6, 6, 0] }
                : { y: 0, scale: 1, rotate: 0 }
            }
            transition={
              bunnyLaugh && !reduced
                ? { type: 'tween', duration: 0.54, ease: 'easeInOut' }
                : BUTTON_SPRING
            }
            onClick={handleBunnyTap}
            className="cursor-pointer"
            aria-label="Maskot kelinci biru melambai"
          >
            <g className="art-float-bunny">
              {/* Layer 1 (Separate Behind-Layer): Luminous cyan-cobalt ambient bleed (NO gray floor shadow!) */}
              <path
                d={bunnyUnifiedPath}
                transform="translate(0, 6) scale(1.06)"
                fill="#48BDF3"
                opacity="0.36"
                filter={`url(#c-bleed-local-${uid})`}
              />

              {/* Layer 2 (Crisp Unfiltered ClipPath Silhouette + Isolated Inner Airbrush Mesh) */}
              <g clipPath={`url(#clip-c-bunny-${uid})`}>
                {/* Base royal-sky fill */}
                <rect x="-74" y="-80" width="132" height="148" fill="#2F8BFF" />
                <g filter={`url(#c-mesh-local-${uid})`}>
                  {/* Glowing ice-cyan left belly & lower-left ear edge */}
                  <ellipse cx="-24" cy="6" rx="40" ry="38" fill="#64E7FA" />
                  <ellipse cx="-26" cy="-40" rx="30" ry="26" fill="#5CE0F8" />
                  <ellipse cx="-2" cy="24" rx="34" ry="30" fill="#48BDF3" />
                  {/* Deep electric royal-blue right flank & ear tips */}
                  <ellipse cx="24" cy="4" rx="36" ry="38" fill="#2575FC" />
                  <ellipse cx="-48" cy="-54" rx="22" ry="22" fill="#1A5CE6" />
                  <ellipse cx="26" cy="28" rx="30" ry="30" fill="#1A5CE6" />
                  {/* Luminous cyan tip on hopping right foot */}
                  <ellipse cx="22" cy="44" rx="15" ry="14" fill="#64E7FA" />
                </g>
                {/* Soft luminous cyan inner rim along left belly (NO glossy oval!) */}
                <ellipse
                  cx="-22"
                  cy="6"
                  rx="18"
                  ry="24"
                  fill="#B8F8FF"
                  opacity="0.46"
                  filter={`url(#c-rim-local-${uid})`}
                  style={{ mixBlendMode: 'screen' }}
                />
              </g>

              {/* Layer 3 (Topmost Pure Vector Expression): Crisp dark-navy ^ ^ eyes & smile */}
              <g transform="translate(10, -4) rotate(-14)">
                <path
                  d="M -11,-2.5 Q -7.5,-7.5 -4,-2.5"
                  stroke="#15223E"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 4,-2.5 Q 7.5,-7.5 11,-2.5"
                  stroke="#15223E"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <g
                  className={bunnyLaugh ? 'anim-bunny-laugh-burst' : 'anim-bunny-laugh'}
                  style={{ transformOrigin: '1px 8px' }}
                >
                  <path d="M -8,4 L 10,4 A 9,9.5 0 0 1 -8,4 Z" fill="#15223E" />
                  <g clipPath={`url(#clip-bunny-mouth-${uid})`}>
                    <rect x="-8" y="3.5" width="18" height="2.2" rx="1" fill="#FFFFFF" />
                    <ellipse cx="1" cy="12.4" rx="6.2" ry="4" fill="#FF8FA3" />
                  </g>
                </g>
              </g>
            </g>
          </motion.g>
        </g>
      </svg>
    </div>
  );
};

export const PreparingClusterArt = React.memo(PreparingClusterArtBase);
