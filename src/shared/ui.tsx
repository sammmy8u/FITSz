import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ImagePlus, Loader2, Star, X, XCircle } from 'lucide-react';
import { uploadBrandImage } from './storage';
import { friendlyError } from './db';

/** Small dark-glass UI kit shared by the Admin and Vendor areas. */

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/* ---------- Buttons ---------- */
type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'gold' | 'glass' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  loading?: boolean;
};
export const Button: React.FC<BtnProps> = ({
  variant = 'glass', size = 'md', loading, disabled, className, children, ...rest
}) => {
  const base =
    variant === 'gold' ? 'btn-gold'
    : variant === 'glass' ? 'btn-glass'
    : variant === 'danger'
      ? 'inline-flex items-center justify-center rounded-full font-semibold border border-[#E7A3A3]/50 bg-[#E7A3A3]/10 text-[#E7A3A3] hover:bg-[#E7A3A3]/20 transition-colors'
      : 'inline-flex items-center justify-center rounded-full font-semibold text-[#CDBBA8] hover:text-[#F4EBDD] hover:bg-white/5 transition-colors';
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        base,
        size === 'sm' ? 'px-3.5 text-xs min-h-[36px]' : 'px-5 text-sm min-h-[44px]',
        'gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none gold-focus',
        className,
      )}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};

/* ---------- Form fields ---------- */
const inputCls =
  'w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-[#F4EBDD] placeholder:text-[#8a7d6d] min-h-[44px] focus:outline-none focus:border-[#D4AF37]/70 focus:ring-1 focus:ring-[#D4AF37]/40 disabled:opacity-60';

export const Field: React.FC<{
  label: string; hint?: string; error?: string | null; required?: boolean; className?: string; children: React.ReactNode;
}> = ({ label, hint, error, required, className, children }) => (
  <label className={cx('block space-y-1.5', className)}>
    <span className="flex items-center gap-1 text-xs font-semibold tracking-wide text-[#E8CB7A]">
      {label}
      {required && <span className="text-[#E7A3A3]">*</span>}
    </span>
    {children}
    {hint && !error && <span className="block text-[11px] text-[#8a7d6d]">{hint}</span>}
    {error && <span className="block text-[11px] text-[#E7A3A3]">{error}</span>}
  </label>
);

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...p }, ref) => <input ref={ref} {...p} className={cx(inputCls, className)} />,
);
Input.displayName = 'Input';

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...p }) => (
  <textarea {...p} className={cx(inputCls, 'min-h-[96px] resize-y', className)} />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, children, ...p }) => (
  <select {...p} className={cx(inputCls, 'appearance-none pr-8 bg-[#1a0a10]', className)}>
    {children}
  </select>
);

export const Toggle: React.FC<{
  checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean; title?: string;
}> = ({ checked, onChange, label, disabled, title }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    title={title}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cx(
      'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors gold-focus disabled:opacity-50',
      checked ? 'bg-[#D4AF37] border-[#D4AF37]' : 'bg-white/10 border-white/20',
    )}
  >
    <span
      className={cx(
        'inline-block h-4 w-4 rounded-full bg-[#0A0506] transition-transform',
        checked ? 'translate-x-6' : 'translate-x-1 bg-[#CDBBA8]',
      )}
    />
  </button>
);

export const ToggleRow: React.FC<{
  label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void;
}> = ({ label, hint, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
    <div>
      <div className="text-sm font-semibold text-[#F4EBDD]">{label}</div>
      {hint && <div className="text-[11px] text-[#8a7d6d]">{hint}</div>}
    </div>
    <Toggle checked={checked} onChange={onChange} label={label} />
  </div>
);

/* ---------- Badges, cards, states ---------- */
const tones: Record<string, string> = {
  gold: 'bg-[#D4AF37]/15 text-[#E8CB7A] border-[#D4AF37]/35',
  green: 'bg-[#7FE0A8]/10 text-[#7FE0A8] border-[#7FE0A8]/30',
  red: 'bg-[#E7A3A3]/10 text-[#E7A3A3] border-[#E7A3A3]/30',
  grey: 'bg-white/5 text-[#CDBBA8] border-white/15',
  burgundy: 'bg-[#7A1A33]/40 text-[#F4EBDD] border-[#7A1A33]',
};
export const Badge: React.FC<{ tone?: keyof typeof tones; children: React.ReactNode; className?: string }> = ({
  tone = 'grey', children, className,
}) => (
  <span
    className={cx(
      'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap',
      tones[tone], className,
    )}
  >
    {children}
  </span>
);

export const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <div className={cx('glass-surface rounded-2xl', className)}>{children}</div>
);

export const Spinner: React.FC<{ label?: string }> = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-[#CDBBA8]" role="status">
    <Loader2 className="w-5 h-5 animate-spin text-[#D4AF37]" />
    <span className="text-sm">{label}</span>
  </div>
);

export const EmptyState: React.FC<{ title: string; hint?: string; action?: React.ReactNode }> = ({
  title, hint, action,
}) => (
  <div className="flex flex-col items-center justify-center text-center gap-2 py-14 px-6">
    <div className="font-serif text-xl text-[#F4EBDD]">{title}</div>
    {hint && <div className="text-sm text-[#CDBBA8] max-w-md">{hint}</div>}
    {action && <div className="pt-3">{action}</div>}
  </div>
);

export const ErrorBanner: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="flex items-start gap-3 rounded-xl border border-[#E7A3A3]/40 bg-[#E7A3A3]/10 px-4 py-3 text-sm text-[#E7A3A3]" role="alert">
    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
    <div className="flex-1">{message}</div>
    {onRetry && (
      <button onClick={onRetry} className="underline font-semibold">
        Retry
      </button>
    )}
  </div>
);

export const PageHeader: React.FC<{ title: string; subtitle?: string; actions?: React.ReactNode }> = ({
  title, subtitle, actions,
}) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
    <div>
      <h1 className="font-serif text-3xl text-[#F4EBDD]">{title}</h1>
      {subtitle && <p className="text-sm text-[#CDBBA8] mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

/* ---------- Toasts ---------- */
interface ToastItem { id: number; kind: 'success' | 'error'; text: string }
const ToastCtx = createContext<{ success: (t: string) => void; error: (t: string) => void } | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);
  const push = useCallback((kind: 'success' | 'error', text: string) => {
    const id = ++idRef.current;
    setItems((p) => [...p.slice(-3), { id, kind, text }]);
    setTimeout(() => setItems((p) => p.filter((t) => t.id !== id)), kind === 'error' ? 7000 : 3500);
  }, []);
  const api = useRef({ success: (t: string) => push('success', t), error: (t: string) => push('error', t) }).current;
  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[70] flex flex-col gap-2 sm:w-96 pointer-events-none" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={cx(
              'pointer-events-auto flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm shadow-2xl border glass-surface',
              t.kind === 'success' ? 'border-[#7FE0A8]/40 text-[#F4EBDD]' : 'border-[#E7A3A3]/50 text-[#F4EBDD]',
            )}
          >
            {t.kind === 'success'
              ? <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#7FE0A8] shrink-0" />
              : <XCircle className="w-4 h-4 mt-0.5 text-[#E7A3A3] shrink-0" />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
};
export const useToast = () => {
  const v = useContext(ToastCtx);
  if (!v) throw new Error('useToast must be used inside <ToastProvider>');
  return v;
};

/* ---------- Sheet (right-hand drawer) + Confirm ---------- */
export const Sheet: React.FC<{
  open: boolean; title: string; subtitle?: string; onClose: () => void;
  footer?: React.ReactNode; wide?: boolean; children: React.ReactNode;
}> = ({ open, title, subtitle, onClose, footer, wide, children }) => {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="absolute inset-0 bg-[#0A0506]/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cx('relative h-full w-full glass-surface flex flex-col rounded-none sm:rounded-l-[28px]', wide ? 'max-w-3xl' : 'max-w-xl')}>
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10">
          <div>
            <h2 id={titleId} className="font-serif text-2xl text-[#F4EBDD]">{title}</h2>
            {subtitle && <p className="text-xs text-[#CDBBA8] mt-1">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-full hover:bg-white/10 text-[#CDBBA8] gold-focus">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean; title: string; message: React.ReactNode; confirmLabel?: string; danger?: boolean;
  busy?: boolean; onConfirm: () => void; onCancel: () => void;
}> = ({ open, title, message, confirmLabel = 'Confirm', danger, busy, onConfirm, onCancel }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#0A0506]/85 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-md glass-surface rounded-3xl p-6 space-y-4">
        <h3 className="font-serif text-xl text-[#F4EBDD]">{title}</h3>
        <div className="text-sm text-[#CDBBA8] leading-relaxed">{message}</div>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'gold'} onClick={onConfirm} loading={busy}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
};

/* ---------- Chips ---------- */
export const ChipPicker: React.FC<{
  options: string[]; value: string[]; onChange: (v: string[]) => void;
}> = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {Array.from(new Set([...options, ...value])).map((o) => {
      const on = value.includes(o);
      return (
        <button
          key={o}
          type="button"
          aria-pressed={on}
          onClick={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}
          className={cx(
            'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors min-h-[36px] gold-focus',
            on ? 'bg-[#D4AF37] text-[#0A0506] border-[#D4AF37]' : 'bg-white/5 text-[#CDBBA8] border-white/15 hover:border-[#D4AF37]/50',
          )}
        >
          {o}
        </button>
      );
    })}
  </div>
);

/* ---------- Image uploader (single or multiple) ---------- */
export const ImageUploader: React.FC<{
  brandId: string; kind: string; value: string[]; onChange: (urls: string[]) => void;
  max?: number; shape?: 'square' | 'wide'; coverHint?: boolean;
}> = ({ brandId, kind, value, onChange, max = 1, shape = 'square', coverHint }) => {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const latest = useRef(value);
  latest.current = value;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = max - latest.current.length;
    const list = Array.from(files).slice(0, Math.max(room, max === 1 ? 1 : 0));
    if (list.length === 0) {
      toast.error(`You can add up to ${max} photos.`);
      return;
    }
    for (const file of list) {
      setBusy((b) => b + 1);
      try {
        const url = await uploadBrandImage(brandId, file, kind);
        const next = max === 1 ? [url] : [...latest.current, url];
        latest.current = next;
        onChange(next);
      } catch (e: any) {
        toast.error(friendlyError(e));
      } finally {
        setBusy((b) => b - 1);
      }
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const tile = shape === 'wide' ? 'aspect-[16/6] w-full' : 'aspect-square w-28 sm:w-32';
  const canAdd = value.length < max || max === 1;

  return (
    <div className="flex flex-wrap gap-3">
      {value.map((url, i) => (
        <div key={url + i} className={cx('relative group rounded-xl overflow-hidden border border-white/15 bg-black/30', tile)}>
          <img src={url} alt="" className="w-full h-full object-cover" loading="lazy" />
          {coverHint && i === 0 && max > 1 && (
            <span className="absolute left-1.5 top-1.5 rounded-full bg-[#D4AF37] text-[#0A0506] text-[10px] font-bold px-2 py-0.5">Cover</span>
          )}
          <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 p-1.5 bg-gradient-to-t from-black/80 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            {max > 1 && i > 0 ? (
              <button
                type="button"
                onClick={() => onChange([url, ...value.filter((_, j) => j !== i)])}
                className="rounded-full bg-black/60 p-1.5 text-[#E8CB7A]"
                aria-label="Make cover photo"
                title="Make cover photo"
              >
                <Star className="w-3.5 h-3.5" />
              </button>
            ) : <span />}
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="rounded-full bg-black/60 p-1.5 text-[#E7A3A3]"
              aria-label="Remove photo"
              title="Remove photo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
      {busy > 0 && (
        <div className={cx('flex items-center justify-center rounded-xl border border-dashed border-[#D4AF37]/50 bg-white/5', tile)}>
          <Loader2 className="w-5 h-5 animate-spin text-[#D4AF37]" />
        </div>
      )}
      {canAdd && busy === 0 && !(max === 1 && value.length === 1) && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cx(
            'flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/25 bg-white/[0.03] text-[#CDBBA8] hover:border-[#D4AF37]/70 hover:text-[#E8CB7A] transition-colors gold-focus',
            tile,
          )}
        >
          <ImagePlus className="w-5 h-5" />
          <span className="text-[11px] font-semibold">{max > 1 ? 'Add photos' : 'Upload photo'}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={max > 1}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
};
