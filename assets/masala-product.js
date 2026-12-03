/**
 * Product page — sections/masala-product.liquid
 *
 *  <masala-product>  variant picker (options → variant), price / compare / save badge,
 *                    bundle packs, quantity stepper, add-to-cart state, URL update,
 *                    variant-linked media, sticky add-to-cart bar, share button.
 *  <masala-gallery>  scroll-snap gallery, thumbnails, arrows, counter, lightbox (<dialog>).
 *  <masala-pincode>  6-digit pincode format check + merchant message (no serviceability claim).
 *
 * Variant data is read from <script data-product-json> (no network round trip).
 */
(() => {
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ Gallery */
  if (!customElements.get('masala-gallery')) {
    customElements.define(
      'masala-gallery',
      class MasalaGallery extends HTMLElement {
        connectedCallback() {
          this.track = this.querySelector('[data-track]');
          if (!this.track) return;
          this.slides = Array.from(this.track.querySelectorAll('.masala-gallery__slide'));
          this.thumbs = Array.from(this.querySelectorAll('[data-thumb]'));
          this.count = this.querySelector('[data-count]');
          this.lightbox = this.querySelector('[data-lightbox]');
          this.index = 0;

          this.thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => this.go(i)));
          this.querySelector('[data-prev]')?.addEventListener('click', () => this.go(this.index - 1));
          this.querySelector('[data-next]')?.addEventListener('click', () => this.go(this.index + 1));
          this.track.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') { event.preventDefault(); this.go(this.index + 1); }
            if (event.key === 'ArrowLeft') { event.preventDefault(); this.go(this.index - 1); }
          });

          // Active slide follows the scroll position (swipe on touch devices).
          if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver(
              (entries) => {
                entries.forEach((entry) => {
                  if (entry.isIntersecting && entry.intersectionRatio > 0.6) this.setActive(this.slides.indexOf(entry.target));
                });
              },
              { root: this.track, threshold: [0.6] }
            );
            this.slides.forEach((slide) => this.observer.observe(slide));
          }

          this.querySelectorAll('[data-zoom]').forEach((button) =>
            button.addEventListener('click', () => this.openLightbox(this.slides.indexOf(button.closest('.masala-gallery__slide'))))
          );
          if (this.lightbox) {
            this.lightbox.querySelector('[data-lightbox-close]')?.addEventListener('click', () => this.lightbox.close());
            this.lightbox.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => this.stepLightbox(-1));
            this.lightbox.querySelector('[data-lightbox-next]')?.addEventListener('click', () => this.stepLightbox(1));
            this.lightbox.addEventListener('click', (event) => { if (event.target === this.lightbox) this.lightbox.close(); });
            this.lightbox.addEventListener('keydown', (event) => {
              if (event.key === 'ArrowRight') this.stepLightbox(1);
              if (event.key === 'ArrowLeft') this.stepLightbox(-1);
            });
            this.lightbox.addEventListener('close', () => {
              document.documentElement.classList.remove('masala-no-scroll');
              this.slides[this.index]?.querySelector('[data-zoom]')?.focus({ preventScroll: true });
            });
          }
        }

        disconnectedCallback() {
          this.observer?.disconnect();
        }

        setActive(i) {
          if (i < 0 || i === this.index && this.thumbs[i]?.classList.contains('is-active')) return;
          this.index = i;
          this.thumbs.forEach((thumb, n) => {
            thumb.classList.toggle('is-active', n === i);
            thumb.setAttribute('aria-current', String(n === i));
          });
          if (this.count) this.count.textContent = `${i + 1} / ${this.slides.length}`;
          const active = this.thumbs[i];
          if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
        }

        go(i) {
          const next = (i + this.slides.length) % this.slides.length;
          const slide = this.slides[next];
          if (!slide) return;
          this.track.scrollTo({ left: slide.offsetLeft - this.track.offsetLeft, behavior: reduceMotion() ? 'auto' : 'smooth' });
          this.setActive(next);
        }

        goToMedia(mediaId) {
          const i = this.slides.findIndex((slide) => slide.dataset.mediaId === String(mediaId));
          if (i > -1) this.go(i);
        }

        openLightbox(i) {
          if (!this.lightbox || i < 0) return;
          this.lbIndex = i;
          this.paintLightbox();
          document.documentElement.classList.add('masala-no-scroll');
          this.lightbox.showModal();
        }

        stepLightbox(step) {
          const imageSlides = this.slides.map((s, n) => (s.dataset.type === 'image' ? n : -1)).filter((n) => n > -1);
          const at = imageSlides.indexOf(this.lbIndex);
          this.lbIndex = imageSlides[(at + step + imageSlides.length) % imageSlides.length];
          this.paintLightbox();
          this.go(this.lbIndex);
        }

        paintLightbox() {
          const slide = this.slides[this.lbIndex];
          const img = this.lightbox.querySelector('[data-lightbox-img]');
          if (!slide || !img) return;
          img.src = slide.dataset.full;
          img.alt = slide.dataset.alt || '';
        }
      }
    );
  }

  /* ------------------------------------------------------------------ Pincode */
  if (!customElements.get('masala-pincode')) {
    customElements.define(
      'masala-pincode',
      class MasalaPincode extends HTMLElement {
        connectedCallback() {
          this.form = this.querySelector('[data-pincode-form]');
          this.input = this.querySelector('[data-pincode-input]');
          this.msg = this.querySelector('[data-pincode-msg]');
          if (!this.form) return;
          this.input.addEventListener('input', () => {
            this.input.value = this.input.value.replace(/\D/g, '').slice(0, 6);
            this.msg.textContent = '';
            this.msg.classList.remove('is-error', 'is-ok');
          });
          this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            this.check();
          });
          try {
            const saved = window.localStorage.getItem('masala:pincode');
            if (saved && /^[1-9]\d{5}$/.test(saved)) {
              this.input.value = saved;
              this.check(true);
            }
          } catch (error) { /* storage blocked: fine */ }
        }

        check(silent) {
          const value = this.input.value.trim();
          const valid = /^[1-9]\d{5}$/.test(value);
          this.msg.classList.toggle('is-error', !valid);
          this.msg.classList.toggle('is-ok', valid);
          this.input.setAttribute('aria-invalid', String(!valid));
          if (!valid) {
            if (!silent) this.msg.textContent = this.dataset.invalid;
            return;
          }
          this.msg.textContent = `${value} · ${this.dataset.okMessage}`;
          try { window.localStorage.setItem('masala:pincode', value); } catch (error) { /* ignore */ }
        }
      }
    );
  }

  /* ------------------------------------------------------------------ Product */
  if (!customElements.get('masala-product')) {
    customElements.define(
      'masala-product',
      class MasalaProduct extends HTMLElement {
        connectedCallback() {
          const json = this.querySelector('[data-product-json]');
          if (!json) return;
          try { this.data = JSON.parse(json.textContent); } catch (error) { return; }

          this.gallery = this.querySelector('masala-gallery');
          this.section = this.closest('section');
          this.idInput = this.querySelector('[data-pdp-id]');
          this.qty = this.querySelector('[data-pdp-qty]');
          this.addBtn = this.querySelector('[data-pdp-add]');
          this.addLabel = this.querySelector('[data-pdp-add-label]');
          this.addLabelHtml = this.addLabel ? this.addLabel.innerHTML : '';
          this.options = Array.from(this.querySelectorAll('[data-option-index]'));
          this.bundles = Array.from(this.querySelectorAll('[data-bundle-index]'));
          this.updateUrl = this.dataset.updateUrl !== 'false';

          this.current = this.data.variants.find((v) => String(v.id) === (this.idInput && this.idInput.value)) || this.data.variants[0];

          this.options.forEach((fieldset) => fieldset.addEventListener('change', () => this.onOptionChange()));
          this.bundles.forEach((radio) => radio.addEventListener('change', () => this.onBundle(radio)));
          this.querySelectorAll('[data-pdp-step]').forEach((btn) =>
            btn.addEventListener('click', () => this.stepQty(Number(btn.dataset.pdpStep)))
          );
          this.qty?.addEventListener('input', () => this.syncBundleFromQty());
          this.qty?.addEventListener('change', () => {
            this.setQty(Number(this.qty.value) || 1);
            this.syncBundleFromQty();
          });

          this.initShare();
          this.initSticky();
          this.paint();
        }

        disconnectedCallback() {
          this.stickyObserver?.disconnect();
        }

        /* ---------- Variant selection ---------- */
        selectedOptions() {
          return this.options.map((fieldset) => {
            const checked = fieldset.querySelector('input:checked');
            return checked ? checked.value : null;
          });
        }

        onOptionChange() {
          const selected = this.selectedOptions();
          const match = this.data.variants.find((v) => v.options.every((value, i) => value === selected[i]));
          this.options.forEach((fieldset, i) => {
            const label = fieldset.querySelector('[data-option-value]');
            if (label) label.textContent = selected[i] || '';
          });
          this.current = match || null;
          if (match) {
            if (this.idInput) this.idInput.value = match.id;
            if (this.gallery && match.media) this.gallery.goToMedia(match.media);
            if (this.updateUrl) {
              const url = new URL(window.location.href);
              url.searchParams.set('variant', match.id);
              window.history.replaceState({}, '', url.toString());
            }
          }
          this.paint();
          document.dispatchEvent(new CustomEvent('masala:variant:change', { detail: { variant: match, product: this.data } }));
        }

        /* ---------- Painting ---------- */
        paint() {
          const v = this.current;
          const available = !!(v && v.available);

          const price = this.querySelector('[data-pdp-price-current]');
          const compare = this.querySelector('[data-pdp-price-compare]');
          const save = this.querySelector('[data-pdp-price-save]');
          const badge = this.querySelector('[data-pdp-save-badge]');
          const unit = this.querySelector('[data-pdp-unit-price]');
          const saveText = v && v.save ? this.saveText(v.save) : '';

          if (price) price.textContent = v ? v.price : this.dataset.unavailableLabel;
          if (compare) { compare.textContent = v && v.compare ? v.compare : ''; compare.hidden = !(v && v.compare); }
          if (save) { save.textContent = saveText; save.hidden = !saveText; }
          if (badge) { badge.textContent = saveText; badge.hidden = !saveText || !available; }
          if (unit) { unit.textContent = v && v.unit ? `· ${v.unit}` : ''; unit.hidden = !(v && v.unit); }

          this.bundles.forEach((radio) => {
            const i = Number(radio.dataset.bundleIndex);
            const target = this.querySelector(`[data-bundle-price="${i}"]`);
            if (!target || !v) return;
            const info = i < 0 ? { price: v.price, compare: null } : v.bundles[i];
            target.innerHTML = info.compare ? `${info.price} <s>${info.compare}</s>` : info.price;
          });

          if (this.addBtn) {
            this.addBtn.disabled = !available;
            if (this.addLabel) {
              if (available) {
                this.addLabel.innerHTML = this.addLabelHtml;
              } else {
                this.addLabel.textContent = v ? this.dataset.soldOutLabel : this.dataset.unavailableLabel;
              }
            }
          }
          if (this.idInput) this.idInput.disabled = !available;
          const dynamic = this.querySelector('[data-pdp-dynamic]');
          if (dynamic) dynamic.hidden = !available;

          this.paintSticky(v, available);
        }

        saveText(percent) {
          const template = this.dataset.saveText || '';
          return template ? template.replace('[percent]', percent) : `Save ${percent}%`;
        }

        /* ---------- Quantity + bundles ---------- */
        setQty(value) {
          if (!this.qty) return;
          this.qty.value = String(Math.max(1, Math.floor(value)));
        }

        stepQty(step) {
          this.setQty((Number(this.qty.value) || 1) + step);
          this.syncBundleFromQty();
        }

        onBundle(radio) {
          if (radio.checked) this.setQty(Number(radio.value));
        }

        syncBundleFromQty() {
          const value = String(Number(this.qty.value) || 1);
          this.bundles.forEach((radio) => { radio.checked = radio.value === value; });
        }

        /* ---------- Sticky bar ---------- */
        initSticky() {
          this.bar = this.section && this.section.querySelector('[data-sticky-bar]');
          if (!this.bar || !this.addBtn) return;
          const button = this.bar.querySelector('[data-sticky-add]');
          button.addEventListener('click', () => {
            const form = this.addBtn.closest('form');
            if (form && form.requestSubmit) form.requestSubmit(this.addBtn);
            else this.addBtn.click();
          });
          if (!('IntersectionObserver' in window)) return;
          this.stickyObserver = new IntersectionObserver(
            ([entry]) => {
              // Show once the main button has scrolled above the viewport.
              const gone = !entry.isIntersecting && entry.boundingClientRect.top < 0;
              this.bar.classList.toggle('is-visible', gone);
              this.bar.setAttribute('aria-hidden', String(!gone));
              button.tabIndex = gone ? 0 : -1;
            },
            { threshold: 0 }
          );
          this.stickyObserver.observe(this.addBtn);
        }

        paintSticky(v, available) {
          if (!this.bar) return;
          const price = this.bar.querySelector('[data-sticky-price]');
          const title = this.bar.querySelector('[data-sticky-variant]');
          const label = this.bar.querySelector('[data-sticky-label]');
          const button = this.bar.querySelector('[data-sticky-add]');
          const image = this.bar.querySelector('[data-sticky-image]');
          if (price) price.textContent = v ? v.price : '';
          if (title && this.options.length) title.textContent = v ? v.title : '';
          if (button) button.disabled = !available;
          if (label) label.textContent = available ? this.dataset.addLabel : v ? this.dataset.soldOutLabel : this.dataset.unavailableLabel;
          if (image && v && v.image) { image.removeAttribute('srcset'); image.src = v.image; }
        }

        /* ---------- Share ---------- */
        initShare() {
          const button = this.querySelector('[data-share]');
          if (!button) return;
          button.addEventListener('click', async () => {
            const data = { title: button.dataset.title, url: button.dataset.url };
            const status = this.querySelector('[data-share-status]');
            try {
              if (navigator.share) {
                await navigator.share(data);
              } else if (navigator.clipboard) {
                await navigator.clipboard.writeText(data.url);
                if (status) status.textContent = this.dataset.copiedLabel;
                const text = button.querySelector('span');
                const original = text.textContent;
                text.textContent = this.dataset.copiedLabel;
                window.setTimeout(() => { text.textContent = original; }, 2000);
              }
            } catch (error) { /* share dismissed */ }
          });
        }
      }
    );
  }
})();
