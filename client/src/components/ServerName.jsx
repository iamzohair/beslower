import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import { Copy } from 'lucide-react';

// The shimmering, click-to-copy server name shared by the Hero and the server list
export default function ServerName({ address, label = address }) {
  const tip = useRef(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const hide = () => setHint(false);
    window.addEventListener('scroll', hide, { passive: true });
    return () => window.removeEventListener('scroll', hide);
  }, []);

  const place = (x, y) => {
    const node = tip.current;
    if (!node) return;
    const left = Math.min(x + 14, document.documentElement.clientWidth - node.offsetWidth - 8);
    const top = Math.min(y + 18, window.innerHeight - node.offsetHeight - 8);
    node.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  };
  const follow = (e) => {
    if (e.pointerType !== 'mouse') return;
    place(e.clientX, e.clientY);
    setHint(true);
  };
  const focus = (e) => {
    if (!e.target.matches(':focus-visible')) return;
    const box = e.target.getBoundingClientRect();
    place(box.left + box.width / 2, box.bottom - 10);
    setHint(true);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`connect ${address}`);
      toast.success(`Copied connect ${address}`, { id: 'server' });
    } catch {
      toast(`Copy by hand: connect ${address}`, { id: 'server' });
    }
  };

  return (
    <>
      <button
        onClick={copy} aria-label={`Copy connect ${address}`}
        onPointerEnter={follow} onPointerMove={follow} onPointerLeave={() => setHint(false)} onFocus={focus} onBlur={() => setHint(false)}
        className="inline-block max-w-full cursor-pointer rounded-xl align-bottom"
      >
        <span className="shimmer break-all font-server">{label}</span>
      </button>
      {createPortal(
        <div ref={tip} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[70] will-change-transform">
          <span className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border border-pink/40 bg-cream/85 px-3 py-1 font-sans text-xs font-medium tracking-normal text-berry shadow-glow backdrop-blur-md transition-opacity duration-200 ${hint ? 'opacity-100' : 'opacity-0'}`}>
            <Copy size={12} /> Click to copy
          </span>
        </div>,
        document.body,
      )}
    </>
  );
}
