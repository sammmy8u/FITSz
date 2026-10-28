import React, { useId } from 'react';
import {
  CX,
  LimbSpec,
  Pt,
  isLight,
  limbPath,
  mirrorLimb,
  shade,
  smoothOpen,
  symPath,
} from './geometry';

export type Slot = 'cap' | 'inner' | 'outer' | 'bottom' | 'belt' | 'shoes';

export interface WornItem {
  category: string;
  hex: string;
  title?: string;
}

export type Outfit = Partial<Record<Slot, WornItem | null>>;

export const SLOT_LABEL: Record<Slot, string> = {
  cap: 'Cap',
  inner: 'Top',
  outer: 'Layer',
  bottom: 'Bottoms',
  belt: 'Belt',
  shoes: 'Footwear',
};

export const SLOT_ORDER: Slot[] = ['cap', 'outer', 'inner', 'bottom', 'belt', 'shoes'];

/** Which part of the body a FITSz category is worn on. */
export function slotForCategory(category: string): Slot {
  switch (category) {
    case 'Caps':
      return 'cap';
    case 'Hoodies':
    case 'Jackets & Outerwear':
    case 'Native & Adire Fusion':
      return 'outer';
    case 'Polo Shirts':
    case 'Henleys':
    case 'Basic Tops':
    case 'Tank Tops':
      return 'inner';
    case 'Joggers':
    case 'Sweatpants':
      return 'bottom';
    case 'Belts':
      return 'belt';
    case 'Footwear & Slides':
      return 'shoes';
    default:
      return 'inner';
  }
}

// ------------------------------------------------------------------ body measurements
const ARM: LimbSpec = { centre: [[104, 150], [85, 232], [71, 308]], widths: [15, 11.5, 7.5] };
const ARM_R = mirrorLimb(ARM);
const LEG: LimbSpec = { centre: [[137, 316], [136, 430], [136, 552]], widths: [22, 16, 9.5] };
const LEG_R = mirrorLimb(LEG);
// trouser legs start higher so they meet the pelvis block
const PANT_LEG: LimbSpec = { centre: [[137, 318], [136, 430], [136, 548]], widths: [27, 19, 12] };
const WIDE_LEG: LimbSpec = { centre: [[137, 318], [136, 430], [136, 548]], widths: [27, 24, 22] };

const TORSO: Pt[] = [
  [160, 127], [145, 128], [127, 132], [110, 141], [104, 155], [109, 185], [118, 225], [121, 252],
  [117, 282], [113, 308], [128, 324], [160, 330],
];
const NECK: Pt[] = [[160, 96], [150, 98], [149, 112], [145, 128], [160, 136]];
const HEAD: Pt[] = [[160, 36], [146, 39], [135, 52], [134, 70], [139, 88], [150, 101], [160, 104]];

const poly = (pts: [number, number][]) => 'M' + pts.map((p) => `${p[0]} ${p[1]}`).join('L') + 'Z';

// ------------------------------------------------------------------ garment shapes (left half, top-centre to bottom-centre)
const teeBody = (hem: number, half = 54): Pt[] => [
  [160, 143], [152, 140], [147, 129, 1], [128, 132], [CX - half + 2, 141],
  [CX - half - 1, 175], [CX - half, 215], [CX - half, 258],
  [CX - half, hem - 5, 1], [CX - half + 24, hem - 1], [160, hem],
];

const tankBody = (hem: number): Pt[] => [
  [160, 152], [151, 147], [146, 138], [143, 128, 1], [131, 129, 1], [124, 146], [116, 166],
  [114, 190], [116, 225], [118, 255], [119, hem - 5, 1], [138, hem - 1], [160, hem],
];

const hoodBody = (hem: number): Pt[] => [
  [160, 152], [150, 149], [143, 136, 1], [127, 134], [106, 142], [100, 178], [100, 222], [100, 262],
  [101, hem - 4, 1], [130, hem], [160, hem + 1],
];

const jacketBody = (hem: number): Pt[] => [
  [160, 146], [150, 142], [144, 130, 1], [127, 133], [106, 141], [101, 178], [101, 222], [102, 262],
  [103, hem - 3, 1], [130, hem], [160, hem + 1],
];

const tunicBody: Pt[] = [
  [160, 150], [150, 146], [146, 131, 1], [128, 134], [106, 143], [103, 180], [104, 225], [100, 300],
  [95, 380], [93, 424, 1], [128, 428], [160, 429],
];

const pelvis: Pt[] = [[160, 266], [110, 268, 1], [108, 298], [112, 330], [126, 348], [144, 354], [160, 354]];

// ------------------------------------------------------------------ small building blocks
interface PartProps {
  d: string;
  fill: string;
  uid: string;
  outline?: boolean;
  opacity?: number;
}

const Part: React.FC<PartProps> = ({ d, fill, uid, outline = true, opacity = 1 }) => (
  <g opacity={opacity}>
    <path d={d} fill={fill} stroke={outline ? 'rgba(0,0,0,0.38)' : 'none'} strokeWidth={0.9} strokeLinejoin="round" />
    <path d={d} fill={`url(#${uid}-sh)`} />
  </g>
);

const Fold: React.FC<{ d: string; light?: boolean; width?: number }> = ({ d, light, width = 1 }) => (
  <path d={d} fill="none" stroke={light ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.2)'} strokeWidth={width} strokeLinecap="round" />
);

const Dot: React.FC<{ x: number; y: number; r?: number; fill?: string }> = ({ x, y, r = 1.8, fill = 'rgba(255,255,255,0.8)' }) => (
  <circle cx={x} cy={y} r={r} fill={fill} stroke="rgba(0,0,0,0.3)" strokeWidth={0.4} />
);

// ------------------------------------------------------------------ main component
interface MannequinFigureProps {
  outfit: Outfit;
  className?: string;
}

export const MannequinFigure: React.FC<MannequinFigureProps> = ({ outfit, className }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { cap, inner, outer, bottom, belt, shoes } = outfit;

  const layered = !!outer && !!inner && outer.category !== 'Native & Adire Fusion';
  const isTunic = outer?.category === 'Native & Adire Fusion';
  const innerHem = layered ? 322 : 308;
  const outerHem = outer?.category === 'Jackets & Outerwear' ? 304 : 296;

  const skin = `url(#${uid}-skin)`;

  return (
    <svg viewBox="0 0 320 640" className={className} role="img" aria-label="Mannequin wearing your selected pieces">
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a89b8a" />
          <stop offset="0.32" stopColor="#ece3d5" />
          <stop offset="0.68" stopColor="#d6ccbc" />
          <stop offset="1" stopColor="#968a78" />
        </linearGradient>
        <linearGradient id={`${uid}-sh`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.32" />
          <stop offset="0.2" stopColor="#000" stopOpacity="0.04" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.66" stopColor="#000" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000" stopOpacity="0.34" />
        </linearGradient>
        <radialGradient id={`${uid}-base`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#E8CB7A" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#D4AF37" stopOpacity="0.18" />
          <stop offset="1" stopColor="#D4AF37" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-plinth`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#3a2a14" />
          <stop offset="0.5" stopColor="#a8873a" />
          <stop offset="1" stopColor="#3a2a14" />
        </linearGradient>
        <filter id={`${uid}-drop`} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#000" floodOpacity="0.4" />
        </filter>
        <pattern id={`${uid}-adire`} width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="8" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" />
          <circle cx="11" cy="11" r="3.6" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="3" fill="rgba(255,255,255,0.3)" />
          <circle cx="22" cy="22" r="3" fill="rgba(255,255,255,0.3)" />
        </pattern>
      </defs>

      {/* pedestal */}
      <ellipse cx="160" cy="590" rx="128" ry="22" fill={`url(#${uid}-base)`} />
      <ellipse cx="160" cy="592" rx="104" ry="13" fill={`url(#${uid}-plinth)`} />
      <ellipse cx="160" cy="588" rx="104" ry="13" fill="#1a0f12" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1" />

      {/* ---------- body ---------- */}
      <path d={limbPath(LEG, 0, 1)} fill={skin} />
      <path d={limbPath(LEG_R, 0, 1)} fill={skin} />
      {!shoes && (
        <>
          <ellipse cx="136" cy="566" rx="14" ry="11" fill={skin} />
          <ellipse cx="184" cy="566" rx="14" ry="11" fill={skin} />
        </>
      )}
      <path d={symPath(TORSO)} fill={skin} />
      <path d={symPath(NECK)} fill={skin} />
      <path d={symPath(HEAD)} fill={skin} />
      <path d={limbPath(ARM, 0, 1, 0, 0, true)} fill={skin} />
      <path d={limbPath(ARM_R, 0, 1, 0, 0, true)} fill={skin} />
      <ellipse cx="67" cy="325" rx="7.5" ry="13.5" transform="rotate(13 67 325)" fill={skin} />
      <ellipse cx="253" cy="325" rx="7.5" ry="13.5" transform="rotate(-13 253 325)" fill={skin} />

      {/* ---------- footwear ---------- */}
      {shoes && <Shoes uid={uid} item={shoes} />}

      {/* ---------- bottoms ---------- */}
      {bottom && <Bottoms uid={uid} item={bottom} />}

      {/* ---------- inner top ---------- */}
      {inner && <TopGarment uid={uid} item={inner} hem={innerHem} />}

      {/* ---------- outer layer ---------- */}
      {outer && !isTunic && <OuterGarment uid={uid} item={outer} hem={outerHem} />}
      {outer && isTunic && <Tunic uid={uid} item={outer} />}

      {/* ---------- belt ---------- */}
      {belt && !outer && <Belt uid={uid} item={belt} />}

      {/* ---------- cap ---------- */}
      {cap && <Cap uid={uid} item={cap} />}

    </svg>
  );
};

// ------------------------------------------------------------------ cap
const Cap: React.FC<{ uid: string; item: WornItem }> = ({ uid, item }) => {
  const c = item.hex;
  const crown = 'M130 68C126 42 141 28 160 28C179 28 194 42 190 68C178 65 142 65 130 68Z';
  const brim = 'M134 67C147 75 173 75 186 67C187 80 174 88 160 88C146 88 133 80 134 67Z';
  return (
    <g filter={`url(#${uid}-drop)`}>
      <Part d={crown} fill={c} uid={uid} />
      <Part d={brim} fill={shade(c, -0.25)} uid={uid} />
      <Fold d="M160 28L160 64" />
      <Fold d="M146 32C142 44 141 54 142 64" />
      <Fold d="M174 32C178 44 179 54 178 64" />
      <circle cx="160" cy="28" r="3.2" fill={shade(c, -0.15)} stroke="rgba(0,0,0,0.35)" strokeWidth="0.6" />
      <Fold d="M133 66C146 63 174 63 187 66" light />
    </g>
  );
};

// ------------------------------------------------------------------ belt
const Belt: React.FC<{ uid: string; item: WornItem }> = ({ uid, item }) => {
  const c = item.hex;
  const band = symPath([[160, 261], [107, 262, 1], [107, 276, 1], [160, 277]]);
  return (
    <g filter={`url(#${uid}-drop)`}>
      <Part d={band} fill={c} uid={uid} />
      {[176, 184, 192, 200].map((x) => (
        <circle key={x} cx={x + 14} cy="269" r="1.5" fill="rgba(0,0,0,0.45)" />
      ))}
      <rect x="149" y="258" width="22" height="22" rx="4" fill="none" stroke="#D4AF37" strokeWidth="3.4" />
      <rect x="149" y="258" width="22" height="22" rx="4" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
      <path d="M160 262L160 276" stroke="#E8CB7A" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
};

// ------------------------------------------------------------------ shoes
const Shoes: React.FC<{ uid: string; item: WornItem }> = ({ uid, item }) => {
  const c = item.hex;
  const slide = /slide|slipper|sandal|palm/i.test(item.title || '');
  const shoe = (cx: number) =>
    slide ? (
      <g key={cx}>
        <Part d={`M${cx - 19} 568C${cx - 19} 562 ${cx + 19} 562 ${cx + 19} 568L${cx + 20} 578C${cx + 20} 583 ${cx - 20} 583 ${cx - 20} 578Z`} fill="#2b221f" uid={uid} />
        <Part d={`M${cx - 17} 568C${cx - 12} 553 ${cx + 12} 553 ${cx + 17} 568L${cx + 17} 573C${cx + 10} 563 ${cx - 10} 563 ${cx - 17} 573Z`} fill={c} uid={uid} />
      </g>
    ) : (
      <g key={cx}>
        <Part
          d={`M${cx - 13} 549C${cx - 13} 545 ${cx + 13} 545 ${cx + 13} 549L${cx + 17} 563C${cx + 21} 571 ${cx + 20} 574 ${cx + 18} 575L${cx - 18} 575C${cx - 20} 574 ${cx - 21} 571 ${cx - 17} 563Z`}
          fill={c}
          uid={uid}
        />
        <path d={`M${cx - 19} 572L${cx + 19} 572L${cx + 21} 580C${cx + 21} 584 ${cx - 21} 584 ${cx - 21} 580Z`} fill="#EFE8DA" stroke="rgba(0,0,0,0.4)" strokeWidth="0.8" />
        <ellipse cx={cx} cy="566" rx="9" ry="5" fill={shade(c, isLight(c) ? -0.12 : 0.14)} opacity="0.9" />
        {[552, 556, 560].map((y) => (
          <path key={y} d={`M${cx - 6} ${y}L${cx + 6} ${y}`} stroke="rgba(255,255,255,0.7)" strokeWidth="1.4" strokeLinecap="round" />
        ))}
      </g>
    );
  return (
    <g filter={`url(#${uid}-drop)`}>
      {shoe(136)}
      {shoe(184)}
    </g>
  );
};

// ------------------------------------------------------------------ bottoms
const Bottoms: React.FC<{ uid: string; item: WornItem }> = ({ uid, item }) => {
  const c = item.hex;
  const wide = item.category === 'Sweatpants';
  const leg = wide ? WIDE_LEG : PANT_LEG;
  const legR = mirrorLimb(leg);
  const band = shade(c, -0.2);
  return (
    <g filter={`url(#${uid}-drop)`}>
      <Part d={limbPath(leg, 0, 1, 0, 0)} fill={c} uid={uid} />
      <Part d={limbPath(legR, 0, 1, 0, 0)} fill={c} uid={uid} />
      <Part d={symPath(pelvis)} fill={c} uid={uid} />
      {/* knee creases */}
      <Fold d="M124 400C132 404 142 404 150 400" />
      <Fold d="M170 400C178 404 188 404 196 400" />
      <Fold d="M123 330C130 338 138 346 146 350" light />
      <Fold d="M197 330C190 338 182 346 174 350" light />
      {/* cuffs */}
      <Part d={limbPath(leg, 0.93, 1, wide ? 1 : -1, wide ? 1 : -1)} fill={band} uid={uid} />
      <Part d={limbPath(legR, 0.93, 1, wide ? 1 : -1, wide ? 1 : -1)} fill={band} uid={uid} />
      {/* crotch seam + waistband */}
      <path d="M160 284L160 352" stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
      <Part d={symPath([[160, 266], [110, 267, 1], [110, 283, 1], [160, 285]])} fill={band} uid={uid} />
      <path d="M154 285C152 296 150 304 150 312M166 285C168 296 170 304 170 312" stroke="rgba(244,235,221,0.85)" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <circle cx="150" cy="313" r="1.8" fill="rgba(244,235,221,0.9)" />
      <circle cx="170" cy="313" r="1.8" fill="rgba(244,235,221,0.9)" />
    </g>
  );
};

// ------------------------------------------------------------------ tops (tee / polo / henley / tank)
const TopGarment: React.FC<{ uid: string; item: WornItem; hem: number }> = ({ uid, item, hem }) => {
  const c = item.hex;
  const cat = item.category;
  const trim = shade(c, isLight(c) ? -0.18 : 0.16);

  if (cat === 'Tank Tops') {
    return (
      <g filter={`url(#${uid}-drop)`}>
        <Part d={symPath(tankBody(hem))} fill={c} uid={uid} />
        <Fold d="M128 200C140 210 150 214 160 215" />
        <Fold d="M192 200C180 210 170 214 160 215" />
        <path d={smoothOpen([[143, 129], [146, 138], [151, 147], [160, 152], [169, 147], [174, 138], [177, 129]])} fill="none" stroke={trim} strokeWidth="2" />
      </g>
    );
  }

  const sleeve = limbPath(ARM, 0, 0.42, 5, 6.5, true);
  const sleeveR = limbPath(ARM_R, 0, 0.42, 5, 6.5, true);
  return (
    <g filter={`url(#${uid}-drop)`}>
      <Part d={symPath(teeBody(hem))} fill={c} uid={uid} />
      <Part d={sleeve} fill={c} uid={uid} />
      <Part d={sleeveR} fill={c} uid={uid} />
      <Fold d="M122 215C128 232 130 246 128 262" />
      <Fold d="M198 215C192 232 190 246 192 262" />
      <Fold d={`M132 ${hem - 18}C146 ${hem - 12} 174 ${hem - 12} 188 ${hem - 18}`} light />
      {cat === 'Polo Shirts' && (
        <>
          <Part d={limbPath(ARM, 0.36, 0.42, 5.5, 6.5)} fill={trim} uid={uid} />
          <Part d={limbPath(ARM_R, 0.36, 0.42, 5.5, 6.5)} fill={trim} uid={uid} />
          <path d="M160 142L160 180" stroke="rgba(0,0,0,0.28)" strokeWidth="5" strokeLinecap="round" />
          <Dot x={160} y={152} />
          <Dot x={160} y={166} />
          <Part d={poly([[147, 124], [160, 142], [152, 152], [136, 134]])} fill={trim} uid={uid} />
          <Part d={poly([[173, 124], [160, 142], [168, 152], [184, 134]])} fill={trim} uid={uid} />
        </>
      )}
      {cat === 'Henleys' && (
        <>
          <path d={smoothOpen([[147, 129], [151, 139], [160, 143], [169, 139], [173, 129]])} fill="none" stroke={trim} strokeWidth="3" />
          <path d="M160 143L160 178" stroke={trim} strokeWidth="7" strokeLinecap="round" />
          <Dot x={160} y={150} />
          <Dot x={160} y={160} />
          <Dot x={160} y={170} />
        </>
      )}
      {cat !== 'Polo Shirts' && cat !== 'Henleys' && (
        <path d={smoothOpen([[147, 129], [151, 139], [160, 143], [169, 139], [173, 129]])} fill="none" stroke={trim} strokeWidth="3" />
      )}
    </g>
  );
};

// ------------------------------------------------------------------ hoodie / jacket
const OuterGarment: React.FC<{ uid: string; item: WornItem; hem: number }> = ({ uid, item, hem }) => {
  const c = item.hex;
  const isJacket = item.category === 'Jackets & Outerwear';
  const dark = shade(c, -0.22);
  const inside = shade(c, -0.42);

  const body = symPath(isJacket ? jacketBody(hem) : hoodBody(hem));
  const sleeveMain = limbPath(ARM, 0, 0.9, 6, 6, true);
  const sleeveMainR = limbPath(ARM_R, 0, 0.9, 6, 6, true);
  const cuff = limbPath(ARM, 0.88, 0.97, 4.5);
  const cuffR = limbPath(ARM_R, 0.88, 0.97, 4.5);
  const hemBand = symPath([[160, hem - 13], [100, hem - 13, 1], [101, hem - 4, 1], [130, hem], [160, hem + 1]]);

  return (
    <g filter={`url(#${uid}-drop)`}>
      {!isJacket && (
        <>
          {/* hood resting behind the neck */}
          <ellipse cx="160" cy="130" rx="41" ry="22" fill={c} stroke="rgba(0,0,0,0.38)" strokeWidth="0.9" />
          <ellipse cx="160" cy="130" rx="41" ry="22" fill={`url(#${uid}-sh)`} />
          <ellipse cx="160" cy="127" rx="27" ry="13" fill={inside} />
          <path d={symPath([[160, 96], [150, 98], [149, 112], [145, 128], [160, 136]])} fill={`url(#${uid}-skin)`} />
        </>
      )}
      <Part d={body} fill={c} uid={uid} />
      <Part d={sleeveMain} fill={c} uid={uid} />
      <Part d={sleeveMainR} fill={c} uid={uid} />
      <Part d={cuff} fill={dark} uid={uid} />
      <Part d={cuffR} fill={dark} uid={uid} />
      <Part d={hemBand} fill={dark} uid={uid} />
      <Fold d="M118 205C124 228 126 246 124 262" />
      <Fold d="M202 205C196 228 194 246 196 262" />
      <Fold d={`M60 ${200}C70 ${212} 76 ${222} 78 ${232}`} />

      {isJacket ? (
        <>
          {/* stand collar */}
          <Part d={symPath([[160, 133], [152, 127], [146, 120, 1], [141, 126, 1], [148, 139], [160, 145]])} fill={dark} uid={uid} />
          {/* zip */}
          <path d={`M160 145L160 ${hem - 13}`} stroke="rgba(0,0,0,0.5)" strokeWidth="3" />
          <path d={`M160 145L160 ${hem - 13}`} stroke="rgba(232,203,122,0.9)" strokeWidth="1" strokeDasharray="2 2" />
          <rect x="157.5" y="146" width="5" height="10" rx="1.5" fill="#E8CB7A" stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
          {/* pockets */}
          <path d="M120 238C122 256 124 272 126 286" stroke="rgba(0,0,0,0.38)" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M200 238C198 256 196 272 194 286" stroke="rgba(0,0,0,0.38)" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M128 176L144 178M192 176L176 178" stroke="rgba(0,0,0,0.3)" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* kangaroo pocket */}
          <Part d={poly([[127, hem - 54], [193, hem - 54], [199, hem - 14], [121, hem - 14]])} fill={shade(c, -0.08)} uid={uid} />
          <path d={`M127 ${hem - 52}L122 ${hem - 22}M193 ${hem - 52}L198 ${hem - 22}`} stroke="rgba(0,0,0,0.3)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          {/* drawstrings */}
          <path d="M152 143C150 160 150 176 151 196M168 143C170 160 170 176 169 196" stroke="rgba(244,235,221,0.9)" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <circle cx="151" cy="198" r="2.2" fill="rgba(244,235,221,0.95)" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
          <circle cx="169" cy="198" r="2.2" fill="rgba(244,235,221,0.95)" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
          <path d={smoothOpen([[143, 136], [148, 146], [160, 152], [172, 146], [177, 136]])} fill="none" stroke={dark} strokeWidth="2.4" />
        </>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ native / adire tunic
const Tunic: React.FC<{ uid: string; item: WornItem }> = ({ uid, item }) => {
  const c = item.hex;
  const gold = '#E2C26B';
  const sleeve = limbPath(ARM, 0, 0.8, 8, 17, true);
  const sleeveR = limbPath(ARM_R, 0, 0.8, 8, 17, true);
  const sleeveEnd = limbPath(ARM, 0.74, 0.8, 16, 17);
  const sleeveEndR = limbPath(ARM_R, 0.74, 0.8, 16, 17);
  const body = symPath(tunicBody);
  return (
    <g filter={`url(#${uid}-drop)`}>
      <Part d={body} fill={c} uid={uid} />
      <path d={body} fill={`url(#${uid}-adire)`} opacity="0.5" />
      <Part d={sleeve} fill={c} uid={uid} />
      <path d={sleeve} fill={`url(#${uid}-adire)`} opacity="0.5" />
      <Part d={sleeveR} fill={c} uid={uid} />
      <path d={sleeveR} fill={`url(#${uid}-adire)`} opacity="0.5" />
      <Part d={sleeveEnd} fill={gold} uid={uid} />
      <Part d={sleeveEndR} fill={gold} uid={uid} />
      {/* side slits */}
      <path d="M101 340L94 424L108 426Z" fill="rgba(0,0,0,0.28)" />
      <path d="M219 340L226 424L212 426Z" fill="rgba(0,0,0,0.28)" />
      {/* gold embroidery: collar, placket, hem */}
      <path d={smoothOpen([[146, 131], [150, 145], [160, 151], [170, 145], [174, 131]])} fill="none" stroke={gold} strokeWidth="3" />
      <path d="M160 151L160 236" stroke={gold} strokeWidth="3" />
      <path d="M154 236L160 246L166 236" stroke={gold} strokeWidth="2.4" fill="none" strokeLinejoin="round" />
      <path d="M96 419C120 423 200 423 224 419" stroke={gold} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Fold d="M122 250C120 300 116 350 112 400" />
      <Fold d="M198 250C200 300 204 350 208 400" />
    </g>
  );
};
