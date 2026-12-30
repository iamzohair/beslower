import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api, getSkin } from '../lib/api.js';
import useCurveExit from '../lib/useCurveExit.js';
import SkinCard from './SkinCard.jsx';
import SkinModal from './SkinModal.jsx';

export default function SkinsGrid({ query, empty, onCount, curve = false }) {
  const [skins, setSkins] = useState([]);
  const [status, setStatus] = useState('Loading skins…');
  const [openId, setOpenId] = useState(null);
  const grid = useRef(null);
  useCurveExit(grid, curve, skins);
  const open = skins.find((s) => s.id === openId);

  useEffect(() => {
    const abort = new AbortController();
    setStatus('Loading skins…');
    const timer = setTimeout(() => {
      api(`/skins?${query}`, { signal: abort.signal })
        .then((data) => { setSkins(data); setStatus(data.length ? '' : empty); })
        .catch((e) => { if (e.name !== 'AbortError') { setSkins([]); setStatus('Could not load skins. Refresh to try again.'); } });
    }, 250);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [query, empty]);

  useEffect(() => {
    onCount?.(status === 'Loading skins…' ? null : skins.length);
  }, [status, skins, onCount]);

  const counted = (id, total) => setSkins((list) => list.map((s) => (s.id === id ? { ...s, downloads_count: total } : s)));

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      {status && <p role="status" className="py-8 text-center text-soft">{status}</p>}
      <div ref={grid} data-card-grid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {skins.map((skin, i) => (
          <motion.div key={skin.id} layout initial={{ opacity: 0, y: 28, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.08 }}>
            <div data-curve={curve || undefined} className={`h-full ${curve ? '[perspective:1200px]' : ''}`}>
              <div className={`h-full ${curve ? 'origin-bottom will-change-[transform,opacity]' : ''}`}>
                <SkinCard skin={skin} onInspect={() => setOpenId(skin.id)} onGet={() => getSkin(skin, counted)} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {open && <SkinModal skin={open} onClose={() => setOpenId(null)} onGet={() => getSkin(open, counted)} />}
      </AnimatePresence>
    </section>
  );
}
