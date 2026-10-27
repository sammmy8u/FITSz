import React from 'react';

interface FitszLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

export const FitszLogo: React.FC<FitszLogoProps> = ({
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const textSizes = {
    sm: 'text-xl',
    md: 'text-2xl sm:text-3xl',
    lg: 'text-3xl sm:text-4xl',
    xl: 'text-4xl sm:text-5xl',
  };

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <span
        className={`font-serif font-bold tracking-tight text-[#F4EBDD] ${textSizes[size]}`}
        style={{ letterSpacing: '-0.02em' }}
      >
        FITS<span className="italic text-[#D4AF37] font-serif font-bold">z</span>
      </span>
      {showTagline && (
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#CDBBA8] mt-0.5">
          Nigeria's Fashion Marketplace
        </span>
      )}
    </div>
  );
};
