import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ArrowUpRight, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Brand, Product } from '../types';

/**
 * BrandRail: the "clothes rail" shop shown ONLY inside a brand's shop.
 *
 * - Pieces hang on a rail. Hover (desktop) or tap (phone) pulls one forward,
 *   the rest squeeze together like clothes packed on a rack.
 * - Open a piece: the rail blurs away, the piece comes to the middle with
 *   colour hang-tags, a Front / Back toggle, sizes, availability and Add to bag.
 * - Photos with a transparent background (.png) hang as clean cut-outs.
 *   Normal photos hang as framed panels, so any vendor photo still looks right.
 */

const CSS = `
@keyframes railSwing {
  0% { transform: rotate(0deg); }
  25% { transform: rotate(2.6deg); }
  55% { transform: rotate(-1.7deg); }
  80% { transform: rotate(0.7deg); }
  100% { transform: rotate(0deg); }
}
@keyframes railSway {
  0%, 100% { transform: rotate(-0.9deg); }
  50% { transform: rotate(0.9deg); }
}
@keyframes railPop {
  0% { opacity: 0; transform: translateY(18px) scale(0.94); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes railFade {
  0% { opacity: 0; transform: translateY(8px); }
  100% { opacity: 1; transform: translateY(0); }
}
.rail-swing { animation: railSwing 0.95s ease-out; transform-origin: 50% 0; }
.rail-sway { animation: railSway 5s ease-in-out infinite; transform-origin: 50% 0; }
.rail-pop { animation: railPop 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
.rail-fade { animation: railFade 0.5s ease both; }
.rail-scroll { scrollbar-width: none; }
.rail-scroll::-webkit-scrollbar { display: none; }
@media (prefers-reduced-motion: reduce) {
  .rail-swing, .rail-sway, .rail-pop, .rail-fade { animation: none !important; }
}
`;

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const isCutout = (url?: string) => !!url && /\.png(\?|#|$)/i.test(url);

const safeHex = (hex?: string) =>
  hex && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim()) ? hex.trim() : '#6B6B6B';

const isDark = (hex: string) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
};

const formatPrice = (amount: number) =>
  '₦' + new Intl.NumberFormat('en-NG').format(amount);

/* ------------------------------------------------------------------ */
/* Hanger: chrome hook + burgundy wood shoulders                       */
/* ------------------------------------------------------------------ */
const Hanger: React.FC<{ width: number }> = ({ width }) => (
  <svg
    width={width}
    height={width * (56 / 120)}
    viewBox="0 0 120 56"
    aria-hidden="true"
    style={{ display: 'block', position: 'relative', zIndex: 2, overflow: 'visible' }}
  >
    <defs>
      <linearGradient id="rhHook" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F3DE95" />
        <stop offset="0.5" stopColor="#C9A02C" />
        <stop offset="1" stopColor="#8A640B" />
      </linearGradient>
      <linearGradient id="rhWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8A2342" />
        <stop offset="1" stopColor="#3B0A17" />
      </linearGradient>
    </defs>
    <path
      d="M60 24 V17 C60 8 66 3 72 3 C79 3 83 8 83 13"
      fill="none"
      stroke="url(#rhHook)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M60 22 L7 46 Q2 49 6 52.5 L114 52.5 Q118 49 113 46 Z"
      fill="url(#rhWood)"
    />
    <path d="M60 24.5 L12 46.5" stroke="#F3DE95" strokeOpacity="0.35" strokeWidth="1" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* One hanging garment (hanger + photo)                                */
/* ------------------------------------------------------------------ */
const Garment: React.FC<{ product: Product; image?: string; width: number }> = ({
  product,
  image,
  width,
}) => {
  const hangerW = width * 0.88;
  const hangerH = hangerW * (56 / 120);
  const photoH = width * 1.25;
  const cut = isCutout(image);

  return (
    <div style={{ width, margin: '0 auto' }}>
      <div style={{ width: hangerW, margin: '0 auto' }}>
        <Hanger width={hangerW} />
      </div>
      <div
        style={{
          width,
          height: photoH,
          marginTop: -hangerH * 0.24,
          position: 'relative',
          zIndex: 1,
          borderRadius: cut ? 0 : 14,
          overflow: 'hidden',
          background: cut ? 'transparent' : '#EDE3D3',
          boxShadow: cut ? 'none' : '0 18px 34px -16px rgba(59,10,23,0.55), 0 2px 6px rgba(59,10,23,0.18)',
        }}
      >
        {image ? (
          <img
            src={image}
            alt={product.title}
            draggable={false}
            referrerPolicy="no-referrer"
            style={{
              width: '100%',
              height: '100%',
              objectFit: cut ? 'contain' : 'cover',
              display: 'block',
              filter: cut ? 'drop-shadow(0 16px 14px rgba(59,10,23,0.28))' : undefined,
              userSelect: 'none',
            }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#8A640B',
              padding: 12,
              textAlign: 'center',
            }}
          >
            {product.category}
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */
interface BrandRailProps {
  brand: Brand;
  products: Product[];
}

export const BrandRail: React.FC<BrandRailProps> = ({ brand, products }) => {
  const { setSelectedProduct, addToCart } = useStore();

  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastPointer = useRef<'mouse' | 'touch'>('mouse');
  const [w, setW] = useState(1000);
  const [touchOnly, setTouchOnly] = useState(false);

  const startIdx = useMemo(() => {
    const f = products.findIndex((p) => p.featured);
    return f >= 0 ? f : Math.floor((products.length - 1) / 2);
  }, [products]);

  const [focusIdx, setFocusIdx] = useState(startIdx);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  // Open-piece state
  const [colorIdx, setColorIdx] = useState(0);
  const [face, setFace] = useState<0 | 1>(0);
  const [flipping, setFlipping] = useState(false);
  const [size, setSize] = useState<string>('');

  // Measure the stage so the rail fits any screen
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setW(el.clientWidth || 1000);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    try {
      setTouchOnly(window.matchMedia('(hover: none)').matches);
    } catch {
      /* ignore */
    }
  }, []);

  // Keep focus index valid if the product list changes
  useEffect(() => {
    if (focusIdx > products.length - 1) setFocusIdx(Math.max(0, products.length - 1));
  }, [products.length, focusIdx]);

  const open = openIdx !== null ? products[openIdx] : null;

  const resetOpenState = (p: Product) => {
    setColorIdx(0);
    setFace(0);
    setFlipping(false);
    setSize(p.sizes?.[0] || '');
  };

  const openPiece = (i: number) => {
    const p = products[i];
    if (!p) return;
    setFocusIdx(i);
    resetOpenState(p);
    setOpenIdx(i);
  };

  const closePiece = () => setOpenIdx(null);

  // Esc closes, arrows move
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openIdx !== null) closePiece();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIdx]);

  const onStageKey = (e: React.KeyboardEvent) => {
    if (openIdx !== null) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = Math.min(
        products.length - 1,
        Math.max(0, focusIdx + (e.key === 'ArrowRight' ? 1 : -1))
      );
      setFocusIdx(next);
      itemRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const flipTo = (target: 0 | 1) => {
    if (target === face || flipping) return;
    setFlipping(true);
    window.setTimeout(() => {
      setFace(target);
      setFlipping(false);
    }, 190);
  };

  /* ---------- sizing ---------- */
  const mobile = w < 640;
  const H = mobile ? 650 : 700; // stage height
  const padX = mobile ? 14 : 48;
  const avail = Math.max(240, w - padX * 2);
  const n = products.length;
  const FW = mobile
    ? Math.min(180, Math.max(120, Math.round(avail * 0.46)))
    : Math.min(270, Math.max(170, Math.round(avail * 0.25)));
  const fit = n > 1 ? (avail - FW) / (n - 1) : FW;
  const SW = n > 1 ? Math.max(mobile ? 32 : 40, Math.min(fit, FW * 0.24)) : FW;
  const photoH = FW * 1.25;
  const hangerH = FW * 0.88 * (56 / 120);
  const itemH = hangerH * 0.76 + photoH + 6;
  // Centre the rail block between the brand title (top) and the caption + button (bottom)
  const headerH = mobile ? 74 : 84;
  const footerH = 134;
  const railTop = Math.max(
    headerH,
    Math.round(headerH + (H - headerH - footerH - (itemH + 17)) / 2)
  );

  const tagW = mobile ? 22 : 26;
  const tagH = mobile ? 96 : 108;
  const openColors = open?.colors || [];
  const tagCols = Math.min(openColors.length, 4);
  const tagsW = tagCols > 0 ? tagCols * (tagW + 5) + 14 : 0;

  // Open-piece garment size: leave room for the title, toggle, sizes and buttons below it
  const INFO = 215;
  const OWmax = Math.floor((H - INFO - 64) / 1.562);
  const OW = Math.max(150, Math.min(mobile ? 220 : 280, OWmax, w - 28 - tagsW));

  const focused = products[focusIdx];
  const selColor = openColors[colorIdx];
  const faceImage = open ? open.images?.[face] || open.images?.[0] : undefined;
  const hasBack = !!open && (open.images?.length || 0) > 1;

  const availability = (p: Product) => {
    switch (p.stock_status) {
      case 'sold_out':
        return 'Sold out';
      case 'low_stock':
        return p.stockCount > 0 ? `Only ${p.stockCount} left` : 'Low stock';
      case 'pre_order':
        return 'Pre-order';
      default:
        return 'In stock';
    }
  };

  /* ---------- empty ---------- */
  if (products.length === 0) {
    return (
      <div className="glass-card p-12 text-center rounded-[28px] border-[#D4AF37]/25 text-[#CDBBA8]">
        No active drops currently listed for this brand.
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      onKeyDown={onStageKey}
      className="relative overflow-hidden rounded-[32px] border border-[#D4AF37]/35 shadow-2xl select-none"
      style={{
        height: H,
        background:
          'radial-gradient(ellipse at 50% 28%, #FBF6EC 0%, #F0E5D3 52%, #DFD0B8 100%)',
        color: '#1A0A0F',
      }}
      aria-label={`${brand.name} clothes rail`}
    >
      <style>{CSS}</style>

      {/* Brand name */}
      <div
        className="absolute inset-x-0 top-0 z-10 flex flex-col items-center pt-5 sm:pt-6 pointer-events-none"
        style={{
          transition: `opacity .4s ${EASE}`,
          opacity: open ? 0 : 1,
        }}
      >
        <div className="font-sans font-extrabold uppercase text-sm sm:text-base tracking-[0.42em] pl-[0.42em] text-[#1A0A0F]">
          {brand.name}
        </div>
        <div className="mt-1 text-[10px] tracking-[0.28em] uppercase text-[#8A640B] font-bold">
          {products.length} {products.length === 1 ? 'piece' : 'pieces'} on the rail
        </div>
      </div>

      {/* ---------------- RAIL LAYER ---------------- */}
      <div
        className="absolute inset-0"
        style={{
          transition: `filter .55s ${EASE}, opacity .55s ${EASE}, transform .55s ${EASE}`,
          filter: open ? 'blur(10px)' : 'none',
          opacity: open ? 0.5 : 1,
          transform: open ? 'scale(0.96)' : 'scale(1)',
          pointerEvents: open ? 'none' : 'auto',
        }}
        aria-hidden={!!open}
      >
        <div
          className="rail-scroll absolute inset-x-0 overflow-x-auto overflow-y-hidden"
          style={{ top: railTop, height: itemH + 60 }}
        >
          <div
            className="relative flex justify-center"
            style={{
              width: 'max-content',
              minWidth: '100%',
              padding: `0 ${padX}px`,
              height: itemH + 40,
            }}
          >
            {/* the rail itself */}
            <div
              aria-hidden="true"
              className="absolute left-0 right-0"
              style={{
                top: 6,
                height: 5,
                borderRadius: 3,
                background:
                  'linear-gradient(180deg, #F3DE95 0%, #C9A02C 45%, #8A640B 100%)',
                boxShadow: '0 3px 6px rgba(59,10,23,0.25)',
              }}
            />
            <span
              aria-hidden="true"
              className="absolute"
              style={{ left: 0, top: 0, width: 8, height: 17, borderRadius: 3, background: '#8A640B' }}
            />
            <span
              aria-hidden="true"
              className="absolute"
              style={{ right: 0, top: 0, width: 8, height: 17, borderRadius: 3, background: '#8A640B' }}
            />

            {products.map((p, i) => {
              const isFocus = i === focusIdx;
              const sx = isFocus ? 1 : Math.max(0.12, (SW * 0.92) / FW);
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  type="button"
                  aria-label={`${p.title}, ${formatPrice(p.price)}. Open piece`}
                  onPointerDown={(e) => {
                    lastPointer.current = e.pointerType === 'mouse' ? 'mouse' : 'touch';
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setFocusIdx(i);
                  }}
                  onFocus={(e) => {
                    // keyboard focus pulls the piece forward; a tap/click must not (it would count as the 2nd tap)
                    try {
                      if (e.currentTarget.matches(':focus-visible')) setFocusIdx(i);
                    } catch {
                      /* older browsers: ignore */
                    }
                  }}
                  onClick={() => {
                    if (!isFocus && lastPointer.current === 'touch') {
                      setFocusIdx(i);
                      itemRefs.current[i]?.scrollIntoView({
                        behavior: 'smooth',
                        inline: 'center',
                        block: 'nearest',
                      });
                      return;
                    }
                    openPiece(i);
                  }}
                  className="relative flex-none cursor-pointer bg-transparent border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
                  style={{
                    width: isFocus ? FW : SW,
                    height: itemH,
                    transition: `width .55s ${EASE}`,
                    touchAction: 'pan-x',
                  }}
                >
                  <div
                    key={isFocus ? 'f' : 'n'}
                    className={isFocus ? 'rail-swing' : ''}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      width: FW,
                      marginLeft: -FW / 2,
                      transformOrigin: '50% 0',
                      // the full-width garment must not steal hover/taps from its neighbours
                      pointerEvents: 'none',
                    }}
                  >
                    <div
                      style={{
                        transformOrigin: '50% 0',
                        transform: `scaleX(${sx})`,
                        transition: `transform .55s ${EASE}, opacity .4s`,
                        opacity: isFocus ? 1 : 0.9,
                      }}
                    >
                      <Garment product={p} image={p.images?.[0]} width={FW} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* caption + button */}
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 pb-5 sm:pb-6 px-4"
        >
          <div
            className="text-center text-[11px] sm:text-xs tracking-wide text-[#6B4A3A]"
            style={{ minHeight: 18 }}
          >
            {focused ? (
              <>
                <span className="font-semibold text-[#1A0A0F]">{focused.title}</span>
                {focused.colors?.[0] && <span> — {focused.colors[0].name}</span>}
                <span className="mx-1.5 text-[#B08A25]">•</span>
                <span>{formatPrice(focused.price)}</span>
              </>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => openPiece(focusIdx)}
            className="px-6 py-2.5 rounded-full border border-[#1A0A0F]/40 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.22em] pl-[calc(1.5rem+0.22em)] text-[#1A0A0F] hover:bg-[#1A0A0F] hover:text-[#F4EBDD] transition-colors min-h-[40px]"
          >
            See availability
          </button>
          <div className="text-[10px] text-[#8B6F5E] tracking-wide">
            {touchOnly
              ? 'Tap a piece to pull it forward, tap again to open it'
              : 'Hover a piece to pull it forward, click to open it'}
          </div>
        </div>
      </div>

      {/* ---------------- OPEN PIECE LAYER ---------------- */}
      {open && (
        <div className="absolute inset-0 z-20">
          {/* click the blurred rail to go back */}
          <button
            type="button"
            aria-label="Back to the rail"
            onClick={closePiece}
            className="absolute inset-0 w-full h-full bg-transparent border-0 cursor-pointer"
          />
          <button
            type="button"
            onClick={closePiece}
            aria-label="Back to the rail"
            className="absolute left-3 top-3 sm:left-5 sm:top-1/2 sm:-translate-y-1/2 w-10 h-10 rounded-full border border-[#1A0A0F]/25 bg-white/50 backdrop-blur flex items-center justify-center text-[#1A0A0F] hover:bg-[#1A0A0F] hover:text-[#F4EBDD] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-3">
            {/* hanging garment + colour tags */}
            <div
              key={open.id}
              className="rail-pop relative"
              style={{ width: OW + tagsW }}
            >
              <div className="rail-sway" style={{ width: OW, marginLeft: 0 }}>
                <div
                  style={{
                    transformOrigin: '50% 0',
                    transform: `scaleX(${flipping ? 0.04 : 1})`,
                    transition: `transform .19s ease-in-out`,
                  }}
                >
                  <Garment product={open} image={faceImage} width={OW} />
                </div>
              </div>

              {/* colour hang-tags */}
              {openColors.length > 0 && (
                <div
                  className="absolute pointer-events-auto flex flex-wrap items-start"
                  style={{
                    left: OW + 10,
                    top: 0,
                    gap: 5,
                    width: tagCols * (tagW + 5),
                  }}
                >
                  {openColors.slice(0, 8).map((c, i) => {
                    const hex = safeHex(c.hex);
                    const dark = isDark(hex);
                    const sel = i === colorIdx;
                    return (
                      <button
                        key={c.name + i}
                        type="button"
                        onClick={() => setColorIdx(i)}
                        aria-label={`Colour ${c.name}`}
                        title={c.name}
                        aria-pressed={sel}
                        className="relative flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
                        style={{
                          width: tagW,
                          transform: `translateY(${sel ? 14 : 0}px)`,
                          transition: `transform .4s ${EASE}`,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{ width: 1, height: mobile ? 20 : 26, background: '#6B4A3A' }}
                        />
                        <span
                          style={{
                            width: tagW,
                            height: tagH,
                            borderRadius: 6,
                            background: hex,
                            border: sel ? '2px solid #D4AF37' : '1px solid rgba(26,10,15,0.25)',
                            boxShadow: sel
                              ? '0 10px 18px -6px rgba(59,10,23,0.55)'
                              : '0 4px 8px -4px rgba(59,10,23,0.4)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            paddingTop: 6,
                            gap: 5,
                          }}
                        >
                          <span
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: '50%',
                              background: '#DFD0B8',
                              border: '1px solid rgba(26,10,15,0.35)',
                            }}
                          />
                          <span
                            style={{
                              writingMode: 'vertical-rl',
                              fontSize: 8.5,
                              fontWeight: 800,
                              letterSpacing: '0.16em',
                              textTransform: 'uppercase',
                              color: dark ? '#F4EBDD' : '#1A0A0F',
                              whiteSpace: 'nowrap',
                              maxHeight: tagH - 26,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {c.name}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* title + controls */}
            <div
              key={open.id + '-info'}
              className="rail-fade pointer-events-auto flex flex-col items-center gap-2 mt-3 text-center max-w-lg"
            >
              <p className="font-sans font-extrabold uppercase text-sm sm:text-lg tracking-[0.12em] leading-snug text-[#1A0A0F]">
                {open.title}
              </p>
              <p className="text-[11px] sm:text-xs text-[#6B4A3A] tracking-wide">
                {formatPrice(open.price)}
                <span className="mx-1.5 text-[#B08A25]">•</span>
                <span
                  className={open.stock_status === 'sold_out' ? 'text-[#9B2C2C] font-bold' : 'font-semibold'}
                >
                  {availability(open)}
                </span>
                {selColor && (
                  <>
                    <span className="mx-1.5 text-[#B08A25]">•</span>
                    <span>{selColor.name}</span>
                  </>
                )}
              </p>

              {hasBack && (
                <div
                  role="group"
                  aria-label="Front or back"
                  className="relative inline-flex rounded-full border border-[#1A0A0F]/30 p-0.5 bg-white/40"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 bottom-0.5 rounded-full bg-[#1A0A0F]"
                    style={{
                      width: 'calc(50% - 2px)',
                      left: face === 0 ? 2 : 'calc(50%)',
                      transition: `left .3s ${EASE}`,
                    }}
                  />
                  {(['Front', 'Back'] as const).map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => flipTo(idx as 0 | 1)}
                      aria-pressed={face === idx}
                      className={`relative z-10 px-5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] rounded-full min-w-[68px] transition-colors ${
                        face === idx ? 'text-[#F4EBDD]' : 'text-[#1A0A0F]/60'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              {open.sizes?.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Size">
                  {open.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      className={`min-w-[38px] h-[30px] px-2.5 rounded-full text-[11px] font-bold border transition-colors ${
                        size === s
                          ? 'bg-[#1A0A0F] text-[#F4EBDD] border-[#1A0A0F]'
                          : 'border-[#1A0A0F]/30 text-[#1A0A0F] hover:border-[#1A0A0F]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 pt-0.5">
                <button
                  type="button"
                  disabled={open.stock_status === 'sold_out'}
                  onClick={() => {
                    const color = selColor || { name: 'Standard', hex: '#0A0506' };
                    addToCart(open, size || open.sizes?.[0] || 'One size', color);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A0A0F] text-[#F4EBDD] text-[11px] font-extrabold uppercase tracking-[0.16em] min-h-[40px] hover:bg-[#3B0A17] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{open.stock_status === 'sold_out' ? 'Sold out' : 'Add to bag'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(open)}
                  className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#1A0A0F] underline underline-offset-4 decoration-[#1A0A0F]/40 hover:decoration-[#1A0A0F]"
                >
                  <span>See availability</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
