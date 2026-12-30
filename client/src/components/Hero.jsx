import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { api } from '../lib/api.js';
import ServerName from './ServerName.jsx';
import { YoutubeIcon } from './Icons.jsx';

const rise = { off: { opacity: 0, y: 20 }, on: { opacity: 1, y: 0 } };

export default function Hero({ onExplore }) {
  const [server, setServer] = useState('');
  const [mark, setMark] = useState(true);

  const [passed, setPassed] = useState(false);
  const still = useReducedMotion();
  useEffect(() => {
    const hide = () => { setPassed(window.scrollY > 60); };
    setPassed(window.scrollY > 60);
    window.addEventListener('scroll', hide, { passive: true });
    return () => window.removeEventListener('scroll', hide);
  }, []);

  useEffect(() => {
    const fallback = 'ADDICTED.OLD-GAMING.RO';
    const show = (current) => setServer(current?.ip || fallback);
    api('/servers').then((list) => show(list.find((item) => item.is_current_playing))).catch(() => show());
  }, []);

  return (
    <section id="hero" className="relative isolate flex min-h-screen flex-col justify-center overflow-hidden pb-20 pt-28 supports-[height:100svh]:min-h-[100svh]">
      {mark && (
        <img
          src="/be_slower_hero.png" alt="" aria-hidden="true" onError={() => setMark(false)}
          className="pointer-events-none absolute -right-24 top-8 -z-10 h-[calc(100%-2rem)] w-[34rem] max-w-none select-none object-contain opacity-[0.14] sm:w-[44rem]"
          style={{
            maskImage: 'radial-gradient(closest-side, #000 45%, transparent), linear-gradient(transparent, #000 30%)',
            WebkitMaskImage: 'radial-gradient(closest-side, #000 45%, transparent), linear-gradient(transparent, #000 30%)',
            maskComposite: 'intersect', WebkitMaskComposite: 'source-in',
          }}
        />
      )}
      <motion.div initial="off" animate="on" variants={{ on: { transition: { staggerChildren: 0.12 } } }} className="mx-auto w-full max-w-4xl px-6 text-center">
        <motion.p variants={rise} className="mx-auto mb-4 w-fit rounded-full border border-pink/30 px-4 py-1.5 text-sm text-berry">YouTube @be_slower · Discord @i_maryam</motion.p>
        <motion.h1 variants={rise} className="pb-2 text-4xl font-semibold tracking-tight sm:text-6xl">
          <span className="text-gradient">Hi, I’m be slower. Come play in</span>{' '}
          {server && (
            <ServerName address={server} />
          )}
        </motion.h1>
        <motion.p variants={rise} className="mx-auto my-4 max-w-lg text-soft">This is my cozy little corner of CS 1.6: live streams, gameplay clips, and the custom skins and packs I love. Grab a seat, the round’s about to start.</motion.p>
        <motion.div variants={rise} className="flex flex-wrap justify-center gap-3">
          <button onClick={onExplore} className="btn-pink">Explore Skins</button>
          <a href="https://youtube.com/@be_slower" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-pink/30 px-6 py-3 text-sm hover:bg-blush"><YoutubeIcon size={16} /> Watch on YouTube</a>
        </motion.div>
      </motion.div>
      <button
        onClick={() => document.getElementById('featured')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })}
        aria-label="Scroll to Featured picks"
        tabIndex={passed ? -1 : 0}
        className={`absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full px-4 transition-opacity duration-500 ${passed ? 'pointer-events-none opacity-0' : 'opacity-60 hover:opacity-100 focus-visible:opacity-100'}`}
      >
        <svg
          width="12" height="44" viewBox="0 0 12 44" fill="none" aria-hidden="true" className="block"
          style={{ maskImage: 'linear-gradient(transparent, #000 35%, #000 65%, transparent)', WebkitMaskImage: 'linear-gradient(transparent, #000 35%, #000 65%, transparent)' }}
        >
          {/* One wave period is 16 units, so shifting by 16 loops without a seam */}
          <motion.path
            d="M6 -16 q4.5 4 0 8 t0 8 t0 8 t0 8 t0 8 t0 8 t0 8 t0 8 t0 8 t0 8"
            stroke="#ff758f" strokeWidth="1.5" strokeLinecap="round"
            animate={still || passed ? { y: 0 } : { y: [0, 16] }}
            transition={still || passed ? { duration: 0 } : { duration: 2.4, ease: 'linear', repeat: Infinity }}
          />
        </svg>
      </button>
    </section>
  );
}
