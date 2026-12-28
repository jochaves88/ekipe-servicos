import { Children, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import './ScrollGallery.css';

export default function ScrollGallery({ children, products = false, label, next }) {
  const track = useRef(null);
  const [layout, setLayout] = useState({ size: 0, page: 0, columns: 4 });
  const items = Children.toArray(children);
  const count = items.length;

  useLayoutEffect(() => {
    const root = track.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let size, columns, page, frame;
    function update() {
      frame = 0;
      const distance = root.offsetHeight - root.firstElementChild.offsetHeight;
      const pages = size ? Math.ceil(count / size) : 1;
      const offset = parseFloat(getComputedStyle(root.firstElementChild).top) || 0;
      const progress = distance > 0 ? (offset - root.getBoundingClientRect().top) / distance : 0;
      const current = Math.max(0, Math.min(pages - 1, Math.round(progress * (pages - 1))));
      if (page !== current) {
        page = current;
        setLayout({ size, columns, page });
      }
    }
    function measure() {
      columns = innerWidth < 700 ? 2 : innerWidth < 1050 ? 3 : 4;
      const rows = innerHeight >= 720 ? 2 : 1;
      size = motion.matches || innerHeight < 500 ? 0 : columns * rows;
      page = -1;
      update();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    motion.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
    };
  }, [count]);

  const { size, columns, page } = layout;
  const pages = size ? Math.ceil(count / size) : 1;
  const start = page * size;
  const end = size ? Math.min(start + size, count) : count;
  const pinned = pages > 1;
  return (
    <div ref={track} className={pinned ? 'story pinned' : 'story'}
      style={{ '--columns': columns, '--rows': size / columns }}>
      <div className="story-stage">
        <div className="story-heading">
          <strong>{label}</strong>
          <span>{start + 1}–{end} de {count}</span>
          {pinned && <a href={next}>Pular <ArrowDown size={15}/></a>}
        </div>
        {pinned && <div className="story-line"><div style={{width: (page+1)/pages*100 + '%'}}/></div>}
        <div className={products ? 'products-grid' : 'gallery-grid'} key={page}>
          {items.slice(start, end)}
        </div>
      </div>
      {pinned && <div aria-hidden="true" style={{height: (pages-1)*420}}/>}
    </div>
  );
}
