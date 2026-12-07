import type { CSSProperties } from 'react';

/** Typed helper for inline CSS custom properties. */
export function cssVars(values: Record<string, string | number>): CSSProperties {
  return values as CSSProperties;
}

/** Scalloped circle outline (used for sticker and rosette silhouettes). */
export function scallopPath(cx: number, cy: number, radius: number, bumps: number): string {
  const step = (Math.PI * 2) / bumps;
  const arcRadius = ((2 * radius * Math.sin(step / 2)) / 2) * 1.14;
  const point = (index: number) => {
    const angle = index * step - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  };

  let path = `M${point(0)}`;
  for (let index = 1; index <= bumps; index += 1) {
    path += `A${arcRadius.toFixed(2)} ${arcRadius.toFixed(2)} 0 0 1 ${point(index % bumps)}`;
  }
  return `${path}Z`;
}

/** Five-point star centred on 0,0 with the given outer radius. */
export function starPath(outer: number, inner = outer * 0.46): string {
  const points = Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * index - Math.PI / 2;
    return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
}
