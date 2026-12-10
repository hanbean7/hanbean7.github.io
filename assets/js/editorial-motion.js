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
    // Use a generous footer zone and hysteresis so Safari toolbar resizing
    // cannot repeatedly flip the canvas during rubber-band scrolling.
    const remaining = max - window.scrollY;
    const wasDark = root.classList.contains('editorial-at-bottom');
    root.classList.toggle('editorial-at-bottom',
      max > 0 && remaining <= (wasDark ? 240 : 120));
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

/* Repeatable editorial reveals with a central viewport trigger zone.
   Content remains visible without JS or motion. */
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

  // IntersectionObserver percentage margins are relative to root width,
  // so calculate pixel margins from viewport height for consistent timing.
  const targets = [];
  let trigger;
  let reset;
  let resizeFrame = 0;
  let lastWidth = document.documentElement.clientWidth;
  function connect() {
    if (trigger) trigger.disconnect();
    if (reset) reset.disconnect();
    const height = document.documentElement.clientHeight;
    const top = Math.round(height * 0.18);
    const bottom = Math.round(height * 0.24);

    trigger = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target;
        if (!entry.isIntersecting || el.classList.contains('editorial-reveal-active') ||
            el.contains(document.activeElement)) continue;
        el.classList.add('editorial-reveal-active');
      }
    }, { threshold: 0, rootMargin: `-${top}px 0px -${bottom}px 0px` });

    // Re-arm only after leaving the entire viewport, plus a small buffer.
    // This prevents flicker when scrolling back and forth near the trigger.
    reset = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) entry.target.classList.remove('editorial-reveal-active');
      }
    }, { threshold: 0, rootMargin: '32px 0px 32px 0px' });

    targets.forEach(el => {
      trigger.observe(el);
      reset.observe(el);
    });
  }

  for (const [selector, type] of groups) {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.dataset.editorialReveal = type;
      if (type === 'skill') el.style.setProperty('--reveal-delay', (index % 4) * 55 + 'ms');
      targets.push(el);
    });
  }
  connect();
  window.addEventListener('resize', () => {
    // Mobile browser chrome changes height during scrolling. Keep the
    // observer stable unless the actual layout width changes.
    const width = document.documentElement.clientWidth;
    if (width === lastWidth || resizeFrame) return;
    lastWidth = width;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      connect();
    });
  }, { passive: true });
})();
