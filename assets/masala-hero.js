/**
 * <masala-slideshow> — hero slideshow (sections/masala-hero.liquid).
 *  - Fade between slides; inactive slides are aria-hidden + inert.
 *  - Autoplay (data-autoplay seconds) driven by the progress-bar animation end,
 *    so the bar and the slide change never drift. Pause button (WCAG 2.2.2),
 *    pauses on keyboard focus, hidden tab and off-screen. Off for reduced motion.
 *  - Prev/next, bar buttons, ←/→ keys, horizontal swipe.
 *  - Theme editor: selecting a slide block shows it and pauses.
 *  - Spice-dust particles on <canvas> (only while visible).
 */
if (!customElements.get('masala-slideshow')) {
  customElements.define(
    'masala-slideshow',
    class MasalaSlideshow extends HTMLElement {
      connectedCallback() {
        this.slides = Array.from(this.querySelectorAll('.masala-hero__slide'));
        this.bars = Array.from(this.querySelectorAll('[data-slide-to]'));
        this.counter = this.querySelector('[data-slide-current]');
        this.toggle = this.querySelector('[data-slide-toggle]');
        this.index = 0;
        this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.autoplay = Number(this.dataset.autoplay) > 0 && this.slides.length > 1 && !this.reduced;
        if (!this.autoplay) this.dataset.autoplay = '0';

        this.particles = this.querySelector('.masala-hero__particles');
        if (this.particles && !this.reduced) this.initParticles();

        if (this.slides.length < 2) return;

        this.querySelector('[data-slide-prev]')?.addEventListener('click', () => this.go(this.index - 1, true));
        this.querySelector('[data-slide-next]')?.addEventListener('click', () => this.go(this.index + 1, true));
        this.bars.forEach((bar) => bar.addEventListener('click', () => this.go(Number(bar.dataset.slideTo), true)));
        this.toggle?.addEventListener('click', () => this.setPaused(!this.userPaused, true));

        this.addEventListener('keydown', (event) => {
          if (event.target.closest('input, textarea')) return;
          if (event.key === 'ArrowRight') this.go(this.index + 1, true);
          if (event.key === 'ArrowLeft') this.go(this.index - 1, true);
        });

        // Swipe
        let startX = null;
        let startY = null;
        this.addEventListener('pointerdown', (e) => {
          startX = e.clientX;
          startY = e.clientY;
        }, { passive: true });
        this.addEventListener('pointerup', (e) => {
          if (startX === null) return;
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          startX = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) this.go(this.index + (dx < 0 ? 1 : -1), true);
        }, { passive: true });

        // Advance when the active progress bar finishes.
        this.bars.forEach((bar) => {
          bar.addEventListener('animationend', () => {
            if (this.autoplay && bar.classList.contains('is-active')) this.go(this.index + 1);
          }, true);
        });

        // Pause reasons
        this.addEventListener('focusin', () => this.hold('focus', true));
        this.addEventListener('focusout', (e) => {
          if (!this.contains(e.relatedTarget)) this.hold('focus', false);
        });
        this.onVisibility = () => this.hold('hidden', document.hidden);
        document.addEventListener('visibilitychange', this.onVisibility);
        this.io = new IntersectionObserver(([entry]) => {
          this.hold('offscreen', !entry.isIntersecting);
          this.particlesVisible = entry.isIntersecting;
          if (entry.isIntersecting) this.startParticles();
        });
        this.io.observe(this);

        this.onBlockSelect = (event) => {
          const slide = this.slides.find((s) => s === event.target || s.contains(event.target));
          if (!slide) return;
          this.go(Number(slide.dataset.index));
          this.setPaused(true);
        };
        this.onBlockDeselect = () => this.setPaused(false);
        document.addEventListener('shopify:block:select', this.onBlockSelect);
        document.addEventListener('shopify:block:deselect', this.onBlockDeselect);
      }

      disconnectedCallback() {
        if (this.io) this.io.disconnect();
        if (this.particleIo) this.particleIo.disconnect();
        if (this.onVisibility) document.removeEventListener('visibilitychange', this.onVisibility);
        document.removeEventListener('shopify:block:select', this.onBlockSelect);
        document.removeEventListener('shopify:block:deselect', this.onBlockDeselect);
        cancelAnimationFrame(this.raf);
      }

      hold(reason, on) {
        this.holds = this.holds || {};
        this.holds[reason] = on;
        this.classList.toggle('is-paused', this.userPaused || Object.values(this.holds).some(Boolean));
      }

      setPaused(paused, fromButton = false) {
        this.userPaused = paused;
        this.hold('user', paused);
        if (this.toggle && fromButton) {
          this.toggle.setAttribute('aria-label', paused ? this.toggle.dataset.playLabel : this.toggle.dataset.pauseLabel);
        }
      }

      go(next, manual = false) {
        const count = this.slides.length;
        const target = ((next % count) + count) % count;
        if (target === this.index) return;

        this.slides.forEach((slide, i) => {
          const active = i === target;
          slide.classList.toggle('is-active', active);
          slide.toggleAttribute('inert', !active);
          if (active) slide.removeAttribute('aria-hidden');
          else slide.setAttribute('aria-hidden', 'true');
          // Restart a background video on the incoming slide.
          const video = slide.querySelector('video');
          if (video) active ? video.play().catch(() => {}) : video.pause();
        });
        this.bars.forEach((bar, i) => {
          bar.classList.toggle('is-active', i === target);
          bar.classList.toggle('is-done', i < target);
          if (i === target) bar.setAttribute('aria-current', 'true');
          else bar.removeAttribute('aria-current');
        });
        if (this.counter) this.counter.textContent = String(target + 1).padStart(2, '0');
        this.index = target;

        // Restart the progress animation for a manual change.
        if (manual) {
          const fill = this.bars[target];
          if (fill) {
            fill.classList.remove('is-active');
            void fill.offsetWidth;
            fill.classList.add('is-active');
          }
        }
      }

      /* ---------- Spice dust ---------- */
      initParticles() {
        const canvas = this.particles;
        this.ctx = canvas.getContext('2d');
        if (!this.ctx) return;
        const density = canvas.dataset.density === 'high' ? 70 : 34;
        const palette = ['217,155,36', '168,38,31', '247,240,228', '140,74,30'];
        this.dots = Array.from({ length: density }, () => ({
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 2.2,
          vy: 0.00012 + Math.random() * 0.00035,
          vx: (Math.random() - 0.5) * 0.00012,
          a: 0.25 + Math.random() * 0.55,
          c: palette[Math.floor(Math.random() * palette.length)],
          phase: Math.random() * Math.PI * 2,
        }));
        this.resizeCanvas = () => {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const rect = canvas.getBoundingClientRect();
          canvas.width = Math.round(rect.width * dpr);
          canvas.height = Math.round(rect.height * dpr);
          this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          this.cw = rect.width;
          this.ch = rect.height;
        };
        this.resizeCanvas();
        window.addEventListener('resize', this.resizeCanvas, { passive: true });

        // Works for single-slide heroes too (no slideshow observer there).
        this.particleIo = new IntersectionObserver(([entry]) => {
          this.particlesVisible = entry.isIntersecting;
          if (entry.isIntersecting) this.startParticles();
        });
        this.particleIo.observe(this);
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && this.particlesVisible) this.startParticles();
        });
      }

      startParticles() {
        if (!this.ctx || this.particlesRunning) return;
        this.particlesRunning = true;
        let last = performance.now();
        const frame = (now) => {
          if (!this.particlesVisible || document.hidden) {
            this.particlesRunning = false;
            return;
          }
          const dt = Math.min(48, now - last);
          last = now;
          const { ctx, cw, ch } = this;
          ctx.clearRect(0, 0, cw, ch);
          this.dots.forEach((d) => {
            d.y -= d.vy * dt;
            d.x += d.vx * dt + Math.sin(now / 1800 + d.phase) * 0.00008 * dt;
            if (d.y < -0.02) {
              d.y = 1.02;
              d.x = Math.random();
            }
            ctx.beginPath();
            ctx.fillStyle = `rgba(${d.c},${d.a})`;
            ctx.arc(d.x * cw, d.y * ch, d.r, 0, Math.PI * 2);
            ctx.fill();
          });
          this.raf = requestAnimationFrame(frame);
        };
        this.raf = requestAnimationFrame(frame);
      }
    }
  );
}
