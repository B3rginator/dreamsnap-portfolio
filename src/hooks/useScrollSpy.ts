import { useEffect, type RefObject } from 'react';

/**
 * Highlights the nav link of the section in view and mirrors it to aria-current.
 * Native `scroll-target-group` + `:target-current` where available (CSS does the visual part,
 * aria-current is synced when scrolling ends); IntersectionObserver everywhere else.
 */
export function useScrollSpy(navRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];

    const mark = (active: Element | null) => {
      for (const link of links) {
        if (link === active) {
          link.setAttribute('aria-current', 'true');
          link.dataset.current = '';
        } else {
          link.removeAttribute('aria-current');
          delete link.dataset.current;
        }
      }
    };

    if (CSS.supports('scroll-target-group: auto')) {
      // The visual state is pure CSS (:target-current); only aria-current is synced here,
      // after the browser has updated the pseudo-class (scrollend fires slightly early).
      let frame = 0;
      const sync = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            try {
              const current = nav.querySelector('a:target-current');
              for (const link of links) {
                if (link === current) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
              }
            } catch {
              // Pseudo-class not understood: leave the state untouched.
            }
          });
        });
      };
      sync();
      document.addEventListener('scrollend', sync);
      return () => {
        cancelAnimationFrame(frame);
        document.removeEventListener('scrollend', sync);
      };
    }

    const sections = links
      .map((link) => document.getElementById(link.hash.slice(1)))
      .filter((section): section is HTMLElement => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((entry) => entry.isIntersecting).at(-1);
        if (hit) {
          mark(links.find((link) => link.hash === `#${hit.target.id}`) ?? null);
        }
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [navRef]);
}
