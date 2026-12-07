import { useLayoutEffect, useState, type RefObject } from 'react';

/** Tracks the content-box width of an element so SVG can be laid out at true pixel size. */
export function useElementWidth(ref: RefObject<HTMLElement | null>, fallback = 720): number {
  const [width, setWidth] = useState(fallback);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const update = () => setWidth(Math.round(element.getBoundingClientRect().width) || fallback);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, fallback]);

  return width;
}
