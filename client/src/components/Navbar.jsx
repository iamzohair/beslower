import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { api, CATEGORIES } from '../lib/api.js';
import { DiscordIcon, YoutubeIcon } from './Icons.jsx';

export function DiscordLink({ className, onClick }) {
  return (
    <a href="https://discord.com/users/1517865421259145316" target="_blank" rel="noopener noreferrer" onClick={onClick} className={className}>
      <DiscordIcon /> @i_maryam
    </a>
  );
}

export function Brand({ onClick, raised }) {
  const [missing, setMissing] = useState(false);
  const click = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    onClick();
  };
  return (
    <a href="/" onClick={click} className={`pointer-events-auto flex items-center gap-2 rounded-full py-1 pr-3 font-display text-lg font-bold transition ${raised ? 'bg-cream/85 backdrop-blur-md' : ''}`}>
      {missing
        ? <Heart size={20} className="text-pink" fill="currentColor" />
        : <img src="/be_slower.png" alt="" onError={() => setMissing(true)} className="h-9 w-9 rounded-full object-cover" />}
      be slower
    </a>
  );
}

const list = { closed: {}, open: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } };
const rise = { closed: { opacity: 0, y: 24 }, open: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 28 } } };

export default function Navbar({ path, category, onCategory, navigate }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [counts, setCounts] = useState({});
  const toggle = useRef(null);
  const close = () => setOpen(false);
  const go = (to) => { close(); navigate(to); };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [path, category]);

  useEffect(() => {
    if (!open) return undefined;
    api('/skins/counts').then(setCounts).catch(() => setCounts({}));
    const behind = document.querySelectorAll('main, footer');
    const escape = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current.focus();
    };
    document.documentElement.style.overflow = 'hidden';
    behind.forEach((el) => { el.inert = true; });
    window.addEventListener('keydown', escape);
    return () => {
      document.documentElement.style.overflow = '';
      behind.forEach((el) => { el.inert = false; });
      window.removeEventListener('keydown', escape);
    };
  }, [open]);

  const primary = (label, to) => (
    <button onClick={() => go(to)} aria-current={path === to ? 'page' : undefined} className="group relative font-display text-6xl font-bold tracking-tight sm:text-8xl">
      <span className={`transition group-hover:text-berry ${path === to ? 'text-berry' : ''}`}>{label}</span>
      {path === to && <span className="absolute -bottom-1 left-0 h-1.5 w-12 rounded-full bg-pink" />}
    </button>
  );

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-center justify-between px-4 pt-4 sm:px-8 sm:pt-6">
        <Brand onClick={() => go('/')} raised={scrolled && !open} />
        <button ref={toggle} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="corner-menu" className="pointer-events-auto flex items-center gap-3 rounded-full border border-pink/40 bg-cream/85 px-5 py-2.5 text-sm font-semibold shadow-glow backdrop-blur-md transition hover:bg-blush">
          {open ? 'Close' : 'Menu'}
          <span aria-hidden="true" className="relative block h-3 w-5">
            {[1, -1].map((side) => (
              <motion.span key={side} className="absolute left-0 top-[5px] h-0.5 w-5 rounded-full bg-ink" initial={false} animate={open ? { y: 0, rotate: 45 * side } : { y: -4 * side, rotate: 0 }} />
            ))}
          </span>
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="corner-menu" aria-label="Main menu"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }}
            className="no-bar fixed inset-0 z-50 overflow-y-auto bg-blush/85 backdrop-blur-2xl"
          >
            <motion.div initial="closed" animate="open" variants={list} className="mx-auto flex min-h-full max-w-5xl flex-col justify-center gap-10 px-6 pb-10 pt-28">
              <div className="grid items-center gap-10 md:grid-cols-[1fr_1.2fr]">
                <div className="flex flex-col items-start gap-4">
                  <motion.div variants={rise}>{primary('Home', '/')}</motion.div>
                  <motion.div variants={rise}>{primary('Skins', '/skins')}</motion.div>
                </div>
                <motion.ul variants={list} className="grid grid-cols-2 gap-2">
                  {['All', ...CATEGORIES].map((c) => (
                    <motion.li key={c} variants={rise}>
                      <button onClick={() => { close(); onCategory(c); }} aria-pressed={c === category} className={`flex w-full items-center justify-between rounded-full border px-5 py-3 text-sm font-medium transition ${c === category ? 'border-pink bg-pink' : 'border-pink/30 bg-cream/60 hover:border-pink hover:bg-cream'}`}>
                        {c}
                        <span className={`font-mono text-xs ${c === category ? 'text-ink' : 'text-soft'}`}>{counts[c] ?? '·'}</span>
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
              <motion.div variants={rise} className="flex flex-wrap gap-3 border-t border-pink/40 pt-6">
                <a href="https://youtube.com/@be_slower" target="_blank" rel="noreferrer" onClick={close} className="inline-flex items-center gap-2 rounded-full bg-cream/70 px-5 py-3 text-sm text-berry hover:bg-cream"><YoutubeIcon /> @be_slower</a>
                <DiscordLink onClick={close} className="inline-flex items-center gap-2 rounded-full bg-cream/70 px-5 py-3 text-sm text-berry hover:bg-cream" />
              </motion.div>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
