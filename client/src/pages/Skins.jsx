import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../lib/api.js';
import SkinsGrid from '../components/SkinsGrid.jsx';

export default function Skins({ category, onCategory }) {
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(null);
  const tabs = useRef(null);
  const input = useRef(null);
  const bar = useRef(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const check = () => setStuck(window.scrollY > 0 && bar.current.getBoundingClientRect().top <= 0.5);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);
  const query = new URLSearchParams({ ...(category !== 'All' && { category }), search }).toString();

  // On narrow screens, keep the selected tab in view
  useEffect(() => {
    const row = tabs.current;
    const active = row.querySelector('[aria-pressed="true"]');
    if (active) row.scrollLeft = active.offsetLeft - (row.clientWidth - active.clientWidth) / 2;
  }, [category]);

  return (
    <div className="pt-28 md:pt-20">
      <header className="mx-auto flex max-w-5xl flex-wrap items-baseline gap-x-3 px-4">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">Skins &amp; packs</h1>
        <p role="status" className="font-mono text-xs text-soft">
          {count === null ? '…' : `${count} ${count === 1 ? 'item' : 'items'}`}
        </p>
      </header>

      {/* Below xl the top padding holds the bar under the corner logo and Menu; the negative margin cancels it at rest.
          From xl up there is room to sit between the two corners instead. */}
      <div
        ref={bar}
        data-skins-bar
        className={`sticky top-0 z-30 -mt-10 pt-[4.5rem] xl:mt-3 xl:pt-5 ${stuck ? '' : 'pointer-events-none'}`}
      >
        {/* Frosted layer fades out at the bottom, so there is no edge that reads as a line */}
        <span aria-hidden="true" className={`absolute inset-x-0 -bottom-3 top-0 -z-10 bg-cream/80 backdrop-blur-md transition-opacity duration-300 [mask-image:linear-gradient(#000_75%,transparent)] [-webkit-mask-image:linear-gradient(#000_75%,transparent)] ${stuck ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`pointer-events-auto mx-auto flex max-w-5xl flex-col md:flex-row md:items-end md:gap-6 ${stuck ? 'gap-1 px-4 xl:max-w-[calc(100%-24rem)] xl:px-0' : 'gap-3 px-4'}`}>
          <div className="flex items-center gap-2 border-b border-pink/40 transition-colors focus-within:border-pink focus-within:shadow-[0_1px_0_#ff758f] md:order-2 md:mb-2 md:w-52 md:shrink-0">
            <Search size={15} className="shrink-0 text-soft" />
            <input
              ref={input} value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Title or v_ak47.mdl" aria-label="Search skins" enterKeyHint="search"
              className="min-w-0 flex-1 bg-transparent py-1 text-base text-ink outline-none placeholder:text-soft focus-visible:outline-none md:text-sm"
            />
            {search && (
              <button onClick={() => { setSearch(''); input.current.focus(); }} aria-label="Clear search" className="rounded-full p-1 text-soft hover:text-berry">
                <X size={14} />
              </button>
            )}
          </div>
          <motion.div ref={tabs} layoutScroll className={`no-bar relative flex min-w-0 flex-1 gap-6 overflow-x-auto`}>
            {['All', ...CATEGORIES].map((c) => (
              <button key={c} aria-pressed={c === category} onClick={() => onCategory(c)} className={`relative shrink-0 px-0.5 text-sm transition-all focus-visible:-outline-offset-2 ${stuck ? 'py-2' : 'py-3'} ${c === category ? 'font-semibold text-berry' : 'text-soft hover:text-ink'}`}>
                {c}
                {c === category && <motion.span layoutId="tab" className="absolute inset-x-0 bottom-0 h-0.5 bg-pink" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Holds the height steady so filtering while scrolled does not throw the page upward */}
      <div className="min-h-screen">
      <SkinsGrid query={query} empty="No skins match yet. Try another search or category." onCount={setCount} curve />
      </div>
    </div>
  );
}
