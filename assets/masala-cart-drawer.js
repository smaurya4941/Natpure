/**
 * <masala-cart-drawer> — sections/masala-cart-drawer.liquid
 *
 * - Listens to `masala:cart:change` (assets/masala-cart.js). Uses the section HTML
 *   bundled in the Ajax response when present, otherwise fetches it.
 *   Opens itself after an add (detail.item) — not for changes made inside the drawer.
 * - Quantity stepper / input (debounced) and remove → MasalaCart.change().
 * - Keeps scroll position, the open note, and keyboard focus across re-renders.
 * - Shows Shopify's error (or a stock-limit notice) on the affected line.
 * - Order note saves in the background (debounced) without re-rendering.
 */
if (!customElements.get('masala-cart-drawer')) {
  customElements.define(
    'masala-cart-drawer',
    class MasalaCartDrawer extends HTMLElement {
      connectedCallback() {
        this.sectionId = this.dataset.sectionId;
        this.drawer = this.querySelector('masala-drawer');
        this.timers = new Map();

        this.onCartChange = this.onCartChange.bind(this);
        this.onCartError = this.onCartError.bind(this);
        document.addEventListener('masala:cart:change', this.onCartChange);
        document.addEventListener('masala:cart:error', this.onCartError);

        this.addEventListener('click', (event) => this.onClick(event));
        this.addEventListener('change', (event) => this.onInputChange(event));
        this.addEventListener('input', (event) => this.onNoteInput(event));
        this.addEventListener('keydown', (event) => {
          // Enter in a quantity field applies the change instead of submitting to checkout.
          if (event.key === 'Enter' && event.target.matches('.masala-qty__input')) {
            event.preventDefault();
            event.target.blur();
            this.queue(event.target.closest('[data-line-key]'), Number(event.target.value), 0);
          }
        });
      }

      disconnectedCallback() {
        document.removeEventListener('masala:cart:change', this.onCartChange);
        document.removeEventListener('masala:cart:error', this.onCartError);
      }

      /* ---------- Events from MasalaCart ---------- */
      async onCartChange(event) {
        const { sections, source, item, cart, key } = event.detail || {};
        const html = sections && sections[this.sectionId];

        try {
          if (html) {
            this.render(html);
          } else {
            const fresh = await window.MasalaSections.fetch(this.sectionId, window.location.pathname, 'cart-drawer');
            this.render(fresh ? fresh.outerHTML : '');
          }
        } catch (error) {
          if (error.name !== 'AbortError') console.error('masala-cart-drawer: re-render failed', error);
        }

        // Stock limit: Shopify silently caps the quantity — tell the customer.
        if (key && this.requested && this.requested.key === key && cart) {
          const line = cart.items.find((i) => i.key === key);
          if (line && line.quantity < this.requested.quantity) {
            this.showLineError(key, (this.lineEl(key)?.dataset.maxText || '').replace('[quantity]', line.quantity));
          }
        }
        this.requested = null;

        const fromDrawer = source && source.startsWith('cart-drawer');
        if (item && !fromDrawer && this.drawer && !this.drawer.isOpen) {
          this.drawer.open(document.querySelector('[data-masala-open="CartDrawer"]'));
        }
      }

      onCartError(event) {
        const { message, key } = event.detail || {};
        if (!key) return; // add-to-cart errors are shown by the product form itself
        const line = this.lineEl(key);
        if (line) {
          line.classList.remove('is-updating');
          const input = line.querySelector('.masala-qty__input');
          if (input && input.dataset.previous) input.value = input.dataset.previous;
        }
        this.showLineError(key, message);
      }

      /* ---------- Rendering ---------- */
      render(html) {
        if (!html) return;
        const parsed = window.MasalaSections.html(this.sectionId, html);
        const fresh = parsed && parsed.querySelector('[data-cart-drawer-inner]');
        const current = this.querySelector('[data-cart-drawer-inner]');
        if (!fresh || !current) return;

        const scroller = current.querySelector('[data-cart-scroll]');
        const scrollTop = scroller ? scroller.scrollTop : 0;
        const active = document.activeElement;
        const focusId = active && current.contains(active) ? active.dataset.focusId || active.id : null;
        const noteOpen = current.querySelector('.masala-cart__note details')?.open;
        const noteValue = current.querySelector('[data-cart-note]')?.value;

        current.replaceWith(fresh);

        const newScroller = fresh.querySelector('[data-cart-scroll]');
        if (newScroller) newScroller.scrollTop = scrollTop;
        const note = fresh.querySelector('.masala-cart__note details');
        if (note && noteOpen) note.open = true;
        const noteField = fresh.querySelector('[data-cart-note]');
        if (noteField && noteValue !== undefined && document.activeElement !== noteField) noteField.value = noteValue;

        if (focusId) {
          const target =
            fresh.querySelector(`[data-focus-id="${CSS.escape(focusId)}"]`) ||
            (fresh.querySelector(`#${CSS.escape(focusId)}`));
          if (target && !target.disabled) {
            target.focus({ preventScroll: true });
          } else if (this.drawer?.isOpen) {
            // The focused line was removed: keep focus inside the dialog.
            const title = fresh.querySelector('#CartDrawerTitle');
            if (title) {
              title.setAttribute('tabindex', '-1');
              title.focus({ preventScroll: true });
            }
          }
        }

        const status = fresh.querySelector('[data-cart-status]');
        if (status && this.pendingStatus) {
          status.textContent = this.pendingStatus;
          this.pendingStatus = null;
        }
      }

      lineEl(key) {
        return this.querySelector(`[data-line-key="${CSS.escape(key)}"]`);
      }

      showLineError(key, message) {
        const line = this.lineEl(key);
        const error = line && line.querySelector('[data-line-error]');
        if (!error || !message) return;
        error.textContent = message;
        error.hidden = false;
      }

      /* ---------- Quantity + remove ---------- */
      onClick(event) {
        const step = event.target.closest('[data-qty-step]');
        if (step) {
          event.preventDefault();
          const line = step.closest('[data-line-key]');
          const input = line.querySelector('.masala-qty__input');
          const max = input.max ? Number(input.max) : Infinity;
          if (!input.dataset.previous) input.dataset.previous = input.value;
          const next = Math.min(max, Math.max(0, Number(input.value || 0) + Number(step.dataset.qtyStep)));
          input.value = String(next);
          this.queue(line, next);
          return;
        }

        const remove = event.target.closest('[data-line-remove]');
        if (remove) {
          event.preventDefault();
          const line = remove.closest('[data-line-key]');
          line.classList.add('is-removing');
          this.queue(line, 0, 0);
        }
      }

      onInputChange(event) {
        const input = event.target;
        if (!input.matches('.masala-qty__input')) return;
        const line = input.closest('[data-line-key]');
        let value = Math.max(0, Math.floor(Number(input.value)));
        if (Number.isNaN(value)) value = 0;
        input.value = String(value);
        this.queue(line, value, 0);
      }

      /** Debounce per line so fast clicks on + become one request. */
      queue(line, quantity, delay = 350) {
        if (!line) return;
        const key = line.dataset.lineKey;
        const error = line.querySelector('[data-line-error]');
        if (error) error.hidden = true;

        window.clearTimeout(this.timers.get(key));
        this.timers.set(
          key,
          window.setTimeout(async () => {
            this.timers.delete(key);
            line.classList.add('is-updating');
            this.requested = { key, quantity };
            this.pendingStatus = this.dataset.updatedText || '';
            try {
              await window.MasalaCart.change(key, quantity, 'cart-drawer');
            } catch (error) {
              line.classList.remove('is-updating', 'is-removing');
            }
          }, delay)
        );
      }

      /* ---------- Order note ---------- */
      onNoteInput(event) {
        if (!event.target.matches('[data-cart-note]')) return;
        window.clearTimeout(this.noteTimer);
        const value = event.target.value;
        this.noteTimer = window.setTimeout(() => {
          window.MasalaCart.updateNote(value).catch((error) => console.error('masala-cart-drawer: note not saved', error));
        }, 600);
      }
    }
  );
}
