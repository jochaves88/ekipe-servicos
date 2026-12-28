import { flushSync } from 'react-dom';

let current;

export function transitionView(update, selector, name = 'panel') {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return;
  }

  current?.skipTransition();
  const find = () => typeof selector === 'function' ? selector() : document.querySelector(selector);
  const before = find();
  if (before) before.style.viewTransitionName = name;
  const transition = document.startViewTransition(() => {
    before?.style.removeProperty('view-transition-name');
    flushSync(update);
    const after = find();
    if (after) after.style.viewTransitionName = name;
    transition.finished.finally(() => {
      if (current === transition) {
        after?.style.removeProperty('view-transition-name');
        current = null;
      }
    });
  });
  current = transition;
}
