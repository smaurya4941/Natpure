/**
 * <masala-recommendations data-url="…"> — loads Shopify product recommendations
 * through the Section Rendering API and swaps them in. Hides the section when there are none.
 * Server markup: sections/masala-related.liquid (renders content when `recommendations.performed`).
 */
if (!customElements.get('masala-recommendations')) {
  customElements.define(
    'masala-recommendations',
    class MasalaRecommendations extends HTMLElement {
      connectedCallback() {
        if (this.dataset.loaded === 'true' || !this.dataset.url) return;
        if ('IntersectionObserver' in window) {
          this.observer = new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                this.observer.disconnect();
                this.load();
              }
            },
            { rootMargin: '400px' }
          );
          this.observer.observe(this);
        } else {
          this.load();
        }
      }

      disconnectedCallback() {
        if (this.observer) this.observer.disconnect();
      }

      async load() {
        const section = this.closest('.masala-related');
        try {
          const response = await fetch(this.dataset.url, { headers: { Accept: 'text/html' } });
          if (!response.ok) throw new Error(String(response.status));
          const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
          const fresh = doc.querySelector('masala-recommendations');
          if (!fresh || !fresh.querySelector('.masala-card')) {
            if (section) section.hidden = true;
            return;
          }
          this.dataset.loaded = 'true';
          this.innerHTML = fresh.innerHTML;
        } catch (error) {
          if (section) section.hidden = true;
        }
      }
    }
  );
}
