import { useEffect } from 'react';

const targets = [
  '.partners h2', '.brand-tile', '.section-head__lead', '.text-mask', '.service-card',
  '.gallery-header', '.gallery-tile', '.catalog-intro', '.catalog-tabs',
  '.category-banner', '.product-card', '.catalog-more', '.about-copy',
  '.client-tile', '.contact-item', '.contact-map', '.site-footer__top',
].join(', ');

export function useScrollReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const item = entry.target;
        observer.unobserve(item);
        if (!motion.matches && entry.boundingClientRect.top >= 0) {
          item.classList.add('scroll-reveal');
          window.setTimeout(() => item.classList.remove('scroll-reveal'), 850);
        }
      }
    });

    // Items already on screen stay visible, including after a filter change.
    function watch(item) {
      if (item.getBoundingClientRect().top >= window.innerHeight) {
        observer.observe(item);
      }
    }

    document.querySelectorAll(targets).forEach(watch);
    const changes = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (node.nodeType !== 1) continue;
          observer.unobserve(node);
          node.querySelectorAll(targets).forEach(item => observer.unobserve(item));
        }
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches(targets)) watch(node);
          node.querySelectorAll(targets).forEach(watch);
        }
      }
    });
    changes.observe(document.querySelector('main'), { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      changes.disconnect();
    };
  }, []);
}
