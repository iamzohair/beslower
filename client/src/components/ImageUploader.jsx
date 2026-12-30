import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react';

export default function ImageUploader({ items, setItems, onError }) {
  const add = (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    const good = files.filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 4 * 1024 * 1024);
    const room = 5 - items.length;
    onError(good.length < files.length || good.length > room ? 'Up to 5 images (JPG, PNG, WebP), 4 MB each. Extra or unsupported files were skipped.' : '');
    setItems([...items, ...good.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };
  const move = (from, to) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    setItems(next);
  };
  const remove = (i) => {
    if (items[i].file) URL.revokeObjectURL(items[i].url);
    setItems(items.filter((_, n) => n !== i));
  };
  return (
    <div>
      <p className="mb-2 text-sm text-soft">Screenshots ({items.length}/5). The first one is the cover.</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <figure key={item.url} className="w-32 overflow-hidden rounded-xl border border-pink/15">
            <img src={item.url} alt={`Preview ${i + 1}`} className="h-20 w-full object-cover" />
            <figcaption className="flex justify-between p-1">
              <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Move earlier" className="disabled:opacity-30"><ArrowLeft size={16} /></button>
              <button type="button" onClick={() => remove(i)} aria-label="Remove"><X size={16} /></button>
              <button type="button" disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label="Move later" className="disabled:opacity-30"><ArrowRight size={16} /></button>
            </figcaption>
          </figure>
        ))}
        {items.length < 5 && (
          <label className="grid h-28 w-32 cursor-pointer place-items-center rounded-xl border border-dashed border-pink/30 text-berry focus-within:ring-2 ring-pink">
            <ImagePlus /><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={add} className="sr-only" aria-label="Add screenshots" />
          </label>
        )}
      </div>
    </div>
  );
}
