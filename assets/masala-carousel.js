/**
 * <masala-carousel> — scroll-snap carousel (native swipe, no library).
 *
 * <masala-carousel data-autoplay="6" data-label="Bestsellers">
 *   … [data-carousel-prev] [data-carousel-next] (anywhere inside, e.g. in the heading)
 *   <div class="masala-carousel__track" data-carousel-track> <ul> <li class="masala-carousel__slide">… </ul> </div>
 *   [data-carousel-current] [data-carousel-total]   → "01 / 05" counter
 *   [data-carousel-bar]                             → scroll progress (--progress 0–1)
 *   [data-carousel-dots]                            → generated dot buttons (one per page)
 * </masala-carousel>
 *
 * Prev/next scroll by one page and disable at the ends. Autoplay (seconds)
 * advances a page and loops; pauses on hover, focus, hidden tab and when
 * off-screen; disabled for reduced motion. Theme editor: block select scrolls to it.
 */
if (!customElements.get('masala-carousel')) {
  customElements.define(
    'masala-carousel',
    class MasalaCarousel extends HTMLElement {
      connectedCallback() {
        this.track = this.querySelector('[data-carousel-track]');
        if (!this.track) return;
        this.slides = Array.from(this.track.querySelectorAll('.masala-carousel__slide'));
        this.prevButtons = this.querySelectorAll('[data-carousel-prev]');
        this.nextButtons = this.querySelectorAll('[data-carousel-next]');
        this.current = this.querySelector('[data-carousel-current]');
        this.total = this.querySelector('[data-carousel-total]');
        this.bar = this.querySelector('[data-carousel-bar]');
        this.dots = this.querySelector('[data-carousel-dots]');
        this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.prevButtons.forEach((b) => b.addEventListener('click', () => this.page(-1)));
        this.nextButtons.forEach((b) => b.addEventListener('click', () => this.page(1)));
        this.onScroll = this.onScroll.bind(this);
        this.track.addEventListener('scroll', this.onScroll, { passive: true });
        this.track.addEventListener('keydown', (event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            this.page(1);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            this.page(-1);
          }
        });

        if ('ResizeObserver' in window) {
          this.resizeObserver = new ResizeObserver(() => {
            this.buildDots();
            this.update();
          });
          this.resizeObserver.observe(this.track);
        }
        this.buildDots();
        this.update();

        this.autoplay = Number(this.dataset.autoplay) * 1000;
        if (this.autoplay && !this.reduced && this.slides.length > 1) this.setupAutoplay();

        this.onBlockSelect = (event) => {
          const slide = this.slides.find((s) => s.contains(event.target));
          if (!slide) return;
          this.stop();
          this.scrollToSlide(slide);
        };
        document.addEventListener('shopify:block:select', this.onBlockSelect);
      }

      disconnectedCallback() {
        this.stop();
        if (this.resizeObserver) this.resizeObserver.disconnect();
        if (this.visibility) this.visibility.disconnect();
        document.removeEventListener('shopify:block:select', this.onBlockSelect);
        if (this.onVisibilityChange) document.removeEventListener('visibilitychange', this.onVisibilityChange);
      }

      get maxScroll() {
        return Math.max(0, this.track.scrollWidth - this.track.clientWidth);
      }

      get step() {
        // One "page" = the slides fully visible, but at least one slide.
        const slide = this.slides[0];
        if (!slide) return this.track.clientWidth;
        const gap = parseFloat(getComputedStyle(slide.parentElement).columnGap) || 0;
        const size = slide.getBoundingClientRect().width + gap;
        const perView = Math.max(1, Math.floor((this.track.clientWidth + gap) / size));
        return perView * size;
      }

      page(direction) {
        const behavior = this.reduced ? 'auto' : 'smooth';
        const left = this.track.scrollLeft;
        if (direction > 0 && left >= this.maxScroll - 4) {
          if (this.dataset.loop !== undefined || this.autoplayActive) this.track.scrollTo({ left: 0, behavior });
          return;
        }
        if (direction < 0 && left <= 4) {
          if (this.dataset.loop !== undefined) this.track.scrollTo({ left: this.maxScroll, behavior });
          return;
        }
        this.track.scrollBy({ left: direction * this.step, behavior });
      }

      scrollToSlide(slide) {
        const offset = slide.offsetLeft - this.slides[0].offsetLeft;
        this.track.scrollTo({ left: offset, behavior: this.reduced ? 'auto' : 'smooth' });
      }

      onScroll() {
        if (this.frame) return;
        this.frame = requestAnimationFrame(() => {
          this.frame = null;
          this.update();
        });
      }

      update() {
        const left = this.track.scrollLeft;
        const max = this.maxScroll;
        const atStart = left <= 4;
        const atEnd = left >= max - 4;
        const loop = this.dataset.loop !== undefined;
        this.prevButtons.forEach((b) => (b.disabled = !loop && atStart));
        this.nextButtons.forEach((b) => (b.disabled = !loop && atEnd));
        this.classList.toggle('is-scrollable', max > 4);

        // Index of the first slide whose left edge is in view
        const base = this.slides[0] ? this.slides[0].offsetLeft : 0;
        let index = 0;
        this.slides.forEach((slide, i) => {
          if (slide.offsetLeft - base <= left + 8) index = i;
        });
        if (atEnd) index = this.slides.length - 1;
        const pad = (n) => String(n).padStart(2, '0');
        if (this.current) this.current.textContent = pad(index + 1);
        if (this.total) this.total.textContent = pad(this.slides.length);
        if (this.bar) this.bar.style.setProperty('--progress', max ? String(Math.min(1, left / max)) : '1');

        if (this.dotButtons) {
          const pageIndex = max ? Math.round((left / max) * (this.dotButtons.length - 1)) : 0;
          this.dotButtons.forEach((dot, i) => dot.setAttribute('aria-current', String(i === pageIndex)));
        }
        this.slides.forEach((slide) => {
          const visible = slide.offsetLeft - base + slide.offsetWidth > left + 4 && slide.offsetLeft - base < left + this.track.clientWidth - 4;
          slide.classList.toggle('is-visible', visible);
        });
      }

      buildDots() {
        if (!this.dots) return;
        // One dot per page of scrolling: the start position plus each full step after it.
        const pages = this.maxScroll > 4 ? Math.ceil(this.maxScroll / Math.max(1, this.step)) + 1 : 1;
        const count = Math.min(pages, this.slides.length);
        if (this.dotButtons && this.dotButtons.length === count) return;
        this.dots.innerHTML = '';
        this.dotButtons = [];
        if (count < 2) return;
        const label = this.dataset.dotLabel || 'Go to slide';
        for (let i = 0; i < count; i += 1) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'masala-carousel__dot';
          dot.setAttribute('aria-label', `${label} ${i + 1}`);
          dot.addEventListener('click', () => {
            const left = count === 1 ? 0 : (this.maxScroll * i) / (count - 1);
            this.track.scrollTo({ left, behavior: this.reduced ? 'auto' : 'smooth' });
          });
          this.dots.append(dot);
          this.dotButtons.push(dot);
        }
      }

      /* ---------- Autoplay ---------- */
      setupAutoplay() {
        this.paused = { hover: false, focus: false, hidden: document.hidden, offscreen: true };
        const sync = () => (Object.values(this.paused).some(Boolean) ? this.stop() : this.start());
        this.addEventListener('mouseenter', () => ((this.paused.hover = true), sync()));
        this.addEventListener('mouseleave', () => ((this.paused.hover = false), sync()));
        this.addEventListener('focusin', () => ((this.paused.focus = true), sync()));
        this.addEventListener('focusout', (e) => {
          if (this.contains(e.relatedTarget)) return;
          this.paused.focus = false;
          sync();
        });
        this.track.addEventListener('pointerdown', () => ((this.paused.hover = true), sync()), { passive: true });
        this.onVisibilityChange = () => ((this.paused.hidden = document.hidden), sync());
        document.addEventListener('visibilitychange', this.onVisibilityChange);
        this.visibility = new IntersectionObserver(([entry]) => {
          this.paused.offscreen = !entry.isIntersecting;
          sync();
        });
        this.visibility.observe(this);
      }

      start() {
        if (this.timer) return;
        this.autoplayActive = true;
        this.timer = window.setInterval(() => this.page(1), this.autoplay);
      }

      stop() {
        window.clearInterval(this.timer);
        this.timer = null;
      }
    }
  );
}
