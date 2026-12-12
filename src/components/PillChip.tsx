import React from 'react';

interface PillChipProps {
  children: React.ReactNode;
  variant?: 'white' | 'lime' | 'glass';
  className?: string;
}

export const PillChip: React.FC<PillChipProps> = ({
  children,
  variant = 'white',
  className = '',
}) => {
  const variantClasses =
    variant === 'lime'
      ? 'bg-[#C4F37B] text-[#1F3A12] border border-[#B2E860]/60 shadow-[0_6px_16px_-6px_rgba(143,218,62,0.55)]'
      : variant === 'glass'
      ? 'bg-white/88 backdrop-blur-md text-[#1C2333] border border-white/60 shadow-[0_4px_14px_rgba(28,35,51,0.1)]'
      : 'bg-white text-[#1C2333] border border-[#E7E5DE] shadow-[0_2px_8px_rgba(28,35,51,0.04)]';

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold leading-none whitespace-nowrap shrink-0 tabular-nums ${variantClasses} ${className}`}
    >
      {children}
    </div>
  );
};
