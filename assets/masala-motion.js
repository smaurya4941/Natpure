/**
 * Masala motion — scroll reveal.
 * Elements: [data-reveal] (optional value: fade | zoom | mask)
 * Stagger:  [data-reveal-stagger] → each [data-reveal] child gets --reveal-index
 *
 * Active only when <html> has .masala-motion (added in <head> when the theme's
 * "Reveal sections on scroll" setting is on and reduced motion is not requested).
 * Re-binds when sections are re-rendered in the Theme Editor.
 */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('masala-motion')) return;

  const designMode = Boolean(window.Shopify && window.Shopify.designMode);

  const reveal = (el) => el.classList.add('is-revealed');

  const observer =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              reveal(entry.target);
              observer.unobserve(entry.target);
            });
          },
          { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
        )
      : null;

  const bind = (scope = document) => {
    scope.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
      group.querySelectorAll('[data-reveal]').forEach((child, index) => {
        child.style.setProperty('--reveal-index', String(index % 8));
      });
    });

    scope.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
      // In the editor, or without IntersectionObserver, just show content.
      if (designMode || !observer) return reveal(el);
      observer.observe(el);
    });
  };

  const init = () => {
    bind();
    root.classList.add('masala-motion-ready');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  document.addEventListener('shopify:section:load', (event) => bind(event.target));
})();
