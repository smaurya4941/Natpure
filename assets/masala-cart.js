/**
 * Masala cart — thin layer over Shopify's Ajax Cart API.
 *
 *   MasalaCart.add(formData | { id, quantity, properties })
 *   MasalaCart.change(lineKey, quantity)
 *   MasalaCart.get()
 *
 * Every successful call dispatches `masala:cart:change` on document with
 * detail { cart, source, item? } and refreshes every [data-cart-count].
 * The cart drawer (Phase 4) listens for that event.
 *
 * <masala-product-form> wraps a Shopify product form (`{% form 'product' %}`) and
 * submits it with Ajax: loading state, duplicate-submit guard, success and
 * error feedback. Without JS the form still posts normally to /cart/add.
 */
(() => {
  if (window.MasalaCart) return;

  const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  const url = (path) => `${root}${path}`;

  const parse = async (response) => {
    let body = null;
    try {
      body = await response.json();
    } catch (error) {
      body = null;
    }
    if (!response.ok || (body && body.status && body.status >= 400)) {
      const message = (body && (body.description || body.message)) || 'Something went wrong. Please try again.';
      const failure = new Error(message);
      failure.status = response.status;
      throw failure;
    }
    return body;
  };

  const emit = (cart, source, item) => {
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = String(cart.item_count);
      el.hidden = cart.item_count === 0;
    });
    document.dispatchEvent(new CustomEvent('masala:cart:change', { detail: { cart, source, item } }));
  };

  const MasalaCart = {
    async get() {
      return parse(await fetch(url('cart.js'), { headers: { Accept: 'application/json' } }));
    },

    async add(input, source = 'product-form') {
      let body;
      const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
      if (input instanceof FormData) {
        body = input;
      } else {
        body = JSON.stringify({ items: [{ quantity: 1, ...input }] });
        headers['Content-Type'] = 'application/json';
      }
      const item = await parse(await fetch(url('cart/add.js'), { method: 'POST', headers, body }));
      const cart = await MasalaCart.get();
      emit(cart, source, item);
      return { cart, item };
    },

    async change(key, quantity, source = 'cart') {
      const cart = await parse(
        await fetch(url('cart/change.js'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ id: key, quantity }),
        })
      );
      emit(cart, source);
      return { cart };
    },
  };

  window.MasalaCart = MasalaCart;

  if (!customElements.get('masala-product-form')) {
    customElements.define(
      'masala-product-form',
      class MasalaProductForm extends HTMLElement {
        connectedCallback() {
          this.form = this.querySelector('form');
          if (!this.form) return;
          this.button = this.form.querySelector('[type="submit"]');
          this.error = this.querySelector('[data-form-error]');
          this.status = this.querySelector('[data-form-status]');
          this.form.addEventListener('submit', (event) => this.onSubmit(event));
        }

        setBusy(busy) {
          if (!this.button) return;
          this.button.classList.toggle('is-loading', busy);
          this.button.setAttribute('aria-busy', String(busy));
        }

        showError(message) {
          if (!this.error) return;
          this.error.textContent = message || '';
          this.error.hidden = !message;
        }

        async onSubmit(event) {
          event.preventDefault();
          if (!this.button || this.button.getAttribute('aria-busy') === 'true' || this.button.disabled) return;

          this.showError('');
          this.setBusy(true);

          try {
            const { item } = await MasalaCart.add(new FormData(this.form), this.dataset.source || 'product-form');
            this.button.classList.add('is-added');
            if (this.status) this.status.textContent = `${item.product_title || 'Item'} added to cart`;
            window.setTimeout(() => this.button.classList.remove('is-added'), 1800);
          } catch (error) {
            this.showError(error.message);
          } finally {
            this.setBusy(false);
          }
        }
      }
    );
  }
})();
