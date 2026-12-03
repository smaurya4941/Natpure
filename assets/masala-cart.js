/**
 * Masala cart — thin layer over Shopify's Ajax Cart API.
 *
 *   MasalaCart.add(formData | { id, quantity, properties }, source?)
 *   MasalaCart.change(lineKey, quantity, source?)
 *   MasalaCart.updateNote(note)
 *   MasalaCart.get()
 *
 * Sections that must re-render with the cart declare themselves with
 * [data-cart-section="<section id>"] (e.g. the cart drawer). Their HTML is
 * requested in the same Ajax call (Shopify "bundled section rendering"), so the
 * UI updates without a second round trip.
 *
 * Every successful add/change dispatches `masala:cart:change` on document with
 * detail { cart, source, item?, sections? } and refreshes every [data-cart-count].
 * Errors dispatch `masala:cart:error` with detail { message, source, key? }.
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
    if (!response.ok || (body && body.status && Number(body.status) >= 400)) {
      const message = (body && (body.description || body.message)) || 'Something went wrong. Please try again.';
      const failure = new Error(message);
      failure.status = response.status;
      throw failure;
    }
    return body;
  };

  /** Section ids currently on the page that want cart-bundled HTML. */
  const sectionIds = () =>
    Array.from(new Set(Array.from(document.querySelectorAll('[data-cart-section]')).map((el) => el.dataset.cartSection))).slice(0, 5);

  const updateCounts = (count) => {
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      const changed = el.textContent.trim() !== String(count);
      el.textContent = String(count);
      el.hidden = count === 0;
      if (changed && count > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.classList.remove('is-bumped');
        void el.offsetWidth; // restart the animation
        el.classList.add('is-bumped');
      }
    });
    document.querySelectorAll('[data-cart-count-label]').forEach((el) => {
      const template = count === 1 ? el.dataset.one : el.dataset.other;
      if (template) el.textContent = template.replace('[count]', String(count));
    });
  };

  const emit = (cart, source, extra = {}) => {
    updateCounts(cart.item_count);
    document.dispatchEvent(new CustomEvent('masala:cart:change', { detail: { cart, source, ...extra } }));
  };

  const fail = (error, source, key) => {
    document.dispatchEvent(new CustomEvent('masala:cart:error', { detail: { message: error.message, source, key } }));
    throw error;
  };

  const MasalaCart = {
    sectionIds,

    async get() {
      return parse(await fetch(url('cart.js'), { headers: { Accept: 'application/json' } }));
    },

    async add(input, source = 'product-form') {
      const sections = sectionIds();
      const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
      let body;

      if (input instanceof FormData) {
        body = input;
        if (sections.length) {
          body.set('sections', sections.join(','));
          body.set('sections_url', window.location.pathname);
        }
      } else {
        const payload = Array.isArray(input.items) ? { items: input.items } : { items: [{ quantity: 1, ...input }] };
        if (sections.length) {
          payload.sections = sections.join(',');
          payload.sections_url = window.location.pathname;
        }
        body = JSON.stringify(payload);
        headers['Content-Type'] = 'application/json';
      }

      try {
        const result = await parse(await fetch(url('cart/add.js'), { method: 'POST', headers, body }));
        const item = result && result.items ? result.items[0] : result;
        const cart = await MasalaCart.get();
        emit(cart, source, { item, sections: result && result.sections });
        return { cart, item };
      } catch (error) {
        return fail(error, source);
      }
    },

    async change(key, quantity, source = 'cart') {
      const sections = sectionIds();
      const payload = { id: key, quantity };
      if (sections.length) {
        payload.sections = sections.join(',');
        payload.sections_url = window.location.pathname;
      }
      try {
        const cart = await parse(
          await fetch(url('cart/change.js'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          })
        );
        const sectionsHtml = cart.sections;
        delete cart.sections;
        emit(cart, source, { sections: sectionsHtml, key });
        return { cart };
      } catch (error) {
        return fail(error, source, key);
      }
    },

    /** Saves the order note without re-rendering anything (the user is typing). */
    async updateNote(note) {
      return parse(
        await fetch(url('cart/update.js'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ note }),
        })
      );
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
            if (!this.isConnected) return; // re-rendered (e.g. inside the cart drawer)
            this.button.classList.add('is-added');
            if (this.status) this.status.textContent = `${(item && item.product_title) || 'Item'} added to cart`;
            window.setTimeout(() => this.button && this.button.classList.remove('is-added'), 1800);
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
