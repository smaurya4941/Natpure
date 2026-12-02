/**
 * <masala-announcement> — announcement bar (sections/masala-announcement.liquid).
 *   rotate: one message at a time, auto-advance every data-interval ms,
 *           pauses on hover / keyboard focus / hidden tab, prev/next buttons.
 *   ticker: CSS marquee; JS only handles dismiss.
 *   dismiss: remembered in sessionStorage (data-storage-key); never hidden in the editor.
 */
if (!customElements.get('masala-announcement')) {
  customElements.define(
    'masala-announcement',
    class MasalaAnnouncement extends HTMLElement {
      connectedCallback() {
        this.slides = Array.from(this.querySelectorAll('.masala-announce__slide'));
        this.index = 0;
        this.interval = Number(this.dataset.interval) || 5000;
        this.designMode = Boolean(window.Shopify && window.Shopify.designMode);
        this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const dismiss = this.querySelector('[data-dismiss]');
        if (dismiss) dismiss.addEventListener('click', () => this.dismiss());

        if (this.dataset.mode !== 'rotate' || this.slides.length < 2) return;

        this.querySelector('[data-prev]')?.addEventListener('click', () => this.go(this.index - 1, true));
        this.querySelector('[data-next]')?.addEventListener('click', () => this.go(this.index + 1, true));

        this.hovered = false;
        this.focused = false;
        this.addEventListener('mouseenter', () => {
          this.hovered = true;
          this.stop();
        });
        this.addEventListener('mouseleave', () => {
          this.hovered = false;
          this.start();
        });
        this.addEventListener('focusin', () => {
          this.focused = true;
          this.stop();
        });
        this.addEventListener('focusout', (event) => {
          if (this.contains(event.relatedTarget)) return;
          this.focused = false;
          this.start();
        });
        this.onVisibility = () => (document.hidden ? this.stop() : this.start());
        document.addEventListener('visibilitychange', this.onVisibility);

        // Theme editor: show the selected block and hold it.
        this.onBlockSelect = (event) => {
          const slide = this.slides.find((s) => s.contains(event.target) || s === event.target);
          if (!slide) return;
          this.go(Number(slide.dataset.index), true);
          this.stop();
        };
        document.addEventListener('shopify:block:select', this.onBlockSelect);

        if (!this.reduced) this.start();
      }

      disconnectedCallback() {
        this.stop();
        if (this.onVisibility) document.removeEventListener('visibilitychange', this.onVisibility);
        if (this.onBlockSelect) document.removeEventListener('shopify:block:select', this.onBlockSelect);
      }

      start() {
        this.stop();
        if (this.reduced || this.hovered || this.focused || document.hidden) return;
        this.timer = window.setInterval(() => this.go(this.index + 1), this.interval);
      }

      stop() {
        if (this.timer) window.clearInterval(this.timer);
        this.timer = null;
      }

      go(next, manual = false) {
        const count = this.slides.length;
        const target = ((next % count) + count) % count;
        if (target === this.index) return;

        const current = this.slides[this.index];
        const incoming = this.slides[target];

        current.classList.remove('is-active');
        current.classList.add('is-leaving');
        current.setAttribute('aria-hidden', 'true');
        current.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
        window.setTimeout(() => current.classList.remove('is-leaving'), 500);

        incoming.classList.add('is-active');
        incoming.removeAttribute('aria-hidden');
        incoming.querySelectorAll('a').forEach((a) => a.removeAttribute('tabindex'));

        this.index = target;
        if (manual) this.start();
      }

      dismiss() {
        if (this.designMode) return;
        try {
          sessionStorage.setItem(this.dataset.storageKey, '1');
        } catch (error) {
          /* storage unavailable: still hide for this page view */
        }
        const section = this.closest('.shopify-section') || this;
        section.hidden = true;
        document.dispatchEvent(new CustomEvent('masala:announcement:dismiss'));
      }
    }
  );
}
