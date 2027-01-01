/**
 * Tiny, dependency-free motion helpers.
 *
 * Only `transform` and `opacity` are animated so a 4 GB work phone can hold
 * 60fps. Nothing here touches layout, and every listener/node is cleaned up.
 */

export type BloomVariant = 'amber' | 'red' | 'white';

const MAX_BLOOMS = 6;
let liveBlooms = 0;

/**
 * A sharp radial burst from a point on screen, like a flash from a torch.
 * Cleans itself up, and refuses to pile up more than a few at a time.
 */
export function bloomAt(x: number, y: number, variant: BloomVariant = 'amber'): void {
  if (typeof document === 'undefined') return;
  if (liveBlooms >= MAX_BLOOMS) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const node = document.createElement('span');
  node.className = `bloom bloom-${variant}`;
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.setAttribute('aria-hidden', 'true');
  document.body.appendChild(node);
  liveBlooms += 1;

  const remove = () => {
    liveBlooms = Math.max(0, liveBlooms - 1);
    node.remove();
  };
  node.addEventListener('animationend', remove, { once: true });
  // Failsafe in case the tab is backgrounded and animationend never fires.
  window.setTimeout(remove, 900);
}

/** Burst from the centre of an element, plus a tactile micro-pop on it. */
export function bloomFrom(element: Element | null, variant: BloomVariant = 'amber'): void {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  bloomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, variant);
  popElement(element);
}

/** A 120ms scale micro-pop, used when a step is ticked or a scan snaps. */
export function popElement(element: Element | null): void {
  if (!(element instanceof HTMLElement)) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  element.classList.remove('bloom-pop');
  // Force a reflow so the class can restart the same animation.
  void element.offsetWidth;
  element.classList.add('bloom-pop');
  window.setTimeout(() => element.classList.remove('bloom-pop'), 360);
}

/**
 * Scroll reveals: adds `.is-in` when a `[data-reveal]` block enters the
 * viewport. Children get a small stagger so the section feels hand-placed,
 * never bouncy.
 */
export function startReveals(): () => void {
  if (typeof document === 'undefined') return () => undefined;

  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!nodes.length) return () => undefined;

  const pending = new Set(nodes);

  const show = (node: HTMLElement) => {
    if (!pending.has(node)) return;
    pending.delete(node);
    node.classList.add('is-in');
  };

  if (reduce || typeof IntersectionObserver === 'undefined') {
    nodes.forEach(show);
    return () => undefined;
  }

  // Stagger siblings inside the same reveal group.
  const grouped = new Map<Element, number>();
  nodes.forEach((node) => {
    const parent = node.parentElement;
    if (!parent) return;
    const index = grouped.get(parent) ?? 0;
    grouped.set(parent, index + 1);
    node.style.setProperty('--reveal-delay', `${Math.min(index, 6) * 70}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        show(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      });
    },
    { root: null, rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
  );

  nodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    // Anything already on screen at load shows straight away, no flicker.
    if (rect.top < window.innerHeight * 0.92) show(node);
    else observer.observe(node);
  });

  // Safety net for very fast wheels, anchor jumps and "scroll to footer" taps:
  // one cheap rAF sweep reveals anything the viewport has already passed.
  let ticking = false;
  const sweep = () => {
    ticking = false;
    if (!pending.size) return;
    const limit = window.innerHeight * 0.94;
    pending.forEach((node) => {
      if (node.getBoundingClientRect().top < limit) {
        show(node);
        observer.unobserve(node);
      }
    });
  };
  const onScroll = () => {
    if (ticking || !pending.size) return;
    ticking = true;
    window.requestAnimationFrame(sweep);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}
