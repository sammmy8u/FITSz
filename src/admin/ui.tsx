import React from 'react';
import { X } from 'lucide-react';

export const inputCls =
  'w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-[#F4EBDD] placeholder-[#CDBBA8]/50 focus:outline-none focus:border-[#D4AF37]/70';

export const selectCls = inputCls + ' appearance-none cursor-pointer';

export const formatNaira = (amount: number) => '₦' + new Intl.NumberFormat('en-NG').format(amount || 0);

export const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const Field: React.FC<{
  label: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ label, hint, required, className = '', children }) => (
  <label className={`block space-y-1.5 ${className}`}>
    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
      {label}
      {required && <span className="text-[#E7A3A3]"> *</span>}
    </span>
    {children}
    {hint && <span className="block text-[11px] text-[#CDBBA8] leading-snug">{hint}</span>}
  </label>
);

export const Toggle: React.FC<{
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}> = ({ checked, onChange, label, hint }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="flex items-center gap-3 text-left w-full group"
    aria-pressed={checked}
  >
    <span
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        checked ? 'bg-[#D4AF37]' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[#0A0506] transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </span>
    <span>
      <span className="block text-sm font-semibold text-[#F4EBDD]">{label}</span>
      {hint && <span className="block text-[11px] text-[#CDBBA8]">{hint}</span>}
    </span>
  </button>
);

export const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({
  active,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
      active
        ? 'bg-[#D4AF37] text-[#1A0A0F] border-[#D4AF37]'
        : 'border-white/15 text-[#CDBBA8] hover:border-[#D4AF37]/60 hover:text-[#F4EBDD]'
    }`}
  >
    {children}
  </button>
);

export const ModalShell: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, onClose, footer, children }) => (
  <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center p-0 sm:p-6">
    <div className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md" onClick={onClose} />
    <div className="relative z-10 w-full max-w-3xl max-h-[100dvh] sm:max-h-[90vh] flex flex-col glass-surface sm:rounded-[28px] border border-[#D4AF37]/35 shadow-2xl overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 border-b border-white/10 bg-gradient-to-r from-[#3B0A17]/80 via-[#5E1226]/30 to-transparent">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#F4EBDD]">{title}</h2>
          {subtitle && <p className="text-xs text-[#CDBBA8] mt-0.5">{subtitle}</p>}
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37] shrink-0"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="overflow-y-auto px-5 sm:px-7 py-5 space-y-5 flex-1">{children}</div>
      {footer && (
        <div className="px-5 sm:px-7 py-4 border-t border-white/10 bg-[#0A0506]/60 flex flex-wrap items-center justify-end gap-3">
          {footer}
        </div>
      )}
    </div>
  </div>
);

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-3">
    <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#E8CB7A] border-b border-white/10 pb-1.5">
      {title}
    </h3>
    {children}
  </div>
);

export const EmptyState: React.FC<{ title: string; text?: string; action?: React.ReactNode }> = ({
  title,
  text,
  action,
}) => (
  <div className="glass-card rounded-[28px] p-10 text-center space-y-3">
    <h3 className="text-lg font-serif font-bold text-[#F4EBDD]">{title}</h3>
    {text && <p className="text-sm text-[#CDBBA8] max-w-md mx-auto">{text}</p>}
    {action}
  </div>
);

export const StatusBadge: React.FC<{ tone: 'good' | 'warn' | 'bad' | 'gold' | 'muted'; children: React.ReactNode }> = ({
  tone,
  children,
}) => {
  const tones: Record<string, string> = {
    good: 'bg-emerald-500/15 text-[#7FE0A8] border-emerald-500/30',
    warn: 'bg-amber-500/15 text-[#F0C674] border-amber-500/30',
    bad: 'bg-red-500/15 text-[#E7A3A3] border-red-500/30',
    gold: 'bg-[#D4AF37]/15 text-[#E8CB7A] border-[#D4AF37]/40',
    muted: 'bg-white/5 text-[#CDBBA8] border-white/15',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${tones[tone]}`}>
      {children}
    </span>
  );
};

export const PRODUCT_CATEGORIES = [
  'Polo Shirts',
  'Henleys',
  'Basic Tops',
  'Tank Tops',
  'Joggers',
  'Sweatpants',
  'Hoodies',
  'Belts',
  'Caps',
  'Jackets & Outerwear',
  'Native & Adire Fusion',
  'Footwear & Slides',
] as const;

export const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];

export const slugify = (text: string) =>
  (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
