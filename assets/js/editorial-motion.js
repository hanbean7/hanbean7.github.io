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

/* Motion is decorative only: never conceal project content or controls. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window)) return;
  const lines = document.querySelectorAll('.editorial-home .section > .editorial-label .editorial-rule');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (motion.matches) continue;
      if (entry.isIntersecting) entry.target.classList.add('editorial-line-entered');
      else if (entry.boundingClientRect.bottom < 0 || entry.boundingClientRect.top > innerHeight)
        entry.target.classList.remove('editorial-line-entered');
    }
  }, {rootMargin:'0px 0px -8% 0px'});
  lines.forEach(el => observer.observe(el));
})();

/* Reading progress is visual only; no layout changes. */
(() => {
  const bar = document.querySelector('.editorial-reading-progress');
  if (!bar) return;
  let frame = 0;
  function update() {
    frame = 0;
    const root = document.documentElement;
    const max = root.scrollHeight - root.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.max(0,Math.min(1,scrollY/max)) : 0) + ')';
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('load',schedule);
  update();
})();
