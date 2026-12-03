/**
 * Masala motion — scroll reveal + parallax.
 *
 * Reveal:   [data-reveal] (optional value: fade | zoom | mask)
 * Stagger:  [data-reveal-stagger] → each [data-reveal] child gets --reveal-index
 * Parallax: [data-parallax="0.12"] → translateY by (distance from viewport centre × speed),
 *           clamped to ±[data-parallax-max] px (default 32) so nothing drifts out of its
 *           section; applied through --parallax so components decide what moves.
 *
 * Active only when <html> has .masala-motion (added in <head> when the theme's
 * "Reveal content on scroll" setting is on and reduced motion is not requested).
 * Re-binds when sections are re-rendered in the Theme Editor.
 */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('masala-motion')) return;

  const designMode = Boolean(window.Shopify && window.Shopify.designMode);

  /* ---------- Reveal ---------- */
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

  /* ---------- Parallax ---------- */
  const parallaxItems = new Set();
  const inView = new Set();
  let ticking = false;

  const parallaxObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) inView.add(entry.target);
              else inView.delete(entry.target);
            });
            requestParallax();
          },
          { rootMargin: '20% 0px' }
        )
      : null;

  const updateParallax = () => {
    ticking = false;
    const vh = window.innerHeight;
    inView.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const speed = Number(el.dataset.parallax) || 0.1;
      const max = Number(el.dataset.parallaxMax) || 32;
      const offset = Math.max(-max, Math.min(max, (rect.top + rect.height / 2 - vh / 2) * speed * -1));
      el.style.setProperty('--parallax', `${offset.toFixed(1)}px`);
    });
  };

  function requestParallax() {
    if (ticking || inView.size === 0) return;
    ticking = true;
    requestAnimationFrame(updateParallax);
  }

  window.addEventListener('scroll', requestParallax, { passive: true });
  window.addEventListener('resize', requestParallax, { passive: true });

  /* ---------- Binding ---------- */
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

    if (parallaxObserver) {
      scope.querySelectorAll('[data-parallax]').forEach((el) => {
        if (parallaxItems.has(el)) return;
        parallaxItems.add(el);
        parallaxObserver.observe(el);
      });
    }
  };

  const init = () => {
    bind();
    root.classList.add('masala-motion-ready');

    // Content injected later (recommendations, filtered grids, tab panels, cart
    // re-renders) must be bound too, otherwise its [data-reveal] stays invisible.
    if ('MutationObserver' in window) {
      new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== 1) return;
            if (node.matches('[data-reveal], [data-parallax]') || node.querySelector('[data-reveal], [data-parallax]')) {
              bind(node.parentElement || node);
            }
          });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  document.addEventListener('shopify:section:load', (event) => bind(event.target));
  document.addEventListener('shopify:section:unload', (event) => {
    event.target.querySelectorAll('[data-parallax]').forEach((el) => {
      parallaxItems.delete(el);
      inView.delete(el);
      if (parallaxObserver) parallaxObserver.unobserve(el);
    });
  });
})();
