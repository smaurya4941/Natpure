/**
 * <masala-predictive-search> — search overlay (snippets/masala-search-drawer.liquid).
 *
 * Typing (debounced) renders sections/masala-predictive-search.liquid through
 * /search/suggest + Section Rendering API. Results are cached per term; stale
 * requests are aborted. The input is an ARIA combobox: ↑/↓ move through
 * [role="option"] results, Enter opens the active one, Esc clears the term
 * (a second Esc closes the overlay). Popular-search chips fill the input.
 * Without JS (or with suggestions disabled) the form simply submits to /search.
 */
if (!customElements.get('masala-predictive-search')) {
  customElements.define(
    'masala-predictive-search',
    class MasalaPredictiveSearch extends HTMLElement {
      connectedCallback() {
        this.input = this.querySelector('input[type="search"]');
        this.form = this.querySelector('form');
        this.results = this.querySelector('[data-search-results]');
        this.defaults = this.querySelector('[data-search-default]');
        this.reset = this.querySelector('[data-search-reset]');
        this.status = this.querySelector('[data-search-status]');
        if (!this.input || !this.results) return;

        this.enabled = this.dataset.enabled !== 'false';
        this.sectionId = this.dataset.sectionId || 'masala-predictive-search';
        this.cache = new Map();
        this.term = '';
        this.activeIndex = -1;

        this.input.addEventListener('input', () => this.onInput());
        this.input.addEventListener('keydown', (event) => this.onKeydown(event));
        this.form.addEventListener('submit', (event) => this.onSubmit(event));
        this.form.addEventListener('reset', () => window.setTimeout(() => this.onInput(), 0));
        this.reset?.addEventListener('click', () => window.setTimeout(() => this.input.focus(), 0));

        this.addEventListener('click', (event) => {
          const chip = event.target.closest('[data-search-term]');
          if (!chip || !this.enabled) return;
          event.preventDefault();
          this.input.value = chip.dataset.searchTerm;
          this.input.focus();
          this.onInput(true);
        });

        // Re-open with an existing term: show its results again, select the text.
        this.closest('masala-drawer')?.addEventListener('masala:drawer:open', () => {
          if (this.input.value.trim()) this.input.select();
        });

        if (this.input.value.trim()) this.toggleReset(true);
      }

      onInput(immediate = false) {
        const term = this.input.value.trim();
        this.toggleReset(term.length > 0);
        window.clearTimeout(this.debounce);

        if (!term) {
          this.term = '';
          this.showDefaults();
          return;
        }
        if (!this.enabled) return;

        this.debounce = window.setTimeout(() => this.search(term), immediate ? 0 : 220);
      }

      async search(term) {
        this.term = term;
        if (this.cache.has(term)) {
          this.render(this.cache.get(term));
          return;
        }

        this.classList.add('is-loading');
        this.setAttribute('aria-busy', 'true');
        const params = new URLSearchParams({
          q: term,
          'resources[type]': 'product,collection,page,article,query',
          'resources[limit]': '6',
          'resources[limit_scope]': 'each',
          'resources[options][prefix]': 'last',
        });
        const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';

        try {
          const section = await window.MasalaSections.fetch(this.sectionId, `${root}search/suggest?${params}`, 'predictive-search');
          const html = section ? section.innerHTML : '';
          this.cache.set(term, html);
          if (term === this.input.value.trim()) this.render(html);
        } catch (error) {
          if (error.name === 'AbortError') return;
          this.renderError();
        } finally {
          if (term === this.input.value.trim()) {
            this.classList.remove('is-loading');
            this.removeAttribute('aria-busy');
          }
        }
      }

      render(html) {
        this.results.innerHTML = html;
        this.results.hidden = false;
        if (this.defaults) this.defaults.hidden = true;
        this.input.setAttribute('aria-expanded', 'true');
        this.activeIndex = -1;
        this.input.removeAttribute('aria-activedescendant');

        const status = this.results.querySelector('[data-results-status]');
        if (this.status && status) this.status.textContent = status.textContent;
      }

      renderError() {
        this.results.innerHTML = '';
        const message = document.createElement('p');
        message.className = 'masala-muted';
        message.textContent = this.dataset.errorText || 'Suggestions are unavailable.';
        this.results.append(message);
        this.results.hidden = false;
        if (this.defaults) this.defaults.hidden = true;
        if (this.status) this.status.textContent = message.textContent;
      }

      showDefaults() {
        this.results.hidden = true;
        this.results.innerHTML = '';
        if (this.defaults) this.defaults.hidden = false;
        this.input.setAttribute('aria-expanded', 'false');
        this.input.removeAttribute('aria-activedescendant');
        this.activeIndex = -1;
        if (this.status) this.status.textContent = '';
      }

      toggleReset(show) {
        if (this.reset) this.reset.hidden = !show;
      }

      get options() {
        return Array.from(this.results.querySelectorAll('[role="option"]'));
      }

      setActive(index) {
        const options = this.options;
        if (!options.length) return;
        const next = (index + options.length) % options.length;
        options.forEach((option, i) => option.setAttribute('aria-selected', String(i === next)));
        const active = options[next];
        this.activeIndex = next;
        this.input.setAttribute('aria-activedescendant', active.id);
        active.scrollIntoView({ block: 'nearest' });
      }

      onKeydown(event) {
        switch (event.key) {
          case 'ArrowDown':
            if (this.results.hidden) return;
            event.preventDefault();
            this.setActive(this.activeIndex + 1);
            break;
          case 'ArrowUp':
            if (this.results.hidden) return;
            event.preventDefault();
            this.setActive(this.activeIndex - 1);
            break;
          case 'Enter': {
            const active = this.options[this.activeIndex];
            if (!active) return;
            event.preventDefault();
            active.click();
            break;
          }
          case 'Escape':
            if (!this.input.value) return; // let the drawer close
            event.preventDefault();
            this.input.value = '';
            this.onInput();
            break;
          default:
        }
      }

      onSubmit(event) {
        if (!this.input.value.trim()) event.preventDefault();
      }
    }
  );
}
