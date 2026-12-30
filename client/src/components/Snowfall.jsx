import { useEffect, useRef } from 'react';

const CAP = 14;
const BIN = 6;
const MELT = 0.2;
const SOLID = 'a,button,input,textarea,select,label,dialog,article,nav,form,ul,li,p,h1,h2,h3,span,img,code,.glass';
const rand = (a, b) => a + Math.random() * (b - a);

export default function Snowfall({ interactive }) {
  const ref = useRef(null);
  const canGrab = useRef(interactive);
  canGrab.current = interactive;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const piles = new WeakMap();
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
    let width = 0;
    let height = 0;
    let flakes = [];
    let bits = [];
    let balls = [];
    let surfaces = [];
    let elements = [];
    let held = null;
    let samples = [];
    let frame = 0;
    let last = 0;
    let scanned = 0;

    const flake = (y = rand(-height, 0)) => {
      const depth = rand(0.3, 1);
      return { x: rand(0, width), y, depth, r: 1 + depth * 2.2, phase: rand(0, 6.3), px: 0 };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = calm ? 30 : Math.min(140, Math.round(width / 10));
      flakes = Array.from({ length: count }, () => flake(rand(0, height)));
    };

    const measure = () => {
      const bar = document.querySelector('nav[data-snow-ledge]')?.getBoundingClientRect().bottom || 0;
      const menuOpen = document.querySelector('header [aria-expanded="true"]');
      return elements.flatMap((el) => {
        const rect = el.getBoundingClientRect();
        const nav = el.tagName === 'NAV';
        // Anything behind the navbar or an open menu would otherwise paint snow over it
        if (!rect.width || rect.bottom < 0 || rect.top > height || (!nav && (menuOpen || rect.top < bar + 4))) return [];
        const drop = rect.height * Number(el.dataset.snowDrop || 0);
        const box = { left: rect.left, right: rect.right, width: rect.width, top: rect.top + drop, bottom: rect.bottom };
        let pile = piles.get(el);
        const size = Math.ceil(box.width / BIN);
        if (!pile || pile.heights.length !== size) {
          const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, rect.height / 2);
          pile = { heights: new Float32Array(size), radius, cap: Number(el.dataset.snowCap || CAP) };
          piles.set(el, pile);
        }
        return [{ box, ...pile }];
      });
    };

    // Top edge of a surface at x, following its rounded corners
    const edge = ({ box, radius }, x) => {
      const inset = Math.min(x - box.left, box.right - x);
      if (inset >= radius) return box.top;
      return box.top + radius - Math.sqrt(Math.max(0, radius ** 2 - (radius - inset) ** 2));
    };

    const settle = (surface, x, amount) => {
      const i = Math.floor((x - surface.box.left) / BIN);
      [[i - 1, 0.5], [i, 1], [i + 1, 0.5]].forEach(([n, share]) => {
        if (n < 0 || n >= surface.heights.length) return;
        const corner = Math.min(1, ((Math.min(n, surface.heights.length - 1 - n) + 1) * BIN) / (surface.radius + BIN));
        surface.heights[n] = Math.min(surface.cap * corner, surface.heights[n] + amount * share);
      });
    };

    const splash = (x, y, amount, vx = 0, vy = 0) => {
      for (let i = 0; i < amount && bits.length < 220; i += 1) {
        bits.push({ x, y, vx: vx * 0.15 + rand(-110, 110), vy: vy * 0.1 + rand(-160, 40), r: rand(1, 2.8), life: rand(0.4, 1) });
      }
    };

    // Takes settled snow near a point and returns how much was taken
    const scoop = (x, y, reach) => surfaces.reduce((total, s) => {
      let taken = 0;
      s.heights.forEach((h, i) => {
        const bx = s.box.left + i * BIN + BIN / 2;
        if (h > 0.5 && Math.abs(bx - x) < reach && Math.abs(edge(s, bx) - y) < reach) {
          taken += h;
          s.heights[i] = 0;
        }
      });
      return total + taken;
    }, 0);

    const dot = (x, y, r, alpha = 1) => {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    const draw = (ms) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min((ms - last) / 1000, 0.05);
      last = ms;
      ctx.clearRect(0, 0, width, height);
      if (ms - scanned > 600) {
        elements = [...document.querySelectorAll('[data-snow-ledge="true"]')];
        scanned = ms;
      }
      if (document.querySelector('dialog[open]')) return;
      surfaces = measure();
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(255, 179, 193, 0.35)';
      ctx.lineWidth = 1;

      const wind = calm ? 0 : Math.sin(ms / 4000) * 14;
      const moving = performance.now() - mouse.t < 80;
      flakes.forEach((f, n) => {
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        if (moving && dx * dx + dy * dy < 3600) f.px += dx * 2 + mouse.vx * 0.08;
        f.px *= 0.93;
        const before = f.y;
        f.y += (calm ? 14 : 20 + f.depth * 40) * dt;
        f.x += (wind * f.depth + Math.sin(ms / 900 + f.phase) * 10 + f.px) * dt;
        const hit = f.depth > 0.6 && surfaces.find((s) => {
          if (f.x < s.box.left || f.x > s.box.right) return false;
          const top = edge(s, f.x);
          return before <= top && f.y >= top;
        });
        if (hit) settle(hit, f.x, f.r * 1.1);
        if (hit || f.y > height + 5) flakes[n] = flake(-5);
        else {
          if (f.x < -5) f.x = width + 5;
          if (f.x > width + 5) f.x = -5;
          dot(f.x, f.y, f.r, 0.45 + f.depth * 0.5);
        }
      });

      if (moving && !held && Math.hypot(mouse.vx, mouse.vy) > 250) {
        const taken = scoop(mouse.x, mouse.y, 14);
        if (taken) splash(mouse.x, mouse.y, Math.min(8, Math.ceil(taken / 3)), mouse.vx, mouse.vy);
      }

      ctx.globalAlpha = 0.95;
      surfaces.forEach((s) => {
        let snowy = false;
        s.heights.forEach((h, i) => {
          s.heights[i] = Math.max(0, h - MELT * dt);
          snowy = snowy || h > 0.3;
        });
        if (!snowy) return;
        const at = (i) => s.box.left + Math.min(s.box.width, i * BIN + BIN / 2);
        const points = Array.from(s.heights, (h, i) => [at(i), edge(s, at(i)) - h]);
        ctx.beginPath();
        ctx.moveTo(s.box.left, edge(s, s.box.left));
        points.forEach(([x, y], i) => {
          const [nx, ny] = points[i + 1] || [s.box.right, edge(s, s.box.right)];
          ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
        });
        ctx.lineTo(s.box.right, edge(s, s.box.right));
        for (let i = s.heights.length - 1; i >= 0; i -= 1) ctx.lineTo(at(i), edge(s, at(i)) + 1);
        ctx.fill();
      });

      bits = bits.filter((b) => {
        b.life -= dt;
        b.vy += 700 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.life > 0) dot(b.x, b.y, b.r, Math.min(1, b.life * 2));
        return b.life > 0;
      });

      if (held) {
        const gained = scoop(mouse.x, mouse.y, held.r + 8);
        const dragged = Math.hypot(mouse.x - held.px, mouse.y - held.py);
        Object.assign(held, { px: mouse.x, py: mouse.y });
        held.r = Math.min(22, held.r + dt * 5 + dragged * 0.02 + gained * 0.08);
        dot(mouse.x, mouse.y, held.r);
      }

      balls = balls.filter((b) => {
        const before = b.y + b.r;
        const drag = Math.exp(-0.35 * dt);
        b.vx *= drag;
        b.vy = b.vy * drag + 1500 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const target = surfaces.find((s) => {
          if (b.x < s.box.left || b.x > s.box.right) return false;
          const top = edge(s, b.x);
          return b.vy > 0 && before <= top && b.y + b.r >= top;
        });
        const wall = b.x < b.r || b.x > width - b.r;
        if (target || wall || b.y > height - b.r) {
          splash(b.x, target ? edge(target, b.x) : b.y, Math.round(b.r * 2.5), b.vx, b.vy);
          if (target) for (let x = b.x - b.r; x <= b.x + b.r; x += BIN) settle(target, x, b.r / 4);
          return false;
        }
        dot(b.x, b.y, b.r);
        return true;
      });
      ctx.globalAlpha = 1;
    };

    const release = () => {
      if (!held) return;
      document.body.style.userSelect = '';
      const now = performance.now();
      const moved = Math.hypot(mouse.x - held.sx, mouse.y - held.sy);
      if (now - held.born > 150 || moved > 8) {
        const from = samples.find((s) => now - s.t < 100) || mouse;
        const span = Math.max((now - from.t) / 1000, 0.016);
        const clamp = (v) => Math.max(-1800, Math.min(1800, v));
        balls.push({ x: mouse.x, y: mouse.y, r: held.r, vx: clamp((mouse.x - from.x) / span), vy: clamp((mouse.y - from.y) / span) });
        if (balls.length > 6) balls.shift();
      }
      held = null;
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      const span = Math.max((now - mouse.t) / 1000, 0.008);
      Object.assign(mouse, { vx: (e.clientX - mouse.x) / span, vy: (e.clientY - mouse.y) / span, x: e.clientX, y: e.clientY, t: now });
      samples = [...samples.filter((s) => now - s.t < 100), { x: e.clientX, y: e.clientY, t: now }];
      if (held && !(e.buttons & 1)) release();
    };
    const down = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !canGrab.current || e.target.closest(SOLID)) return;
      move(e);
      document.body.style.userSelect = 'none';
      held = { r: 6, born: performance.now(), sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY };
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      release();
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    visibility();
    const listeners = [['resize', resize], ['pointermove', move], ['pointerdown', down], ['pointerup', release], ['pointercancel', release], ['blur', release]];
    listeners.forEach(([name, fn]) => window.addEventListener(name, fn));
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      listeners.forEach(([name, fn]) => window.removeEventListener(name, fn));
      document.removeEventListener('visibilitychange', visibility);
      document.body.style.userSelect = '';
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45] h-full w-full" />;
}
