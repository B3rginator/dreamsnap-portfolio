import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** Content-box width of an element, kept up to date with a ResizeObserver. */
export function useElementWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    setWidth(Math.round(element.getBoundingClientRect().width));
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}

/** Publishes an element's height as a CSS custom property on :root (used by sticky offsets). */
export function useHeightVariable(ref: RefObject<HTMLElement | null>, name: string, extra = 0) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const root = document.documentElement;
    const publish = () => {
      root.style.setProperty(name, `${Math.ceil(element.getBoundingClientRect().height + extra)}px`);
    };

    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty(name);
    };
  }, [ref, name, extra]);
}
