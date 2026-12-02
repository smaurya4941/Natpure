/**
 * Masala UI — shared building blocks (loaded globally, `defer`).
 *
 *   <masala-drawer id="CartDrawer" data-side="right|left|top">
 *     <div class="masala-drawer__overlay" data-masala-close></div>
 *     <div class="masala-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="…" tabindex="-1">
 *       … <button data-masala-close>Close</button> …
 *     </div>
 *   </masala-drawer>
 *
 *   Open from anywhere: <a href="/cart" data-masala-open="CartDrawer">…</a>  (href = no-JS fallback)
 *   API:  MasalaUI.open('CartDrawer', opener?)   MasalaUI.close('CartDrawer')
 *   Events on the drawer: masala:drawer:open / masala:drawer:close
 *   Behaviour: focus trap, Esc closes, overlay click closes, page scroll lock,
 *   focus returns to the opener, only one drawer open at a time,
 *   [data-autofocus] inside the panel receives focus on open.
 *
 *   <masala-disclosure data-open-from="750">  wraps a <details>: animated open/close;
 *   optional data-open-from = min viewport width (px) above which it is forced open
 *   (footer columns: accordions on mobile, plain lists on desktop).
 *
 *   MasalaSections.fetch(sectionId, url?) → Promise<Element>  (Section Rendering API)
 *   MasalaSections.html(sectionId, html)  → Element parsed from a `sections` response
 */
(() => {
  if (window.MasalaUI) return;

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FOCUSABLE = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'iframe',
    'summary',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]',
  ].join(',');

  const isVisible = (el) => Boolean(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  const focusables = (scope) => Array.from(scope.querySelectorAll(FOCUSABLE)).filter(isVisible);

  /* ---------- Scroll lock (counted, so nested/overlapping drawers are safe) ---------- */
  let lockCount = 0;
  const lockScroll = () => {
    lockCount += 1;
    if (lockCount > 1) return;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--masala-scrollbar-gap', `${gap}px`);
    document.documentElement.classList.add('masala-scroll-lock');
  };
  const unlockScroll = () => {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount > 0) return;
    document.documentElement.classList.remove('masala-scroll-lock');
    document.documentElement.style.removeProperty('--masala-scrollbar-gap');
  };

  /* ---------- <masala-drawer> ---------- */
  class MasalaDrawer extends HTMLElement {
    constructor() {
      super();
      this.onKeydown = this.onKeydown.bind(this);
    }

    connectedCallback() {
      this.panel = this.querySelector('.masala-drawer__panel') || this;
      this.setAttribute('aria-hidden', this.isOpen ? 'false' : 'true');
      this.addEventListener('click', (event) => {
        if (event.target.closest('[data-masala-close]')) {
          event.preventDefault();
          this.close();
        }
      });
    }

    disconnectedCallback() {
      if (this.isOpen) {
        document.removeEventListener('keydown', this.onKeydown);
        unlockScroll();
      }
    }

    get isOpen() {
      return this.classList.contains('is-open');
    }

    open(opener) {
      if (this.isOpen) return;
      MasalaUI.closeAll(this);
      this.opener = opener || document.activeElement;
      this.removeAttribute('hidden');
      this.setAttribute('aria-hidden', 'false');
      // Next frame so the transition runs from the closed state.
      requestAnimationFrame(() => {
        this.classList.add('is-open');
      });
      lockScroll();
      document.addEventListener('keydown', this.onKeydown);
      this.toggleOpeners(true);

      const target = this.panel.querySelector('[data-autofocus]') || this.panel;
      // Wait for visibility to flip before focusing.
      window.setTimeout(() => target.focus({ preventScroll: true }), reducedMotion() ? 0 : 60);
      this.dispatchEvent(new CustomEvent('masala:drawer:open', { bubbles: true }));
    }

    close() {
      if (!this.isOpen) return;
      this.classList.remove('is-open');
      this.setAttribute('aria-hidden', 'true');
      document.removeEventListener('keydown', this.onKeydown);
      unlockScroll();
      this.toggleOpeners(false);
      if (this.opener && this.opener.isConnected && typeof this.opener.focus === 'function') {
        this.opener.focus({ preventScroll: true });
      }
      this.opener = null;
      this.dispatchEvent(new CustomEvent('masala:drawer:close', { bubbles: true }));
    }

    toggleOpeners(expanded) {
      document.querySelectorAll(`[data-masala-open="${this.id}"]`).forEach((el) => {
        if (el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', String(expanded));
      });
    }

    onKeydown(event) {
      if (event.key === 'Escape') {
        // Let an open inner disclosure / combobox handle Esc first.
        if (event.defaultPrevented) return;
        event.preventDefault();
        this.close();
        return;
      }
      if (event.key !== 'Tab') return;

      const items = focusables(this.panel);
      if (items.length === 0) {
        event.preventDefault();
        this.panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === this.panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      } else if (!this.panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  if (!customElements.get('masala-drawer')) customElements.define('masala-drawer', MasalaDrawer);

  /* ---------- <masala-disclosure> (animated <details>) ---------- */
  class MasalaDisclosure extends HTMLElement {
    connectedCallback() {
      this.details = this.querySelector('details');
      if (!this.details) return;
      this.summary = this.details.querySelector('summary');
      this.content = this.summary && this.summary.nextElementSibling;
      if (!this.summary || !this.content) return;

      this.summary.addEventListener('click', (event) => this.onToggle(event));

      const breakpoint = Number(this.dataset.openFrom);
      if (breakpoint) {
        this.mql = window.matchMedia(`(min-width: ${breakpoint}px)`);
        this.syncBreakpoint = () => {
          this.details.open = this.mql.matches;
          this.classList.toggle('is-static', this.mql.matches);
        };
        this.syncBreakpoint();
        this.mql.addEventListener('change', this.syncBreakpoint);
      }
    }

    disconnectedCallback() {
      if (this.mql && this.syncBreakpoint) this.mql.removeEventListener('change', this.syncBreakpoint);
    }

    onToggle(event) {
      if (this.classList.contains('is-static')) {
        event.preventDefault();
        return;
      }
      if (reducedMotion() || !this.content.animate) return;
      event.preventDefault();

      if (this.animation) this.animation.cancel();
      const opening = !this.details.open;

      if (opening) {
        // Close siblings in the same accordion group.
        const group = this.dataset.group;
        if (group) {
          document.querySelectorAll(`masala-disclosure[data-group="${group}"]`).forEach((other) => {
            if (other !== this && other.details && other.details.open) other.collapse();
          });
        }
        this.details.open = true;
        const height = this.content.scrollHeight;
        this.animation = this.content.animate(
          [
            { height: '0px', opacity: 0 },
            { height: `${height}px`, opacity: 1 },
          ],
          { duration: 320, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)' }
        );
        this.animation.onfinish = () => {
          this.animation = null;
        };
      } else {
        this.collapse();
      }
    }

    collapse() {
      if (!this.details.open) return;
      if (reducedMotion() || !this.content.animate) {
        this.details.open = false;
        return;
      }
      const height = this.content.scrollHeight;
      this.animation = this.content.animate(
        [
          { height: `${height}px`, opacity: 1 },
          { height: '0px', opacity: 0 },
        ],
        { duration: 260, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
      );
      this.animation.onfinish = () => {
        this.details.open = false;
        this.animation = null;
      };
    }
  }

  if (!customElements.get('masala-disclosure')) customElements.define('masala-disclosure', MasalaDisclosure);

  /* ---------- Public API ---------- */
  const MasalaUI = {
    get(id) {
      const el = document.getElementById(id);
      return el instanceof MasalaDrawer ? el : null;
    },
    open(id, opener) {
      const drawer = MasalaUI.get(id);
      if (drawer) drawer.open(opener);
      return Boolean(drawer);
    },
    close(id) {
      const drawer = MasalaUI.get(id);
      if (drawer) drawer.close();
    },
    closeAll(except) {
      document.querySelectorAll('masala-drawer.is-open').forEach((drawer) => {
        if (drawer !== except) drawer.close();
      });
    },
    focusables,
    reducedMotion,
  };

  // Delegated openers. Without JS (or if the drawer is missing) the link's href still works.
  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-masala-open]');
    if (!opener) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const drawer = MasalaUI.get(opener.dataset.masalaOpen);
    if (!drawer) return;
    event.preventDefault();
    if (drawer.isOpen) drawer.close();
    else drawer.open(opener);
  });

  /* ---------- Section Rendering API helper ---------- */
  const MasalaSections = {
    /** Parse one section's wrapper out of an HTML string returned by Shopify. */
    html(sectionId, html) {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return doc.getElementById(`shopify-section-${sectionId}`) || doc.body.firstElementChild;
    },

    /**
     * Render a section for a URL (default: current page). Aborts the previous
     * request made with the same `key` (e.g. while typing in search).
     */
    async fetch(sectionId, url = window.location.pathname + window.location.search, key) {
      const target = new URL(url, window.location.origin);
      target.searchParams.set('section_id', sectionId);

      let signal;
      if (key) {
        MasalaSections.controllers = MasalaSections.controllers || {};
        if (MasalaSections.controllers[key]) MasalaSections.controllers[key].abort();
        MasalaSections.controllers[key] = new AbortController();
        signal = MasalaSections.controllers[key].signal;
      }

      const response = await fetch(target.toString(), { signal, headers: { Accept: 'text/html' } });
      if (!response.ok) throw new Error(`Section ${sectionId} failed: ${response.status}`);
      return MasalaSections.html(sectionId, await response.text());
    },
  };

  window.MasalaUI = MasalaUI;
  window.MasalaSections = MasalaSections;
})();
