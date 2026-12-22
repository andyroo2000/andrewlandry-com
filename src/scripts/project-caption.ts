// Each project has one caption. Only the mobile music layout places it after the film.
export function initProjectCaption(caption: HTMLElement) {
  const button = caption.querySelector<HTMLButtonElement>('.about')!;
  const panel = caption.querySelector<HTMLElement>('.reveal')!;
  const words = caption.querySelector<HTMLElement>('.words')!;
  const page = caption.closest<HTMLElement>('.trip-page, .room')!;
  const trip = page.matches('.trip-page');
  const heading = page.querySelector('h1')!;
  const player = page.querySelector<HTMLElement>('.film')!;
  const identity = page.querySelector<HTMLElement>('.identity');
  const compact = matchMedia(trip ? '(max-width: 900px), (hover: none)' : '(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const expanded = () => button.getAttribute('aria-expanded') === 'true';
  const bounds = (el: Element) => el.getBoundingClientRect();
  const set = (name: string, px: number) => page.style.setProperty('--' + name, px + 'px');
  const abort = new AbortController();
  const options = { signal: abort.signal };

  // Reserve space even when closed. The heading, button and video stay put on toggle.
  function measure() {
    words.style.maxHeight = '';
    words.style.overflowY = '';
    if (identity) {
      const anchor = compact.matches ? player : identity;
      if (caption.previousElementSibling !== anchor) anchor.after(caption);
    }
    if (compact.matches) return;
    const base = bounds(page);
    const left = bounds(heading).left - base.left;
    set('cap-left', left);
    set('cap-width', Math.min(510, bounds(player).left - base.left - left - (trip ? 29 : 26)));
    const trigger = button.offsetHeight;
    const bottom = base.height - (trip ? 43 : 23);
    const latestStart = bottom - trigger - words.offsetHeight;
    let top: number;
    if (identity) {
      set('rise', 0);
      const block = bounds(identity);
      const minimum = bounds(page.querySelector('.masthead')!).bottom + 20;
      const preferred = block.bottom - base.top + 6;
      const rise = Math.max(0, Math.min(block.top - minimum, preferred - latestStart));
      set('rise', -rise);
      top = preferred - rise;
    } else {
      const height = bounds(heading).height;
      const minimum = bounds(page.querySelector('.home')!).bottom - base.top + 14;
      const gap = Math.min(19, .018 * base.height);
      const offset = .48 * height + gap; // The title uses translateY(-52%).
      top = Math.max(minimum + height + gap, Math.min(.5 * base.height + offset, latestStart));
      set('title-top', top - offset);
    }
    set('cap-top', top);
    if (top > latestStart + 1) {
      words.style.maxHeight = Math.max(75, bottom - top - trigger) + 'px';
      words.style.overflowY = 'auto';
    }
  }

  let returnY = 0;
  let follow = false;
  const layout = new ResizeObserver(measure);
  layout.observe(page);
  layout.observe(heading);
  if (identity) layout.observe(identity);

  // Follow the reveal only as far as needed to see the source link on short phones.
  const reveal = new ResizeObserver(() => {
    if (!follow || !expanded() || !compact.matches) return;
    const delta = Math.min(bounds(panel).bottom + 21 - innerHeight, bounds(button).top - 8);
    if (delta > 0) scrollBy(0, delta);
    if (panel.offsetHeight >= words.offsetHeight - 1) follow = false;
  });
  if (!trip) reveal.observe(panel);

  function toggle(open: boolean, restore = false) {
    if (open === expanded()) return;
    if (open) {
      measure();
      words.scrollTop = 0;
      returnY = scrollY;
    }
    follow = open && !trip && compact.matches;
    button.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
    panel.setAttribute('aria-hidden', String(!open));
    caption.classList.toggle('is-open', open);
    if (restore) {
      button.focus({ preventScroll: true });
      if (!trip && compact.matches && scrollY > returnY) {
        scrollTo({ top: returnY, behavior: reduced.matches ? 'instant' : 'smooth' });
      }
    }
  }

  button.addEventListener('click', () => toggle(!expanded(), expanded()), options);
  document.addEventListener('keydown', event => {
    if (expanded() && event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      toggle(false, true);
    }
  }, options);
  function dismiss(event: Event) {
    if (!event.composedPath().includes(caption)) toggle(false);
  }
  document.addEventListener('click', dismiss, options);
  document.addEventListener('focusin', dismiss, options);
  compact.addEventListener('change', measure, options);
  void document.fonts.ready.then(measure);
  measure();
  if (import.meta.hot) import.meta.hot.dispose(() => {
    layout.disconnect();
    reveal.disconnect();
    abort.abort();
  });
}
