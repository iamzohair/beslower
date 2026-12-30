import { useEffect } from 'react';

const ZONE = 32;

// Curls cards backward as they rise toward the sticky bar. Writes straight to the DOM to avoid re-renders.
export default function useCurveExit(grid, enabled, items) {
  useEffect(() => {
    const root = grid.current;
    const bar = document.querySelector('[data-skins-bar]');
    if (!enabled || !root || !bar) return undefined;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const paint = () => {
      frame = 0;
      const edge = bar.getBoundingClientRect().bottom;
      // Soft fade under the bar, so nothing can show behind its text
      const offset = edge - root.getBoundingClientRect().top;
      const mask = `linear-gradient(to bottom, transparent ${offset}px, #000 ${offset + ZONE}px)`;
      root.style.maskImage = mask;
      root.style.webkitMaskImage = mask;

      root.querySelectorAll('[data-curve]').forEach((slot) => {
        const box = slot.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (edge + ZONE - box.top) / (box.height * 0.75)));
        const card = slot.firstElementChild;
        card.style.opacity = p ? String(1 - p) : '';
        card.style.transform = p && !calm.matches ? `translateZ(${-70 * p}px) rotateX(${50 * p}deg) scale(${1 - 0.14 * p})` : '';
        card.style.pointerEvents = p > 0.6 ? 'none' : '';
      });
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };

    const sizes = new ResizeObserver(queue);
    sizes.observe(root);
    sizes.observe(bar);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    calm.addEventListener('change', queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      calm.removeEventListener('change', queue);
    };
  }, [grid, enabled, items]);
}
