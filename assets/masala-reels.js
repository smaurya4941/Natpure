/**
 * <masala-reels> — row of vertical video reels (sections/masala-reels.liquid).
 *
 * - Card videos are muted + looped and play only while ≥ 60% visible
 *   (IntersectionObserver — also respects the carousel's horizontal clipping).
 *   Paused when the tab is hidden. With prefers-reduced-motion or autoplay off,
 *   nothing plays until the visitor asks.
 * - [data-reel-mute] toggles sound on one card; unmuting a card mutes the others.
 * - [data-reel-open] opens the <dialog data-reel-viewer> with the HD source, sound
 *   and the reel's <template data-reel-panel> (caption + tagged product).
 *   Prev/next (buttons, ← →), Esc closes, focus returns to the card.
 * - [data-reel-add] adds the variant through MasalaCart (cart drawer opens itself).
 */
if (!customElements.get('masala-reels')) {
  customElements.define(
    'masala-reels',
    class MasalaReels extends HTMLElement {
      connectedCallback() {
        this.reels = Array.from(this.querySelectorAll('[data-reel]')).filter((reel) => reel.querySelector('[data-reel-video]'));
        if (!this.reels.length) return;

        this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.autoplay = this.dataset.autoplay === 'true' && !this.reduced;
        this.visible = new Set();

        this.reels.forEach((reel, index) => {
          const video = reel.querySelector('[data-reel-video]');
          const bar = reel.querySelector('[data-reel-progress]');
          reel.dataset.index = index;
          if (!this.autoplay) reel.classList.add('is-paused');

          video.addEventListener('timeupdate', () => this.progress(video, bar));
          video.addEventListener('play', () => reel.classList.remove('is-paused'));
          video.addEventListener('pause', () => reel.classList.add('is-paused'));

          reel.querySelector('[data-reel-mute]')?.addEventListener('click', (event) => {
            event.stopPropagation();
            this.toggleSound(reel);
          });
          reel.querySelector('[data-reel-open]')?.addEventListener('click', () => this.open(index));
        });

        this.observer = new IntersectionObserver((entries) => this.onIntersect(entries), { threshold: 0.6 });
        this.reels.forEach((reel) => this.observer.observe(reel));

        this.onVisibility = () => {
          if (document.hidden) this.reels.forEach((reel) => this.videoOf(reel).pause());
          else this.visible.forEach((reel) => this.play(reel));
        };
        document.addEventListener('visibilitychange', this.onVisibility);

        this.setupViewer();
      }

      disconnectedCallback() {
        this.observer?.disconnect();
        document.removeEventListener('visibilitychange', this.onVisibility);
        // The viewer was moved to <body>; remove it so editor re-renders don't stack copies
        if (this.viewer?.parentElement === document.body) {
          if (this.viewer.open) this.viewer.close();
          this.viewer.remove();
        }
      }

      videoOf(reel) {
        return reel.querySelector('[data-reel-video]');
      }

      progress(video, bar) {
        if (!bar || !video.duration) return;
        bar.style.setProperty('--progress', (video.currentTime / video.duration).toFixed(3));
      }

      onIntersect(entries) {
        entries.forEach((entry) => {
          const reel = entry.target;
          if (entry.isIntersecting) {
            this.visible.add(reel);
            if (this.autoplay || reel.dataset.userPlay === 'true') this.play(reel);
          } else {
            this.visible.delete(reel);
            this.videoOf(reel).pause();
          }
        });
      }

      play(reel) {
        if (this.viewer?.open || document.hidden) return;
        const video = this.videoOf(reel);
        if (video.preload === 'none') video.preload = 'auto';
        const attempt = video.play();
        if (attempt) attempt.catch(() => reel.classList.add('is-paused'));
      }

      toggleSound(reel) {
        const video = this.videoOf(reel);
        const unmute = video.muted;
        this.reels.forEach((other) => {
          if (other !== reel) this.setMuted(other, true);
        });
        this.setMuted(reel, !unmute);
        if (unmute) {
          reel.dataset.userPlay = 'true';
          this.play(reel);
        }
      }

      setMuted(reel, muted) {
        const video = this.videoOf(reel);
        const button = reel.querySelector('[data-reel-mute]');
        video.muted = muted;
        if (!button) return;
        button.setAttribute('aria-pressed', String(!muted));
        button.setAttribute('aria-label', muted ? this.dataset.labelUnmute : this.dataset.labelMute);
      }

      /* ---------- Viewer ---------- */
      setupViewer() {
        this.viewer = this.querySelector('[data-reel-viewer]');
        if (!this.viewer) return;
        if (this.viewer.parentElement !== document.body) document.body.appendChild(this.viewer);

        this.viewerVideo = this.viewer.querySelector('[data-viewer-video]');
        this.viewerPanel = this.viewer.querySelector('[data-viewer-panel]');
        this.viewerBar = this.viewer.querySelector('[data-viewer-progress]');
        this.viewer.querySelector('[data-viewer-total]').textContent = this.reels.length;
        this.viewerCurrent = this.viewer.querySelector('[data-viewer-current]');

        const desktop = window.matchMedia('(min-width: 750px)');
        const syncControls = () => (this.viewerVideo.controls = desktop.matches);
        syncControls();
        desktop.addEventListener('change', syncControls);

        this.viewer.querySelector('[data-viewer-close]').addEventListener('click', () => this.viewer.close());
        this.viewer.querySelector('[data-viewer-prev]').addEventListener('click', () => this.step(-1));
        this.viewer.querySelector('[data-viewer-next]').addEventListener('click', () => this.step(1));
        this.viewer.querySelector('.masala-reel-viewer__stage').addEventListener('click', (event) => {
          if (desktop.matches) return;
          event.preventDefault();
          if (this.viewerVideo.paused) this.viewerVideo.play().catch(() => {});
          else this.viewerVideo.pause();
        });
        this.viewerVideo.addEventListener('timeupdate', () => this.progress(this.viewerVideo, this.viewerBar));
        this.viewerVideo.addEventListener('ended', () => this.step(1));

        // Backdrop click (the dialog itself is the target only outside the frame)
        this.viewer.addEventListener('click', (event) => {
          if (event.target === this.viewer) this.viewer.close();
        });
        this.viewer.addEventListener('keydown', (event) => {
          if (event.target.closest('button, a, input, video') && event.target !== this.viewerVideo) return;
          if (event.key === 'ArrowRight') this.step(1);
          if (event.key === 'ArrowLeft') this.step(-1);
        });
        this.viewer.addEventListener('close', () => this.onViewerClose());
        this.viewerPanel.addEventListener('click', (event) => {
          const add = event.target.closest('[data-reel-add]');
          if (add) this.addToCart(add);
        });
      }

      open(index) {
        if (!this.viewer) return;
        this.opener = this.reels[index].querySelector('[data-reel-open]');
        this.reels.forEach((reel) => this.videoOf(reel).pause());
        this.show(index);
        this.viewer.showModal();
        document.documentElement.style.overflow = 'hidden';
        this.viewer.querySelector('[data-viewer-close]').focus();
      }

      show(index) {
        const count = this.reels.length;
        this.index = (index + count) % count;
        const reel = this.reels[this.index];
        const source = this.videoOf(reel);

        this.viewerVideo.loop = count === 1;
        this.viewerVideo.muted = false;
        this.viewerVideo.poster = source.getAttribute('poster') || '';
        this.viewerVideo.src = source.dataset.hdSrc || source.currentSrc || source.querySelector('source').src;
        this.viewerBar?.style.setProperty('--progress', 0);
        this.viewerCurrent.textContent = this.index + 1;

        const template = reel.querySelector('[data-reel-panel]');
        this.viewerPanel.replaceChildren(template ? template.content.cloneNode(true) : '');

        const attempt = this.viewerVideo.play();
        if (attempt) {
          attempt.catch(() => {
            // Some browsers refuse sound without a gesture → fall back to muted
            this.viewerVideo.muted = true;
            this.viewerVideo.play().catch(() => {});
          });
        }
      }

      step(direction) {
        if (this.viewer?.open) this.show(this.index + direction);
      }

      onViewerClose() {
        this.viewerVideo.pause();
        this.viewerVideo.removeAttribute('src');
        this.viewerVideo.load();
        document.documentElement.style.overflow = '';
        this.opener?.focus({ preventScroll: true });
        if (this.autoplay) this.visible.forEach((reel) => this.play(reel));
      }

      async addToCart(button) {
        if (!window.MasalaCart || button.getAttribute('aria-busy') === 'true') return;
        button.setAttribute('aria-busy', 'true');
        const result = await window.MasalaCart.add({ id: Number(button.dataset.reelAdd), quantity: 1 }, 'reels');
        button.removeAttribute('aria-busy');
        if (result && result.item) this.viewer.close();
      }
    }
  );
}
