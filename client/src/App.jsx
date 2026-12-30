import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import ShaderBackground from './components/ShaderBackground.jsx';
import Navbar from './components/Navbar.jsx';
import Skins from './pages/Skins.jsx';
import Home from './pages/Home.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import { Toaster } from 'react-hot-toast';
import Footer from './components/Footer.jsx';

const here = () => window.location.pathname + window.location.search;

export default function App() {
  const [url, setUrl] = useState(here);
  const { pathname, searchParams } = new URL(url, window.location.origin);
  const path = pathname.replace(/\/$/, '') || '/';
  const category = searchParams.get('category') || 'All';

  useEffect(() => {
    const sync = () => setUrl(here());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const navigate = (to) => {
    if (to !== url) window.history.pushState({}, '', to);
    setUrl(to);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (to === '/' || to.split('?')[0] !== path) window.scrollTo({ top: 0, behavior: to === '/' && !calm ? 'smooth' : 'auto' });
  };
  const pick = (next) => navigate(next === 'All' ? '/skins' : `/skins?category=${next}`);

  return (
    <MotionConfig reducedMotion="user">
      <ShaderBackground />
      <Toaster
        position="top-center"
        containerStyle={{ zIndex: 70, top: 'calc(env(safe-area-inset-top, 0px) + var(--toast-top))' }}
        toastOptions={{
          duration: 2500,
          style: {
            background: 'rgba(255, 240, 243, 0.92)', color: '#4a1c2c', border: '1px solid #ff758f', borderRadius: '999px',
            padding: '10px 18px', backdropFilter: 'blur(16px)', boxShadow: '0 16px 40px -18px #ff758f', maxWidth: '92vw',
          },
          success: { iconTheme: { primary: '#ff758f', secondary: '#fff0f3' } },
        }}
      />
      <Navbar path={path} category={path === '/skins' ? category : null} onCategory={pick} navigate={navigate} />
      <motion.main key={path} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        {path === '/admin' && <AdminPanel navigate={navigate} />}
        {path === '/skins' && <Skins category={category} onCategory={pick} />}
        {path !== '/admin' && path !== '/skins' && <Home navigate={navigate} />}
      </motion.main>
      <Footer />
    </MotionConfig>
  );
}
