import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

function glide(engine, target) {
  const top = window.scrollY + target.getBoundingClientRect().top;
  const header = document.querySelector('.site-header__inner');
  engine.scrollTo(top - header.offsetHeight);
}

export function usePageScroll(locked) {
  const engine = useRef(null);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function configure() {
      engine.current?.destroy();
      engine.current = motion.matches ? null : new Lenis({
        autoRaf: true,
        lerp: 0.095,
        smoothWheel: true,
        syncTouch: false,
      });
      if (locked) engine.current?.stop();
    }
    function navigate(event) {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || !engine.current) return;
      const link = event.target.closest('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      glide(engine.current, target);
    }
    configure();
    motion.addEventListener('change', configure);
    document.addEventListener('click', navigate);
    return () => {
      engine.current?.destroy();
      engine.current = null;
      motion.removeEventListener('change', configure);
      document.removeEventListener('click', navigate);
    };
  }, [locked]);

  return (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (engine.current) glide(engine.current, target);
    else target.scrollIntoView({ behavior: 'instant' });
  };
}

