import { caps } from './capabilities';

/**
 * Scroll reveals for every [data-reveal] element — including ones that mount
 * later (e.g. GitHub cards after their fetch). CSS does the animating; this
 * only sets `data-in` when an element enters the viewport (a data attribute,
 * so React re-rendering an element's className never un-reveals it).
 */
export function initReveals(): () => void {
  if (caps.reducedMotion || typeof IntersectionObserver === 'undefined') return () => undefined;
  document.documentElement.classList.add('reveal-on');

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          (e.target as HTMLElement).dataset.in = '1';
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );

  const observe = (root: ParentNode) => {
    root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-in])').forEach((el) => io.observe(el));
  };
  observe(document);

  const mo = new MutationObserver((records) => {
    for (const r of records) {
      r.addedNodes.forEach((n) => {
        if (n instanceof HTMLElement) {
          if (n.matches('[data-reveal]')) io.observe(n);
          observe(n);
        }
      });
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  return () => {
    io.disconnect();
    mo.disconnect();
    document.documentElement.classList.remove('reveal-on');
  };
}
