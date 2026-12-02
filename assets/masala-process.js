/**
 * <masala-progress> — scroll-linked timeline (sections/masala-process.liquid).
 *   Sets --progress (0–1) as the timeline crosses the viewport and marks each
 *   [data-step] .is-active once the line reaches it. Reduced motion: all active.
 *
 * <masala-video> — click-to-load video facade: the iframe in
 *   <template data-video-template> is only inserted after the play click.
 */
if (!customElements.get('masala-progress')) {
  customElements.define(
    'masala-progress',
    class MasalaProgress extends HTMLElement {
      connectedCallback() {
        this.steps = Array.from(this.querySelectorAll('[data-step]'));
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || (window.Shopify && window.Shopify.designMode)) {
          this.style.setProperty('--progress', '1');
          this.steps.forEach((s) => s.classList.add('is-active'));
          return;
        }
        this.onScroll = () => {
          if (this.frame) return;
          this.frame = requestAnimationFrame(() => {
            this.frame = null;
            this.update();
          });
        };
        this.io = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            window.addEventListener('scroll', this.onScroll, { passive: true });
            this.update();
          } else {
            window.removeEventListener('scroll', this.onScroll);
            this.update();
          }
        });
        this.io.observe(this);
      }

      disconnectedCallback() {
        if (this.io) this.io.disconnect();
        window.removeEventListener('scroll', this.onScroll);
      }

      update() {
        const rect = this.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the top reaches 80% of the viewport, 1 when the bottom reaches 55%.
        const start = vh * 0.8;
        const end = vh * 0.55;
        const total = rect.height + (start - end);
        const progress = Math.min(1, Math.max(0, (start - rect.top) / total));
        this.style.setProperty('--progress', progress.toFixed(3));
        const count = this.steps.length;
        this.steps.forEach((step, i) => step.classList.toggle('is-active', progress >= (count > 1 ? i / count : 0) + 0.02));
      }
    }
  );
}

if (!customElements.get('masala-video')) {
  customElements.define(
    'masala-video',
    class MasalaVideo extends HTMLElement {
      connectedCallback() {
        const button = this.querySelector('[data-video-play]');
        const template = this.querySelector('[data-video-template]');
        if (!button || !template) return;
        button.addEventListener('click', () => {
          const content = template.content.cloneNode(true);
          button.replaceWith(content);
          const iframe = this.querySelector('iframe');
          if (iframe) iframe.focus();
        }, { once: true });
      }
    }
  );
}
