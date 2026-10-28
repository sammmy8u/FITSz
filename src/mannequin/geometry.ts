// Geometry helpers for the SVG mannequin. Everything is drawn on a 320 x 640 canvas, centred on x = 160.

/** [x, y, corner?]. A third value of 1 keeps that point as a sharp corner instead of smoothing it. */
export type Pt = [number, number, number?];

export const CX = 160;

const f = (n: number) => Math.round(n * 100) / 100;

export const mirrorPt = (p: Pt, cx = CX): Pt => [2 * cx - p[0], p[1], p[2]];

/** Smooth closed outline through the points (Catmull-Rom converted to cubic Beziers). */
export function smoothClosed(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1: [number, number] = p1[2] ? [p1[0], p1[1]] : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: [number, number] = p2[2] ? [p2[0], p2[1]] : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

/** Open smooth curve through the points. */
export function smoothOpen(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, n - 1)];
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/**
 * Left half of a symmetrical shape, listed from the top-centre point down to the bottom-centre point.
 * Returns the full closed point list (left side, then the mirrored right side).
 */
export function sym(left: Pt[], cx = CX): Pt[] {
  const right = left.slice(1, -1).reverse().map((p) => mirrorPt(p, cx));
  return [...left, ...right];
}

export const symPath = (left: Pt[], cx = CX) => smoothClosed(sym(left, cx));

export interface LimbSpec {
  centre: Pt[]; // centre line from top to bottom
  widths: number[]; // half-width at each centre point
}

export const mirrorLimb = (l: LimbSpec): LimbSpec => ({
  centre: l.centre.map((p) => mirrorPt(p)),
  widths: l.widths,
});

/**
 * Outline of a tube-like part (arm, leg, sleeve, trouser leg) following a centre line.
 * t0..t1 select which stretch of the limb to cover (0 = top, 1 = bottom). padStart/padEnd widen it for clothes.
 */
export function limbOutline(
  limb: LimbSpec,
  t0 = 0,
  t1 = 1,
  padStart = 0,
  padEnd = padStart,
  samples = 7,
  roundTop = false
): Pt[] {
  const { centre, widths } = limb;
  const seg: number[] = [0];
  for (let i = 1; i < centre.length; i++) {
    seg.push(seg[i - 1] + Math.hypot(centre[i][0] - centre[i - 1][0], centre[i][1] - centre[i - 1][1]));
  }
  const total = seg[seg.length - 1];

  const at = (s: number) => {
    let i = 1;
    while (i < seg.length - 1 && s > seg[i]) i++;
    const u = (s - seg[i - 1]) / (seg[i] - seg[i - 1] || 1);
    const x = centre[i - 1][0] + (centre[i][0] - centre[i - 1][0]) * u;
    const y = centre[i - 1][1] + (centre[i][1] - centre[i - 1][1]) * u;
    const w = widths[i - 1] + (widths[i] - widths[i - 1]) * u;
    // direction: blend of the two neighbouring segments for a smoother edge
    const a = centre[Math.max(i - 1, 0)];
    const b = centre[Math.min(i, centre.length - 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    if (u < 0.5 && i > 1) {
      dx = (dx + (centre[i - 1][0] - centre[i - 2][0])) / 2;
      dy = (dy + (centre[i - 1][1] - centre[i - 2][1])) / 2;
    } else if (u >= 0.5 && i < centre.length - 1) {
      dx = (dx + (centre[i + 1][0] - centre[i][0])) / 2;
      dy = (dy + (centre[i + 1][1] - centre[i][1])) / 2;
    }
    const len = Math.hypot(dx, dy) || 1;
    return { x, y, w, nx: -dy / len, ny: dx / len };
  };

  const left: Pt[] = [];
  const right: Pt[] = [];
  let cap: Pt[] = [];
  for (let k = 0; k < samples; k++) {
    const t = t0 + ((t1 - t0) * k) / (samples - 1);
    const p = at(total * t);
    const pad = padStart + (padEnd - padStart) * ((k / (samples - 1)));
    const w = p.w + pad;
    const isTop = k === 0;
    const corner = (isTop && !roundTop) || k === samples - 1 ? 1 : undefined;
    left.push([p.x + p.nx * w, p.y + p.ny * w, corner]);
    right.push([p.x - p.nx * w, p.y - p.ny * w, corner]);
    if (isTop && roundTop) {
      // a rounded cap (shoulder / hip) bulging backwards along the limb
      const dx = p.ny;
      const dy = -p.nx;
      cap = [
        [p.x - p.nx * w * 0.85 - dx * w * 0.32, p.y - p.ny * w * 0.85 - dy * w * 0.32],
        [p.x - dx * w * 0.55, p.y - dy * w * 0.55],
        [p.x + p.nx * w * 0.85 - dx * w * 0.32, p.y + p.ny * w * 0.85 - dy * w * 0.32],
      ];
    }
  }
  return [...left, ...right.reverse(), ...cap];
}

export const limbPath = (limb: LimbSpec, t0 = 0, t1 = 1, padStart = 0, padEnd = padStart, roundTop = false) =>
  smoothClosed(limbOutline(limb, t0, t1, padStart, padEnd, 7, roundTop));

/** Point on a limb's centre line at parameter t (0..1). */
export function limbPoint(limb: LimbSpec, t: number): [number, number] {
  const { centre } = limb;
  const seg: number[] = [0];
  for (let i = 1; i < centre.length; i++) {
    seg.push(seg[i - 1] + Math.hypot(centre[i][0] - centre[i - 1][0], centre[i][1] - centre[i - 1][1]));
  }
  const s = seg[seg.length - 1] * t;
  let i = 1;
  while (i < seg.length - 1 && s > seg[i]) i++;
  const u = (s - seg[i - 1]) / (seg[i] - seg[i - 1] || 1);
  return [
    centre[i - 1][0] + (centre[i][0] - centre[i - 1][0]) * u,
    centre[i - 1][1] + (centre[i][1] - centre[i - 1][1]) * u,
  ];
}

// ------------------------------------------------------------------ colour helpers
const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));

export function parseHex(hex: string): [number, number, number] {
  let h = (hex || '').trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return [110, 110, 110];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** amount from -1 (black) to 1 (white). */
export function shade(hex: string, amount: number): string {
  const [r, g, b] = parseHex(hex);
  const target = amount < 0 ? 0 : 255;
  const a = Math.abs(amount);
  return `rgb(${clamp(r + (target - r) * a)},${clamp(g + (target - g) * a)},${clamp(b + (target - b) * a)})`;
}

export function isLight(hex: string): boolean {
  const [r, g, b] = parseHex(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}
