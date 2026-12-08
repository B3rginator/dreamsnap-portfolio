import { useLayoutEffect, useState, type RefObject } from 'react';

/** Tracks an element's content width so SVG can be laid out in real pixels. */
export function useElementWidth(ref: RefObject<HTMLElement | null>, fallback: number): number {
  const [width, setWidth] = useState(fallback);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const update = () => {
      if (element.clientWidth > 0) {
        setWidth(element.clientWidth);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

/** Number of mosaic columns for the container's width (4 / 3 / 2 / 1). */
export function useMosaicColumns(ref: RefObject<HTMLElement | null>): number {
  const columnsFor = (width: number) => (width >= 1200 ? 4 : width >= 800 ? 3 : width >= 520 ? 2 : 1);
  const [columns, setColumns] = useState(() => columnsFor(window.innerWidth));

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const update = () => setColumns(columnsFor(element.clientWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return columns;
}
