/**
 * <masala-card-variants> — pack-size pills on the Masala product card.
 * Selecting a size updates: displayed price + compare price, the cart form's
 * variant id, and the Add button's enabled/sold-out state.
 * Variant data comes from the <script type="application/json" data-variants>
 * rendered by snippets/masala-product-card.liquid (prices pre-formatted by Liquid).
 */
if (!customElements.get('masala-card-variants')) {
  customElements.define(
    'masala-card-variants',
    class MasalaCardVariants extends HTMLElement {
      connectedCallback() {
        const data = this.querySelector('script[data-variants]');
        if (!data) return;

        try {
          this.variants = JSON.parse(data.textContent);
        } catch (error) {
          console.error('masala-card-variants: invalid variant JSON', error);
          return;
        }

        this.form = document.getElementById(this.dataset.formId);
        this.priceCurrent = this.querySelector('[data-price-current]');
        this.priceCompare = this.querySelector('[data-price-compare]');
        this.addEventListener('change', this.onChange.bind(this));
      }

      onChange(event) {
        if (event.target.type !== 'radio') return;
        const variant = this.variants.find((v) => String(v.id) === event.target.value);
        if (!variant) return;

        this.renderPrice(variant);
        this.updateForm(variant);
      }

      renderPrice(variant) {
        if (this.priceCurrent) this.priceCurrent.textContent = variant.price;
        if (!this.priceCompare) return;
        this.priceCompare.textContent = variant.compare || '';
        this.priceCompare.hidden = !variant.compare;
      }

      updateForm(variant) {
        if (!this.form) return;
        const idInput = this.form.querySelector('input[name="id"]');
        const button = this.form.querySelector('button[type="submit"]');
        const label = button && button.querySelector('[data-label]');

        if (idInput) {
          idInput.value = variant.id;
          idInput.disabled = !variant.available;
        }
        if (!button) return;

        if (variant.available) {
          button.removeAttribute('disabled');
          button.removeAttribute('aria-disabled');
          if (label) label.textContent = this.dataset.addLabel || 'Add';
        } else {
          button.setAttribute('disabled', 'disabled');
          if (label) label.textContent = this.dataset.soldOutLabel || 'Sold out';
        }

        // Clear a previous error message when switching sizes.
        const error = this.querySelector('[data-form-error]');
        if (error) error.hidden = true;
      }
    }
  );
}
