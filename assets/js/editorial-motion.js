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

/* Persistent reveal state machine. Measure layout, not clipped pixels. */
(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.CSS || !CSS.supports('clip-path', 'inset(0)')) return;
  const groups = [
    ['.editorial-home .section > .editorial-label .editorial-rule', 'rule'],
    ['.editorial-home .section > h2, .editorial-project main h2', 'heading'],
    ['.editorial-home .project-thumbnail img, .editorial-home .current-build-image img', 'image'],
    ['.editorial-footer-name', 'wordmark']
  ];
  const targets = [];
  let frame = 0;
  let initialized = false;
  const root = document.documentElement;

  for (const [selector, type] of groups) {
    document.querySelectorAll(selector).forEach(el => {
      el.dataset.editorialReveal = type;
      targets.push(el);
    });
  }

  function update() {
    frame = 0;
    const height = root.clientHeight;
    const top = height * .18;
    const bottom = height * .76;
    const atBottom = root.scrollHeight - height - window.scrollY <= 4;
    const atTop = window.scrollY <= 4;
    const restoring = root.classList.contains('editorial-restoring-scroll');
    // Read all geometry before changing styles.
    const rects = targets.map(el => el.getBoundingClientRect());
    targets.forEach((el, index) => {
      const rect = rects[index];
      const visible = rect.bottom > 0 && rect.top < height;
      const outside = rect.bottom < -32 || rect.top > height + 32;
      const inZone = rect.bottom > top && rect.top < bottom;
      const focused = el.contains(document.activeElement) ||
        (el.closest('a') && el.closest('a') === document.activeElement);
      const state = el.dataset.revealState;
      if (motion.matches || focused) {
        el.dataset.revealState = 'instant';
      } else if (!initialized || restoring) {
        // Never blank already-visible content on first paint or reload.
        el.dataset.revealState = visible ? 'instant' : 'hidden';
      } else if (outside) {
        el.dataset.revealState = 'hidden';
      } else if (state === 'hidden' &&
          (inZone || (visible && (atBottom || atTop)))) {
        el.dataset.revealState = 'revealed';
      }
    });
    initialized = true;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  window.addEventListener('load', schedule);
  document.addEventListener('focusin', schedule);
  if (motion.addEventListener) motion.addEventListener('change', schedule);
  if (document.fonts) document.fonts.ready.then(schedule);
})();
