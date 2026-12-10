/* Native rubber-band colors and reload position, independent of motion settings. */
(() => {
  const root = document.documentElement;
  const key = 'editorial-scroll:' + location.pathname + location.search;
  const navigation = performance.getEntriesByType('navigation')[0];
  let saved = null;
  try {
    if (navigation?.type === 'reload') {
      const record = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (record && record.hash === location.hash && Number.isFinite(record.y)) saved = record;
    }
  } catch (_) {}
  let restoring = saved !== null;
  let frame = 0;
  const originalRestoration = history.scrollRestoration;
  if (restoring) {
    history.scrollRestoration = 'manual';
    root.classList.add('editorial-restoring-scroll');
  }

  function paintCanvas() {
    const max = Math.max(0, root.scrollHeight - root.clientHeight);
    root.classList.toggle('editorial-at-bottom', max > 0 && window.scrollY >= max - 4);
  }
  function savePosition() {
    if (restoring) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({
        y: Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight)),
        hash: location.hash
      }));
    } catch (_) {}
  }
  function update() {
    frame = 0;
    paintCanvas();
    savePosition();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function finishRestore() {
    if (!restoring) return;
    restoring = false;
    root.classList.remove('editorial-restoring-scroll');
    history.scrollRestoration = originalRestoration;
    update();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('pagehide', savePosition);
  paintCanvas();

  if (restoring) {
    // Do not override a visitor who starts scrolling before loading finishes.
    window.addEventListener('touchstart', finishRestore, { passive: true, once: true });
    window.addEventListener('wheel', finishRestore, { passive: true, once: true });
    const loaded = document.readyState === 'complete' ? Promise.resolve() :
      new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
    loaded.then(() => document.fonts ? document.fonts.ready : undefined).then(() => {
      if (!restoring) return;
      window.scrollTo(0, saved.y);
      requestAnimationFrame(finishRestore);
    }).catch(finishRestore);
  } else {
    schedule();
  }
})();

/* One-time editorial reveals. Content is visible by default, even without JS. */
(() => {
  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const groups = [
    ['.editorial-home .section > .editorial-label .editorial-rule', 'rule'],
    ['.editorial-home .section > h2, .editorial-project main h2', 'heading'],
    ['.editorial-home .project-thumbnail img, .editorial-home .current-build-image img', 'image'],
    ['.editorial-home #skills .skills-grid > div', 'skill'],
    ['.editorial-footer-motto', 'motto'],
    ['.editorial-footer-name', 'wordmark']
  ];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (el.contains(document.activeElement)) continue;
      el.classList.add('editorial-reveal-active');
    }
  }, { threshold: 0, rootMargin: '0px 0px 24px 0px' });

  for (const [selector, type] of groups) {
    document.querySelectorAll(selector).forEach((el, index) => {
      // Never hide or replay content already on screen when the page opens.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.dataset.editorialReveal = type;
      if (type === 'skill') el.style.setProperty('--reveal-delay', (index % 4) * 55 + 'ms');
      observer.observe(el);
    });
  }
})();
