import { Download } from 'lucide-react';
import { PACK, TAGS } from '../lib/api.js';
import GlassCard from './GlassCard.jsx';

export const Silhouette = () => (
  <svg viewBox="0 0 200 100" className="h-full w-full p-6 text-berry/40" fill="currentColor" aria-label="No screenshot yet" role="img">
    <path d="M8 38h40l6-8h50l4 8h50v-6h8v6h26v7h-58l-4 9h-26l10 28-17 3-11-31H72l-8 24H49l5-24-20 2-26 14z" />
  </svg>
);

export default function SkinCard({ skin, onInspect, onGet }) {
  return (
    <GlassCard as="article" tilt className="group h-full flex flex-col p-4">
      <button onClick={onInspect} aria-label={`Inspect ${skin.title}`} className="aspect-video overflow-hidden rounded-2xl bg-cream/60">
        {skin.weapon_category === 'Pack' ? (
          <span className="grid h-full grid-cols-6 grid-rows-2 gap-1">
            {PACK.map((name, i) => (
              <span key={name} className={`relative min-h-0 ${i < 2 ? 'col-span-3' : 'col-span-2'}`}>
                {skin.images?.[i] && <img src={skin.images[i]} alt={`${name} preview`} loading="lazy" className="h-full w-full object-cover" />}
                <span className="absolute bottom-0.5 left-0.5 rounded-full bg-cream/90 px-1.5 font-mono text-[10px]">{name}</span>
              </span>
            ))}
          </span>
        ) : skin.images?.[0]
          ? <img src={skin.images[0]} alt={skin.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          : <Silhouette />}
      </button>
      <div className="mt-4 flex justify-between font-mono text-xs text-soft"><span>{skin.weapon_category === 'Pack' ? '5-weapon pack' : skin.model_name}</span><span className="text-berry">{TAGS.includes(skin.rarity) ? skin.rarity : ''}</span></div>
      <h3 className="mt-2 text-lg font-semibold">{skin.title}</h3>
      <p className="mt-1 line-clamp-2 flex-1 text-sm text-soft">{skin.description}</p>
      <div className="mt-4 flex items-center gap-2 text-sm">
        <span className="mr-auto flex items-center gap-1 text-soft"><Download size={14} /> {skin.downloads_count}</span>
        <button onClick={onInspect} className="rounded-full border border-pink/20 px-4 py-2">Inspect</button>
        <button onClick={onGet} className="btn-pink !px-4 !py-2">Get</button>
      </div>
    </GlassCard>
  );
}
