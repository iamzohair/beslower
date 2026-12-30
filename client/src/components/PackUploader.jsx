import { ImagePlus, X } from 'lucide-react';
import { PACK } from '../lib/api.js';

export default function PackUploader({ slots, setSlots, onError }) {
  const put = (index, value) => {
    if (slots[index]?.file) URL.revokeObjectURL(slots[index].url);
    setSlots(slots.map((slot, i) => (i === index ? value : slot)));
  };
  const pick = (index) => (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
      onError('Use a JPG, PNG or WebP image up to 5 MB.');
      return;
    }
    onError('');
    put(index, { file, url: URL.createObjectURL(file) });
  };
  return (
    <div>
      <p className="mb-2 text-sm text-soft">Pack screenshots, one per weapon ({slots.filter(Boolean).length}/5)</p>
      <div className="flex flex-wrap gap-2">
        {PACK.map((name, i) => (
          <div key={name} className="relative w-32 text-center">
            <label className="grid h-24 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-pink text-berry focus-within:ring-2 ring-pink">
              {slots[i] ? <img src={slots[i].url} alt={`${name} preview`} className="h-full w-full object-cover" /> : <ImagePlus />}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick(i)} aria-label={`Screenshot for ${name}`} className="sr-only" />
            </label>
            {slots[i] && <button type="button" onClick={() => put(i, null)} aria-label={`Remove ${name} screenshot`} className="absolute right-1 top-1 rounded-full bg-cream p-1"><X size={14} /></button>}
            <span className="font-mono text-xs">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
