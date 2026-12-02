/**
 * <masala-countdown data-end="2026-12-31T23:59:00+05:30">
 *   <span data-unit="days"></span> <span data-unit="hours"></span> …
 *   <p data-countdown-expired hidden>Deal ended</p>
 * </masala-countdown>
 *
 * Ticks once per second (only while visible), zero-pads values and swaps to the
 * expired message at zero. The live region is polite and updates once a minute
 * for screen readers (not every second).
 */
if (!customElements.get('masala-countdown')) {
  customElements.define(
    'masala-countdown',
    class MasalaCountdown extends HTMLElement {
      connectedCallback() {
        this.end = Date.parse(this.dataset.end || '');
        this.units = {};
        this.querySelectorAll('[data-unit]').forEach((el) => (this.units[el.dataset.unit] = el));
        this.timer = this.querySelector('[data-countdown-timer]');
        this.expired = this.querySelector('[data-countdown-expired]');
        this.live = this.querySelector('[data-countdown-live]');
        if (Number.isNaN(this.end)) {
          this.finish();
          return;
        }
        this.tick();
        this.observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? this.start() : this.stop()));
        this.observer.observe(this);
      }

      disconnectedCallback() {
        this.stop();
        if (this.observer) this.observer.disconnect();
      }

      start() {
        if (!this.interval) this.interval = window.setInterval(() => this.tick(), 1000);
      }

      stop() {
        window.clearInterval(this.interval);
        this.interval = null;
      }

      tick() {
        const left = Math.max(0, this.end - Date.now());
        if (left <= 0) {
          this.finish();
          return;
        }
        const s = Math.floor(left / 1000);
        const parts = { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
        Object.entries(parts).forEach(([unit, value]) => {
          if (this.units[unit]) this.units[unit].textContent = String(value).padStart(2, '0');
        });
        if (this.live && parts.seconds === 0) {
          this.live.textContent = `${parts.days}d ${parts.hours}h ${parts.minutes}m`;
        }
      }

      finish() {
        this.stop();
        if (this.timer) this.timer.hidden = true;
        if (this.expired) this.expired.hidden = false;
        this.classList.add('is-expired');
      }
    }
  );
}
