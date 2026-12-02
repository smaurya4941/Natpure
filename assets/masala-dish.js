/**
 * <masala-dish-switcher> — sections/masala-shop-by-dish.liquid
 * Dish chips are ARIA tabs controlling one panel. Selecting a dish shows its
 * feature card and swaps the product rail, fetched from the dish collection via
 * the Section Rendering API (sections/masala-product-rail.liquid). Rails are
 * cached; hovering/focusing a chip prefetches it.
 */
if (!customElements.get('masala-dish-switcher')) {
  customElements.define(
    'masala-dish-switcher',
    class MasalaDishSwitcher extends HTMLElement {
      connectedCallback() {
        this.tabs = Array.from(this.querySelectorAll('[role="tab"]'));
        this.features = Array.from(this.querySelectorAll('.masala-dish__feature'));
        this.panel = this.querySelector('[role="tabpanel"]');
        this.wrap = this.querySelector('[data-rail-wrap]');
        this.sectionId = this.dataset.section;
        this.cache = new Map();
        this.index = 0;

        // The first rail is already in the page.
        const firstRail = this.wrap && this.wrap.firstElementChild;
        if (firstRail) this.cache.set(0, Promise.resolve(firstRail.outerHTML));

        this.tabs.forEach((tab, i) => {
          tab.addEventListener('click', () => this.select(i));
          tab.addEventListener('keydown', (event) => this.onKeydown(event, i));
          const prefetch = () => this.load(i).catch(() => {});
          tab.addEventListener('pointerenter', prefetch, { once: true });
          tab.addEventListener('focus', prefetch, { once: true });
        });
      }

      onKeydown(event, i) {
        const last = this.tabs.length - 1;
        const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: last };
        if (!(event.key in map)) return;
        event.preventDefault();
        let next = map[event.key];
        if (next > last) next = 0;
        if (next < 0) next = last;
        this.tabs[next].focus();
        this.select(next);
      }

      load(i) {
        if (this.cache.has(i)) return this.cache.get(i);
        const url = this.tabs[i].dataset.url;
        if (!url) return Promise.resolve('');
        const request = window.MasalaSections.fetch(this.sectionId, url)
          .then((section) => {
            const rail = section && section.querySelector('[data-product-rail]');
            return rail ? rail.outerHTML : '';
          })
          .catch((error) => {
            this.cache.delete(i);
            throw error;
          });
        this.cache.set(i, request);
        return request;
      }

      async select(i) {
        if (i === this.index) return;
        this.index = i;

        this.tabs.forEach((tab, n) => {
          const active = n === i;
          tab.setAttribute('aria-selected', String(active));
          tab.tabIndex = active ? 0 : -1;
        });
        this.tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        this.panel.setAttribute('aria-labelledby', this.tabs[i].id);
        this.features.forEach((feature, n) => (feature.hidden = n !== i));

        if (!this.wrap) return;
        this.wrap.classList.add('is-loading');
        this.wrap.setAttribute('aria-busy', 'true');
        try {
          const html = await this.load(i);
          if (this.index !== i) return; // a newer selection won
          this.wrap.innerHTML = html;
          this.wrap.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
        } catch (error) {
          console.error('masala-dish: could not load products', error);
        } finally {
          if (this.index === i) {
            this.wrap.classList.remove('is-loading');
            this.wrap.removeAttribute('aria-busy');
          }
        }
      }
    }
  );
}
