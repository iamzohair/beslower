import { ArrowUp } from 'lucide-react';
import { DiscordIcon, YoutubeIcon } from './Icons.jsx';

const icon = 'rounded-full p-2 text-berry transition hover:-translate-y-0.5 hover:text-pink motion-reduce:transform-none';
const socials = [
  ['YouTube', 'https://youtube.com/@be_slower', YoutubeIcon],
  ['Discord', 'https://discord.com/users/1517865421259145316', DiscordIcon],
];

export default function Footer() {
  const top = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <footer className="mx-auto mt-16 flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)] text-sm">
      <p className="font-display font-bold">be slower</p>
      <div className="ml-auto flex items-center gap-1">
        {socials.map(([name, url, Icon]) => (
          <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className={icon}>
            <Icon size={18} />
          </a>
        ))}
        <button onClick={top} aria-label="Back to top" className="ml-3 inline-flex items-center gap-1 rounded-full px-2 py-2 font-medium text-berry transition hover:text-pink">
          <ArrowUp size={15} /> Top
        </button>
      </div>
    </footer>
  );
}