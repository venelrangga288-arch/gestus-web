import React from 'react';

interface SegmentProgressProps {
  total: number;
  filled: number;
  className?: string;
}

/** Progres 5 segmen tipis tinggi 4px dengan animasi pengisian lembut */
export const SegmentProgress: React.FC<SegmentProgressProps> = ({
  total,
  filled,
  className = '',
}) => {
  return (
    <div
      className={`flex items-center gap-1.5 w-full ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={filled}
      aria-label={`Progres ${filled} dari ${total}`}
    >
      {Array.from({ length: total }).map((_, i) => {
        const isFilled = i < filled;
        return (
          <div
            key={i}
            className="h-[4px] flex-1 rounded-full bg-[#DAD9D4] overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-[#1C2333] transition-transform duration-300 ease-out origin-left"
              style={{ transform: `scaleX(${isFilled ? 1 : 0})` }}
            />
          </div>
        );
      })}
    </div>
  );
};
