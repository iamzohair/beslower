import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const LINE = 128;
const DOT = 8;
// Each column spans the section; its sticky child stays centred on screen until the section's edge carries it away
const column = 'pointer-events-none absolute inset-y-0 z-10 hidden w-16 lg:block';
const stick = 'sticky top-0 flex h-screen max-h-full items-center justify-center';

export default function SideRails({ onAll }) {
  const still = useReducedMotion();
  const progress = useMotionValue(0);
  const smooth = useSpring(progress, { stiffness: 220, damping: 34, restDelta: 0.001 });
  // 0 when the card grid's top reaches mid-screen, 1 when the last row is centred there
  useEffect(() => {
    const section = document.getElementById('featured');
    let frame = 0;
    const measure = () => {
      frame = 0;
      const grid = section?.querySelector('[data-card-grid]');
      const last = grid?.lastElementChild;
      if (!last) { progress.set(0); return; }
      const travel = Math.max(grid.offsetHeight - last.offsetHeight / 2, 1);
      const gone = window.innerHeight / 2 - grid.getBoundingClientRect().top;
      progress.set(Math.min(1, Math.max(0, gone / travel)));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const sizes = new ResizeObserver(queue);
    if (section) sizes.observe(section);
    // Cards arrive after the request finishes, which may not change the section's height
    const cards = new MutationObserver(queue);
    if (section) cards.observe(section, { childList: true, subtree: true });
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      cards.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [progress]);

  const y = useTransform(still ? progress : smooth, [0, 1], [0, LINE - DOT], { clamp: true });

  return (
    <>
      <div className={`${column} left-2`}>
        <div className={stick}>
          <h2 className="pointer-events-auto rotate-180 select-none font-display text-5xl font-bold leading-none tracking-tight text-berry [writing-mode:vertical-rl] xl:text-6xl">Featured</h2>
        </div>
      </div>
      <div className={`${column} right-2`}>
        <div className={stick}>
          <button onClick={onAll} aria-label="View all skins" className="group pointer-events-auto flex flex-col items-center gap-3 rounded-full px-3 py-3 text-berry/75 transition hover:text-berry focus-visible:text-berry">
            <span aria-hidden="true" className="relative flex w-2 justify-center" style={{ height: LINE }}>
              <span className="h-full w-px bg-pink/50 transition-colors duration-300 group-hover:bg-pink" />
              <motion.span style={{ y, width: DOT, height: DOT }} className="absolute left-0 top-0 rounded-full bg-pink shadow-[0_0_10px_2px_rgba(255,117,143,0.7)]" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em]">All</span>
            <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </>
  );
}
