import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, X, Link as LinkIcon } from 'lucide-react';
import { uploadBrandImage } from '../lib/uploadImage';

interface ImageUploaderProps {
  /** Folder owner: photos are stored under this brand's id. */
  brandId: string | null;
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  /** 'wide' for banners, 'square' for logos and product photos */
  shape?: 'wide' | 'square';
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  brandId,
  value,
  onChange,
  max = 1,
  shape = 'square',
  label = 'Add photo',
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showLink, setShowLink] = useState(false);
  const [link, setLink] = useState('');

  const tile = shape === 'wide' ? 'aspect-[16/6] w-full' : 'aspect-square w-24 sm:w-28';
  const canAdd = value.length + busy < max;

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length || !brandId) return;
    setError(null);
    const room = Math.max(0, max - value.length);
    const picked = Array.from(files).slice(0, room);
    setBusy(picked.length);
    const added: string[] = [];
    for (const file of picked) {
      try {
        added.push(await uploadBrandImage(brandId, file));
      } catch (e: any) {
        setError(e?.message || 'Upload failed.');
      } finally {
        setBusy((n) => Math.max(0, n - 1));
      }
    }
    if (added.length) onChange(max === 1 ? added.slice(-1) : [...value, ...added]);
    if (fileRef.current) fileRef.current.value = '';
  };

  const addLink = () => {
    const url = link.trim();
    if (!/^https?:\/\//i.test(url)) {
      setError('Paste a full image link that starts with https://');
      return;
    }
    setError(null);
    onChange(max === 1 ? [url] : [...value, url].slice(0, max));
    setLink('');
    setShowLink(false);
  };

  return (
    <div className="space-y-2">
      <div className={`flex flex-wrap gap-3 ${shape === 'wide' ? 'flex-col' : ''}`}>
        {value.map((url, i) => (
          <div key={url + i} className={`relative ${tile} rounded-xl overflow-hidden border border-white/15 bg-[#1E080F] group`}>
            <img src={url} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-[#F4EBDD] flex items-center justify-center hover:bg-red-500/80"
              aria-label="Remove photo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            {max > 1 && i === 0 && (
              <span className="absolute bottom-1.5 left-1.5 text-[9px] font-bold uppercase tracking-wider bg-[#D4AF37] text-[#1A0A0F] px-1.5 py-0.5 rounded-full">
                Cover
              </span>
            )}
          </div>
        ))}

        {Array.from({ length: busy }).map((_, i) => (
          <div key={'busy' + i} className={`${tile} rounded-xl border border-dashed border-[#D4AF37]/50 flex items-center justify-center`}>
            <Loader2 className="w-5 h-5 text-[#D4AF37] animate-spin" />
          </div>
        ))}

        {canAdd && (
          <button
            type="button"
            disabled={!brandId}
            onClick={() => fileRef.current?.click()}
            className={`${tile} rounded-xl border border-dashed border-[#D4AF37]/45 text-[#D4AF37] flex flex-col items-center justify-center gap-1 hover:bg-[#D4AF37]/10 transition disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <ImagePlus className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
          </button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple={max > 1}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {!brandId && <p className="text-[11px] text-[#CDBBA8]">Choose the brand first, then you can add photos.</p>}

      {canAdd && (
        <div>
          {showLink ? (
            <div className="flex gap-2">
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
                className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-[#F4EBDD] focus:outline-none focus:border-[#D4AF37]/70"
              />
              <button type="button" onClick={addLink} className="btn-glass px-4 text-xs min-h-[36px]">
                Use link
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowLink(true)}
              className="inline-flex items-center gap-1 text-[11px] text-[#CDBBA8] hover:text-[#D4AF37]"
            >
              <LinkIcon className="w-3 h-3" /> or paste an image link
            </button>
          )}
        </div>
      )}

      {error && <p className="text-[11px] text-[#E7A3A3]">{error}</p>}
    </div>
  );
};
