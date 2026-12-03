/**
 * Collection / search filtering — sections/masala-collection.liquid · snippets/masala-facets.liquid
 *
 *  <masala-facets>   Filter form + sort + chips + "Load more", all through the Section
 *                    Rendering API (MasalaSections.fetch). Updates the URL with history.pushState
 *                    so filtered pages are shareable and Back works. Without JS the form is a
 *                    normal GET form and the links are normal links.
 *  <masala-readmore> Clamps long collection descriptions with a Read more toggle.
 */
(() => {
  /* ---------------------------------------------------------------- Read more */
  if (!customElements.get('masala-readmore')) {
    customElements.define(
      'masala-readmore',
      class MasalaReadmore extends HTMLElement {
        connectedCallback() {
          this.text = this.querySelector('[data-readmore-text]');
          this.button = this.querySelector('[data-readmore-btn]');
          if (!this.text || !this.button) return;
          this.classList.add('is-clamped');
          window.requestAnimationFrame(() => {
            const overflowing = this.text.scrollHeight > this.text.clientHeight + 2;
            this.button.hidden = !overflowing;
            if (!overflowing) this.classList.remove('is-clamped');
          });
          this.button.addEventListener('click', () => {
            const open = this.classList.toggle('is-open');
            this.button.setAttribute('aria-expanded', String(open));
            this.button.textContent = open ? this.button.dataset.less : this.button.dataset.more;
          });
        }
      }
    );
  }

  /* ------------------------------------------------------------------- Facets */
  if (!customElements.get('masala-facets')) {
    customElements.define(
      'masala-facets',
      class MasalaFacets extends HTMLElement {
        connectedCallback() {
          this.sectionId = this.dataset.sectionId;
          this.formId = this.dataset.formId;
          this.onPop = () => this.render(window.location.pathname + window.location.search, { push: false });
          window.addEventListener('popstate', this.onPop);
          this.onKey = (event) => { if (event.key === 'Escape' && this.isSheetOpen()) this.closeSheet(); };
          document.addEventListener('keydown', this.onKey);

          this.addEventListener('change', (event) => this.onChange(event));
          this.addEventListener('input', (event) => this.onInput(event));
          this.addEventListener('click', (event) => this.onClick(event));
          this.addEventListener('submit', (event) => {
            if (event.target.matches('[data-facets-form]')) {
              event.preventDefault();
              this.apply();
            }
          });
        }

        disconnectedCallback() {
          window.removeEventListener('popstate', this.onPop);
          document.removeEventListener('keydown', this.onKey);
        }

        get form() { return this.querySelector('[data-facets-form]'); }
        get panel() { return this.querySelector('[data-facets-panel]'); }

        /* ---------- Events ---------- */
        onChange(event) {
          const target = event.target;
          if (target.matches('[data-facets-sort]') || (target.closest('[data-facets-form]') && target.matches('input[type="checkbox"]'))) {
            this.apply();
          } else if (target.closest('[data-facets-form]') && target.matches('input[type="number"]')) {
            this.apply();
          }
        }

        onInput(event) {
          // Price fields: apply shortly after the customer stops typing.
          if (event.target.matches('[data-facets-form] input[type="number"]')) {
            window.clearTimeout(this.priceTimer);
            this.priceTimer = window.setTimeout(() => this.apply(), 700);
          }
        }

        onClick(event) {
          const open = event.target.closest('[data-facets-open]');
          if (open) { this.openSheet(open); return; }
          if (event.target.closest('[data-facets-close]')) { this.closeSheet(); return; }

          const link = event.target.closest('[data-facets-link], [data-facets-clear]');
          if (link && !(event.metaKey || event.ctrlKey || event.shiftKey)) {
            event.preventDefault();
            this.render(link.getAttribute('href'));
            return;
          }

          const more = event.target.closest('[data-facets-loadmore]');
          if (more) {
            event.preventDefault();
            this.loadMore(more);
          }
        }

        /* ---------- Mobile sheet ---------- */
        isSheetOpen() { return this.panel && this.panel.classList.contains('is-open'); }

        openSheet(opener) {
          if (!this.panel) return;
          this.opener = opener;
          this.panel.classList.add('is-open');
          document.documentElement.classList.add('masala-no-scroll');
          opener.setAttribute('aria-expanded', 'true');
          const first = this.panel.querySelector('summary, input, button');
          if (first) first.focus({ preventScroll: true });
        }

        closeSheet() {
          if (!this.panel || !this.isSheetOpen()) return;
          this.panel.classList.remove('is-open');
          document.documentElement.classList.remove('masala-no-scroll');
          const opener = this.querySelector('[data-facets-open]');
          if (opener) { opener.setAttribute('aria-expanded', 'false'); opener.focus({ preventScroll: true }); }
        }

        /* ---------- Build URL from the form ---------- */
        apply() {
          window.clearTimeout(this.priceTimer);
          const form = this.form;
          if (!form) return;
          const params = new URLSearchParams();
          const data = new FormData(form);
          // Sort select lives outside the form but is associated with it.
          data.forEach((value, key) => { if (String(value).trim() !== '') params.append(key, value); });
          const base = form.getAttribute('action') || window.location.pathname;
          const query = params.toString();
          this.render(query ? `${base}?${query}` : base);
        }

        /* ---------- Fetch + swap ---------- */
        async render(url, { push = true } = {}) {
          this.setBusy(true);
          try {
            const section = await window.MasalaSections.fetch(this.sectionId, url, 'facets');
            if (!section) throw new Error('No section');
            const fresh = section.querySelector('masala-facets');
            if (!fresh) throw new Error('No facets in response');
            this.swap(fresh);
            if (push) window.history.pushState({}, '', url);
            document.dispatchEvent(new CustomEvent('masala:facets:change', { detail: { url } }));
            this.announce();
          } catch (error) {
            if (error.name === 'AbortError') return;
            window.location.href = url; // graceful fallback: full page load
          } finally {
            this.setBusy(false);
          }
        }

        swap(fresh) {
          const keep = this.form
            ? Array.from(this.form.querySelectorAll('details')).reduce((map, d) => map.set(d.id, d.open), new Map())
            : new Map();
          const focusId = document.activeElement && this.contains(document.activeElement) ? document.activeElement.id : null;

          const swapPart = (selector) => {
            const current = this.querySelector(selector);
            const next = fresh.querySelector(selector);
            if (current && next) current.replaceWith(next);
          };
          swapPart('[data-facets-toolbar]');
          swapPart('[data-facets-results]');

          // Filter body: refresh counts but keep the open/closed state and the price inputs being edited
          const formEl = this.form;
          const nextForm = fresh.querySelector('[data-facets-form]');
          if (formEl && nextForm) {
            const body = formEl.querySelector('[data-facets-body]');
            const nextBody = nextForm.querySelector('[data-facets-body]');
            if (body && nextBody) {
              body.replaceWith(nextBody);
              nextBody.querySelectorAll('details').forEach((d) => { if (keep.has(d.id)) d.open = keep.get(d.id); });
            }
            const apply = formEl.querySelector('[data-facets-apply]');
            const nextApply = nextForm.querySelector('[data-facets-apply]');
            if (apply && nextApply) apply.textContent = nextApply.textContent;
          }
          if (focusId) {
            const el = document.getElementById(focusId);
            if (el) el.focus({ preventScroll: true });
          }
          const opener = this.querySelector('[data-facets-open]');
          if (opener && this.isSheetOpen()) opener.setAttribute('aria-expanded', 'true');

          if (!this.isSheetOpen()) this.scrollToTop();
        }

        scrollToTop() {
          const top = this.getBoundingClientRect().top + window.scrollY - 120;
          if (window.scrollY > top) window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }

        announce() {
          const status = this.querySelector('[data-facets-status]');
          const count = this.querySelector('[data-facets-count]');
          if (status && count) status.textContent = count.textContent;
        }

        setBusy(busy) {
          const results = this.querySelector('[data-facets-results]');
          this.classList.toggle('is-loading', busy);
          if (results) results.setAttribute('aria-busy', String(busy));
        }

        /* ---------- Load more ---------- */
        async loadMore(link) {
          if (link.getAttribute('aria-busy') === 'true') return;
          link.setAttribute('aria-busy', 'true');
          link.classList.add('is-loading');
          try {
            const section = await window.MasalaSections.fetch(this.sectionId, link.getAttribute('href'));
            const fresh = section && section.querySelector('masala-facets');
            if (!fresh) throw new Error('No response');
            const grid = this.querySelector('[data-facets-grid]');
            const nextItems = fresh.querySelectorAll('[data-facets-grid] > li');
            const firstNew = nextItems[0];
            nextItems.forEach((item) => grid.appendChild(item));
            const more = this.querySelector('[data-facets-more]');
            const nextMore = fresh.querySelector('[data-facets-more]');
            if (more && nextMore) more.replaceWith(nextMore);
            window.history.replaceState({}, '', link.getAttribute('href'));
            if (firstNew) {
              const target = firstNew.querySelector('a');
              if (target) target.focus({ preventScroll: true });
            }
          } catch (error) {
            window.location.href = link.getAttribute('href');
          } finally {
            link.removeAttribute('aria-busy');
            link.classList.remove('is-loading');
          }
        }
      }
    );
  }
})();
