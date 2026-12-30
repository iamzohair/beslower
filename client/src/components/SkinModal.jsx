import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { PACK, TAGS } from '../lib/api.js';
import { Brand } from './Navbar.jsx';
import { Silhouette } from './SkinCard.jsx';

const list = { closed: {}, open: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } };
const rise = { closed: { opacity: 0, y: 24 }, open: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 28 } } };

export default function SkinModal({ skin, onClose, onGet }) {
  const pack = skin.weapon_category === 'Pack';
  const images = (skin.images || []).slice(0, 5);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const root = useRef(null);
  const closer = useRef(null);
  const name = pack ? `${PACK[index]}.mdl` : skin.model_name;
  const step = (d) => images.length > 1 && setIndex((i) => (i + d + images.length) % images.length);

  useEffect(() => {
    const opener = document.activeElement;
    document.documentElement.style.overflow = 'hidden';
    closer.current.focus();
    return () => {
      document.documentElement.style.overflow = '';
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const keys = (e) => {
      if (e.key === 'Escape') { if (zoom) setZoom(false); else onClose(); }
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key !== 'Tab') return;
      // Keep keyboard focus inside the overlay
      const items = [...root.current.querySelectorAll('a[href], button')];
      const at = items.indexOf(document.activeElement);
      const next = at + (e.shiftKey ? -1 : 1);
      if (at === -1 || next < 0 || next >= items.length) {
        e.preventDefault();
        items[e.shiftKey ? items.length - 1 : 0].focus();
      }
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });

  const home = () => {
    onClose();
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo(0, 0);
  };

  return createPortal(
    <motion.div
      ref={root} role="dialog" aria-modal="true" aria-label={skin.title} className="fixed inset-0 z-[65] text-ink"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      <div className="no-bar absolute inset-0 overflow-y-auto overflow-x-hidden bg-blush/85 backdrop-blur-2xl">
        <motion.div initial="closed" animate="open" variants={list} className="mx-auto flex min-h-full max-w-6xl items-center px-5 pb-10 pt-24 sm:px-8">
          <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-14">
            <motion.div variants={rise} className="min-w-0">
              <div className="rounded-[2rem] border border-pink/30 bg-cream/60 p-2 shadow-glow">
                <div className="relative aspect-video overflow-hidden rounded-3xl bg-blush lg:aspect-[4/3] lg:max-h-[62vh] lg:w-full">
                  {images.length ? (
                    <AnimatePresence initial={false}>
                      <motion.img
                        key={images[index]} src={images[index]} alt={`${skin.title}, ${name}`} onClick={() => setZoom(true)}
                        initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                        className="absolute inset-0 h-full w-full cursor-zoom-in object-contain"
                      />
                    </AnimatePresence>
                  ) : <Silhouette />}
                  <span className="absolute bottom-3 left-3 max-w-[80%] truncate rounded-full bg-cream/90 px-3 py-1 font-mono text-xs">{name}</span>
                  {images.length > 1 && [[-1, ChevronLeft, 'left-3', 'Previous'], [1, ChevronRight, 'right-3', 'Next']].map(([d, Icon, side, label]) => (
                    <button key={label} onClick={() => step(d)} aria-label={label} className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-cream/90 p-2.5 text-berry transition hover:bg-cream ${side}`}><Icon size={20} /></button>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex justify-center gap-2">
                {images.map((url, i) => (
                  <button key={url} onClick={() => setIndex(i)} aria-label={pack ? PACK[i] : `Screenshot ${i + 1}`} aria-pressed={i === index} className={`h-14 min-w-0 max-w-24 flex-1 overflow-hidden rounded-xl border-2 transition ${i === index ? 'border-pink' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div variants={rise} className="min-w-0">
              <h2 className="break-words text-4xl font-bold tracking-tight sm:text-6xl">{skin.title}</h2>
              <p className="mt-3 break-words font-mono text-xs leading-relaxed text-berry">{skin.model_name}</p>
              <p className="mt-3 text-sm uppercase tracking-widest text-soft">{[skin.weapon_category, TAGS.includes(skin.rarity) && skin.rarity].filter(Boolean).join(' · ')}</p>
              {skin.description && <p className="mt-5 whitespace-pre-line break-words">{skin.description}</p>}
              <p className="mt-5 rounded-2xl border border-pink/30 bg-cream/70 p-4 text-sm text-soft">Back up the {pack ? 'originals' : 'original'}, put the {pack ? 'files' : 'file'} in <code className="font-mono text-berry">cstrike/models/</code>, then restart the game.</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-pink/40 pt-5">
                <span className="text-sm text-soft">{skin.downloads_count} downloads</span>
                <button onClick={onGet} className="btn-pink"><Download size={16} /> {pack ? 'Get Pack' : 'Get .mdl'}</button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-4 sm:px-8 sm:pt-6">
        <Brand onClick={home} raised />
        <button ref={closer} onClick={onClose} className="pointer-events-auto flex items-center gap-3 rounded-full border border-pink/40 bg-cream/85 px-5 py-2.5 text-sm font-semibold shadow-glow backdrop-blur-md transition hover:bg-blush">
          Close <X size={18} />
        </button>
      </header>

      {zoom && (
        <button onClick={() => setZoom(false)} aria-label="Close zoom" className="absolute inset-0 z-20 cursor-zoom-out bg-ink/95 p-4">
          <img src={images[index]} alt={skin.title} className="h-full w-full object-contain" />
        </button>
      )}
    </motion.div>,
    document.body,
  );
}
