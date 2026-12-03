/**
 * <masala-pairs> — "Complete the dish" bundle (sections/masala-complete-dish.liquid).
 * Checked items (+ the current product) are added with one MasalaCart.add({ items }) call;
 * the total follows the selection using the store's money format.
 */
if (!customElements.get('masala-pairs')) {
  customElements.define(
    'masala-pairs',
    class MasalaPairs extends HTMLElement {
      connectedCallback() {
        this.format = this.dataset.moneyFormat || '{{amount}}';
        this.always = Array.from(this.querySelectorAll('[data-pair-always]'));
        this.pairs = Array.from(this.querySelectorAll('[data-pair]'));
        this.button = this.querySelector('[data-pairs-add]');
        this.totalEl = this.querySelector('[data-pairs-total]');
        this.labelEl = this.querySelector('[data-pairs-label]');
        this.errorEl = this.querySelector('[data-pairs-error]');
        this.statusEl = this.querySelector('[data-pairs-status]');

        this.pairs.forEach((input) => input.addEventListener('change', () => this.update()));
        this.button.addEventListener('click', () => this.add());
        this.update();
      }

      selected() {
        return [...this.always, ...this.pairs.filter((input) => input.checked)];
      }

      money(cents) {
        const value = Number(cents) / 100;
        const group = (n, sep = ',', dec = '.') => {
          const [whole, frac] = n.toFixed(2).split('.');
          return whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep) + dec + frac;
        };
        return this.format.replace(/\{\{\s*(\w+)\s*\}\}/, (match, name) => {
          if (name === 'amount_no_decimals') return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          if (name === 'amount_with_comma_separator') return group(value, '.', ',');
          if (name === 'amount_no_decimals_with_comma_separator') return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
          if (name === 'amount_with_apostrophe_separator') return group(value, "'", '.');
          return group(value);
        });
      }

      update() {
        const items = this.selected();
        const total = items.reduce((sum, input) => sum + Number(input.dataset.price), 0);
        this.totalEl.textContent = this.money(total);
        this.labelEl.textContent = this.dataset.totalLabel.replace('[count]', String(items.length));
        this.button.disabled = items.length === 0;
        this.errorEl.hidden = true;
      }

      async add() {
        if (this.button.getAttribute('aria-busy') === 'true') return;
        const items = this.selected().map((input) => ({ id: Number(input.dataset.variantId), quantity: 1 }));
        this.button.setAttribute('aria-busy', 'true');
        this.button.classList.add('is-loading');
        this.errorEl.hidden = true;
        try {
          await window.MasalaCart.add({ items }, 'product-pairs');
          this.button.classList.add('is-added');
          window.setTimeout(() => this.button && this.button.classList.remove('is-added'), 1800);
        } catch (error) {
          this.errorEl.textContent = error.message;
          this.errorEl.hidden = false;
        } finally {
          this.button.classList.remove('is-loading');
          this.button.removeAttribute('aria-busy');
        }
      }
    }
  );
}
