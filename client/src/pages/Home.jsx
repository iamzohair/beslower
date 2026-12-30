import { ArrowRight } from 'lucide-react';
import FavoriteServers from '../components/FavoriteServers.jsx';
import Hero from '../components/Hero.jsx';
import SideRails from '../components/SideRails.jsx';
import SkinsGrid from '../components/SkinsGrid.jsx';

export default function Home({ navigate }) {
  const all = () => navigate('/skins');
  return (
    <>
      <Hero onExplore={all} />
      {/* On lg+ the side padding reserves a gutter for each rail */}
      <section id="featured" aria-label="Featured picks" className="relative mx-auto max-w-6xl scroll-mt-20 overflow-clip lg:grid lg:min-h-screen lg:scroll-mt-0 lg:content-center lg:px-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-4 lg:hidden">
          <h2 className="!font-sans text-xs font-semibold uppercase tracking-[0.4em] text-berry">Featured</h2>
          <button onClick={all} aria-label="View all skins" className="group flex items-center gap-1 py-2 text-xs font-semibold uppercase tracking-widest text-berry">
            All <ArrowRight size={14} className="transition group-hover:translate-x-1" />
          </button>
        </div>
        <div className="w-full">
          <SkinsGrid query="featured=true" empty="Featured picks are coming soon." />
        </div>
        <SideRails onAll={all} />
      </section>
      <FavoriteServers />
    </>
  );
}
