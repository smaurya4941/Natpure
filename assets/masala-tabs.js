/**
 * <masala-tabs> — accessible tabs (WAI-ARIA tabs pattern, automatic activation).
 *
 * <masala-tabs>
 *   <div role="tablist" aria-label="…">
 *     <button role="tab" id="t1" aria-controls="p1" aria-selected="true">…</button> …
 *   </div>
 *   <div role="tabpanel" id="p1" aria-labelledby="t1">…</div> …
 * </masala-tabs>
 *
 * Arrow keys / Home / End move between tabs; the selected tab scrolls into view
 * (mobile chip row). Fires `masala:tab-change` with { index, tab, panel }.
 */
if (!customElements.get('masala-tabs')) {
  customElements.define(
    'masala-tabs',
    class MasalaTabs extends HTMLElement {
      connectedCallback() {
        this.tabs = Array.from(this.querySelectorAll(':scope > [role="tablist"] [role="tab"]'));
        this.panels = this.tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
        if (!this.tabs.length) return;

        const initial = Math.max(0, this.tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
        this.select(initial, { focus: false, scroll: false });

        this.tabs.forEach((tab, index) => {
          tab.addEventListener('click', () => this.select(index));
          tab.addEventListener('keydown', (event) => this.onKeydown(event, index));
        });
        this.classList.add('is-ready');
      }

      onKeydown(event, index) {
        const last = this.tabs.length - 1;
        const map = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last };
        if (!(event.key in map)) return;
        event.preventDefault();
        let next = map[event.key];
        if (next > last) next = 0;
        if (next < 0) next = last;
        this.select(next);
      }

      select(index, { focus = true, scroll = true } = {}) {
        this.tabs.forEach((tab, i) => {
          const active = i === index;
          tab.setAttribute('aria-selected', String(active));
          tab.tabIndex = active ? 0 : -1;
          if (this.panels[i]) this.panels[i].hidden = !active;
        });
        const tab = this.tabs[index];
        if (focus) tab.focus();
        if (scroll) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        this.dispatchEvent(new CustomEvent('masala:tab-change', { bubbles: true, detail: { index, tab, panel: this.panels[index] } }));
      }
    }
  );
}
