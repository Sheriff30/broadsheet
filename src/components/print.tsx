import { cn } from '@/lib/cn';
import type { Art } from '@/lib/story';

/* Ordinary things, each as one flat shape on a 200 × 200 plate. */
const SHAPES: Record<Art, string> = {
  chair: 'M58 22h14v72h66V22h14v158h-14v-62H72v62H58zM72 36v14h66V36zM72 62v14h66V62z',
  key: 'M62 44a38 38 0 1 0 14 73l14 14v18h18v18h18v18h34v-30l-51-51A38 38 0 0 0 62 44zm-4 20a14 14 0 1 1 0 28 14 14 0 0 1 0-28z',
  spoon:
    'M134 20c26 0 46 20 44 46-2 24-24 44-52 44-10 0-18-2-24-6L42 176c-6 8-18 8-22 0-3-6-1-13 6-18l66-64c-5-8-8-16-6-28 4-28 24-46 48-46z',
  umbrella:
    'M94 16h12v10c48 4 82 40 86 86-12-14-30-14-42 0-10-14-28-16-44-3v53c0 32-46 34-48 4h13c1 14 22 13 22-4v-53c-16-13-34-11-44 3-12-14-30-14-41 0 4-46 38-82 86-86z',
  lamp: 'M70 24h60l28 72H42zM94 96h12v68h32v14H62v-14h32zM118 102h5v30h-5z',
  kettle:
    'M84 36c0-18 32-18 32 0v8c30 4 50 22 56 48l20-20 6 8-24 46c2 20-2 38-10 50H50c-20-26-24-60-6-94 4-8 10-14 18-19-14 4-26 18-30 36l-12-3c6-34 30-52 64-52zM60 176h84v8H60z',
  stairs: 'M14 180v-32h36v-32h36V84h36V52h36V20h30v160z',
  door: 'M48 14h104v166h20v10H28v-10h20zM64 32v44h30V32zM106 32v44h30V32zM64 94v70h30V94zM106 94v8h30v-8zM106 116v48h30v-48zM124 104a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
};
const INKS = ['#00aeef', '#ec008c', '#ffe600'] as const;
/** Where each plate lands, for a few ways of printing: [x, y, turn, size]. */
const WAYS: [number, number, number, number][][] = [
  [
    [-5, -3, 0, 1],
    [6, 3, 0, 1],
    [0, 9, 0, 1],
  ],
  [
    [-34, -8, -9, 0.92],
    [30, 6, 8, 0.92],
    [0, 0, 0, 1.12],
  ],
  [
    [0, 0, 0, 1.3],
    [-22, 22, 0, 0.66],
    [30, -18, 14, 0.8],
  ],
  [
    [-26, 0, 0, 0.9],
    [0, 0, 90, 1.05],
    [26, 8, 0, 0.9],
  ],
];

/** A thing printed in cyan, magenta and yellow, one over the other. Reach for it and the plates slip. */
export const Print = ({ art, way = 0, className }: { art: Art; way?: number; className?: string }) => (
  <svg
    viewBox="0 0 200 200"
    aria-hidden="true"
    preserveAspectRatio="xMidYMid slice"
    className={cn('print block', className)}
  >
    {(WAYS[way % WAYS.length] ?? []).map(([x, y, turn, size], plate) => (
      <g key={plate} className={`plate plate-${plate}`}>
        <path
          d={SHAPES[art]}
          fill={INKS[plate]}
          fillRule="evenodd"
          transform={`translate(${100 + x} ${100 + y}) rotate(${turn}) scale(${size}) translate(-100 -100)`}
        />
      </g>
    ))}
  </svg>
);
