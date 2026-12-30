import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { api } from '../lib/api.js';
import ServerName from './ServerName.jsx';

// Two identical halves: sliding by exactly one half loops with no seam
function Marquee({ reverse }) {
  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-pink/30 bg-blush/60 py-3">
      <div className={`marquee flex w-max ${reverse ? 'marquee-reverse' : ''}`}>
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {Array.from({ length: 24 }, (_, i) => (
              <span key={i} className="flex shrink-0 items-center gap-6 pr-6 font-display text-sm font-semibold uppercase tracking-[0.25em] text-berry">
                my favorites <Heart size={12} className="text-pink" fill="currentColor" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FavoriteServers() {
  const [servers, setServers] = useState([]);
  const [status, setStatus] = useState('Loading servers…');

  useEffect(() => {
    api('/servers')
      .then((data) => { setServers(data); setStatus(data.length ? '' : 'Favorite servers are coming soon.'); })
      .catch(() => setStatus('Could not load servers. Refresh to try again.'));
  }, []);

  return (
    <section id="favorite-servers" aria-label="Favorite servers" className="mt-16">
      <Marquee />
      {status && <p role="status" className="py-24 text-center text-soft">{status}</p>}
      {servers.length > 0 && (
        <ul className="mx-auto max-w-5xl space-y-12 px-4 py-24 text-center sm:space-y-16 sm:py-32">
          {servers.map((s) => (
            <li key={s.id} className="text-4xl font-semibold tracking-tight sm:text-6xl">
              <ServerName address={s.ip} label={s.name} />
            </li>
          ))}
        </ul>
      )}
      <Marquee reverse />
    </section>
  );
}
