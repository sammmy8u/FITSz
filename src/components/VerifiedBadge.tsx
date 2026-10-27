import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface VerifiedBadgeProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  className = '',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[#D4AF37] font-semibold tracking-wide ${textSize} ${className}`}
    >
      <CheckCircle2
        className={`${iconSize} fill-[#D4AF37] text-[#0A0506] shrink-0`}
      />
      <span>Verified Partner</span>
    </span>
  );
};
