import { useEffect, useState, type RefObject } from 'react';

/** Highlights the nav link of the section in view: native scroll-target-group where available, IntersectionObserver otherwise. */
export function useScrollSpy(navRef: RefObject<HTMLElement | null>, ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');

  useEffect(() => {
    if (CSS.supports('scroll-target-group: auto')) {
      const sync = () => {
        const current = navRef.current?.querySelector<HTMLAnchorElement>('a:target-current');
        setActive(current ? current.hash.slice(1) : null);
      };
      sync();
      document.addEventListener('scrollend', sync);
      return () => document.removeEventListener('scrollend', sync);
    }

    const sections = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.intersectionRatio);
          } else {
            visible.delete(entry.target.id);
          }
        }
        const first = sections.find((section) => visible.has(section.id));
        setActive(first ? first.id : null);
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [key, navRef]);

  return active;
}
