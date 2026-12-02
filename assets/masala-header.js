/**
 * <masala-header> — sections/masala-header.liquid
 *
 * Scroll:   .is-scrolled after 8px (shrinks, adds shadow, ends transparency);
 *           data-sticky="scroll-up" hides the section wrapper while scrolling down.
 * Height:   publishes --masala-header-height on <html> (mega panel max-height,
 *           transparent-header overlap, sticky offsets for later sections).
 * Menus:    top-level buttons toggle their panel (aria-expanded). Desktop pointer
 *           users get hover intent; keyboard: Enter/Space/↓ open, Esc closes and
 *           returns focus, ←/→ move between top-level items, focus leaving closes.
 */
if (!customElements.get('masala-header')) {
  customElements.define(
    'masala-header',
    class MasalaHeader extends HTMLElement {
      connectedCallback() {
        this.section = this.closest('.shopify-section') || this;
        this.sticky = this.dataset.sticky || 'none';
        this.items = Array.from(this.querySelectorAll('.masala-nav__item.has-panel'));
        this.topLinks = Array.from(this.querySelectorAll('.masala-nav__link'));
        this.hoverMql = window.matchMedia('(hover: hover) and (min-width: 990px)');
        this.lastY = window.scrollY;

        this.onScroll = this.onScroll.bind(this);
        this.onDocumentClick = this.onDocumentClick.bind(this);

        this.measure();
        if ('ResizeObserver' in window) {
          this.resizeObserver = new ResizeObserver(() => this.measure());
          this.resizeObserver.observe(this);
        }

        window.addEventListener('scroll', this.onScroll, { passive: true });
        this.onScroll();

        this.items.forEach((item) => this.bindItem(item));
        this.addEventListener('keydown', (event) => this.onKeydown(event));
        this.addEventListener('focusout', (event) => {
          if (!this.contains(event.relatedTarget)) this.closeAll();
        });
        document.addEventListener('click', this.onDocumentClick);

        // Close menus when a drawer opens (search, cart, mobile menu).
        this.onDrawerOpen = () => this.closeAll();
        document.addEventListener('masala:drawer:open', this.onDrawerOpen);

        // Theme editor: open the panel of the selected mega-menu block.
        this.onBlockSelect = (event) => {
          const item = this.items.find((i) => i.contains(event.target));
          if (item) this.open(item);
        };
        this.onBlockDeselect = () => this.closeAll();
        document.addEventListener('shopify:block:select', this.onBlockSelect);
        document.addEventListener('shopify:block:deselect', this.onBlockDeselect);
      }

      disconnectedCallback() {
        window.removeEventListener('scroll', this.onScroll);
        document.removeEventListener('click', this.onDocumentClick);
        document.removeEventListener('masala:drawer:open', this.onDrawerOpen);
        document.removeEventListener('shopify:block:select', this.onBlockSelect);
        document.removeEventListener('shopify:block:deselect', this.onBlockDeselect);
        if (this.resizeObserver) this.resizeObserver.disconnect();
      }

      measure() {
        const height = Math.round(this.getBoundingClientRect().height);
        document.documentElement.style.setProperty('--masala-header-height', `${height}px`);
        // Transparent header overlaps the first section: content there pads by this much.
        document.documentElement.style.setProperty('--masala-header-overlap', this.hasAttribute('data-transparent') ? `${height}px` : '0px');
      }

      onScroll() {
        if (this.ticking) return;
        this.ticking = true;
        window.requestAnimationFrame(() => {
          this.ticking = false;
          const y = Math.max(0, window.scrollY);
          this.classList.toggle('is-scrolled', y > 8);

          if (this.sticky === 'scroll-up') {
            const sectionTop = this.section.offsetTop;
            const down = y > this.lastY;
            const pastHeader = y > sectionTop + this.offsetHeight * 2;
            const menuOpen = this.classList.contains('has-mega-open');
            if (Math.abs(y - this.lastY) > 4) {
              this.section.classList.toggle('is-hidden', down && pastHeader && !menuOpen);
            }
          }
          this.lastY = y;
        });
      }

      bindItem(item) {
        const button = item.querySelector(':scope > .masala-nav__link');
        if (!button) return;

        button.addEventListener('click', (event) => {
          event.preventDefault();
          if (item.classList.contains('is-open')) this.close(item);
          else this.open(item);
        });

        item.addEventListener('mouseenter', () => {
          if (!this.hoverMql.matches) return;
          window.clearTimeout(this.leaveTimer);
          window.clearTimeout(this.enterTimer);
          // Small delay = hover intent; instant when switching between open menus.
          const delay = this.openItem ? 0 : 110;
          this.enterTimer = window.setTimeout(() => this.open(item), delay);
        });
        item.addEventListener('mouseleave', () => {
          if (!this.hoverMql.matches) return;
          window.clearTimeout(this.enterTimer);
          this.leaveTimer = window.setTimeout(() => this.close(item), 220);
        });
      }

      open(item) {
        if (this.openItem && this.openItem !== item) this.close(this.openItem, false);
        const button = item.querySelector(':scope > .masala-nav__link');
        item.classList.add('is-open');
        button?.setAttribute('aria-expanded', 'true');
        this.openItem = item;
        this.classList.add('is-engaged');
        this.classList.toggle('has-mega-open', item.classList.contains('masala-nav__item--mega'));
        this.section.classList.remove('is-hidden');
      }

      close(item, settle = true) {
        if (!item) return;
        const button = item.querySelector(':scope > .masala-nav__link');
        item.classList.remove('is-open');
        button?.setAttribute('aria-expanded', 'false');
        if (this.openItem === item) this.openItem = null;
        if (settle && !this.openItem) {
          this.classList.remove('has-mega-open');
          this.classList.remove('is-engaged');
        }
      }

      closeAll() {
        this.items.forEach((item) => this.close(item));
      }

      onDocumentClick(event) {
        if (!this.openItem) return;
        if (!this.contains(event.target) || event.target.closest('.masala-header__scrim')) this.closeAll();
      }

      onKeydown(event) {
        const link = event.target.closest('.masala-nav__link');
        const item = event.target.closest('.masala-nav__item');

        if (event.key === 'Escape' && this.openItem) {
          const button = this.openItem.querySelector(':scope > .masala-nav__link');
          this.closeAll();
          button?.focus();
          event.preventDefault();
          return;
        }

        if (!link || !item) return;
        const index = this.topLinks.indexOf(link);

        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const step = event.key === 'ArrowRight' ? 1 : -1;
          const next = this.topLinks[(index + step + this.topLinks.length) % this.topLinks.length];
          const wasOpen = Boolean(this.openItem);
          this.closeAll();
          next.focus();
          const nextItem = next.closest('.masala-nav__item.has-panel');
          if (wasOpen && nextItem) this.open(nextItem);
        } else if (event.key === 'ArrowDown' && item.classList.contains('has-panel')) {
          event.preventDefault();
          this.open(item);
          const panel = item.querySelector('[data-panel]');
          const first = panel && panel.querySelector('a[href], button');
          // Wait a frame so visibility has flipped.
          window.requestAnimationFrame(() => first?.focus());
        }
      }
    }
  );
}
