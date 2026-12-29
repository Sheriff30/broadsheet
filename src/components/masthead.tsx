'use client';

import { type CSSProperties, useEffect, useRef } from 'react';

/** The name across the page. The letters near the pointer take more room, and the others make way. */
export function Masthead({ name, isLatin }: { name: string; isLatin: boolean }) {
  const row = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = row.current;
    if (!box || !isLatin || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = [...box.children].filter((letter) => letter instanceof HTMLElement);
    let frame = 0;
    const spread = (x: number | null) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { left, width } = box.getBoundingClientRect();
        for (const [index, letter] of letters.entries()) {
          const middle = left + ((index + 0.5) / letters.length) * width;
          const near = x === null ? 0.5 : Math.max(0, 1 - Math.abs(x - middle) / (width * 0.32));
          letter.style.setProperty('--near', near.toFixed(3));
        }
      });
    };
    const handleMove = (event: PointerEvent) => spread(event.clientX);
    const handleLeave = () => spread(null);
    const area = box.parentElement ?? box;
    area.addEventListener('pointermove', handleMove);
    area.addEventListener('pointerleave', handleLeave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener('pointermove', handleMove);
      area.removeEventListener('pointerleave', handleLeave);
    };
  }, [isLatin]);
  return (
    <h1 className="masthead font-display" aria-label={name}>
      <span ref={row} aria-hidden="true">
        {isLatin
          ? [...name].map((letter, index) => (
              <span key={index} style={{ '--n': index } as CSSProperties}>
                {letter}
              </span>
            ))
          : name}
      </span>
    </h1>
  );
}
