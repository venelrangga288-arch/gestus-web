import React, { useId } from 'react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowsLeftRight,
  Barbell,
  BookOpen,
  Camera,
  CameraSlash,
  CaretLeft,
  Check,
  DownloadSimple,
  Gauge,
  Hand,
  Lock,
  PencilSimple,
  Play,
  ShieldCheck,
  Sparkle,
  Timer,
  User,
  X,
} from '@phosphor-icons/react';

export type IconName =
  // Utility duotone icons (Phosphor)
  | 'back'
  | 'arrow-right'
  | 'camera'
  | 'camera-off'
  | 'lock'
  | 'timer'
  | 'replay'
  | 'speed'
  | 'play'
  | 'profile'
  | 'book'
  | 'practice'
  | 'check'
  | 'close'
  | 'shield'
  | 'compare'
  | 'pencil'
  | 'sparkle'
  | 'hand'
  | 'download'
  // Custom glossy gradient brand icons
  | 'xp'
  | 'streak'
  | 'success-badge'
  | 'lock-badge'
  | 'star-4';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  color?: string;
  active?: boolean;
  pulse?: boolean;
  ariaLabel?: string;
}

/**
 * Komponen Icon tunggal Gestus (poin 6.2):
 * - Ikon utilitas: @phosphor-icons/react bobot duotone (grid 24px, garis membulat konsisten)
 * - Ikon khas merek: SVG gradien glossy dengan highlight (petir XP, api streak, centang sukses, gembok, bintang 4 sudut)
 */
export const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  className = '',
  color,
  active = false,
  pulse = false,
  ariaLabel,
}) => {
  const uid = useId().replace(/:/g, '');
  const ariaProps = ariaLabel
    ? { role: 'img', 'aria-label': ariaLabel }
    : { 'aria-hidden': true as const };

  // === CUSTOM GLOSSY GRADIENT BRAND ICONS ===
  if (name === 'xp') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`shrink-0 ${className}`}
        {...ariaProps}
      >
        <defs>
          <linearGradient id={`xp-g-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FFE15A" />
            <stop offset="52%" stopColor="#FFB82E" />
            <stop offset="100%" stopColor="#FF7A2F" />
          </linearGradient>
        </defs>
        <path
          d="M13.6 2.3L4.9 13.1C4.4 13.7 4.8 14.6 5.6 14.6H11.1L9.9 21.1C9.7 22 10.8 22.5 11.4 21.8L19.2 11.2C19.7 10.6 19.2 9.7 18.4 9.7H13.1L15 3.1C15.2 2.2 14.1 1.6 13.6 2.3Z"
          fill={`url(#xp-g-${uid})`}
          stroke="#E87D1E"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M13 4.8L8.1 11.1C7.9 11.4 8.1 11.8 8.5 11.8H10.6"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (name === 'streak') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`shrink-0 ${pulse ? 'anim-streak-pulse' : ''} ${className}`}
        {...ariaProps}
      >
        <defs>
          <linearGradient id={`flame-outer-${uid}`} x1="50%" y1="4%" x2="50%" y2="96%">
            <stop offset="0%" stopColor="#FFB347" />
            <stop offset="48%" stopColor="#FF7A2F" />
            <stop offset="100%" stopColor="#E64833" />
          </linearGradient>
          <linearGradient id={`flame-core-${uid}`} x1="50%" y1="10%" x2="50%" y2="95%">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="100%" stopColor="#FFC83D" />
          </linearGradient>
        </defs>
        <path
          d="M12.6 2.2C12.6 2.2 18.6 6.4 18.6 13.1C18.6 17.6 15.6 21.2 11.9 21.2C8.1 21.2 5.4 18 5.4 14.1C5.4 11.1 7.2 8.7 8.4 7.6C8.3 9.2 9.1 10.3 9.9 10.7C9.4 7.4 11.1 4.2 12.6 2.2Z"
          fill={`url(#flame-outer-${uid})`}
        />
        <path
          d="M12.1 11.2C13.9 12.9 14.9 14.7 14.9 16.5C14.9 18.4 13.6 19.8 11.9 19.8C10.3 19.8 9.1 18.5 9.1 16.8C9.1 15.1 10.5 13.4 12.1 11.2Z"
          fill={`url(#flame-core-${uid})`}
        />
        <path
          d="M9.4 15.6C9.5 14.4 10.2 13.2 11 12.4"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (name === 'success-badge') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`shrink-0 ${className}`}
        {...ariaProps}
      >
        <defs>
          <linearGradient id={`ok-g-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#5BE289" />
            <stop offset="100%" stopColor="#26B35D" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="10.5" fill={`url(#ok-g-${uid})`} />
        <ellipse cx="9.2" cy="6.6" rx="4" ry="2.1" transform="rotate(-24 9.2 6.6)" fill="#FFFFFF" opacity="0.28" />
        <path
          d="M7.6 12.2L10.6 15.2L16.6 9.1"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === 'lock-badge') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`shrink-0 ${className}`}
        {...ariaProps}
      >
        <defs>
          <linearGradient id={`lk-g-${uid}`} x1="20%" y1="10%" x2="80%" y2="90%">
            <stop offset="0%" stopColor="#9A9CA3" />
            <stop offset="100%" stopColor="#666A73" />
          </linearGradient>
        </defs>
        <path
          d="M8.5 10.5V8C8.5 6.07 10.07 4.5 12 4.5C13.93 4.5 15.5 6.07 15.5 8V10.5"
          stroke={`url(#lk-g-${uid})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <rect x="6" y="10.2" width="12" height="9.6" rx="3" fill={`url(#lk-g-${uid})`} />
        <circle cx="12" cy="14.6" r="1.35" fill="#F7F6F1" />
        <path d="M12 15.6V17.2" stroke="#F7F6F1" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'star-4') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`shrink-0 ${className}`}
        {...ariaProps}
      >
        <defs>
          <linearGradient id={`st-g-${uid}`} x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor={color ?? '#FF9A4D'} />
            <stop offset="100%" stopColor={color ?? '#FF6F61'} />
          </linearGradient>
        </defs>
        <path
          d="M12 1.8L14.6 9.4L22.2 12L14.6 14.6L12 22.2L9.4 14.6L1.8 12L9.4 9.4L12 1.8Z"
          fill={color ?? `url(#st-g-${uid})`}
        />
      </svg>
    );
  }

  // === PHOSPHOR DUOTONE UTILITY ICONS ===
  const commonProps = {
    size,
    weight: (active ? 'fill' : 'duotone') as 'fill' | 'duotone',
    color,
    className: `shrink-0 ${className}`,
    ...ariaProps,
  };

  switch (name) {
    case 'back':
      return <CaretLeft {...commonProps} weight="bold" />;
    case 'arrow-right':
      return <ArrowRight {...commonProps} weight="bold" />;
    case 'camera':
      return <Camera {...commonProps} />;
    case 'camera-off':
      return <CameraSlash {...commonProps} />;
    case 'lock':
      return <Lock {...commonProps} />;
    case 'timer':
      return <Timer {...commonProps} />;
    case 'replay':
      return <ArrowCounterClockwise {...commonProps} weight="bold" />;
    case 'speed':
      return <Gauge {...commonProps} />;
    case 'play':
      return <Play {...commonProps} />;
    case 'profile':
      return <User {...commonProps} />;
    case 'book':
      return <BookOpen {...commonProps} />;
    case 'practice':
      return <Barbell {...commonProps} />;
    case 'check':
      return <Check {...commonProps} weight="bold" />;
    case 'close':
      return <X {...commonProps} weight="bold" />;
    case 'shield':
      return <ShieldCheck {...commonProps} />;
    case 'compare':
      return <ArrowsLeftRight {...commonProps} />;
    case 'pencil':
      return <PencilSimple {...commonProps} />;
    case 'sparkle':
      return <Sparkle {...commonProps} />;
    case 'hand':
      return <Hand {...commonProps} />;
    case 'download':
      return <DownloadSimple {...commonProps} />;
    default:
      return null;
  }
};
